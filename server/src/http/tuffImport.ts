import { Hono } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { rm, statfs } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { generateKeyBetween } from 'fractional-indexing'
import {
  EVENT_DAYS_MOST,
  ListColor,
  ListIcon,
  MarkIcon,
  MarkTint,
  RIGHTS_ON_JOINING,
  Repeat,
  Right,
  canonicalZone,
  daysBetween,
  daysOfEvent,
  eventLinkOk,
  eventYearsOk,
  filled,
  reminderDefault,
  reminderOk,
  repeatFits,
} from '@tracker/shared-schema'
import { withActor, withoutActor, type Tx } from '../db.js'
import { allow, type AuthContext } from '../auth/context.js'
import { sealSecret } from '../github.js'
import { putFile, remove } from '../storage.js'
import { wholeFromEnv } from '../env.js'
import {
  ENTRY_NAMES,
  FORMAT,
  Manifest,
  Project,
  Comment,
  Task,
  Post,
  Doc,
  Event,
  Message,
  VERSION,
  Channels,
  People,
  WHOLE_MOST,
} from '../archive.js'
import { DISK_KEPT } from '../disk.js'
import { BODY_MOST, cleanChips } from './body.js'
import { ZipBad, ZipReader } from '../zip.js'
import { record } from './activity.js'
import { forbidden } from './objects.js'
import { LABELS_A_PROJECT, clientOf, fromInside, metaOf, spendOn } from './limits.js'
import { fits } from '../ceilings.js'
import { Colour as LabelColour } from './labels.js'

/**
 * A Tuff archive brought back in.
 *
 * A person uploads the archive and watches it; the worker brings it, a page
 * at a time, through the doors below with a token that names the import
 * (`via: 'import'`), as every import does (`linearImport.ts`). Every door
 * asks that the token is a running Tuff import's, and writes only into a
 * project, a room or a row that same import made.
 *
 * An archive is a file anybody can edit, so nothing in it is trusted: every
 * line is read against its shape (`archive.ts`), people are found by email
 * among the workspace's own, a body names only files this import brought
 * into the same place, and every row is the importer's — a writer's name is
 * kept as words, never as an account.
 */
type Vars = { ctx: AuthContext }
export const tuffImport = new Hono<{ Variables: Vars }>()

/** As every import: a person, the owner, never a token. */
function mayStart(ctx: AuthContext): string | null {
  if (ctx.viaMcp || ctx.viaGithub || ctx.viaImport) return 'Connected tools can’t import.'
  if (!allow(ctx, 'audit.read')) return 'Only the workspace owner can import.'
  return null
}

/** An archive's ceiling: what the classic zip holds, unless the server says less. */
export const IMPORT_MAX_BYTES = wholeFromEnv(process.env.IMPORT_MAX_BYTES, 4 * 1024 * 1024 * 1024 - 1)
/* Room the archive's words take beyond its files, which the plan counts. */
const WORDS_ROOM = 256 * 1024 * 1024

/** Why an archive is not read, in words — each written out whole so it has its French (`words.ts`). */
export type Trouble = 'not_tuff' | 'unreadable' | 'newer' | 'missing'
export function troubleSaid(t: Trouble): string {
  if (t === 'not_tuff') return 'That isn’t a Tuff archive.'
  if (t === 'newer') return 'This archive is from a newer version of Tuff. Update this server and try again.'
  if (t === 'missing') return 'Part of the archive is missing.'
  return 'Couldn’t read that file. Choose the .zip Tuff made.'
}

/** Which archive this is: the SHA-256 of the file's own bytes, every one of them. */
export async function printOf(path: string): Promise<string> {
  const h = createHash('sha256')
  for await (const chunk of createReadStream(path)) h.update(chunk as Buffer)
  return h.digest('hex')
}

/** What the archive says about itself, read and checked — or why not. */
export async function readArchive(path: string): Promise<{ manifest: Manifest; reader: ZipReader } | Trouble> {
  let reader: ZipReader
  try {
    reader = await ZipReader.open(path, { names: ENTRY_NAMES, ratio: 200 })
  } catch (e) {
    return e instanceof ZipBad && e.message.startsWith('an entry this format') ? 'not_tuff' : 'unreadable'
  }
  if (!reader.has('tuff-export.json')) return 'not_tuff'
  let bytes: Buffer
  let raw: unknown
  try {
    bytes = await reader.read('tuff-export.json', WHOLE_MOST.manifest)
    raw = JSON.parse(bytes.toString('utf8'))
  } catch {
    return 'unreadable'
  }
  const format = z.object({ format: z.literal(FORMAT), version: z.number().int() }).safeParse(raw)
  if (!format.success) return 'not_tuff'
  if (format.data.version > VERSION) return 'newer'
  const manifest = Manifest.safeParse(raw)
  if (!manifest.success) return 'unreadable'
  for (const p of manifest.data.projects) {
    if (!reader.has(`projects/${p.ref}/project.json`)) return 'missing'
  }
  return { manifest: manifest.data, reader }
}

/* A project's address as the archive says it, if it is one an address may be. */
const slugOf = (s: string | null | undefined): string | null => (s && /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(s) ? s : null)

/** Whom an import would put on which project, with what — shown before it starts. */
type Joining = { name: string; email: string; rights: string[] }
export type Preview = {
  from: string
  from_slug: string
  exported_at: string
  projects: {
    ref: string
    name: string
    slug: string
    tasks: number
    posts: number
    docs: number
    events: number
    messages: number
    people: Joining[]
    /** A project an import of this same archive already made here, which this one adds to. */
    exists: boolean
  }[]
  /** Its tasks were too many to read through: whom they assign is at least these. */
  partial: boolean
  channels: number
  matched: number
  /** `on` is the server's own, for the invitation press: never sent to the screen. */
  absent: { name: string; email: string; projects: string[]; on?: { ref: string; rights: string[] }[] }[]
  unmatched: number
  left_behind: Record<string, number>
}

/* The archive's people who are not here that the preview names, and an invitation press reaches. */
export const ABSENT_MOST = 500

/* What the preview reads, across the archive, before it says "at least":
   lines of tasks, and inflated bytes of everything — people, projects,
   channels and tasks. A field so a test can make it small. */
const PREVIEW_LINES = 500_000
export const previewLimits = { bytes: 256 * 1024 * 1024 }

/**
 * What the archive will add, and who of this workspace's people it puts on
 * which project with which rights — its members by email, and whoever its
 * tasks are assigned to, who join with a member's ordinary rights — and
 * which projects are already here from the same archive. Read by the
 * worker (`tuffWork.ts`, `prepareWork`) before anything is written, for the
 * screen to show; never in a request.
 */
export async function previewOf(
  ctx: { actorId: string; workspaceId: string },
  manifest: Manifest,
  reader: ZipReader,
  print: string,
): Promise<Preview> {
  let lines = 0
  let partial = false
  const budget = { left: previewLimits.bytes }
  /* A small entry read whole, if the budget still holds it; null, and partial, when not. */
  const whole = async (name: string): Promise<unknown> => {
    const e = reader.entries.get(name)
    if (!e) return null
    if (e.usize > budget.left || e.usize > WHOLE_MOST.entry) {
      partial = true
      return null
    }
    budget.left -= e.usize
    return reader.json(name, WHOLE_MOST.entry).catch(() => null)
  }
  const here = new Map(
    (
      await withActor(
        ctx.actorId,
        ctx.workspaceId,
        (tx) => tx<{ name: string; email: string | null }[]>`
        select a.name, card.email::text as email
        from membership m join actor a on a.id = m.actor_id
        left join lateral colleague_card(m.actor_id) card on true
        where m.workspace_id = ${ctx.workspaceId} and m.deleted_at is null and m.joined_at is not null`,
      )
    ).flatMap((r) => (r.email ? [[r.email.toLowerCase(), r] as const] : [])),
  )
  const people = People.safeParse((await whole('people.json')) ?? [])
  let matched = 0
  let unmatched = 0
  /* Those who are not here, by email, with the projects they were on. */
  const absent = new Map<string, Preview['absent'][number]>()
  for (const p of people.success ? people.data : []) {
    if (p.email && here.has(p.email.toLowerCase())) matched++
    else {
      unmatched++
      if (p.email && /^[^\s@]+@[^\s@]+$/.test(p.email) && absent.size < ABSENT_MOST)
        absent.set(p.email.toLowerCase(), { name: p.name.slice(0, 200), email: p.email.toLowerCase(), projects: [], on: [] })
    }
  }
  const projects: Preview['projects'] = []
  for (const m of manifest.projects) {
    const project = Project.safeParse(await whole(`projects/${m.ref}/project.json`))
    const joining = new Map<string, Joining>()
    for (const member of project.success ? project.data.members : []) {
      const gone = absent.get(member.email.toLowerCase())
      if (gone && gone.projects.length < 100) {
        gone.projects.push(m.name.slice(0, 200))
        gone.on!.push({ ref: m.ref, rights: member.rights.filter((r) => Right.safeParse(r).success) })
      }
      const who = here.get(member.email.toLowerCase())
      if (!who) continue
      joining.set(member.email.toLowerCase(), {
        name: who.name,
        email: who.email!,
        rights: member.rights.filter((r) => Right.safeParse(r).success),
      })
    }
    const tasks = `projects/${m.ref}/tasks.ndjson`
    if (reader.has(tasks) && !partial) {
      for await (const { value } of reader.records(tasks, 0, undefined, budget)) {
        if (++lines > PREVIEW_LINES) {
          partial = true
          break
        }
        const line = value as { assignees?: unknown } | undefined
        for (const e of Array.isArray(line?.assignees) ? line.assignees : []) {
          if (typeof e !== 'string') continue
          const who = here.get(e.toLowerCase())
          if (who && !joining.has(e.toLowerCase()))
            joining.set(e.toLowerCase(), { name: who.name, email: who.email!, rights: [...RIGHTS_ON_JOINING] })
        }
      }
    }
    if (budget.left < 0) partial = true
    const want = project.success ? slugOf(project.data.slug) : null
    const [made, taken] = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => [
      (
        await tx<{ slug: string }[]>`
        select slug::text as slug from project where imported_from = ${`tuff:${print}:${m.ref}`} and deleted_at is null limit 1`
      )[0],
      want ? (await tx`select 1 from project where workspace_id = ${ctx.workspaceId} and slug = ${want} limit 1`).length > 0 : true,
    ])
    projects.push({
      ref: m.ref,
      name: m.name,
      /* The address it will have: the one an earlier import gave it, its own when free, or the name's. */
      slug: (made as { slug: string } | undefined)?.slug ?? (!taken && want ? want : ''),
      tasks: m.tasks,
      posts: m.posts,
      docs: m.docs,
      events: m.events,
      messages: m.messages,
      people: [...joining.values()],
      exists: !!made,
    })
  }
  const rooms = Channels.safeParse((await whole('channels.json')) ?? [])
  return {
    from: manifest.workspace.name.slice(0, 200),
    from_slug: manifest.workspace.slug.slice(0, 100),
    exported_at: manifest.exported_at,
    projects,
    channels: rooms.success ? rooms.data.length : 0,
    partial,
    matched,
    absent: [...absent.values()],
    unmatched,
    left_behind: Object.fromEntries(Object.entries(manifest.left_behind).slice(0, 40)),
  }
}

