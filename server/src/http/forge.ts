import { randomBytes } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { withActor, withoutActor } from '../db.js'
import { allowIn, type AuthContext } from '../auth/context.js'
import { open, seal } from '../auth/seal.js'
import { HOSTS, type Host } from '../forge.js'
import { PROVIDERS } from '../forges/index.js'
import { addressOf, HostRefused, type Headers, type Repository } from '../forges/reach.js'
import { HostUnreachable } from '../outbound.js'
import { record } from './activity.js'
import { origin } from './access.js'
import { forbidden, missing } from './objects.js'

/**
 * GitLab and Gitea. Two doors:
 *
 * - `POST /hooks/gitlab/:link` and `/hooks/gitea/:link`, where the host
 *   says what happened: believed only with the link's own secret, queued,
 *   and answered at once; the worker applies it (`forgeWork.ts`).
 * - `/api/projects/:id/forge`, a project's repository on one of them:
 *   read, connected with a token on a press, and disconnected.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/* ----------------------------------------------------------- the webhook */

export const forgeHooks = new Hono()

/* Whatever is wrong — no secret, a wrong one, an unknown link, one gone —
   the same answer, so the door says nothing about which links exist. */
const refused = (c: Context) => c.json({ error: { code: 'forbidden' } }, 403)

async function door(c: Context, host: Host): Promise<Response> {
  const p = PROVIDERS[host]
  const h: Headers = (name) => c.req.header(name) ?? undefined
  const link = c.req.param('link') ?? ''
  /* Unsigned is refused before the body is read. */
  if (!p.secretHeader(h) || !UUID.test(link)) return refused(c)
  const [row] = await withoutActor((tx) => tx<{ enc: string | null }[]>`select forge_hook_secret(${link}, ${host}) as enc`)
  const secret = open('forge', row?.enc ?? null)
  if (!secret) return refused(c)
  /* GitLab's secret is a header: checked before a byte of the body is read. */
  if (p.checksBeforeBody && !p.signed(h, '', secret)) return refused(c)
  const raw = await c.req.text()
  if (!p.signed(h, raw, secret)) return refused(c)
  const event = p.event(h)
  if (!event) return c.json({ error: { code: 'invalid' } }, 400)
  /* Only what the worker acts on is kept; the rest is answered and dropped. */
  if (!p.kept(event)) return c.json({ ok: true, ignored: true }, 202)
  let payload: unknown
  try {
    payload = JSON.parse(raw)
  } catch {
    return c.json({ error: { code: 'invalid' } }, 400)
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return c.json({ error: { code: 'invalid' } }, 400)
  await withoutActor((tx) => tx`select forge_event_put(${link}, ${p.delivery(h, raw)}, ${event}, ${tx.json(payload as never)})`)
  return c.json({ ok: true }, 202)
}

for (const host of HOSTS) forgeHooks.post(`/hooks/${host}/:link`, (c) => door(c, host))

/* ------------------------------------------------------------- the api */

type Vars = { ctx: AuthContext }
export const forgeApi = new Hono<{ Vars: Vars; Variables: Vars }>()

/**
 * Connecting and disconnecting are a person's press on the project's
 * settings: never a token, an agent, MCP, an import, a code host's own
 * change, a board or a feedback page, and never a session made on a
 * workspace's own domain — what it sets up outlives the session.
 */
const byHand = (ctx: AuthContext): boolean =>
  Boolean(ctx.sessionId) &&
  !ctx.tokenId &&
  !ctx.viaMcp &&
  !ctx.viaGithub &&
  !ctx.viaImport &&
  !ctx.agent &&
  !ctx.board &&
  !ctx.feedbackPage &&
  !ctx.host

type LinkRow = {
  host: Host
  base_url: string
  repo_name: string
  web_url: string
  private: boolean
  linked_by: string
  linked_by_name: string
  created_at: string
  stopped_at: string | null
}

forgeApi.get('/projects/:id/forge', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('id')
  if (!UUID.test(projectId)) return c.json(missing, 404)
  const { link, github } = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => ({
    /* Never the token or the webhook's secret: the role cannot select them. */
    link: (
      await tx<LinkRow[]>`
      select l.host, l.base_url, l.repo_name, l.web_url, l.private, l.linked_by, a.name as linked_by_name,
             l.created_at, l.stopped_at
      from forge_link l join actor a on a.id = l.linked_by
      where l.project_id = ${projectId} and l.deleted_at is null`
    )[0],
    github: (await tx`select 1 from github_link where project_id = ${projectId} and deleted_at is null`).length > 0,
  }))
  return c.json({ link: link ?? null, github })
})

