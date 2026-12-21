import { readdir, stat, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MAX_FILE_BYTES } from '@tracker/shared-schema'
import { issueAccessToken } from './auth/tokens.js'
import { asWorker } from './db.js'
import { app } from './http/routes.js'
import { fromInside } from './http/limits.js'
import { download, sizeOf } from './storage.js'
import { Channels, Doc, Event, Message, People, Post, Project, Task, WHOLE_MOST } from './archive.js'
import { roomForCopy } from './disk.js'
import { ZipBad, type ZipReader } from './zip.js'
import { Stopped, byBytes, kitOf, turn, wentThrough, type Claimed, type Progress } from './importKit.js'
import { Later } from './importing.js'
import { previewOf, printOf, readArchive, troubleSaid } from './http/tuffImport.js'
import { openSecret } from './github.js'

/**
 * The worker's half of bringing a Tuff archive back in.
 *
 * The archive is fetched from storage to this machine's disk once, then
 * read a line at a time and written through the import's own doors
 * (`http/tuffImport.ts`) as the person who started it. Each project goes
 * through its steps in order — the project, its uploads, its documents,
 * tasks, parts, announcements, rooms' messages — saying after each page how
 * far it got, so a turn that stops is taken up from there.
 */

type Step =
  | 'project'
  | 'uploads'
  | 'docs'
  | 'held'
  | 'fill'
  | 'folders'
  | 'tasks'
  | 'parents'
  | 'posts'
  | 'events'
  | 'messages'
  | 'finish'
  | 'rooms'
type Where = Progress & { step?: Step; line?: number; room?: number }

/** Pages a turn: reading the archive is local, so a turn does more than a remote import's. */
const PAGES = 40
/* Doors a turn asks again each time, which find what the first one made. */
const ASKED_EVERY_TURN = new Set(['/import/tuff/project', '/import/tuff/channel'])
const BATCH = 100

/*
 * Lines read in a turn, worth sending or not — a line passed over to take
 * up where the last turn stopped is counted, not read. An archive is a file
 * anybody can make, and one that is all junk lines would hold the one
 * import loop every workspace shares: past this, the turn ends with its
 * place kept, and the next import has its turn. A field so a test can
 * make it small.
 */
export const turnLimits = { scan: 2_000_000 }

class Enough extends Error {}

/** This machine's copies of archives whose imports have ended — by Stop, by failing, by giving up. */
let swept = 0
export async function sweepCopies(now = Date.now()): Promise<number> {
  if (now - swept < 10 * 60_000) return 0
  swept = now
  const names = await readdir(tmpdir()).catch(() => [] as string[])
  const copies = new Map<string, string>()
  let gone = 0
  for (const name of names) {
    const m = /^tuff-import-([0-9a-f-]{36})\.zip$/.exec(name)
    if (m) copies.set(m[1]!, name)
    /* An upload a crashed request left: read in seconds, so a day is long dead. */
    if (/^tuff-upload-[0-9a-f-]{36}\.zip$/.test(name)) {
      const info = await stat(join(tmpdir(), name)).catch(() => null)
      if (info && now - info.mtimeMs > 86_400_000) {
        await rm(join(tmpdir(), name), { force: true })
        gone++
      }
    }
  }
  if (!copies.size) return gone
  const alive = new Set(
    (await asWorker((tx) => tx<{ id: string }[]>`select tuff_imports_alive(${[...copies.keys()]}::uuid[]) as id`)).map((r) => r.id),
  )
  for (const [id, name] of copies) {
    if (alive.has(id)) continue
    await rm(join(tmpdir(), name), { force: true })
    gone++
  }
  return gone
}

/**
 * A waiting archive read through for what it would add, and whom it puts
 * on which project with which rights — in the worker, never in the request
 * that uploaded it: reading every line of an archive is minutes of
 * inflating. The copy it fetches stays for the turns to come.
 */
/* A waiting import ended before it was shown: `finish` ends only a running one. */
const unprepared = (id: string, error: string) => asWorker((tx) => tx`select tuff_import_unprepared(${id}, ${error})`)