/* One upload at a time in a workspace, and one a person: each is gigabytes
   on this machine's disk until it is read. */
const uploading = new Set<string>()
/* Bytes promised to uploads still streaming, so two at once cannot both
   pass the free-disk check. In this process: one API server today. */
let reserved = 0

/**
 * The archive, streamed to this machine's disk with its ceiling kept as it
 * arrives, checked, and put in storage for the worker. Never read whole.
 * Nothing is brought yet: the worker reads what it would add and to whom
 * (`prepareWork`), the screen shows it, and it starts only when the owner
 * presses Import (`/import/tuff/:id/start`).
 */
tuffImport.post('/import/tuff/archive', async (c) => {
  const ctx = c.get('ctx')
  const no = mayStart(ctx)
  if (no) return c.json({ error: { code: 'forbidden', message: no } }, 403)
  if (!(await spendOn(`tuff:start:${ctx.actorId}`, 10, 3600))) {
    return c.json({ error: { code: 'rate_limited', message: 'Too many attempts. Try again in a few minutes.' } }, 429)
  }
  const tooLarge = { error: { code: 'too_large', message: 'That archive is too large to import here.' } }
  const said = Number(c.req.header('content-length') ?? 0)
  /* Its size said first, so every ceiling is asked before a byte is kept. */
  if (!Number.isFinite(said) || said <= 0) return c.json({ error: { code: 'invalid', message: 'Choose the .zip Tuff made.' } }, 411)
  const busy = { error: { code: 'conflict', message: 'An import is already running.' } }
  const facts = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [running] = await tx<{ on: boolean }[]>`select workspace_importing() as on`
    /* No larger than the plan has room for, with its words besides. */
    return { running: !!running?.on, fits: await fits(tx, ctx.workspaceId, Math.max(0, said - WORDS_ROOM)) }
  })
  if (facts.running) return c.json(busy, 409)
  const cap = IMPORT_MAX_BYTES
  if (said > cap || !facts.fits) return c.json(tooLarge, 413)
  const disk = await statfs(tmpdir()).catch(() => null)
  if (disk && disk.bavail * disk.bsize - reserved < said + DISK_KEPT) return c.json(tooLarge, 413)
  const body = c.req.raw.body
  if (!body) return c.json({ error: { code: 'invalid', message: 'Choose the .zip Tuff made.' } }, 400)
  const keys = [`ws:${ctx.workspaceId}`, `actor:${ctx.actorId}`]
  if (keys.some((k) => uploading.has(k))) return c.json(busy, 409)
  for (const k of keys) uploading.add(k)
  reserved += said

  const path = join(tmpdir(), `tuff-upload-${uuidv7()}.zip`)
  let stored: string | null = null
  try {
    let size = 0
    /* Hashed as it arrives: which archive this is, by every byte of it. */
    const hash = createHash('sha256')
    const capped = Readable.fromWeb(body as never).on('data', (chunk: Buffer) => {
      hash.update(chunk)
      size += chunk.byteLength
      if (size > Math.min(cap, said)) capped.destroy(new Error('too_large'))
    })
    try {
      await pipeline(capped, createWriteStream(path))
    } catch (e) {
      if ((e as Error).message === 'too_large') return c.json(tooLarge, 413)
      throw e
    }
    const read = await readArchive(path)
    if (typeof read === 'string') return c.json({ error: { code: 'invalid', message: troubleSaid(read) } }, 400)
    const { manifest, reader } = read
    const print = hash.digest('hex')

    /* Each project a line of the progress, and the channels outside every
       project one more — counted as the archive counts them. */
    const teams = manifest.projects.map((p) => ({
      id: p.ref,
      key: '',
      name: p.name,
      issues: p.tasks + p.posts + p.docs + p.events + p.messages,
    }))
    /* Never read here: this request is on the thread every other request
       waits for, and parsing is the worker's. A line for them if the
       archive has the entry; the worker finds it empty and calls it done. */
    if (reader.has('channels.json')) teams.push({ id: 'channels', key: 'channels', name: 'Channels', issues: 0 })
    if (!teams.length) return c.json({ error: { code: 'invalid', message: 'There’s nothing in that archive to import.' } }, 400)

    stored = (await putFile(ctx.workspaceId, path, 'application/zip')).key
    const id = uuidv7()
    await withActor(
      ctx.actorId,
      ctx.workspaceId,
      (tx) => tx`
      select tuff_import_begin(${id}, ${sealSecret(stored!)}, ${stored!}, ${tx.json(teams as never)}, ${print})`,
    )
    /* The import's row has the archive now, and removes it when it ends. */
    stored = null
    return c.json({ id }, 201)
  } finally {
    for (const k of keys) uploading.delete(k)
    reserved -= said
    await rm(path, { force: true })
    if (stored) await remove(stored).catch(() => {})
  }
})

/**
 * The press: an archive uploaded and shown starts. Only from this request,
 * which says it is the press (`confirm: true`) — never from the upload, a
 * link or anything kept in the browser.
 */
tuffImport.post('/import/tuff/:id/start', async (c) => {
  const ctx = c.get('ctx')
  const no = mayStart(ctx)
  if (no) return c.json({ error: { code: 'forbidden', message: no } }, 403)
  const id = c.req.param('id')
  const body = z.object({ confirm: z.literal(true) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success || !z.uuid().safeParse(id).success) return c.json({ error: { code: 'invalid' } }, 400)
  const out = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<{ progress: { preview?: Preview }; state: string }[]>`
      select progress, state from linear_import where id = ${id} and source = 'tuff'`
    if (!row || row.state !== 'waiting') return 'missing' as const
    /* Not before the screen could show what it adds. */
    if (!row.progress.preview) return 'reading' as const
    const [r] = await tx<{ ok: boolean }[]>`select tuff_import_start(${id}) as ok`
    return r?.ok ? (row.progress.preview ?? null) : ('busy' as const)
  })
  if (out === 'missing') return c.json({ error: { code: 'not_found' } }, 404)
  if (out === 'busy') return c.json({ error: { code: 'conflict', message: 'An import is already running.' } }, 409)
  if (out === 'reading') {
    return c.json({ error: { code: 'not_ready', message: 'The file is still being read. Try again in a moment.' } }, 409)
  }
  const meta = metaOf(c)
  await withoutActor(
    (tx) => tx`
    insert into security_event (id, workspace_id, actor_id, kind, ip, user_agent, meta)
    values (${uuidv7()}, ${ctx.workspaceId}, ${ctx.actorId}, 'workspace.import', ${meta.ip}, ${meta.userAgent},
            ${tx.json({ import_id: id, from: out?.from ?? '', projects: out?.projects.length ?? 0 } as never)})`,
  )
  return c.json({ id }, 202)
})

/** What the screen is shown of a preview: everything but the server's own notes. */
export function previewShown(p: Preview | null | undefined): Preview | null {
  if (!p) return null
  return { ...p, absent: (p.absent ?? []).map(({ on: _on, ...a }) => a), left_behind: p.left_behind ?? {}, from_slug: p.from_slug ?? '' }
}

/**
 * The person's last imports of a Tuff archive — its own door, so the
 * apps' `ImportRun` keeps the sources it decodes. The preview, with the
 * names and addresses of the archive's people, only while they still own
 * the workspace.
 */