const Connect = z.object({
  host: z.enum(HOSTS as [Host, ...Host[]]),
  url: z.string().min(1).max(600),
  /* Printable, one line, and of a size a token is. */
  token: z
    .string()
    .min(8)
    .max(512)
    .regex(/^[\x21-\x7e]+$/),
})

/** The host's answer, as the person is told it: what kind of refusal, never its words. */
function sayRefusal(c: Context, e: unknown, at: 'read' | 'hook') {
  if (e instanceof HostUnreachable) {
    if (e.why === 'private')
      return c.json({ error: { code: 'invalid', message: 'Tuff can’t reach addresses on a private network from here.' } }, 400)
    if (e.why === 'refused') return c.json({ error: { code: 'invalid', message: 'Use an https address.' } }, 400)
    return c.json({ error: { code: 'unreachable', message: 'Couldn’t reach that server. Check the address and try again.' } }, 502)
  }
  if (e instanceof HostRefused) {
    if (e.status === 401) return c.json({ error: { code: 'invalid', message: 'That token wasn’t accepted.' } }, 400)
    if (at === 'read' && (e.status === 403 || e.status === 404))
      return c.json({ error: { code: 'invalid', message: 'Couldn’t find that repository with this token.' } }, 400)
    if (at === 'hook' && e.status === 403) return c.json({ error: { code: 'forbidden', message: NEEDS_MAINTAINER } }, 403)
    return c.json({ error: { code: 'unreachable', message: 'That server didn’t accept the request. Try again.' } }, 502)
  }
  throw e
}

const NEEDS_MAINTAINER = 'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.'

/**
 * A repository on GitLab or Gitea for this project, by whoever may change
 * its tools, on a press that says what it does: the token is checked by
 * reading the repository, a webhook with a secret of its own is added
 * there, and the link is made. The token and the secret are sealed and
 * never answered.
 */