export async function prepareWork(): Promise<number> {
  const [job] = await asWorker(
    (tx) => tx<{ id: string; workspace_id: string; actor_id: string; key_enc: string }[]>`select * from tuff_import_to_prepare()`,
  )
  if (!job) return 0
  const path = join(tmpdir(), `tuff-import-${job.id}.zip`)
  try {
    const key = openSecret(job.key_enc)
    if (!key) {
      await unprepared(job.id, 'The key could not be read.')
      return 1
    }
    if (!(await stat(path).catch(() => null))) {
      const size = await sizeOf(key)
      if (size === null) {
        await unprepared(job.id, 'The archive is no longer there.')
        return 1
      }
      /* No room on this machine for it now: its claim lapses, and it is read when there is. */
      if (!(await roomForCopy(size))) return 0
      if (!(await download(key, path))) {
        await unprepared(job.id, 'The archive is no longer there.')
        return 1
      }
    }
    const read = await readArchive(path)
    if (typeof read === 'string') {
      await unprepared(job.id, troubleSaid(read))
      await rm(path, { force: true })
      return 1
    }
    /* The same bytes the upload hashed, so the same print. */
    const preview = await previewOf(
      { actorId: job.actor_id, workspaceId: job.workspace_id },
      read.manifest,
      read.reader,
      await printOf(path),
    )
    await asWorker((tx) => tx`select tuff_import_prepared(${job.id}, ${tx.json(preview as never)})`)
    /* Not kept while it waits for a press that may never come: Import fetches it again. */
    await rm(path, { force: true })
  } catch (e) {
    /* An archive whose bytes do not read is said so, not read again for an hour. */
    if (e instanceof ZipBad) {
      await unprepared(job.id, troubleSaid('unreadable'))
      await rm(path, { force: true })
      return 1
    }
    /* Taken up again once its claim lapses, from the same copy. */
    console.error('worker: reading an archive for its preview failed', e)
  }
  return 1
}

/*
 * The archive's people as email by their ref there, read whole once an
 * import rather than every turn — under the ceiling every entry read whole
 * has. A few imports' worth, the oldest let go.
 */
const peopleRead = new Map<string, Map<string, string | null>>()
async function emailsOf(id: string, reader: ZipReader): Promise<Map<string, string | null>> {
  const known = peopleRead.get(id)
  if (known) return known
  const raw = reader.has('people.json') ? await reader.json('people.json', WHOLE_MOST.entry).catch(() => null) : []
  const people = People.safeParse(raw)
  const out = new Map((people.success ? people.data : []).map((p) => [p.ref, p.email]))
  peopleRead.set(id, out)
  while (peopleRead.size > 4) peopleRead.delete(peopleRead.keys().next().value!)
  return out
}