tuffImport.get('/import/tuff', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || ctx.viaGithub || ctx.viaImport) return c.json(forbidden, 403)
  const owner = allow(ctx, 'audit.read')
  const rows = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<
      {
        id: string
        state: 'waiting' | 'running' | 'done' | 'failed'
        error: string | null
        created_at: Date
        finished_at: Date | null
        progress: Record<string, unknown> & { preview?: Preview; invited?: number }
        teams: { id: string }[]
        report: Record<string, number>
      }[]
    >`
    select id, state, error, created_at, finished_at, progress, teams, report
    from linear_import where source = 'tuff' order by created_at desc limit 5`,
  )
  return c.json({
    imports: rows.map((r) => ({
      id: r.id,
      state: r.state,
      error: r.error,
      created_at: r.created_at.toISOString(),
      finished_at: r.finished_at?.toISOString() ?? null,
      preview: owner ? previewShown(r.progress.preview) : null,
      done: r.teams.filter((t) => (r.progress[t.id] as { done?: boolean } | undefined)?.done).length,
      of: r.teams.length,
      report: r.report ?? {},
      invited: typeof r.progress.invited === 'number' ? r.progress.invited : 0,
    })),
  })
})

/* The most one press invites. */
const INVITES_A_PRESS = 100

/**
 * The press after an import: the archive's people who are not here,
 * invited to the projects they were on, with the rights they had there —
 * through the same door as any invitation (`POST /api/invites`), so the
 * plan's seats, the mail's limits and the inviter's rights hold. Once an
 * import; only from this request, which says it is the press.
 */
tuffImport.post('/import/tuff/:id/invite', async (c) => {
  const ctx = c.get('ctx')
  const no = mayStart(ctx)
  if (no) return c.json({ error: { code: 'forbidden', message: no } }, 403)
  const id = c.req.param('id')
  const body = z.object({ confirm: z.literal(true) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success || !z.uuid().safeParse(id).success) return c.json({ error: { code: 'invalid' } }, 400)
  const facts = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<{ progress: { preview?: Preview } }[]>`
      select progress from linear_import where id = ${id} and source = 'tuff' and state = 'done'`
    if (!row?.progress.preview) return null
    const [once] = await tx<{ ok: boolean }[]>`select tuff_import_invite_once(${id}) as ok`
    if (!once?.ok) return 'again' as const
    const projects = new Map(
      (
        await tx<{ id: string; imported_from: string }[]>`
        select id, imported_from from project where import_id = ${id} and deleted_at is null and archived_at is null`
      ).map((p) => [p.imported_from.split(':').at(-1)!, p.id]),
    )
    return { absent: row.progress.preview.absent ?? [], projects, here: await peopleHere(tx, ctx) }
  })
  if (!facts) return c.json({ error: { code: 'not_found' } }, 404)
  if (facts === 'again') return c.json({ error: { code: 'conflict', message: 'These people were already invited.' } }, 409)

  const { app } = await import('./routes.js')
  /* The asker's own address, as this request was judged to come from, so
     the invitations door's limits by address see the person and not this
     server: said as the edge says it, behind the origin's secret. */
  const ip = clientOf(c)
  const from = ip ? { 'x-forwarded-for': ip, 'cf-connecting-ip': ip } : {}
  let invited = 0
  let skipped = 0
  /* Made, but past what the mail may send now: not invited until they are sent again. */
  let notSent = 0
  let stop = false
  for (const [i, person] of facts.absent.entries()) {
    /* Joined since, or past what one press sends, or the door said no more. */
    if (stop || i >= INVITES_A_PRESS || facts.here.has(person.email)) {
      skipped++
      continue
    }
    const on = (person.on ?? []).flatMap((o) => (facts.projects.has(o.ref) ? [{ id: facts.projects.get(o.ref)!, rights: o.rights }] : []))
    /* One invitation carries one set of rights: the ones every project of theirs shares. */
    const rights = on.length ? on.map((o) => o.rights).reduce((a, b) => a.filter((r) => b.includes(r))) : []
    const r = await app.request('/api/invites', {
      method: 'POST',
      headers: {
        ...fromInside(),
        ...from,
        'content-type': 'application/json',
        authorization: c.req.header('authorization') ?? '',
        cookie: c.req.header('cookie') ?? '',
      },
      body: JSON.stringify({ role: 'member', email: person.email, project_ids: on.map((o) => o.id), rights }),
    })
    if (r.ok) {
      const made = (await r.json().catch(() => ({}))) as { mailed?: boolean; token?: string }
      if (made.mailed) invited++
      else {
        notSent++
        /* No link back means the letter's limit was reached, and the rest
           would not be sent either; a link back is a server with no mail,
           where every invitation is handed over from the Members screen. */
        if (!made.token) stop = true
      }
    } else {
      skipped++
      /* The plan is full, or the mail's limit is reached: the rest would be refused too. */
      if (r.status === 413 || r.status === 429 || r.status === 403) stop = true
    }
  }
  await withActor(ctx.actorId, ctx.workspaceId, (tx) => tx`select tuff_import_invited(${id}, ${invited})`)
  return c.json({ invited, skipped, not_sent: notSent })
})

/* ------------------------------------------------- the worker's own doors */

type It = { ctx: AuthContext; id: string; print: string }

/** The Tuff import a token speaks for, if it is one, still running, and the owner's — with which archive it is. */
async function theImport(c: { get: (k: 'ctx') => AuthContext }): Promise<It | null> {
  const ctx = c.get('ctx')
  if (!ctx.viaImport || !allow(ctx, 'audit.read')) return null
  const [row] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ archive_print: string | null }[]>`
    select archive_print from linear_import where id = ${ctx.viaImport!} and state = 'running' and source = 'tuff'`,
  )
  return row?.archive_print ? { ctx, id: ctx.viaImport, print: row.archive_print } : null
}

/** A project the import made, or nothing. */
async function itsProject(tx: Tx, importId: string, projectId: string): Promise<string | null> {
  const [p] = await tx<{ id: string }[]>`
    select id from project where id = ${projectId} and import_id = ${importId} and deleted_at is null`
  return p?.id ?? null
}

/** A room an import of this archive made: in a project this import holds, or outside every project. */
async function itsRoom(tx: Tx, it: It, roomId: string): Promise<{ id: string; project_id: string | null } | null> {
  const [r] = await tx<{ id: string; project_id: string | null; import_id: string | null; ours: boolean }[]>`
    select cv.id, cv.project_id, p.import_id,
           exists (select 1 from import_origin o where o.kind = 'conversation' and o.object_id = cv.id
                     and starts_with(o.origin, ${`tuff:${it.print}:`})) as ours
    from conversation cv left join project p on p.id = cv.project_id
    where cv.id = ${roomId} and cv.deleted_at is null`
  if (!r?.ours) return null
  if (r.project_id && r.import_id !== it.id) return null
  return { id: r.id, project_id: r.project_id }
}

/** What an import of this archive made of its rows, by their refs. */
async function origins(tx: Tx, print: string, kind: string, refs: string[]): Promise<Map<string, string>> {
  if (!refs.length) return new Map()
  const at = `tuff:${print}:`
  const rows = await tx<{ origin: string; object_id: string }[]>`
    select origin, object_id from import_origin where kind = ${kind} and origin = any(${refs.map((r) => `${at}${r}`)}::text[])`
  return new Map(rows.map((r) => [r.origin.slice(at.length), r.object_id]))
}
const remember = (tx: Tx, ctx: AuthContext, print: string, kind: string, ref: string, id: string) =>
  tx`insert into import_origin (workspace_id, origin, kind, object_id) values (${ctx.workspaceId}, ${`tuff:${print}:${ref}`}, ${kind}, ${id})
     on conflict do nothing`

/** The workspace's people by email — only its own, through the one function that reads a colleague's address. */
async function peopleHere(tx: Tx, ctx: AuthContext): Promise<Map<string, string>> {
  const people = new Map<string, string>()
  for (const r of await tx<{ actor_id: string; email: string | null }[]>`
    select m.actor_id, card.email::text as email
    from membership m left join lateral colleague_card(m.actor_id) card on true
    where m.workspace_id = ${ctx.workspaceId} and m.deleted_at is null and m.joined_at is not null`) {
    if (r.email) people.set(r.email.toLowerCase(), r.actor_id)
  }
  return people
}

/* A label's name as the REST door takes one (`labels.ts`): trimmed, forty letters at most. */
const labelName = (s: string): string => {
  let out = ''
  for (const ch of s.trim()) {
    if (out.length + ch.length > 40) break
    out += ch
  }
  return out.trim()
}

/* A document's words, held under what its shared state may weigh (`coedit.ts`, `STATE_MOST`). */
const DOC_MOST = 4 * 1024 * 1024

type Node = { type?: unknown; attrs?: Record<string, unknown>; content?: unknown; text?: unknown; marks?: unknown }
const UUID_LIKE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/* A node's attributes without anything that names a row: `id`, `fileId`,
   `taskId`, `project_id`, or any value shaped as an id. */
function withoutIds(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') return UUID_LIKE.test(value) ? undefined : value
  if (!value || typeof value !== 'object' || depth > 8) return typeof value === 'object' ? undefined : value
  if (Array.isArray(value)) return value.map((v) => withoutIds(v, depth + 1)).filter((v) => v !== undefined)
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value)) {
    if (/(^id$|Id$|_id$)/.test(k)) continue
    const kept = withoutIds(v, depth + 1)
    if (kept !== undefined) out[k] = kept
  }
  return out
}
const attrsOf = (attrs: unknown): Record<string, unknown> | undefined =>
  attrs && typeof attrs === 'object' && !Array.isArray(attrs) ? (withoutIds(attrs) as Record<string, unknown>) : undefined