forgeApi.put('/projects/:id/forge', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('id')
  if (!UUID.test(projectId)) return c.json(missing, 404)
  if (!byHand(ctx) || !allowIn(ctx, 'project.tools', projectId)) return c.json(forbidden, 403)
  const body = Connect.safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) {
    return c.json(
      {
        error: {
          code: 'invalid',
          message: 'Choose GitLab or Gitea, and give the repository’s address and an access token.',
        },
      },
      400,
    )
  }
  const { host, token } = body.data
  const address = addressOf(host, body.data.url)
  if (!address) {
    return c.json(
      { error: { code: 'invalid', message: 'That isn’t a repository address. Use one like https://gitlab.com/group/project.' } },
      400,
    )
  }
  /* What the project is now, before the host is asked anything. */
  const before = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [p] = await tx<{ sample: boolean }[]>`select sample from project where id = ${projectId} and deleted_at is null`
    if (!p) return 'missing' as const
    if (p.sample) return 'sample' as const
    const [gh] = await tx`select 1 from github_link where project_id = ${projectId} and deleted_at is null`
    if (gh) return 'github' as const
    const [had] = await tx`select 1 from forge_link where project_id = ${projectId} and deleted_at is null`
    if (had) return 'linked' as const
    return 'ok' as const
  })
  if (before === 'missing') return c.json(missing, 404)
  if (before === 'sample') return c.json({ error: { code: 'sample', message: 'A sample project can’t be linked to a repository.' } }, 409)
  if (before === 'github')
    return c.json({ error: { code: 'conflict', message: 'This project is linked to a GitHub repository. Unlink it first.' } }, 409)
  if (before === 'linked')
    return c.json({ error: { code: 'conflict', message: 'This project already has a repository. Disconnect it first.' } }, 409)

  const provider = PROVIDERS[host]
  let repo: Repository
  try {
    repo = await provider.read(address.base, address.path, token)
  } catch (e) {
    return sayRefusal(c, e, 'read')
  }
  if (!repo.mayHook) return c.json({ error: { code: 'forbidden', message: NEEDS_MAINTAINER } }, 403)
  const [elsewhere] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx`
      select 1 from forge_link
      where workspace_id = ${ctx.workspaceId} and host = ${host} and base_url = ${address.base}
        and repo_id = ${repo.id} and deleted_at is null`,
  )
  if (elsewhere) return c.json({ error: { code: 'conflict', message: 'That repository is linked to another project.' } }, 409)

  /* The link's id is in the webhook's address, so it is made first; its
     secret is 32 random bytes, the host's to send back with every delivery. */
  const id = uuidv7()
  const secret = randomBytes(32).toString('base64url')
  let hookId: number
  try {
    hookId = await provider.hook(address.base, repo, token, `${origin(c)}/hooks/${host}/${id}`, secret)
  } catch (e) {
    return sayRefusal(c, e, 'hook')
  }
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    /* Asked again inside the write: somebody may have linked one meanwhile. */
    const [gh] = await tx`select 1 from github_link where project_id = ${projectId} and deleted_at is null`
    if (gh) return 'github' as const
    const [taken] = await tx`
      select 1 from forge_link
      where deleted_at is null and (project_id = ${projectId}
        or (workspace_id = ${ctx.workspaceId} and host = ${host} and base_url = ${address.base} and repo_id = ${repo.id}))`
    if (taken) return 'taken' as const
    await tx`
      insert into forge_link (id, workspace_id, project_id, host, base_url, repo_id, repo_name, web_url, private,
                              default_branch, hook_id, token_enc, secret_enc, linked_by)
      values (${id}, ${ctx.workspaceId}, ${projectId}, ${host}, ${address.base}, ${repo.id}, ${repo.name}, ${repo.webUrl},
              ${repo.private}, ${repo.defaultBranch}, ${hookId}, ${seal('forge', token)}, ${seal('forge', secret)},
              ${ctx.actorId})`
    await record(tx, ctx, 'project.forge', {
      projectId,
      objectType: 'project',
      objectId: projectId,
      meta: { host, repo: repo.name },
    })
    return 'ok' as const
  }).catch((e: unknown) => {
    /* Two presses at once: the second's unique index says no. */
    if ((e as { code?: string })?.code === '23505') return 'taken' as const
    throw e
  })
  if (done !== 'ok') {
    /* The webhook added for nothing is taken off again. */
    await provider.unhook(address.base, repo, token, hookId).catch(() => {})
    if (done === 'github')
      return c.json({ error: { code: 'conflict', message: 'This project is linked to a GitHub repository. Unlink it first.' } }, 409)
    return c.json({ error: { code: 'conflict', message: 'That repository is linked to another project.' } }, 409)
  }
  return c.json({ host, repo_name: repo.name, web_url: repo.webUrl }, 201)
})

/** Disconnected: the token and secret forgotten here at once, and the webhook taken off the host — best effort. */
forgeApi.delete('/projects/:id/forge', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('id')
  if (!UUID.test(projectId)) return c.json(missing, 404)
  if (!byHand(ctx) || !allowIn(ctx, 'project.tools', projectId)) return c.json(forbidden, 403)
  type Gone = { host: Host; base_url: string; repo_id: string; repo_name: string; hook_id: string | null; token_enc: string | null }
  const gone = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [g] = await tx<Gone[]>`select * from forge_link_let_go(${projectId})`
    if (g)
      await record(tx, ctx, 'project.forge.remove', {
        projectId,
        objectType: 'project',
        objectId: projectId,
        meta: { host: g.host, repo: g.repo_name },
      })
    return g ?? null
  })
  const token = open('forge', gone?.token_enc ?? null)
  if (gone && gone.hook_id && token) {
    await PROVIDERS[gone.host]
      .unhook(gone.base_url, { id: Number(gone.repo_id), name: gone.repo_name }, token, Number(gone.hook_id))
      .catch(() => console.log(`forge: the webhook on ${gone.host} was not taken off; its deliveries are refused here`))
  }
  return c.body(null, 204)
})
