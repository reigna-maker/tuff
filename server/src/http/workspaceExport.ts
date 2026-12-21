import { Hono } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { withActor, withoutActor } from '../db.js'
import { allow, authenticate, type AuthContext } from '../auth/context.js'
import { asksOf, byInbox, codeFromInbox, emailOf, itIsThem } from '../auth/address.js'
import { FILE_COOKIE, open, readFileCookie } from '../storage.js'
import { keyFor, mac, same } from '../auth/keys.js'
import { forbidden } from './objects.js'
import { metaOf, reask, spendOn } from './limits.js'

type Vars = { ctx: AuthContext }

/**
 * The whole workspace as one archive.
 *
 * The owner's, at the screen, with the proof deleting the workspace asks
 * for: it is the company's work leaving, and a session left open is not
 * enough. Nothing starts but from this request with the proof in it; the
 * worker builds the archive, and a link made for the one person fetches it.
 */
export const workspaceExport = new Hono<{ Variables: Vars }>()

const notYours = { error: { code: 'forbidden', message: 'Only the owner can export the workspace.' } }
const missing = { error: { code: 'not_found' } }

/* A person at the screen, the owner: no token, nothing GitHub or an import writes as. */
const mayExport = (ctx: AuthContext) => !ctx.viaMcp && !ctx.viaGithub && !ctx.viaImport && allow(ctx, 'workspace.export')

const Press = z.object({
  dry: z.boolean().optional(),
  password: z.string().max(1024).optional(),
  code: z.string().max(64).optional(),
})

const said = (meta: ReturnType<typeof metaOf>) => ({ ip: meta.ip, ua: meta.userAgent })

async function log(ctx: AuthContext, kind: string, meta: Record<string, unknown>, from: { ip: string; ua: string | null }) {
  await withoutActor(
    (tx) => tx`
    insert into security_event (id, workspace_id, actor_id, kind, ip, user_agent, meta)
    values (${uuidv7()}, ${ctx.workspaceId}, ${ctx.actorId}, ${kind}, ${from.ip}, ${from.ua}, ${tx.json(meta as never)})`,
  )
}

workspaceExport.post('/workspace/export', async (c) => {
  const ctx = c.get('ctx')
  if (!mayExport(ctx)) return c.json(notYours, 403)
  const body = Press.safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const asks = await asksOf(ctx.actorId)

  if (body.data.dry) {
    const [facts] = await withActor(
      ctx.actorId,
      ctx.workspaceId,
      (tx) => tx<{ projects: number; people: number }[]>`
      select (select count(*)::int from project where workspace_id = ${ctx.workspaceId} and deleted_at is null) as projects,
             (select count(*)::int from membership where workspace_id = ${ctx.workspaceId}
                and deleted_at is null and joined_at is not null) as people`,
    )
    return c.json({
      projects: facts?.projects ?? 0,
      people: facts?.people ?? 0,
      asks: byInbox(asks) ? 'email' : !asks.password ? 'code' : asks.code ? 'password_and_code' : 'password',
    })
  }

  /* The proof, as deleting the workspace asks it. */
  const tries = await reask(ctx.actorId)
  if (!tries.ok) return c.json({ error: { code: 'rate_limited', message: 'Too many attempts. Try again in a few minutes.' } }, 429)
  const { email } = await emailOf(ctx.actorId)
  const yes = byInbox(asks)
    ? await codeFromInbox(ctx.actorId, body.data.code, 'export')
    : await itIsThem(ctx.actorId, email, asks, body.data)
  if (!yes) {
    /* 403, not 401: a 401 tells the page its session is over. */
    const which = asks.code && !body.data.code ? 'totp_required' : 'wrong_password'
    return c.json({ error: { code: which, message: 'That didn’t match. Try again.' } }, 403)
  }
  await tries.right()

  /* One at a time, asked before a day's export is spent on it. */
  const [running] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx`select 1 from workspace_export where workspace_id = ${ctx.workspaceId} and state = 'running'`,
  )
  if (running) return c.json({ error: { code: 'conflict', message: 'An export is already being made.' } }, 409)
  /* Three a day: each is the whole workspace read and written again. */
  if (!(await spendOn(`export:workspace:${ctx.workspaceId}`, 3, 86_400))) {
    return c.json({ error: { code: 'rate_limited', message: 'You can export three times a day. Try again tomorrow.' } }, 429)
  }
  const id = uuidv7()
  const started = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [made] = await tx`
      insert into workspace_export (id, workspace_id, actor_id) values (${id}, ${ctx.workspaceId}, ${ctx.actorId})
      on conflict (workspace_id) where state = 'running' do nothing
      returning id`
    return !!made
  })
  if (!started) return c.json({ error: { code: 'conflict', message: 'An export is already being made.' } }, 409)
  await log(ctx, 'workspace.export', { export_id: id }, said(metaOf(c)))
  return c.json({ id }, 202)
})