/* A mark as the editor keeps one: its type and its attributes, nothing else. */
const markOf = (m: unknown): Node | null => {
  if (!m || typeof m !== 'object' || typeof (m as Node).type !== 'string') return null
  const attrs = attrsOf((m as Node).attrs)
  return { type: (m as Node).type, ...(attrs ? { attrs } : {}) }
}
const text = (t: string): Node => ({ type: 'text', text: t })
const paragraph = (t: string, italic = false): Node => ({
  type: 'paragraph',
  content: [italic ? { ...text(t), marks: [{ type: 'italic' }] } : text(t)],
})

/**
 * A body from an archive, made safe to keep here. A picture names a file
 * only if this import brought it into the same place; a mention names
 * somebody only if their email is somebody's here — anybody else is their
 * name as words. A body too large or too deep is said, not kept.
 */
async function bodyOf(
  tx: Tx,
  print: string,
  where: { projectId: string | null; roomId: string | null },
  people: Map<string, string>,
  body: Record<string, unknown> | null,
  most: number,
  first?: string | null,
): Promise<Record<string, unknown> | null> {
  const files = new Map<string, Record<string, unknown> | null>()
  const wanted = new Set<string>()
  const walk = (n: unknown, depth: number) => {
    if (!n || typeof n !== 'object' || depth > 64) return
    const node = n as Node
    if (node.type === 'attachment' && typeof node.attrs?.fileId === 'string') wanted.add(node.attrs.fileId)
    if (Array.isArray(node.content)) for (const k of node.content) walk(k, depth + 1)
  }
  walk(body, 0)
  if (wanted.size) {
    const made = await origins(
      tx,
      print,
      'file',
      [...wanted].filter((r) => z.uuid().safeParse(r).success),
    )
    const ids = [...made.values()]
    const rows = ids.length
      ? await tx<
          {
            id: string
            name: string
            content_type: string | null
            size_bytes: string | null
            pixel_width: number | null
            pixel_height: number | null
            project_id: string | null
            conversation_id: string | null
          }[]
        >`
        select id, name, content_type, size_bytes, pixel_width, pixel_height, project_id, conversation_id
        from file where id = any(${ids}::uuid[]) and deleted_at is null`
      : []
    const byId = new Map(rows.map((r) => [r.id, r]))
    for (const [ref, id] of made) {
      const f = byId.get(id)
      /* In the same place, or not at all: a project's file in its project,
         a room's outside every project in that room. */
      const here = f && (where.projectId ? f.project_id === where.projectId : f.conversation_id === where.roomId && !f.project_id)
      files.set(
        ref,
        here
          ? {
              fileId: f.id,
              name: f.name,
              kind: f.content_type?.startsWith('image/') ? 'image' : 'file',
              size: f.size_bytes === null ? null : Number(f.size_bytes),
              pixelWidth: f.pixel_width,
              pixelHeight: f.pixel_height,
            }
          : null,
      )
    }
  }
  const redo = (n: unknown, depth: number): Node | null => {
    if (!n || typeof n !== 'object' || Array.isArray(n)) return null
    const node = n as Node
    if (depth > 64) return null
    if (node.type === 'attachment') {
      const ref = typeof node.attrs?.fileId === 'string' ? node.attrs.fileId : ''
      const kept = files.get(ref)
      if (kept) return { type: 'attachment', attrs: kept }
      const name = typeof node.attrs?.name === 'string' ? node.attrs.name.slice(0, 300) : 'a file'
      return paragraph(`(${name} wasn’t brought.)`)
    }
    if (node.type === 'mention') {
      const email = typeof node.attrs?.email === 'string' ? node.attrs.email.toLowerCase() : ''
      const label = typeof node.attrs?.label === 'string' ? node.attrs.label.slice(0, 200) : ''
      const id = email ? people.get(email) : undefined
      return id ? { type: 'mention', attrs: { id, label } } : text(`@${label || 'someone'}`)
    }
    /* Any other node keeps its words and shape — its type, attributes,
       text, marks and content, and no other key — and loses whatever names
       a row, at any depth of its attributes: an id there is somebody's or
       something's on another server, and nothing here may be pointed at by
       an archive. */
    if (typeof node.type !== 'string') return null
    const out: Node = { type: node.type }
    const attrs = attrsOf(node.attrs)
    if (attrs) out.attrs = attrs
    if (typeof node.text === 'string') out.text = node.text
    if (Array.isArray(node.marks)) out.marks = node.marks.map(markOf).filter((m): m is Node => m !== null)
    if (Array.isArray(node.content)) out.content = node.content.map((k) => redo(k, depth + 1)).filter((k): k is Node => k !== null)
    return out
  }
  let doc = body ? (redo(body, 0) as Record<string, unknown> | null) : null
  /* Measured once it is no deeper than it may be, and held to what the
     REST doors hold the same body to (`BODY_MOST`). */
  if (doc && Buffer.byteLength(JSON.stringify(doc)) > most) doc = { type: 'doc', content: [paragraph('(Too long to bring.)')] }
  if (first) {
    const content = Array.isArray(doc?.content) ? (doc.content as unknown[]) : []
    doc = { ...(doc ?? { type: 'doc' }), type: 'doc', content: [paragraph(first, true), ...content] }
  }
  /* Every road in cleans a task chip's line (`body.ts`). */
  return doc ? cleanChips(doc) : doc
}

/* A moment, or a day, that the database will take, and never one to come. */
const when = (s: string | null | undefined) => {
  const d = s ? new Date(s) : null
  if (!d || Number.isNaN(d.getTime()) || d.getUTCFullYear() < 1970) return null
  /* A few seconds back from now: the database's clock is asked whether a
     line was said yet, and this machine's may be ahead of it. */
  const now = new Date(Date.now() - 5_000)
  return d > now ? now : d
}
const day = (s: string | null | undefined) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null)

/** "Written by …", unless it was the person importing. */
function byLine(author: z.infer<typeof Comment>['author'], me: string | null): string | null {
  if (!author?.name && !author?.email) return null
  if (author.email && me && author.email.toLowerCase() === me) return null
  return `Written by ${(author.name ?? author.email ?? '').slice(0, 200)}.`
}
const saidAs = (author: z.infer<typeof Comment>['author']) => (author?.name ?? author?.email ?? 'Someone').slice(0, 200)

async function myEmail(tx: Tx, ctx: AuthContext): Promise<string | null> {
  const [r] = await tx<{ email: string | null }[]>`select email::text from colleague_card(${ctx.actorId})`
  return r?.email?.toLowerCase() ?? null
}

/** A thing's comments, each the importer's row under its writer's name. */
async function writeComments(
  tx: Tx,
  ctx: AuthContext,
  print: string,
  where: { projectId: string },
  people: Map<string, string>,
  kind: 'task' | 'post' | 'file',
  objectId: string,
  comments: z.infer<typeof Comment>[],
): Promise<number> {
  const ids = new Map<string, string>()
  let n = 0
  for (const cm of comments) {
    const body = await bodyOf(tx, print, { projectId: where.projectId, roomId: null }, people, cm.body, BODY_MOST.said)
    if (!body) continue
    const id = uuidv7()
    const parent = cm.parent ? (ids.get(cm.parent) ?? null) : null
    await tx`
      insert into comment (id, workspace_id, project_id, object_type, object_id, author_id, body, origin, said_as, created_at,
                           parent_id, resolved_at, resolved_by)
      values (${id}, ${ctx.workspaceId}, ${where.projectId}, ${kind}::object_kind, ${objectId}, ${ctx.actorId},
              ${tx.json(body as never)}, 'import', ${saidAs(cm.author)}, ${when(cm.created_at) ?? new Date()}, ${parent},
              ${cm.resolved && !parent ? new Date() : null}, ${cm.resolved && !parent ? ctx.actorId : null})`
    ids.set(cm.ref, id)
    n++
  }
  return n
}

/* A project's own order of its tools, as the database takes it: the five, each once. */
const TOOL_ORDER = z
  .array(z.enum(['tasks', 'messages', 'calendar', 'files', 'posts']))
  .length(5)
  .refine((a) => new Set(a).size === 5)

/** Added to the import's report as it goes — what came, and what did not and why. */
const tally = (tx: Tx, importId: string, add: Record<string, number>) => {
  const kept = Object.fromEntries(Object.entries(add).filter(([, n]) => n > 0))
  return Object.keys(kept).length ? tx`select import_report_add(${importId}, ${tx.json(kept as never)})` : Promise.resolve()
}

/*
 * A thing's number in its project as the archive gave it, when it is free
 * there; otherwise the next one. An announcement, a file and an event share
 * the project's counter and are unique only each in its own table, so the
 * number is asked across all three first (`tuff_import_number_taken`), and
 * the counter moved past it at once: the next one the database gives, to a
 * row of any of the three, is then never one an archive already used. Under
 * a savepoint, so a number somebody took meanwhile only costs the row its
 * number.
 */
async function sharedNumberFree(tx: Tx, it: It, projectId: string, number: number): Promise<boolean> {
  const [r] = await tx<{ taken: boolean }[]>`select tuff_import_number_taken(${it.id}, ${projectId}, ${number}) as taken`
  return r?.taken === false
}
async function numbered<T>(
  tx: Tx,
  it: It,
  projectId: string,
  number: number | null,
  write: (sp: Tx, n: number | null) => Promise<T>,
): Promise<{ out: T; kept: boolean }> {
  if (number !== null && (await sharedNumberFree(tx, it, projectId, number))) {
    try {
      const out = (await tx.savepoint((sp) => write(sp as unknown as Tx, number))) as T
      await tx`update project set seq = greatest(seq, ${number}) where id = ${projectId}`
      return { out, kept: true }
    } catch (e) {
      if ((e as { code?: string }).code !== '23505') throw e
    }
  }
  return { out: await write(tx, null), kept: number === null }
}