export async function tuffTurn(job: Claimed, archiveKey: string): Promise<number> {
  const path = join(tmpdir(), `tuff-import-${job.id}.zip`)
  return turn(job, async (pages) => {
    /* The copy is kept only for a turn to come: done, stopped or failed, it goes. */
    let keep = false
    try {
      if (!(await stat(path).catch(() => null))) {
        const size = await sizeOf(archiveKey)
        if (size === null) throw new Stopped('The archive is no longer there.')
        /* No room on this machine for it now: a wait, as a busy product's is. */
        if (!(await roomForCopy(size))) throw new Later(60)
        if (!(await download(archiveKey, path))) throw new Stopped('The archive is no longer there.')
      }
      const read = await readArchive(path)
      if (typeof read === 'string') throw new Stopped(troubleSaid(read))
      const { manifest, reader } = read
      const kit = kitOf(job)
      const token = () => issueAccessToken({ sub: job.actor_id, workspace_id: job.workspace_id, via: 'import', imp: job.id })
      /* A page sent: counted, and the turn ends when it has had its share. */
      const page = async <T>(path: string, body: unknown): Promise<T> => {
        if (pages.n >= PAGES) throw new Enough()
        const out = await kit.ours<T>(path, body)
        pages.n += 1
        /* A page that wrote rows is a turn that got somewhere. The project
           and a room are asked every turn and write nothing the second
           time, and a page whose lines were all there already wrote none:
           none of them says so, or a line that fails after them, turn after
           turn, would never reach the three failures that end the import. */
        const written = (out as { written?: unknown } | null)?.written
        if (!ASKED_EVERY_TURN.has(path) && (typeof written !== 'number' || written > 0)) wentThrough(job)
        return out
      }
      /*
       * A page of lines, sent in parts that stay under a request's ceiling —
       * five megabytes for a body of words. One line too large on its own
       * loses its last comments first, then its words, said where it was cut.
       */
      const pageAll = async (path: string, extra: Record<string, unknown>, field: string, items: Record<string, unknown>[]) => {
        let written = 0
        for (const part of byBytes(items.map(fitted), 2_000_000)) {
          written += (await page<{ written: number }>(path, { ...extra, [field]: part })).written
        }
        return written
      }
      const save = () => kit.save()
      let scanned = 0
      /* Mentions name people by their id there: said by email here, for the door to find. */
      const emailOf = await emailsOf(job.id, reader)
      /* No deeper than the door keeps a body (`bodyOf`, 64): what is past
         that is dropped here, before anything is measured or sent — a body
         two hundred thousand deep overflowed the stack on the way. */
      const withEmails = (body: unknown, depth = 0): unknown => {
        if (!body || typeof body !== 'object' || Array.isArray(body)) return body
        const n = body as { type?: unknown; attrs?: Record<string, unknown>; content?: unknown }
        const out: Record<string, unknown> = { ...n }
        if (n.type === 'mention' && n.attrs) out.attrs = { label: n.attrs.label, email: emailOf.get(String(n.attrs.id)) ?? null }
        if (Array.isArray(n.content)) out.content = depth >= 64 ? [] : n.content.map((k) => withEmails(k, depth + 1))
        return out
      }

      /* An upload, through the same door as any: a project's Docs, or a room's. */
      async function upload(where: { projectId?: string; roomId?: string; into?: string }, d: Doc): Promise<string | null> {
        const name = `files/${d.ref}`
        if (!reader.has(name)) return null
        const e = reader.entries.get(name)!
        /* Past the file limit: not brought, and said so where it was. */
        if (e.usize > MAX_FILE_BYTES) return 'no_room'
        if (pages.n >= PAGES) throw new Enough()
        const bytes = await reader.read(name, MAX_FILE_BYTES)
        const form = new FormData()
        form.set('file', new File([new Uint8Array(bytes)], d.name || 'File', { type: d.content_type || 'application/octet-stream' }))
        const r = await app.request(
          where.roomId
            ? `/api/conversations/${where.roomId}/uploads`
            : `/api/projects/${where.projectId}/uploads${where.into ? `?into=${where.into}` : ''}`,
          {
            method: 'POST',
            headers: { ...fromInside(), authorization: `Bearer ${await token()}` },
            body: form,
          },
        )
        pages.n += 1
        if (r.status === 429) throw new Later(60)
        if (r.status === 403) throw new Stopped('The import was refused — its project or its person is no longer there.')
        return r.ok ? ((await r.json()) as { id: string }).id : 'no_room'
      }

      /* Lines of an entry from `from`, a batch at a time, the place saved after each. */
      async function batches<T>(
        entry: string,
        shape: { safeParse: (v: unknown) => { success: true; data: T } | { success: false } },
        at: Where,
        each: (batch: T[]) => Promise<void>,
      ) {
        if (!reader.has(entry)) return
        let batch: T[] = []
        /* Taken up where it stopped: the lines before are counted, not read. */
        for await (const { at: i, value } of reader.records(entry, at.line ?? 0)) {
          scanned++
          if (value !== undefined) {
            const parsed = shape.safeParse(value)
            if (parsed.success) batch.push(parsed.data)
          }
          if (batch.length >= BATCH) {
            await each(batch)
            at.line = i
            await save()
            batch = []
          } else if (scanned >= turnLimits.scan) {
            /* The turn's reading is spent, on lines worth sending or not:
               what it holds goes, the place is kept past every line read,
               and the next import has its turn. */
            if (batch.length) await each(batch)
            at.line = i
            await save()
            throw new Enough()
          }
        }
        if (batch.length) await each(batch)
        at.line = 0
      }

      /* Which of these this import already brought, so nothing is sent twice — not their files either. */
      const made = async (kind: 'task' | 'post' | 'file' | 'message' | 'event', refs: string[]) => {
        if (!refs.length) return new Map<string, string>()
        if (pages.n >= PAGES) throw new Enough()
        const out = await kit.ours<{ have: string[]; ids: Record<string, string> }>('/import/tuff/have', { kind, refs })
        pages.n += 1
        return new Map(Object.entries(out.ids ?? {}))
      }
      const have = async (kind: 'task' | 'post' | 'file' | 'message' | 'event', refs: string[]) => new Set((await made(kind, refs)).keys())
      const withBodies = <T extends { body: unknown; comments: { body: unknown }[] }>(d: T) => ({
        ...d,
        body: withEmails(d.body),
        comments: d.comments.map((cm) => ({ ...cm, body: withEmails(cm.body) })),
      })

      async function docs(where: { projectId: string | null; rooms: Record<string, string> }, entry: string, at: Where) {
        /* Uploads first, so a document's pictures are there when it is written. */
        if (at.step === 'uploads') {
          await batches(entry, Doc, at, async (batch) => {
            const brought = await have(
              'file',
              batch.map((d) => d.ref),
            )
            for (const d of batch) {
              /* A file in a document kept to some people waits for it (`held`). */
              if (brought.has(d.ref) || !d.content_type || d.url || d.held_by) continue
              const roomId = d.channel ? where.rooms[d.channel] : undefined
              if (!where.projectId && !roomId) continue
              const id = await upload(roomId ? { roomId } : { projectId: where.projectId! }, d)
              if (!id) continue
              if (id === 'no_room' && !where.projectId) continue
              /* Said at once, whatever the turn has left: an upload nobody's row
               names would be sent again on the next turn. */
              const one = { ...d, body: null, comments: d.comments.map((cm) => ({ ...cm, body: withEmails(cm.body) })) }
              const { written } = await kit.ours<{ written: number }>('/import/tuff/docs', {
                project_id: where.projectId,
                docs: [id === 'no_room' ? { ...one, missing: 'no_room' } : { ...one, file_id: id }],
              })
              pages.n += 1
              at.issues = (at.issues ?? 0) + written
            }
          })
          at.step = 'docs'
          await save()
        }
        if (at.step === 'docs') {
          await batches(entry, Doc, at, async (batch) => {
            const left = batch
              .filter((d) => (!d.content_type || d.url || !reader.has(`files/${d.ref}`)) && !d.held_by)
              .map((d) => ({
                ...withBodies(d),
                versions: d.versions.map((v) => ({ ...v, body: withEmails(v.body) })),
                /* An upload whose bytes did not come is still said. */
                missing: d.content_type && !d.url && !reader.has(`files/${d.ref}`) ? 'left_out' : null,
                /* A document holding files gets its words once they are in it (`fill`). */
                later: d.holds.length > 0,
              }))
            if (left.length) {
              at.issues = (at.issues ?? 0) + (await pageAll('/import/tuff/docs', { project_id: where.projectId }, 'docs', left))
            }
          })
          at.step = 'held'
          await save()
        }
        if (!where.projectId) return
        /* Files in documents kept to some people, sent into them. */
        if (at.step === 'held') {
          await batches(entry, Doc, at, async (batch) => {
            const held = batch.filter((d) => d.held_by && d.content_type && !d.url && reader.has(`files/${d.ref}`))
            if (!held.length) return
            const brought = await have(
              'file',
              held.map((d) => d.ref),
            )
            const holders = await made(
              'file',
              held.map((d) => d.held_by!),
            )
            for (const d of held) {
              const into = holders.get(d.held_by!)
              if (brought.has(d.ref) || !into) continue
              const id = await upload({ projectId: where.projectId!, into }, d)
              if (!id || id === 'no_room') continue
              await kit.ours('/import/tuff/docs', { project_id: where.projectId, docs: [{ ...d, body: null, comments: [], file_id: id }] })
              pages.n += 1
            }
          })
          at.step = 'fill'
          await save()
        }
        /* Then those documents' words, versions and comments. */
        if (at.step === 'fill') {
          await batches(entry, Doc, at, async (batch) => {
            const holding = batch
              .filter((d) => d.holds.length > 0)
              .map((d) => ({ ...withBodies(d), versions: d.versions.map((v) => ({ ...v, body: withEmails(v.body) })), fill: true }))
            if (holding.length) await pageAll('/import/tuff/docs', { project_id: where.projectId }, 'docs', holding)
          })
          at.step = 'folders'
          await save()
        }
        /* And everything into its folder, now that the folders are here. */
        if (at.step === 'folders') {
          await batches(entry, Doc, at, async (batch) => {
            const pairs = batch.flatMap((d) => (d.folder ? [{ ref: d.ref, folder: d.folder }] : []))
            if (pairs.length) await page('/import/tuff/folders', { project_id: where.projectId, pairs })
          })
        }
      }

      async function messages(rooms: { ref: string; id: string; entry: string }[], at: Where) {
        for (let r = at.room ?? 0; r < rooms.length; r++) {
          const room = rooms[r]!
          at.room = r
          await batches(room.entry, Message, at, async (batch) => {
            const brought = await have(
              'message',
              batch.map((m) => m.ref),
            )
            const left = batch.filter((m) => !brought.has(m.ref)).map((m) => ({ ...m, body: withEmails(m.body) }))
            if (left.length) {
              at.issues = (at.issues ?? 0) + (await pageAll('/import/tuff/messages', { conversation_id: room.id }, 'messages', left))
            }
          })
          at.line = 0
          await save()
        }
        at.room = 0
      }

      try {
        for (const p of manifest.projects) {
          const at = ((job.progress as Record<string, Where>)[p.ref] ??= { step: 'project', issues: 0 })
          if (at.done) continue
          const raw = await reader.json(`projects/${p.ref}/project.json`, WHOLE_MOST.entry)
          const parsed = Project.safeParse(raw)
          if (!parsed.success || parsed.data.ref !== p.ref) throw new Stopped('Part of the archive could not be read.')
          const project = parsed.data
          /* Asked every turn: it makes what is missing and answers what is there. */
          const here = await page<{ project_id: string; channels: Record<string, string> }>('/import/tuff/project', { project })
          at.project_id = here.project_id
          if (at.step === 'project') at.step = 'uploads'
          await save()
          const base = `projects/${p.ref}`

          if (['uploads', 'docs', 'held', 'fill', 'folders'].includes(at.step ?? '')) {
            await docs({ projectId: here.project_id, rooms: here.channels }, `${base}/docs.ndjson`, at)
            at.step = 'tasks'
            await save()
          }
          if (at.step === 'tasks') {
            await batches(`${base}/tasks.ndjson`, Task, at, async (batch) => {
              const brought = await have(
                'task',
                batch.map((t) => t.ref),
              )
              const left = batch.filter((t) => !brought.has(t.ref)).map(withBodies)
              if (left.length) {
                at.issues = (at.issues ?? 0) + (await pageAll('/import/tuff/tasks', { project_id: here.project_id }, 'tasks', left))
              }
            })
            at.step = 'parents'
            await save()
          }
          if (at.step === 'parents') {
            await batches(`${base}/tasks.ndjson`, Task, at, async (batch) => {
              const pairs = batch.flatMap((t) => (t.parent ? [{ ref: t.ref, parent: t.parent }] : []))
              if (pairs.length) await page('/import/tuff/parents', { project_id: here.project_id, pairs })
            })
            at.step = 'posts'
            await save()
          }
          if (at.step === 'posts') {
            await batches(`${base}/posts.ndjson`, Post, at, async (batch) => {
              const brought = await have(
                'post',
                batch.map((x) => x.ref),
              )
              const left = batch.filter((x) => !brought.has(x.ref)).map(withBodies)
              if (left.length) {
                at.issues = (at.issues ?? 0) + (await pageAll('/import/tuff/posts', { project_id: here.project_id }, 'posts', left))
              }
            })
            at.step = 'events'
            await save()
          }
          if (at.step === 'events') {
            await batches(`${base}/events.ndjson`, Event, at, async (batch) => {
              const brought = await have(
                'event',
                batch.map((x) => x.ref),
              )
              const left = batch.filter((x) => !brought.has(x.ref)).map((x) => ({ ...x, body: withEmails(x.body) }))
              if (left.length) {
                at.issues = (at.issues ?? 0) + (await pageAll('/import/tuff/events', { project_id: here.project_id }, 'events', left))
              }
            })
            at.step = 'messages'
            await save()
          }
          if (at.step === 'messages') {
            const rooms = project.channels.flatMap((r) =>
              here.channels[r.ref] ? [{ ref: r.ref, id: here.channels[r.ref]!, entry: `${base}/messages/${r.ref}.ndjson` }] : [],
            )
            await messages(rooms, at)
            at.step = 'finish'
            await save()
          }
          if (at.step === 'finish') {
            await page('/import/tuff/finish', { project_id: here.project_id, archived: project.archived })
            at.done = true
            await save()
          }
        }

        /* The channels outside every project. */
        /* Read once, under the ceiling every entry read whole has; empty or
           not readable, the line the upload gave them is done. */
        const rooms = Channels.safeParse(
          reader.has('channels.json') ? await reader.json('channels.json', WHOLE_MOST.entry).catch(() => null) : [],
        )
        if (!rooms.success || !rooms.data.length) {
          const progress = job.progress as Record<string, Where>
          if (job.teams.some((t) => t.id === 'channels') && !progress.channels?.done) {
            progress.channels = { step: 'rooms', issues: 0, done: true }
            await save()
          }
        }
        if (rooms.success && rooms.data.length) {
          const at = ((job.progress as Record<string, Where>).channels ??= { step: 'rooms', issues: 0 })
          if (!at.done) {
            const ids: Record<string, string> = {}
            for (const r of rooms.data) {
              ids[r.ref] = (await page<{ conversation_id: string }>('/import/tuff/channel', { channel: r })).conversation_id
            }
            if (at.step === 'rooms') at.step = 'uploads'
            if (at.step === 'uploads' || at.step === 'docs' || at.step === 'held') {
              await docs({ projectId: null, rooms: ids }, 'channel-files.ndjson', at)
              at.step = 'messages'
              await save()
            }
            if (at.step === 'messages') {
              await messages(
                rooms.data.map((r) => ({ ref: r.ref, id: ids[r.ref]!, entry: `channels/${r.ref}.ndjson` })),
                at,
              )
              at.done = true
              await save()
            }
          }
        }
      } catch (e) {
        if (e instanceof Enough) {
          await kit.save(true)
          keep = true
          return 'later'
        }
        throw e
      }
      return 'done'
    } catch (e) {
      /* Bytes that do not read end it, said in words. */
      if (e instanceof ZipBad) throw new Stopped(troubleSaid('unreadable'))
      /* Asked to wait, or failed for a reason a later turn may not meet:
         the next turn takes it up from the same copy, not fetched again.
         Ended for good, the clear-out lets it go (`sweepCopies`). */
      if (!(e instanceof Stopped)) keep = true
      throw e
    } finally {
      if (!keep) await rm(path, { force: true })
    }
  })
}