/** The person's last exports, never the archive's key. */
workspaceExport.get('/workspace/exports', async (c) => {
  const ctx = c.get('ctx')
  if (!mayExport(ctx)) return c.json(notYours, 403)
  const rows = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<
      {
        id: string
        state: string
        size_bytes: string | null
        counts: Record<string, number>
        left_out: unknown[]
        error: string | null
        created_at: Date
        finished_at: Date | null
        expires_at: Date | null
      }[]
    >`
    select id, state, size_bytes, counts, left_out, error, created_at, finished_at, expires_at
    from workspace_export where workspace_id = ${ctx.workspaceId} order by created_at desc limit 5`,
  )
  return c.json({
    exports: rows.map((r) => ({
      id: r.id,
      state: r.state,
      size: r.size_bytes === null ? null : Number(r.size_bytes),
      counts: r.counts ?? {},
      left_out: r.left_out ?? [],
      error: r.error,
      created_at: r.created_at.toISOString(),
      finished_at: r.finished_at?.toISOString() ?? null,
      expires_at: r.expires_at?.toISOString() ?? null,
    })),
  })
})

/** How long a link to an archive lasts, said exactly: ten minutes from when it was made. */
export const LINK_SECONDS = 600

const signLink = (id: string, actorId: string, workspaceId: string, expires: number) =>
  mac(keyFor('export-link'), `export.${id}.${actorId}.${workspaceId}.${expires}`, 'hex')

/**
 * A link to an archive: ten minutes to the second, for the person it was
 * made for, through a route of its own that asks again whether they may
 * (`/workspace/exports/:id/file`), which writes every fetch to the
 * security log.
 */
workspaceExport.post('/workspace/exports/:id/link', async (c) => {
  const ctx = c.get('ctx')
  if (!mayExport(ctx)) return c.json(notYours, 403)
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const [row] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ key: string | null }[]>`select workspace_export_key(${id}) as key`,
  )
  if (!row?.key) return c.json(missing, 404)
  const expires = Math.floor(Date.now() / 1000) + LINK_SECONDS
  const token = `${ctx.workspaceId}.${ctx.actorId}.${expires}.${signLink(id, ctx.actorId, ctx.workspaceId, expires)}`
  return c.json({ url: `/api/workspace/exports/${id}/file?token=${token}`, expires_in: LINK_SECONDS })
})

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * The archive's bytes — reached by a link, so before the bearer check
 * (`routes.ts`), and deciding for itself. The signature says which export,
 * for whom, in which workspace and until when; the one asking must be that
 * person — the browser's file cookie, or a bearer from a person's own
 * session, never a tool's token, an import's or an agent's — and must
 * still own the workspace, which `workspace_export_key` asks again.
 */
workspaceExport.get('/workspace/exports/:id/file', async (c) => {
  const id = c.req.param('id')
  const [ws, actor, expiresText, sig, more] = (c.req.query('token') ?? '').split('.')
  const expires = Number(expiresText)
  if (
    !UUID.test(id) ||
    !ws ||
    !actor ||
    !sig ||
    more !== undefined ||
    !UUID.test(ws) ||
    !UUID.test(actor) ||
    !/^\d{1,12}$/.test(expiresText ?? '') ||
    expires < Math.floor(Date.now() / 1000) ||
    !same(signLink(id, actor, ws, expires), sig)
  ) {
    return c.json(forbidden, 403)
  }
  const header = c.req.header('authorization')
  if (header) {
    const who = await authenticate(header)
    const aPerson = who && !who.viaMcp && !who.viaImport && !who.viaGithub && !who.agent && who.tokenProjectIds.length === 0
    if (!aPerson || who.actorId !== actor || who.workspaceId !== ws) return c.json(forbidden, 403)
  } else {
    const cookie = (c.req.header('cookie') ?? '')
      .split(';')
      .map((p) => p.trim())
      .find((p) => p.startsWith(`${FILE_COOKIE}=`))
      ?.slice(FILE_COOKIE.length + 1)
    if (readFileCookie(cookie)?.actorId !== actor) return c.json(forbidden, 403)
  }
  const [row] = await withActor(
    actor,
    ws,
    (tx) => tx<{ key: string | null; slug: string }[]>`
    select workspace_export_key(${id}) as key, (select slug::text from workspace where id = ${ws}) as slug`,
  )
  if (!row?.key) return c.json(missing, 404)
  const opened = await open(row.key)
  if (!opened) return c.json(missing, 404)
  /* Every fetch, not only every link: a link can be used again inside its ten minutes. */
  const meta = metaOf(c)
  await withoutActor(
    (tx) => tx`
    insert into security_event (id, workspace_id, actor_id, kind, ip, user_agent, meta)
    values (${uuidv7()}, ${ws}, ${actor}, 'workspace.export.download', ${meta.ip}, ${meta.userAgent},
            ${tx.json({ export_id: id } as never)})`,
  )
  const name = `tuff-${(row.slug ?? 'workspace').replace(/[^a-z0-9-]/gi, '')}-${new Date().toISOString().slice(0, 10)}.zip`
  return new Response(opened.body, {
    headers: {
      'content-type': 'application/zip',
      'content-length': String(opened.size),
      'content-disposition': `attachment; filename="${name}"`,
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  })
})