/* A list's mark and colour, a label's colour, a project's mark: what the
   REST API takes, or none — never a word the screens cannot draw. */
const ok = <T>(shape: { safeParse: (v: unknown) => { success: boolean; data?: T } }, v: unknown): T | null => {
  const r = shape.safeParse(v)
  return r.success ? (r.data as T) : null
}

/**
 * A project of the archive, made whole once, in one transaction: its lists,
 * sprints, labels, people and rooms. A later turn — or a later import of
 * the same archive, the one whose manifest has the same print — takes it up
 * and is answered with what is there; it adds nobody, changes nobody's
 * rights and does not bring an archived project back. A project another
 * archive names by the same id is not this one: it is made anew.
 */
tuffImport.post('/import/tuff/project', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ project: Project }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const p = body.data.project
  const from = `tuff:${it.print}:${p.ref}`
  const out = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [had] = await tx<{ id: string; import_id: string | null }[]>`
      select id, import_id from project where imported_from = ${from} and deleted_at is null
      order by (import_id = ${it.id}) desc, created_at desc limit 1`
    if (had) {
      if (had.import_id !== it.id) {
        const [running] = await tx<{ on: boolean }[]>`select project_importing(${had.id}) as on`
        if (running?.on) return null
        await tx`update project set import_id = ${it.id} where id = ${had.id}`
      }
      const kinds = async (kind: string, refs: string[]) => Object.fromEntries(await origins(tx, it.print, kind, refs))
      return {
        project_id: had.id,
        lists: await kinds(
          'list',
          p.lists.map((l) => l.ref),
        ),
        cycles: await kinds(
          'cycle',
          p.cycles.map((cy) => cy.ref),
        ),
        channels: await kinds(
          'conversation',
          p.channels.map((r) => r.ref),
        ),
      }
    }

    const projectId = uuidv7()
    const tools = p.tools.length ? p.tools : ['posts', 'tasks', 'files', 'messages']
    const markIcon = ok<string>(MarkIcon, p.mark_icon)
    const markTint = ok<number>(MarkTint, p.mark_tint)
    const order = p.tool_order && TOOL_ORDER.safeParse(p.tool_order).success ? p.tool_order : null
    const weekend = [...new Set(p.weekend)].filter((d) => d >= 1 && d <= 7).sort()
    const insert = (slug: string | null, key: string | null, sp: Tx = tx) => sp`
      insert into project (id, workspace_id, name, description, tools, key, slug, mark_icon, mark_tint, import_id, imported_from,
                           tool_order, calendar, home, several_assignees, week_starts, weekend)
      values (${projectId}, ${ctx.workspaceId}, ${p.name}, ${p.description}, ${tools}::tool_kind[], ${key}, ${slug},
              ${markIcon}, ${markTint}, ${it.id}, ${from}, ${order}::text[], ${p.calendar}, ${p.home}, ${p.several_assignees},
              ${p.week_starts}, ${weekend.length < 7 ? weekend : [6, 7]}::smallint[])`
    /* Its address and its key when they are free — the address first, it is
       what a link carries. The database sees every project, this person may
       not: asked by trying, under a savepoint. */
    const wantKey = p.key?.toUpperCase() ?? ''
    const key = /^[A-Z]{1,3}[0-9]*$/.test(wantKey) ? wantKey : null
    const slug = slugOf(p.slug)
    const tries = [
      [slug, key],
      [slug, null],
      [null, key],
    ].filter(([sl, k], i, all) => (sl ?? k) !== null && all.findIndex(([a, b]) => a === sl && b === k) === i)
    let made = false
    for (const [sl, k] of tries) {
      try {
        await tx.savepoint((sp) => insert(sl ?? null, k ?? null, sp as unknown as Tx))
        made = true
        break
      } catch {
        // taken, or not an address here
      }
    }
    if (!made) await insert(null, null)
    await tx`
      insert into project_member (id, workspace_id, project_id, actor_id, added_by)
      values (${uuidv7()}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${ctx.actorId})`
    await remember(tx, ctx, it.print, 'project', p.ref, projectId)
    await record(tx, ctx, 'project.create', { projectId, objectType: 'project', objectId: projectId })
    await tally(tx, it.id, { projects: 1 })

    const lists = new Map<string, string>()
    const [{ last } = { last: null }] = await tx<{ last: string | null }[]>`
      select max(sort_key) as last from task_list where project_id = ${projectId} and deleted_at is null`
    let at = last
    let intake = (await tx`select 1 from task_list where project_id = ${projectId} and intake and deleted_at is null`).length > 0
    for (const l of p.lists) {
      if (lists.has(l.ref)) continue
      const id = uuidv7()
      at = generateKeyBetween(at, null)
      const isIntake = l.intake && !intake
      intake ||= isIntake
      await tx`
        insert into task_list (id, workspace_id, project_id, author_id, name, sort_key, icon, color, finishes, intake, narrow)
        values (${id}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${l.name}, ${at},
                ${ok<string>(ListIcon, l.icon)}, ${ok<string>(ListColor, l.color)}, ${l.finishes}, ${isIntake}, ${l.narrow})`
      await remember(tx, ctx, it.print, 'list', l.ref, id)
      lists.set(l.ref, id)
    }
    const cycles = new Map<string, string>()
    for (const cy of p.cycles) {
      if (cycles.has(cy.ref) || !day(cy.starts_on) || !day(cy.ends_on) || cy.ends_on < cy.starts_on) continue
      const id = uuidv7()
      await tx`
        insert into cycle (id, workspace_id, project_id, author_id, name, starts_on, ends_on)
        values (${id}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${cy.name || 'Sprint'}, ${cy.starts_on}::date, ${cy.ends_on}::date)`
      await remember(tx, ctx, it.print, 'cycle', cy.ref, id)
      cycles.set(cy.ref, id)
    }
    /* The labels a new project starts with stay only if the archive's project still had them. */
    const named = new Set(p.labels.map((l) => l.name.toLowerCase()))
    await tx`update label set deleted_at = now()
             where project_id = ${projectId} and deleted_at is null and not (lower(name::text) = any(${[...named]}::text[]))`
    const have = new Set(
      (
        await tx<{ name: string }[]>`select lower(name::text) as name from label where project_id = ${projectId} and deleted_at is null`
      ).map((l) => l.name),
    )
    for (const l of p.labels) {
      /* As the REST door takes a label: its name to forty letters, and no more than a project holds. */
      const name = labelName(l.name)
      if (!name || have.has(name.toLowerCase()) || have.size >= LABELS_A_PROJECT) continue
      have.add(name.toLowerCase())
      await tx`insert into label (id, workspace_id, project_id, name, color)
               values (${uuidv7()}, ${ctx.workspaceId}, ${projectId}, ${name}, ${ok<string>(LabelColour, l.color)})`
    }

    /* Its people, matched by email, with the rights the screen showed
       before the press (`previewOf`). Only now, on a project just made. */
    const people = await peopleHere(tx, ctx)
    const onProject = new Set([ctx.actorId])
    for (const m of p.members) {
      const actor = people.get(m.email.toLowerCase())
      if (!actor || onProject.has(actor)) continue
      onProject.add(actor)
      const rights = m.rights.filter((r) => Right.safeParse(r).success)
      await tx`
        insert into project_member (id, workspace_id, project_id, actor_id, added_by, rights)
        values (${uuidv7()}, ${ctx.workspaceId}, ${projectId}, ${actor}, ${ctx.actorId}, ${rights})`
    }

    const rooms = new Map<string, string>()
    for (const r of p.channels) {
      if (rooms.has(r.ref)) continue
      const id = uuidv7()
      await tx`
        insert into conversation (id, workspace_id, project_id, name, created_by, chosen)
        values (${id}, ${ctx.workspaceId}, ${projectId}, ${r.name ?? 'main'}, ${ctx.actorId}, ${r.chosen.length > 0})`
      if (r.chosen.length) await choose(tx, ctx, id, r.chosen, people, projectId)
      await remember(tx, ctx, it.print, 'conversation', r.ref, id)
      rooms.set(r.ref, id)
    }
    /* A project's chat always has a room. */
    const [anyRoom] = await tx`select 1 from conversation where project_id = ${projectId} and deleted_at is null limit 1`
    if (!anyRoom) {
      await tx`insert into conversation (id, workspace_id, project_id, name) values (${uuidv7()}, ${ctx.workspaceId}, ${projectId}, 'main')`
    }
    return {
      project_id: projectId,
      lists: Object.fromEntries(lists),
      cycles: Object.fromEntries(cycles),
      channels: Object.fromEntries(rooms),
    }
  })
  if (!out) return c.json({ error: { code: 'conflict', message: 'An import is already running.' } }, 409)
  return c.json(out)
})

/**
 * A room's chosen people, kept chosen: whoever of them is here — on the
 * project, for a project's room — and the importer, never everybody.
 */
