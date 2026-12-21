import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { asWorker, withActor, type Tx } from './db.js'
import { allow, personIn } from './auth/context.js'
import { open, putFile } from './storage.js'
import { VERSION as SERVER_VERSION } from './version.js'
import { emailOf } from './auth/address.js'
import { letter, send } from './mail.js'
import { languageFor } from './words.js'
import { sentIn } from './sent/index.js'
import { env } from './env.js'
import { FORMAT, LEFT_OUT_NAMED, VERSION, type Manifest } from './archive.js'
import { roomFor } from './disk.js'
import { ZIP_MAX_BYTES, ZIP_MAX_ENTRIES, ZipWriter } from './zip.js'

/**
 * The worker's half of a workspace's export.
 *
 * Read as the owner who pressed, under the same row-level security every
 * screen reads under, so the archive holds nothing they could not have
 * opened: a direct conversation between two colleagues, or a channel of
 * chosen people they are not among, is not there to be read. A page of
 * rows at a time in short transactions, written into a zip on this
 * machine's disk as it goes, then into storage beside the files.
 */

type Job = { id: string; workspace_id: string; actor_id: string }
type Who = { name: string | null; email: string | null }
type LeftOut = Manifest['left_out'][number]

const PAGE = 500

export async function exportWork(): Promise<number> {
  const [job] = await asWorker((tx) => tx<Job[]>`select * from workspace_export_claim()`)
  if (!job) return 0
  await buildExport(job)
  return 1
}

const finish = (
  id: string,
  key: string | null,
  size: number | null,
  counts: Record<string, number>,
  leftOut: LeftOut[],
  error: string | null,
) =>
  asWorker(
    (tx) => tx`select workspace_export_finish(${id}, ${key}, ${size}, ${tx.json(counts as never)}, ${tx.json(leftOut as never)}, ${error})`,
  )

export async function buildExport(job: Job): Promise<void> {
  /* Asked again, now: handed over between the press and this, it stops. */
  const ctx = await personIn(job.actor_id, job.workspace_id)
  if (!ctx || !allow(ctx, 'workspace.export')) {
    await finish(job.id, null, null, {}, [], 'Only the owner can export the workspace.')
    return
  }
  /* Not begun on a disk already at what it keeps free. */
  if (!(await roomFor(64 * 1024 * 1024))) {
    await finish(job.id, null, null, {}, [], 'The export stopped. Try again.')
    return
  }
  const path = join(tmpdir(), `tuff-export-${job.id}.zip`)
  const zip = new ZipWriter(path)
  try {
    const { counts, leftOut } = await write(job, zip)
    const size = await zip.close()
    /* And again before it is handed over: the build takes minutes, and an
       owner who handed the workspace over meanwhile is not given it. */
    const still = await personIn(job.actor_id, job.workspace_id)
    if (!still || !allow(still, 'workspace.export')) {
      await finish(job.id, null, null, {}, [], 'Only the owner can export the workspace.')
      return
    }
    const stored = await putFile(job.workspace_id, path, 'application/zip')
    await finish(job.id, stored.key, size, counts, leftOut, null)
    await tellOwner(job, size).catch((e: unknown) => console.error('worker: telling the owner of an export failed', e))
  } catch (e) {
    console.error('worker: an export failed', e)
    await zip.abandon()
    await finish(job.id, null, null, {}, [], 'The export stopped. Try again.')
  } finally {
    await rm(path, { force: true })
  }
}

/**
 * Told by mail that the workspace's export is ready — the whole company's
 * work is in a file now, and an owner who did not press for it should
 * hear so at once. To the person who pressed, in their language.
 */
async function tellOwner(job: Job, size: number): Promise<void> {
  const { email } = await emailOf(job.actor_id)
  if (!email) return
  const [space] = await withActor(
    job.actor_id,
    job.workspace_id,
    (tx) => tx<{ name: string; slug: string }[]>`
    select name, slug::text from workspace where id = ${job.workspace_id}`,
  )
  const language = await languageFor(job.actor_id)
  const said = sentIn(language).exportReady
  const mb = Math.max(1, Math.round(size / 1024 / 1024))
  const w = {
    subject: said.subject(space?.name ?? ''),
    ready: said.ready(mb),
    who: said.who,
    open: said.open,
  }
  await send({
    to: email,
    subject: w.subject,
    ...letter([w.ready, w.who], { label: w.open, url: `${env.appUrl}/${space?.slug ?? ''}/settings/export` }, language),
  })
}