const LIMIT = 4_000_000
const size = (x: unknown) => Buffer.byteLength(JSON.stringify(x))
const said = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] })

/** One line small enough to send on its own: a document's oldest versions go first, then its last comments, then its words. */
export function fitted<T extends Record<string, unknown>>(item: T): T {
  if (size(item) <= LIMIT) return item
  let out: Record<string, unknown> = { ...item }
  /* A document's oldest versions go first: its words now are what it is. */
  if (Array.isArray(item.versions) && item.versions.length) {
    const all = item.versions as { version: number }[]
    /* Each weighed once, the newest kept while they fit, in the order they came. */
    let room = LIMIT - size({ ...out, versions: [] })
    const kept = new Set<unknown>()
    for (const v of [...all].sort((a, b) => b.version - a.version)) {
      const weight = size(v) + 1
      if (weight > room) break
      room -= weight
      kept.add(v)
    }
    out = { ...out, versions: all.filter((v) => kept.has(v)) }
    if (size(out) <= LIMIT) return out as T
  }
  let comments = Array.isArray(item.comments) ? (item.comments as unknown[]) : null
  while (comments?.length && size({ ...out, comments }) > LIMIT) comments = comments.slice(0, Math.floor(comments.length / 2))
  if (comments) out = { ...out, comments }
  if (size(out) > LIMIT) out = { ...out, body: said('(Too long to bring.)') }
  return out as T
}