async function choose(tx: Tx, ctx: AuthContext, roomId: string, chosen: string[], people: Map<string, string>, projectId: string | null) {
  const onProject = projectId
    ? new Set(
        (await tx<{ actor_id: string }[]>`select actor_id from project_member where project_id = ${projectId} and deleted_at is null`).map(
          (r) => r.actor_id,
        ),
      )
    : null
  const keep = new Set([ctx.actorId])
  for (const e of chosen) {
    const a = people.get(e.toLowerCase())
    if (a && (!onProject || onProject.has(a))) keep.add(a)
  }
  await tx`
    insert into conversation_member (id, workspace_id, conversation_id, actor_id, joined_at)
    select gen_random_uuid(), ${ctx.workspaceId}, ${roomId}, a, now() from unnest(${[...keep]}::uuid[]) a`
}

/** A channel outside every project, made once. */
tuffImport.post('/import/tuff/channel', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ channel: Channels.element }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const r = body.data.channel
  const id = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const known = (await origins(tx, it.print, 'conversation', [r.ref])).get(r.ref)
    if (known) return known
    const id = uuidv7()
    await tx`
      insert into conversation (id, workspace_id, project_id, name, channel, created_by)
      values (${id}, ${ctx.workspaceId}, null, ${r.name ?? 'general'}, true, ${ctx.actorId})`
    /* Outside a project the membership is the access rule: its chosen
       people here and the importer, or the importer alone. */
    await choose(tx, ctx, id, r.chosen, await peopleHere(tx, ctx), null)
    await remember(tx, ctx, it.print, 'conversation', r.ref, id)
    return id
  })
  return c.json({ conversation_id: id })
})

/** Which of these rows this import already brought, so the worker sends nothing for them — not their files either. */
tuffImport.post('/import/tuff/have', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z
    .object({ kind: z.enum(['task', 'post', 'file', 'message', 'event']), refs: z.array(z.uuid()).max(1000) })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  /* With what each became here: only rows this import of this archive made, the importer's own. */
  const made = await withActor(ctx.actorId, ctx.workspaceId, (tx) => origins(tx, it.print, body.data.kind, body.data.refs))
  return c.json({ have: [...made.keys()], ids: Object.fromEntries(made) })
})

/**
 * A page of a project's tasks, with the numbers they had. One already
 * brought, or whose number is taken, is left as it is.
 */
tuffImport.post('/import/tuff/tasks', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ project_id: z.uuid(), tasks: z.array(Task).max(200) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const written = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = await itsProject(tx, it.id, body.data.project_id)
    if (!projectId) return null
    const tasks = body.data.tasks
    const people = await peopleHere(tx, ctx)
    const me = await myEmail(tx, ctx)
    const done = await origins(
      tx,
      it.print,
      'task',
      tasks.map((t) => t.ref),
    )
    const lists = await origins(
      tx,
      it.print,
      'list',
      tasks.flatMap((t) => (t.list ? [t.list] : [])),
    )
    const cycles = await origins(
      tx,
      it.print,
      'cycle',
      tasks.flatMap((t) => (t.cycle ? [t.cycle] : [])),
    )
    const labels = new Map(
      (
        await tx<{ id: string; name: string }[]>`select id, name::text from label where project_id = ${projectId} and deleted_at is null`
      ).map((l) => [l.name.toLowerCase(), l.id]),
    )
    const onProject = new Set(
      (await tx<{ actor_id: string }[]>`select actor_id from project_member where project_id = ${projectId} and deleted_at is null`).map(
        (r) => r.actor_id,
      ),
    )
    /* Somebody taken off the project is not put back by a task assigned to them. */
    const takenOff = new Set(
      (
        await tx<{ actor_id: string }[]>`
        select actor_id from project_member where project_id = ${projectId} and deleted_at is not null`
      ).map((r) => r.actor_id),
    )
    const [{ last } = { last: null }] = await tx<
      { last: string | null }[]
    >`select max(sort_key) as last from task where project_id = ${projectId}`
    const [{ several } = { several: false }] = await tx<{ several: boolean }[]>`
      select several_assignees as several from project where id = ${projectId}`
    let sortKey = last
    let top = 0
    let n = 0
    let comments = 0
    let taken = 0
    for (const t of tasks) {
      if (done.has(t.ref)) continue
      let number = t.number
      if (number !== null) {
        const [there] = await tx`select 1 from task where project_id = ${projectId} and number = ${number}`
        if (there) {
          number = null
          taken++
        }
      }
      if (number === null) {
        const [seq] = await tx<
          { task_seq: number }[]
        >`update project set task_seq = task_seq + 1 where id = ${projectId} returning task_seq`
        number = seq!.task_seq
      }
      top = Math.max(top, number)
      /* Assigned to whoever of them is here, and put on the project to be;
         one of them where a task has one person. */
      const assignees: string[] = []
      const elsewhere: string[] = []
      for (const [i, e] of t.assignees.entries()) {
        const a = people.get(e.toLowerCase())
        if (!a) {
          elsewhere.push((t.assignee_names[i] ?? e).slice(0, 200))
          continue
        }
        if (assignees.includes(a) || (takenOff.has(a) && !onProject.has(a)) || (!several && assignees.length)) continue
        assignees.push(a)
        if (!onProject.has(a)) {
          onProject.add(a)
          await tx`
            insert into project_member (id, workspace_id, project_id, actor_id, added_by)
            values (${uuidv7()}, ${ctx.workspaceId}, ${projectId}, ${a}, ${ctx.actorId})`
        }
      }
      /* Whoever it was assigned to who is not here is said in its first line. */
      const first = [byLine(t.author, me), elsewhere.length ? `Assigned to ${elsewhere.join(', ')} in the archive.` : null]
        .filter(Boolean)
        .join(' ')
      const doc = await bodyOf(tx, it.print, { projectId, roomId: null }, people, t.body, BODY_MOST.page, first || null)
      const id = uuidv7()
      sortKey = generateKeyBetween(sortKey, null)
      const due = day(t.due_on)
      const starts = day(t.starts_on)
      await tx`
        insert into task (id, workspace_id, project_id, author_id, list_id, title, body, number, priority,
                          due_on, starts_on, starts_at, ends_at, assignee_ids, cycle_id, sort_key, created_at, completed_at)
        values (${id}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${t.list ? (lists.get(t.list) ?? null) : null},
                ${t.title.slice(0, 300)}, ${doc ? tx.json(doc as never) : null}, ${number},
                ${t.priority}::task_priority, ${due}, ${starts && (!due || starts <= due) ? starts : null},
                ${when(t.starts_at)}, ${when(t.ends_at)},
                ${assignees}::uuid[], ${t.cycle ? (cycles.get(t.cycle) ?? null) : null}, ${sortKey},
                ${when(t.created_at) ?? new Date()}, ${when(t.completed_at)})`
      await remember(tx, ctx, it.print, 'task', t.ref, id)
      done.set(t.ref, id)
      for (const said of t.labels) {
        const name = labelName(said)
        if (!name) continue
        let label = labels.get(name.toLowerCase())
        if (!label) {
          /* A project holds as many as the REST door lets it, no more. */
          if (labels.size >= LABELS_A_PROJECT) continue
          label = uuidv7()
          await tx`insert into label (id, workspace_id, project_id, name) values (${label}, ${ctx.workspaceId}, ${projectId}, ${name})`
          labels.set(name.toLowerCase(), label)
        }
        await tx`
          insert into task_label (id, workspace_id, task_id, label_id) values (${uuidv7()}, ${ctx.workspaceId}, ${id}, ${label})
          on conflict do nothing`
      }
      comments += await writeComments(tx, ctx, it.print, { projectId }, people, 'task', id, t.comments)
      n++
    }
    /* The next task made here comes after the highest number brought. */
    await tx`update project set task_seq = greatest(task_seq, ${top}) where id = ${projectId}`
    await tally(tx, it.id, { tasks: n, comments, numbers_taken: taken })
    return n
  })
  if (written === null) return c.json(forbidden, 403)
  return c.json({ written })
})

/** Its parts find their tasks, now that both are here — one level deep, as a part is here. */
tuffImport.post('/import/tuff/parents', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z
    .object({ project_id: z.uuid(), pairs: z.array(z.object({ ref: z.uuid(), parent: z.uuid() })).max(1000) })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const linked = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = await itsProject(tx, it.id, body.data.project_id)
    if (!projectId) return null
    const made = await origins(
      tx,
      it.print,
      'task',
      body.data.pairs.flatMap((p) => [p.ref, p.parent]),
    )
    let n = 0
    for (const p of body.data.pairs) {
      const child = made.get(p.ref)
      const parent = made.get(p.parent)
      if (!child || !parent || child === parent) continue
      const r = await tx`
        update task t set parent_id = ${parent}
        where t.id = ${child} and t.project_id = ${projectId} and t.parent_id is null
          and exists (select 1 from task p where p.id = ${parent} and p.project_id = ${projectId} and p.parent_id is null)
          and not exists (select 1 from task k where k.parent_id = t.id)`
      n += r.count
    }
    return n
  })
  if (linked === null) return c.json(forbidden, 403)
  return c.json({ linked })
})