/** Everything, into the zip; what it held and what did not fit. */
async function write(job: Job, zip: ZipWriter): Promise<{ counts: Record<string, number>; leftOut: LeftOut[] }> {
  const read = <T>(fn: (tx: Tx) => Promise<T>) => withActor(job.actor_id, job.workspace_id, fn)
  let beat = Date.now()
  /* The claim kept while it builds, so a long build is not taken twice. */
  const alive = async () => {
    if (Date.now() - beat < 30_000) return
    beat = Date.now()
    await asWorker((tx) => tx`select workspace_export_alive(${job.id})`)
  }
  const counts: Record<string, number> = {
    people: 0,
    projects: 0,
    tasks: 0,
    comments: 0,
    posts: 0,
    docs: 0,
    events: 0,
    messages: 0,
    files: 0,
  }
  /* Every file whose bytes belong in the archive: its ref, its key, its size. */
  const bytes: { ref: string; key: string; size: number; name: string }[] = []

  const [space] = await read(
    (tx) => tx<{ name: string; slug: string }[]>`select name, slug::text from workspace where id = ${job.workspace_id}`,
  )

  /* People: the workspace's, by name and email and role — nothing else. */
  const people = await read(
    (tx) => tx<{ ref: string; name: string; email: string | null; role: string }[]>`
    select a.id as ref, a.name, card.email::text as email, m.role::text as role
    from membership m join actor a on a.id = m.actor_id
    left join lateral colleague_card(m.actor_id) card on true
    where m.workspace_id = ${job.workspace_id} and m.deleted_at is null and m.joined_at is not null
    order by a.name, a.id`,
  )
  const emailOf = new Map(people.map((p) => [p.ref, p.email]))
  const nameOf = new Map(people.map((p) => [p.ref, p.name]))
  counts.people = people.length
  await zip.add('people.json', JSON.stringify(people))

  /* A row's author as a name and, while they are still here, an email. */
  const who = (id: string | null, name: string | null): Who | null => (id ? { name, email: emailOf.get(id) ?? null } : null)
  const emails = (ids: string[] | null) => (ids ?? []).map((id) => emailOf.get(id)).filter((e): e is string => !!e)

  type Said = {
    id: string
    parent_id: string | null
    author_id: string
    author_name: string | null
    said_as: string | null
    body: unknown
    created_at: Date
  }
  /* The comments on a page of things, grouped by the thing. */
  async function commentsOn(kind: 'task' | 'post' | 'file', ids: string[]) {
    if (!ids.length) return new Map<string, unknown[]>()
    const rows = await read(
      (tx) => tx<(Said & { object_id: string; resolved: boolean })[]>`
      select c.id, c.object_id, c.parent_id, c.author_id, a.name as author_name, c.said_as, c.body, c.created_at,
             c.resolved_at is not null as resolved
      from comment c join actor a on a.id = c.author_id
      where c.object_type = ${kind}::object_kind and c.object_id = any(${ids}::uuid[]) and c.deleted_at is null
      order by c.created_at, c.id`,
    )
    const by = new Map<string, unknown[]>()
    for (const r of rows) {
      const list = by.get(r.object_id) ?? []
      list.push({
        ref: r.id,
        parent: r.parent_id,
        /* A comment brought by an earlier import keeps the name it was brought under. */
        author: r.said_as ? { name: r.said_as, email: null } : who(r.author_id, r.author_name),
        body: r.body,
        created_at: iso(r.created_at),
        resolved: r.resolved,
      })
      by.set(r.object_id, list)
      counts.comments! += 1
    }
    return by
  }

  /* A table's rows a page at a time, by id, each page its own short transaction. */
  async function* paged<T extends { id: string }>(page: (tx: Tx, after: string) => Promise<T[]>): AsyncGenerator<T[]> {
    let after = '00000000-0000-0000-0000-000000000000'
    for (;;) {
      const rows = await read((tx) => page(tx, after))
      if (!rows.length) return
      yield rows
      after = rows[rows.length - 1]!.id
      await alive()
      if (rows.length < PAGE) return
    }
  }

  /* A room's messages, oldest first, a page at a time. */
  async function* messagesOf(conversationId: string): AsyncGenerator<string> {
    let at = new Date(0)
    let after = '00000000-0000-0000-0000-000000000000'
    for (;;) {
      const rows = await read(
        (tx) => tx<(Said & { said: string | null })[]>`
        select m.id, m.parent_id, m.author_id, a.name as author_name, m.said_as, m.body, m.created_at, m.said
        from message m join actor a on a.id = m.author_id
        where m.conversation_id = ${conversationId} and m.deleted_at is null
          and (m.created_at, m.id) > (${at}::timestamptz, ${after}::uuid)
        order by m.created_at, m.id
        limit ${PAGE}`,
      )
      for (const r of rows) {
        counts.messages! += 1
        yield `${JSON.stringify({
          ref: r.id,
          parent: r.parent_id,
          author: r.said_as ? { name: r.said_as, email: null } : who(r.author_id, r.author_name),
          body: r.body,
          created_at: iso(r.created_at),
        })}\n`
      }
      if (rows.length < PAGE) return
      at = rows[rows.length - 1]!.created_at
      after = rows[rows.length - 1]!.id
      await alive()
    }
  }

  /* A room's chosen people, by email: none is the whole project. */
  async function chosenOf(tx: Tx, ids: string[]): Promise<Map<string, string[]>> {
    const rows = ids.length
      ? await tx<{ conversation_id: string; actor_id: string }[]>`
          select conversation_id, actor_id from conversation_member
          where conversation_id = any(${ids}::uuid[]) and joined_at is not null and deleted_at is null`
      : []
    const by = new Map<string, string[]>()
    for (const r of rows) by.set(r.conversation_id, [...(by.get(r.conversation_id) ?? []), ...emails([r.actor_id])])
    return by
  }

  type FileRow = {
    id: string
    number: number | null
    folder_id: string | null
    name: string
    body: unknown
    url: string | null
    content_type: string | null
    size_bytes: string | null
    storage_key: string | null
    conversation_id: string | null
    pinned: boolean
    mark_icon: string | null
    mark_tint: number | null
    audience: string
    editors: string
    version: number
    created_at: Date
    author_id: string
    author_name: string | null
    held_by: string | null
    held_private: boolean | null
  }
  /* A page of files' readers or editors, by email. */
  async function peopleOn(table: 'file_reader' | 'file_editor', ids: string[]): Promise<Map<string, string[]>> {
    const by = new Map<string, string[]>()
    if (!ids.length) return by
    const rows = await read((tx) =>
      table === 'file_reader'
        ? tx<{ file_id: string; actor_id: string }[]>`select file_id, actor_id from file_reader where file_id = any(${ids}::uuid[])`
        : tx<{ file_id: string; actor_id: string }[]>`select file_id, actor_id from file_editor where file_id = any(${ids}::uuid[])`,
    )
    for (const r of rows) by.set(r.file_id, [...(by.get(r.file_id) ?? []), ...emails([r.actor_id])])
    return by
  }
  /* A page of documents' kept versions, oldest first, without the one the document says now. */
  async function versionsOf(rows: FileRow[]): Promise<Map<string, { version: number; body: unknown; created_at: string | null }[]>> {
    const by = new Map<string, { version: number; body: unknown; created_at: string | null }[]>()
    const ids = rows.filter((r) => r.body !== null && !r.storage_key && !r.url).map((r) => r.id)
    if (!ids.length) return by
    const kept = await read(
      (tx) => tx<{ file_id: string; version: number; body: unknown; created_at: Date }[]>`
      select file_id, version, body, created_at from file_version
      where file_id = any(${ids}::uuid[]) order by file_id, version, id`,
    )
    for (const v of kept) {
      const list = by.get(v.file_id) ?? []
      /* The newest two hundred: an archive is a move, not every keystroke. */
      list.push({ version: v.version, body: v.body, created_at: iso(v.created_at) })
      by.set(v.file_id, list.slice(-200))
    }
    return by
  }
  /* Folders, documents, uploads and links, a line each; an upload's bytes noted for the end. */
  async function* docsOf(where: (tx: Tx, after: string) => Promise<FileRow[]>): AsyncGenerator<string> {
    for await (const rows of paged(where)) {
      const ids = rows.map((r) => r.id)
      const said = await commentsOn('file', ids)
      const readers = await peopleOn('file_reader', ids)
      const editors = await peopleOn('file_editor', ids)
      const versions = await versionsOf(rows)
      /* What a document kept to some people holds — its pictures, and its
         comments' — so the import can put them back into it. */
      const holds = new Map<string, string[]>()
      const kept = rows.filter((r) => r.audience !== 'project' && r.body !== null).map((r) => r.id)
      if (kept.length) {
        for (const h of await read(
          (tx) => tx<{ id: string; held_by: string }[]>`
          select id, held_by from file where held_by = any(${kept}::uuid[]) and deleted_at is null`,
        ))
          holds.set(h.held_by, [...(holds.get(h.held_by) ?? []), h.id])
      }
      for (const r of rows) {
        counts.docs! += 1
        const size = r.size_bytes === null ? null : Number(r.size_bytes)
        if (r.storage_key) bytes.push({ ref: r.id, key: r.storage_key, size: size ?? 0, name: r.name })
        const kind = r.storage_key ? 'upload' : r.url ? 'link' : r.body !== null ? 'doc' : 'folder'
        yield `${JSON.stringify({
          ref: r.id,
          number: r.number,
          kind,
          folder: r.folder_id,
          name: r.name,
          body: r.body ?? null,
          url: r.url,
          content_type: r.content_type,
          size,
          channel: r.conversation_id,
          pinned: r.pinned,
          mark_icon: r.mark_icon,
          mark_tint: r.mark_tint,
          audience: r.audience,
          readers: readers.get(r.id) ?? [],
          editors: r.editors,
          editor_emails: editors.get(r.id) ?? [],
          versions: versions.get(r.id) ?? [],
          version: r.version,
          held_by: r.held_private ? r.held_by : null,
          holds: holds.get(r.id) ?? [],
          created_at: iso(r.created_at),
          author: who(r.author_id, r.author_name),
          comments: said.get(r.id) ?? [],
        })}\n`
      }
    }
  }
  const fileColumns = (tx: Tx) =>
    tx`f.id, f.number, f.folder_id, f.name, f.body, f.url, f.content_type, f.size_bytes, f.storage_key, f.conversation_id,
       f.pinned_at is not null as pinned, f.mark_icon, f.mark_tint, f.audience, f.editors, f.version,
       f.created_at, f.author_id, a.name as author_name, f.held_by,
       (select h.audience <> 'project' from file h where h.id = f.held_by) as held_private`

  /* --------------------------------------------------------- projects */
  const projects = await read(
    (tx) => tx<
      {
        id: string
        name: string
        key: string | null
        description: string | null
        slug: string
        tools: string[]
        tool_order: string[] | null
        calendar: boolean
        home: boolean
        several_assignees: boolean
        week_starts: number
        weekend: number[]
        archived_at: Date | null
        mark_icon: string | null
        mark_tint: number | null
      }[]
    >`
    select id, name, key, slug::text as slug, description, tools::text[] as tools, tool_order::text[] as tool_order,
           calendar, home, several_assignees, week_starts, weekend::int[] as weekend, archived_at, mark_icon, mark_tint
    from project where workspace_id = ${job.workspace_id} and deleted_at is null
    order by created_at, id`,
  )
  const manifestProjects: Manifest['projects'] = []
  for (const p of projects) {
    const before = { ...counts }
    const facts = await read(async (tx) => {
      const lists = await tx`
        select id as ref, name, icon, color, finishes, intake, narrow
        from task_list where project_id = ${p.id} and deleted_at is null order by sort_key, id`
      const labels = await tx`
        select id as ref, name::text as name, color from label where project_id = ${p.id} and deleted_at is null order by sort_key nulls last, name`
      const cycles = await tx`
        select id as ref, name, starts_on::text, ends_on::text from cycle where project_id = ${p.id} and deleted_at is null order by starts_on, id`
      const members = await tx<{ actor_id: string; rights: string[] | null }[]>`
        select actor_id, rights::text[] as rights from project_member where project_id = ${p.id} and deleted_at is null`
      const rooms = await tx<{ id: string; name: string | null; created_at: Date; chosen: boolean }[]>`
        select id, name, created_at, chosen from conversation
        where project_id = ${p.id} and deleted_at is null and can_see_conversation(id)
        order by created_at, id`
      /* A project's room is its chosen people only when it was kept to them;
         otherwise it is everybody on the project, and says nobody. */
      const chosen = await chosenOf(
        tx,
        rooms.filter((r) => r.chosen).map((r) => r.id),
      )
      return {
        lists,
        labels,
        cycles,
        members: members.flatMap((m) => {
          const email = emailOf.get(m.actor_id)
          return email ? [{ email, rights: m.rights ?? [] }] : []
        }),
        channels: rooms.map((r) => ({ ref: r.id, name: r.name, chosen: chosen.get(r.id) ?? [], created_at: iso(r.created_at) })),
      }
    })
    const base = `projects/${p.id}`
    await zip.add(
      `${base}/project.json`,
      JSON.stringify({
        ref: p.id,
        name: p.name,
        slug: p.slug,
        key: p.key,
        description: p.description,
        tools: p.tools,
        tool_order: p.tool_order,
        calendar: p.calendar,
        home: p.home,
        several_assignees: p.several_assignees,
        week_starts: p.week_starts,
        weekend: p.weekend,
        archived: p.archived_at !== null,
        mark_icon: p.mark_icon,
        mark_tint: p.mark_tint,
        ...facts,
      }),
    )
    counts.projects! += 1

    /* Tasks, a line each, with their labels and comments. */
    await zip.add(
      `${base}/tasks.ndjson`,
      (async function* () {
        for await (const rows of paged(
          (tx, after) => tx<
            {
              id: string
              number: number | null
              parent_id: string | null
              list_id: string | null
              title: string
              body: unknown
              priority: string | null
              due_on: string | null
              starts_on: string | null
              starts_at: Date | null
              ends_at: Date | null
              completed_at: Date | null
              created_at: Date
              author_id: string
              author_name: string | null
              assignee_ids: string[] | null
              cycle_id: string | null
              labels: string[] | null
            }[]
          >`
          select t.id, t.number, t.parent_id, t.list_id, t.title, t.body, t.priority::text, t.due_on::text,
                 t.starts_on::text, t.starts_at, t.ends_at, t.completed_at, t.created_at, t.author_id, a.name as author_name,
                 t.assignee_ids, t.cycle_id,
                 (select array_agg(l.name::text order by l.name) from task_label tl join label l on l.id = tl.label_id
                  where tl.task_id = t.id and l.deleted_at is null) as labels
          from task t join actor a on a.id = t.author_id
          where t.project_id = ${p.id} and t.deleted_at is null and t.template_at is null and t.id > ${after}
          order by t.id limit ${PAGE}`,
        )) {
          const said = await commentsOn(
            'task',
            rows.map((r) => r.id),
          )
          for (const t of rows) {
            counts.tasks! += 1
            yield `${JSON.stringify({
              ref: t.id,
              number: t.number,
              parent: t.parent_id,
              list: t.list_id,
              title: t.title,
              body: t.body ?? null,
              priority: t.priority,
              due_on: t.due_on,
              starts_on: t.starts_on,
              starts_at: iso(t.starts_at),
              ends_at: iso(t.ends_at),
              completed_at: iso(t.completed_at),
              created_at: iso(t.created_at),
              author: who(t.author_id, t.author_name),
              assignees: emails(t.assignee_ids),
              assignee_names: (t.assignee_ids ?? []).map((id) => nameOf.get(id) ?? '').filter(Boolean),
              labels: t.labels ?? [],
              cycle: t.cycle_id,
              comments: said.get(t.id) ?? [],
            })}\n`
          }
        }
      })(),
    )

    /* Announcements, published or not. */
    await zip.add(
      `${base}/posts.ndjson`,
      (async function* () {
        for await (const rows of paged(
          (tx, after) => tx<
            {
              id: string
              number: number
              title: string
              body: unknown
              draft: boolean
              published_at: Date | null
              created_at: Date
              author_id: string
              author_name: string | null
            }[]
          >`
          select p.id, p.number, p.title, p.body, p.audience = 'author' as draft, p.published_at, p.created_at, p.author_id,
                 a.name as author_name
          from post p join actor a on a.id = p.author_id
          where p.project_id = ${p.id} and p.deleted_at is null and p.id > ${after}
          order by p.id limit ${PAGE}`,
        )) {
          const said = await commentsOn(
            'post',
            rows.map((r) => r.id),
          )
          for (const r of rows) {
            counts.posts! += 1
            yield `${JSON.stringify({
              ref: r.id,
              number: r.number,
              title: r.title,
              body: r.body ?? null,
              draft: r.draft,
              published_at: iso(r.published_at),
              created_at: iso(r.created_at),
              author: who(r.author_id, r.author_name),
              comments: said.get(r.id) ?? [],
            })}\n`
          }
        }
      })(),
    )

    /* Docs: documents, uploads, links, and the files its rooms were sent —
       only those of rooms the owner can read. */
    const rooms = new Set(facts.channels.map((c) => c.ref))
    await zip.add(
      `${base}/docs.ndjson`,
      docsOf(
        (tx, after) => tx<FileRow[]>`
        select ${fileColumns(tx)} from file f join actor a on a.id = f.author_id
        where f.project_id = ${p.id} and f.deleted_at is null and f.template_at is null and f.id > ${after}
          and (f.conversation_id is null or f.conversation_id = any(${[...rooms]}::uuid[]))
        order by f.id limit ${PAGE}`,
      ),
    )

    /* Events, a line each, with who is in them by email. */
    await zip.add(
      `${base}/events.ndjson`,
      (async function* () {
        for await (const rows of paged(
          (tx, after) => tx<
            {
              id: string
              number: number
              title: string
              body: unknown
              all_day: boolean
              starts_at: Date | null
              ends_at: Date | null
              starts_on: string | null
              ends_on: string | null
              time_zone: string
              link: string | null
              participant_ids: string[]
              repeat: unknown
              reminder_minutes: number | null
              created_at: Date
              author_id: string
              author_name: string | null
            }[]
          >`
          select e.id, e.number, e.title, e.body, e.all_day, e.starts_at, e.ends_at, e.starts_on::text, e.ends_on::text,
                 e.time_zone, e.link, e.participant_ids, e.repeat, e.reminder_minutes, e.created_at, e.author_id,
                 a.name as author_name
          from event e join actor a on a.id = e.author_id
          where e.project_id = ${p.id} and e.deleted_at is null and e.id > ${after}
          order by e.id limit ${PAGE}`,
        )) {
          for (const e of rows) {
            counts.events! += 1
            yield `${JSON.stringify({
              ref: e.id,
              number: e.number,
              title: e.title,
              body: e.body ?? null,
              all_day: e.all_day,
              starts_at: iso(e.starts_at),
              ends_at: iso(e.ends_at),
              starts_on: e.starts_on,
              ends_on: e.ends_on,
              time_zone: e.time_zone,
              link: e.link,
              people: emails(e.participant_ids),
              repeat: e.repeat ?? null,
              reminder_minutes: e.reminder_minutes,
              created_at: iso(e.created_at),
              author: who(e.author_id, e.author_name),
            })}\n`
          }
        }
      })(),
    )

    for (const room of facts.channels) await zip.add(`${base}/messages/${room.ref}.ndjson`, messagesOf(room.ref))

    manifestProjects.push({
      ref: p.id,
      name: p.name,
      tasks: counts.tasks! - before.tasks!,
      posts: counts.posts! - before.posts!,
      docs: counts.docs! - before.docs!,
      events: counts.events! - before.events!,
      messages: counts.messages! - before.messages!,
    })
  }

  /* --------------------------------------- channels outside every project */
  const channels = await read(async (tx) => {
    const rooms = await tx<{ id: string; name: string | null; created_at: Date }[]>`
      select id, name, created_at from conversation
      where workspace_id = ${job.workspace_id} and project_id is null and channel and deleted_at is null
        and can_see_conversation(id)
      order by created_at, id`
    const chosen = await chosenOf(
      tx,
      rooms.map((r) => r.id),
    )
    return rooms.map((r) => ({ ref: r.id, name: r.name, chosen: chosen.get(r.id) ?? [], created_at: iso(r.created_at) }))
  })
  await zip.add('channels.json', JSON.stringify(channels))
  for (const room of channels) await zip.add(`channels/${room.ref}.ndjson`, messagesOf(room.ref))
  const workspaceRooms = channels.map((c) => c.ref)
  await zip.add(
    'channel-files.ndjson',
    docsOf(
      (tx, after) => tx<FileRow[]>`
      select ${fileColumns(tx)} from file f join actor a on a.id = f.author_id
      where f.workspace_id = ${job.workspace_id} and f.project_id is null and f.deleted_at is null
        and f.conversation_id = any(${workspaceRooms}::uuid[]) and f.id > ${after}
      order by f.id limit ${PAGE}`,
    ),
  )

  /* ------------------------------------------------------------ bytes */
  /* Smallest first, until the zip would pass what it can hold: the most
     files in, and whatever is left named. */
  const leftOut: LeftOut[] = []
  bytes.sort((a, b) => a.size - b.size)
  for (const f of bytes) {
    /* Nor past what this machine's disk keeps free: the rest is named, not written. */
    if (
      zip.size + f.size * 1.01 + 2 * 1024 * 1024 > ZIP_MAX_BYTES ||
      zip.count >= ZIP_MAX_ENTRIES - 10 ||
      !(await roomFor(f.size * 1.01 + 2 * 1024 * 1024))
    ) {
      leftOut.push({ ref: f.ref, name: f.name, size: f.size, why: 'too_large' })
      continue
    }
    const opened = await open(f.key)
    if (!opened) {
      leftOut.push({ ref: f.ref, name: f.name, size: f.size, why: 'missing' })
      continue
    }
    await zip.add(`files/${f.ref}`, opened.body as AsyncIterable<Uint8Array>, 1)
    counts.files! += 1
    await alive()
  }

  /* What never travels, counted so the import can name it. Each read as
     the owner; a table their reading does not reach counts nothing. */
  const leftBehind: Record<string, number> = {}
  const counted = async (name: string, q: (tx: Tx) => Promise<{ n: number }[]>) => {
    const n = await read(async (tx) => (await q(tx))[0]?.n ?? 0).catch(() => 0)
    if (n > 0) leftBehind[name] = n
  }
  const ws = job.workspace_id
  await counted('agents', (tx) => tx`select count(*)::int as n from agent where workspace_id = ${ws} and deleted_at is null`)
  await counted('webhooks', (tx) => tx`select count(*)::int as n from webhook where workspace_id = ${ws} and deleted_at is null`)
  await counted(
    'integrations',
    (tx) => tx`select ((select count(*) from slack_connection where workspace_id = ${ws} and deleted_at is null)
                     + (select count(*) from github_install where workspace_id = ${ws} and deleted_at is null)
                     + (select count(*) from forge_link where workspace_id = ${ws} and deleted_at is null))::int as n`,
  )
  await counted('room_hooks', (tx) => tx`select count(*)::int as n from room_hook where workspace_id = ${ws} and deleted_at is null`)
  await counted('feedback_pages', (tx) => tx`select count(*)::int as n from feedback_page where workspace_id = ${ws}`)
  await counted(
    'public_links',
    /* A document's link and a board's. */
    (tx) => tx`select ((select count(*) from file where workspace_id = ${ws} and public_token is not null and deleted_at is null)
                     + (select count(*) from public_board where workspace_id = ${ws}))::int as n`,
  )
  await counted('time_entries', (tx) => tx`select count(*)::int as n from time_entry where workspace_id = ${ws}`)

  /* And what this is, last, now that it knows what it holds. */
  const manifest: Manifest = {
    format: FORMAT,
    version: VERSION,
    exported_at: new Date().toISOString(),
    server_version: SERVER_VERSION,
    workspace: { name: space?.name ?? '', slug: space?.slug ?? '' },
    projects: manifestProjects,
    counts: { ...counts, left_out: leftOut.length },
    /* Named up to a ceiling the import reads whole; the row keeps them all. */
    left_out: leftOut.slice(0, LEFT_OUT_NAMED),
    left_behind: leftBehind,
  }
  await zip.add('tuff-export.json', JSON.stringify(manifest))
  return { counts, leftOut }
}

const iso = (d: Date | null) => (d ? d.toISOString() : null)