/** A page of a project's announcements. */
tuffImport.post('/import/tuff/posts', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ project_id: z.uuid(), posts: z.array(Post).max(200) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const written = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = await itsProject(tx, it.id, body.data.project_id)
    if (!projectId) return null
    const people = await peopleHere(tx, ctx)
    const me = await myEmail(tx, ctx)
    const done = await origins(
      tx,
      it.print,
      'post',
      body.data.posts.map((p) => p.ref),
    )
    let n = 0
    let comments = 0
    let taken = 0
    let top = 0
    let drafts = 0
    for (const p of body.data.posts) {
      if (done.has(p.ref)) continue
      /* A draft is made by its author in person, never through a tool —
         an import included (`via_tool()`, migration 320): counted, not brought. */
      if (p.draft) {
        drafts++
        continue
      }
      const doc = await bodyOf(tx, it.print, { projectId, roomId: null }, people, p.body, BODY_MOST.page, byLine(p.author, me))
      const id = uuidv7()
      const { out: number, kept } = await numbered(tx, it, projectId, p.number, async (sp, number) => {
        const [r] = await sp<{ number: number }[]>`
          insert into post (id, workspace_id, project_id, author_id, title, body, published_at, created_at, number, audience)
          values (${id}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${p.title.slice(0, 300)},
                  ${tx.json((doc ?? {}) as never)}, ${when(p.published_at)}, ${when(p.created_at) ?? new Date()}, ${number}, 'project')
          returning number`
        return r!.number
      })
      if (!kept) taken++
      top = Math.max(top, number)
      await remember(tx, ctx, it.print, 'post', p.ref, id)
      done.set(p.ref, id)
      comments += await writeComments(tx, ctx, it.print, { projectId }, people, 'post', id, p.comments)
      n++
    }
    await tx`update project set seq = greatest(seq, ${top}) where id = ${projectId}`
    await tally(tx, it.id, { posts: n, comments, numbers_taken: taken, drafts_left: drafts })
    return n
  })
  if (written === null) return c.json(forbidden, 403)
  return c.json({ written })
})

/** A document's earlier versions, oldest first, as the archive kept them — nobody named on them. */
async function writeVersions(
  tx: Tx,
  ctx: AuthContext,
  print: string,
  projectId: string,
  people: Map<string, string>,
  fileId: string,
  versions: z.infer<typeof Doc>['versions'],
): Promise<void> {
  if (!versions.length) return
  /* The policy keeps versions only of a document the request may change (`file_version_keep`). */
  await tx`select set_config('app.may_edit_file', ${fileId}, true)`
  for (const v of versions) {
    const body = await bodyOf(tx, print, { projectId, roomId: null }, people, v.body, DOC_MOST)
    if (!body) continue
    await tx`
      insert into file_version (workspace_id, id, file_id, version, body, contributors, created_at)
      values (${ctx.workspaceId}, ${uuidv7()}, ${fileId}, ${v.version}, ${tx.json(body as never)}, '{}'::uuid[],
              ${when(v.created_at) ?? new Date()})`
  }
  await tx`select set_config('app.may_edit_file', '', true)`
}

/** A document kept to chosen people: whoever of them is here and on its project, and nobody else. */
async function writeChosen(tx: Tx, ctx: AuthContext, people: Map<string, string>, fileId: string, d: z.infer<typeof Doc>): Promise<void> {
  const ids = (emails: string[]) => [...new Set(emails.flatMap((e) => people.get(e.toLowerCase()) ?? []))]
  if (d.audience === 'chosen') {
    await tx`
      insert into file_reader (workspace_id, file_id, actor_id)
      select ${ctx.workspaceId}, ${fileId}, x from unnest(${ids(d.readers)}::uuid[]) x
      where chosen_may_be(${fileId}, x)
      on conflict do nothing`
  }
  if (d.editors === 'chosen') {
    await tx`
      insert into file_editor (workspace_id, file_id, actor_id)
      select ${ctx.workspaceId}, ${fileId}, x from unnest(${ids(d.editor_emails)}::uuid[]) x
      where chosen_may_be(${fileId}, x)
        and (${d.audience} = 'project' or x = ${ctx.actorId} or exists (
          select 1 from file_reader r where r.file_id = ${fileId} and r.actor_id = x))
      on conflict do nothing`
  }
}

/**
 * A page of Docs: a folder, a document's words, a link, an upload already
 * sent through the uploads door (`file_id`), or one whose bytes did not
 * come — kept as a document that says so, with its comments. A document
 * kept to some people that holds files is made first without its words
 * (`later`), its files are sent into it, and then its words, versions and
 * comments come (`fill`), so its pictures are its own from the first byte.
 */
const DocIn = Doc.extend({
  file_id: z.uuid().nullable().optional(),
  missing: z.enum(['left_out', 'no_room']).nullable().optional(),
  later: z.boolean().optional(),
  fill: z.boolean().optional(),
})
tuffImport.post('/import/tuff/docs', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ project_id: z.uuid().nullable(), docs: z.array(DocIn).max(200) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const written = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = body.data.project_id ? await itsProject(tx, it.id, body.data.project_id) : null
    if (body.data.project_id && !projectId) return null
    const people = await peopleHere(tx, ctx)
    const me = await myEmail(tx, ctx)
    const done = await origins(
      tx,
      it.print,
      'file',
      body.data.docs.map((d) => d.ref),
    )
    const rooms = await origins(
      tx,
      it.print,
      'conversation',
      body.data.docs.flatMap((d) => (d.channel ? [d.channel] : [])),
    )
    let n = 0
    const add = { documents: 0, files: 0, folders: 0, comments: 0, numbers_taken: 0, files_big: 0, files_left_out: 0 }
    let top = 0
    for (const d of body.data.docs) {
      /* Its words, versions and comments, once, into a document this import made without them. */
      if (d.fill) {
        const id = done.get(d.ref)
        if (!id || !projectId) continue
        const filled = `tuff:${it.print}:${d.ref}:filled`
        const [was] = await tx`select 1 from import_origin where origin = ${filled}`
        if (was) continue
        const doc = await bodyOf(
          tx,
          it.print,
          { projectId, roomId: null },
          people,
          d.body ?? { type: 'doc', content: [] },
          DOC_MOST,
          byLine(d.author, me),
        )
        const r = await tx`
          update file set body = ${tx.json((doc ?? { type: 'doc', content: [] }) as never)}
          where id = ${id} and project_id = ${projectId} and author_id = ${ctx.actorId} and body is not null and deleted_at is null`
        if (!r.count) continue
        await writeVersions(tx, ctx, it.print, projectId, people, id, d.versions)
        add.comments += await writeComments(tx, ctx, it.print, { projectId }, people, 'file', id, d.comments)
        await tx`insert into import_origin (workspace_id, origin, kind, object_id) values (${ctx.workspaceId}, ${filled}, 'file', ${id})
                 on conflict do nothing`
        continue
      }
      if (done.has(d.ref)) continue
      const roomId = d.channel ? (rooms.get(d.channel) ?? null) : null
      if (roomId && !(await itsRoom(tx, it, roomId))) continue
      /* Outside every project, a file lives in its room or nowhere. */
      if (!projectId && !roomId) continue
      let id: string
      if (d.file_id) {
        /* Sent through the uploads door a moment ago, by this person, into
           this place, and nobody's row yet. */
        const [f] = await tx<{ id: string; number: number | null }[]>`
          select f.id, f.number from file f
          where f.id = ${d.file_id} and f.author_id = ${ctx.actorId} and f.deleted_at is null
            and f.project_id is not distinct from ${projectId}
            and (${roomId}::uuid is null or f.conversation_id = ${roomId})
            and not exists (select 1 from import_origin o where o.kind = 'file' and o.object_id = f.id)`
        if (!f) continue
        id = f.id
        await tx`update file set created_at = ${when(d.created_at) ?? new Date()} where id = ${id}`
        /* The number it had, now that it is here under the next one. */
        if (projectId && d.number !== null && d.number !== f.number) {
          try {
            if (!(await sharedNumberFree(tx, it, projectId, d.number))) throw Object.assign(new Error('taken'), { code: '23505' })
            await tx.savepoint((sp) => sp`update file set number = ${d.number} where id = ${id}`)
            await tx`update project set seq = greatest(seq, ${d.number}) where id = ${projectId}`
            top = Math.max(top, d.number)
          } catch (e) {
            if ((e as { code?: string }).code !== '23505') throw e
            add.numbers_taken++
          }
        }
        add.files++
      } else if (projectId) {
        id = uuidv7()
        const folder = d.kind === 'folder'
        const isLink = !folder && !!d.url && /^https?:\/\//i.test(d.url) && !d.missing
        const note =
          d.missing === 'no_room' ? 'There was no room for this file here.' : d.missing ? 'This file wasn’t in the archive.' : null
        if (d.missing === 'no_room') add.files_big++
        else if (d.missing) add.files_left_out++
        const doc =
          folder || isLink
            ? null
            : d.later
              ? { type: 'doc', content: [] }
              : await bodyOf(
                  tx,
                  it.print,
                  { projectId, roomId: null },
                  people,
                  note ? { type: 'doc', content: [paragraph(note)] } : (d.body ?? { type: 'doc', content: [] }),
                  DOC_MOST,
                  byLine(d.author, me),
                )
        /* Kept to as few as it was, never more: a draft is the importer's own. */
        const audience = folder || isLink || note ? 'project' : d.audience
        const editors = folder || isLink || note ? 'all' : d.editors
        const { out: number, kept } = await numbered(tx, it, projectId!, d.number, async (sp, number) => {
          const [r] = await sp<{ number: number }[]>`
            insert into file (id, workspace_id, project_id, conversation_id, author_id, name, body, url, created_at, number,
                              audience, editors, version, mark_icon, mark_tint, pinned_at, pinned_by)
            values (${id}, ${ctx.workspaceId}, ${projectId}, ${roomId}, ${ctx.actorId}, ${d.name.slice(0, 300) || 'Untitled'},
                    ${doc ? tx.json(doc as never) : null}, ${isLink ? d.url : null}, ${when(d.created_at) ?? new Date()}, ${number},
                    ${audience}, ${editors}, ${doc && !note ? d.version : 1},
                    ${ok<string>(MarkIcon, d.mark_icon)}, ${ok<number>(MarkTint, d.mark_tint)},
                    ${d.pinned && !folder ? new Date() : null}, ${d.pinned && !folder ? ctx.actorId : null})
            returning number`
          return r!.number
        })
        if (!kept) add.numbers_taken++
        top = Math.max(top, number)
        if (audience !== 'project' || editors !== 'all') await writeChosen(tx, ctx, people, id, d)
        if (folder) add.folders++
        else if (isLink || note) add.files++
        else add.documents++
        if (doc && !note && !d.later) await writeVersions(tx, ctx, it.print, projectId, people, id, d.versions)
      } else {
        /* A room's file outside every project that did not come: nowhere to say so but the message. */
        continue
      }
      await remember(tx, ctx, it.print, 'file', d.ref, id)
      done.set(d.ref, id)
      if (projectId && !d.later) add.comments += await writeComments(tx, ctx, it.print, { projectId }, people, 'file', id, d.comments)
      n++
    }
    if (projectId) await tx`update project set seq = greatest(seq, ${top}) where id = ${projectId}`
    await tally(tx, it.id, add)
    return n
  })
  if (written === null) return c.json(forbidden, 403)
  return c.json({ written })
})

/** Files find their folders, now that both are here — four levels deep, as always. */
tuffImport.post('/import/tuff/folders', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z
    .object({ project_id: z.uuid(), pairs: z.array(z.object({ ref: z.uuid(), folder: z.uuid() })).max(1000) })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const moved = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = await itsProject(tx, it.id, body.data.project_id)
    if (!projectId) return null
    const made = await origins(
      tx,
      it.print,
      'file',
      body.data.pairs.flatMap((p) => [p.ref, p.folder]),
    )
    let n = 0
    for (const p of body.data.pairs) {
      const child = made.get(p.ref)
      const folder = made.get(p.folder)
      if (!child || !folder || child === folder) continue
      try {
        const r = await tx.savepoint(
          (sp) => sp`
          update file f set folder_id = ${folder}
          where f.id = ${child} and f.project_id = ${projectId} and f.folder_id is null
            and exists (select 1 from file d where d.id = ${folder} and d.project_id = ${projectId} and d.deleted_at is null
                          and d.body is null and d.url is null and d.storage_key is null)`,
        )
        n += r.count
      } catch {
        /* Deeper than four, or round in a circle: it stays at the top. */
      }
    }
    return n
  })
  if (moved === null) return c.json(forbidden, 403)
  return c.json({ moved })
})

/** A page of a project's events, with the numbers they had and whoever of their people is here. */
tuffImport.post('/import/tuff/events', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ project_id: z.uuid(), events: z.array(Event).max(200) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const written = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = await itsProject(tx, it.id, body.data.project_id)
    if (!projectId) return null
    const people = await peopleHere(tx, ctx)
    const me = await myEmail(tx, ctx)
    const done = await origins(
      tx,
      it.print,
      'event',
      body.data.events.map((e) => e.ref),
    )
    const onProject = new Set(
      (await tx<{ actor_id: string }[]>`select actor_id from project_member where project_id = ${projectId} and deleted_at is null`).map(
        (r) => r.actor_id,
      ),
    )
    let n = 0
    let taken = 0
    let left = 0
    let top = 0
    for (const e of body.data.events) {
      if (done.has(e.ref)) continue
      const t = eventTimes(e)
      if (!t) {
        left++
        continue
      }
      const rule = e.repeat ? Repeat.safeParse(e.repeat) : null
      let repeat: Repeat | null = rule?.success && rule.data.from !== 'done' ? rule.data : null
      const first = daysOfEvent(t)?.first
      repeat = repeat && first ? filled(repeat, first) : null
      if (repeat && !repeatFits(t, repeat)) repeat = null
      const reminder = reminderOk(t.all_day, e.reminder_minutes) ? e.reminder_minutes : reminderDefault(t.all_day)
      const link = e.link && eventLinkOk(e.link) ? e.link : null
      /* Only people of this workspace already on its project; an agent never. */
      const named = [...new Set(e.people.flatMap((x) => people.get(x.toLowerCase()) ?? []))].filter((a) => onProject.has(a))
      const humans = named.length
        ? (
            await tx<{ id: string }[]>`
            select x as id from unnest(${named}::uuid[]) x where not exists (select 1 from agent g where g.actor_id = x)`
          ).map((r) => r.id)
        : []
      const doc = await bodyOf(tx, it.print, { projectId, roomId: null }, people, e.body, BODY_MOST.page, byLine(e.author, me))
      const id = uuidv7()
      const { out: number, kept } = await numbered(tx, it, projectId, e.number, async (sp, number) => {
        const [r] = await sp<{ number: number }[]>`
          insert into event (id, workspace_id, project_id, author_id, title, body, all_day, starts_at, ends_at, starts_on, ends_on,
                             time_zone, link, participant_ids, repeat, reminder_minutes, origin, link_origin, number, created_at)
          values (${id}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${e.title.slice(0, 300)},
                  ${doc ? tx.json(doc as never) : null}, ${t.all_day}, ${t.starts_at}, ${t.ends_at}, ${t.starts_on}, ${t.ends_on},
                  ${t.time_zone}, ${link}, ${humans}::uuid[], ${repeat ? tx.json(repeat as never) : null}, ${reminder},
                  'import'::origin_kind, ${link ? 'import' : null}::origin_kind, ${number}, ${when(e.created_at) ?? new Date()})
          returning number`
        return r!.number
      })
      if (!kept) taken++
      top = Math.max(top, number)
      await remember(tx, ctx, it.print, 'event', e.ref, id)
      done.set(e.ref, id)
      n++
    }
    await tx`update project set seq = greatest(seq, ${top}) where id = ${projectId}`
    await tally(tx, it.id, { events: n, numbers_taken: taken, events_left: left })
    return n
  })
  if (written === null) return c.json(forbidden, 403)
  return c.json({ written })
})

/* An event's times as the REST API would take them, or null: a real zone, the end after the start, a year at most, 1970 to 2199. */
function eventTimes(e: z.infer<typeof Event>) {
  const time_zone = canonicalZone(e.time_zone)
  if (!time_zone) return null
  let t
  if (e.all_day) {
    const a = day(e.starts_on)
    const b = day(e.ends_on)
    if (!a || !b || b < a) return null
    t = { all_day: true, starts_at: null, ends_at: null, starts_on: a, ends_on: b, time_zone }
  } else {
    const a = e.starts_at ? new Date(e.starts_at) : null
    const b = e.ends_at ? new Date(e.ends_at) : null
    if (!a || !b || Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b < a) return null
    t = { all_day: false, starts_at: a.toISOString(), ends_at: b.toISOString(), starts_on: null, ends_on: null, time_zone }
  }
  const days = daysOfEvent(t)
  if (!days || daysBetween(days.first, days.last) >= EVENT_DAYS_MOST || !eventYearsOk(t)) return null
  return t
}

/** A page of a room's messages, oldest first, each the importer's line under its writer's name. */
tuffImport.post('/import/tuff/messages', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ conversation_id: z.uuid(), messages: z.array(Message).max(500) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const written = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const room = await itsRoom(tx, it, body.data.conversation_id)
    if (!room) return null
    const people = await peopleHere(tx, ctx)
    const messages = body.data.messages
    const known = await origins(
      tx,
      it.print,
      'message',
      messages.flatMap((m) => (m.parent ? [m.ref, m.parent] : [m.ref])),
    )
    let n = 0
    for (const m of messages) {
      if (known.has(m.ref)) continue
      const doc = await bodyOf(tx, it.print, { projectId: room.project_id, roomId: room.id }, people, m.body, BODY_MOST.said)
      if (!doc) continue
      const id = uuidv7()
      /* A reply under a message of the same room, or on its own. */
      const parent = m.parent ? (known.get(m.parent) ?? null) : null
      await tx`select import_message(${id}, ${ctx.workspaceId}, ${room.id}, ${ctx.actorId}, ${parent},
                                     ${tx.json(doc as never)}, ${saidAs(m.author)}, ${when(m.created_at) ?? new Date()})`
      await remember(tx, ctx, it.print, 'message', m.ref, id)
      known.set(m.ref, id)
      n++
    }
    await tally(tx, it.id, { messages: n })
    return n
  })
  if (written === null) return c.json(forbidden, 403)
  return c.json({ written })
})

/** A project's last page is in: archived again if it was. */
tuffImport.post('/import/tuff/finish', async (c) => {
  const it = await theImport(c)
  if (!it) return c.json(forbidden, 403)
  const { ctx } = it
  const body = z.object({ project_id: z.uuid(), archived: z.boolean() }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const ok = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const projectId = await itsProject(tx, it.id, body.data.project_id)
    if (!projectId) return false
    if (body.data.archived) await tx`update project set archived_at = coalesce(archived_at, now()) where id = ${projectId}`
    return true
  })
  return ok ? c.json({ ok: true }) : c.json(forbidden, 403)
})
