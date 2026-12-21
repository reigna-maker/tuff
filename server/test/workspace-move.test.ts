import './storageOfItsOwn.js'
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import postgres from 'postgres'
import { randomBytes } from 'node:crypto'
import { app } from '../src/http/routes.js'
import { issueAccessToken } from '../src/auth/tokens.js'
import { issueApiToken } from '../src/auth/flows.js'
import { openSecret } from '../src/github.js'
import { buildExport } from '../src/workspaceExport.js'
import { fitted, prepareWork, sweepCopies, tuffTurn, turnLimits } from '../src/tuffWork.js'
import { ENTRY_NAMES } from '../src/archive.js'
import { previewLimits } from '../src/http/tuffImport.js'
import { ZipReader, ZipWriter } from '../src/zip.js'
import type { Claimed } from '../src/importKit.js'
import { closeDb, makeOwner, uuidv7 } from './helpers.js'
import { spendOn } from '../src/http/limits.js'

/*
 * A whole workspace out, and back in.
 *
 * Who may press, what the archive holds and does not, and the round trip:
 * a workspace exported, imported into another, and the two held against
 * each other.
 */
const db = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })
const dir = await mkdtemp(join(tmpdir(), 'export-test-'))
after(async () => {
  await rm(dir, { recursive: true, force: true })
  await rm(process.env.STORAGE_DIR!, { recursive: true, force: true })
  await db.end()
  await closeDb()
})

const PASSWORD = 'correct-horse-battery-staple'
const as = (token: string, path: string, init: RequestInit = {}) =>
  app.request(`/api${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...(init.headers ?? {}) },
  })
const doc = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] })
const words = (body: unknown): string => JSON.stringify(body ?? null)

/* ------------------------------------------------------------ the source */

const a = await makeOwner()
const colleague = await makeOwner()
const outsider = await makeOwner() // in A, but on none of the private rooms
const [colleagueEmail] = await db<{ email: string }[]>`select email::text from app_user where actor_id = ${colleague.ctx.actorId}`
for (const p of [colleague, outsider]) {
  await db`insert into membership (id, workspace_id, actor_id, role, joined_at)
           values (gen_random_uuid(), ${a.workspaceId}, ${p.ctx.actorId}, 'member', now())`
}
const memberToken = await issueAccessToken({ sub: colleague.ctx.actorId, workspace_id: a.workspaceId })
const outsiderToken = await issueAccessToken({ sub: outsider.ctx.actorId, workspace_id: a.workspaceId })

const projectId = uuidv7()
await db`insert into project (id, workspace_id, name, key) values (${projectId}, ${a.workspaceId}, 'Website', 'WEB')`
for (const who of [a.ctx.actorId, colleague.ctx.actorId, outsider.ctx.actorId]) {
  await db`insert into project_member (id, workspace_id, project_id, actor_id, added_by, rights)
           values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${who}, ${a.ctx.actorId},
                   ${who === colleague.ctx.actorId ? ['task.create', 'manage'] : ['task.create']})`
}
const [list] = await db<{ id: string }[]>`select id from task_list where project_id = ${projectId} order by sort_key limit 1`
const listId =
  list?.id ??
  (
    await db<{ id: string }[]>`insert into task_list (id, workspace_id, project_id, author_id, name, sort_key)
     values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Todo', 'a0') returning id`
  )[0]!.id
const cycleId = uuidv7()
await db`insert into cycle (id, workspace_id, project_id, author_id, name, starts_on, ends_on)
         values (${cycleId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Sprint 1', '2026-11-01', '2026-11-14')`
const labelId = uuidv7()
await db`insert into label (id, workspace_id, project_id, name, color) values (${labelId}, ${a.workspaceId}, ${projectId}, 'Launch', 'red')`

/* An upload with real bytes, through the door, so storage has them. */
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...new Array(200).fill(7)])
const form = new FormData()
form.set('file', new File([PNG], 'shot.png', { type: 'image/png' }))
const up = await app.request(`/api/projects/${projectId}/uploads`, {
  method: 'POST',
  headers: { authorization: `Bearer ${a.token}` },
  body: form,
})
assert.equal(up.status, 201)
const uploadId = ((await up.json()) as { id: string }).id

const taskId = uuidv7()
const partId = uuidv7()
const goneTaskId = uuidv7()
await db`insert into task (id, workspace_id, project_id, author_id, list_id, title, body, number, priority, due_on,
                          assignee_ids, cycle_id, sort_key)
         values (${taskId}, ${a.workspaceId}, ${projectId}, ${colleague.ctx.actorId}, ${listId}, 'Ship the site',
                 ${db.json({
                   type: 'doc',
                   content: [
                     {
                       type: 'paragraph',
                       content: [
                         { type: 'text', text: 'The plan, with ' },
                         { type: 'mention', attrs: { id: colleague.ctx.actorId, label: 'Cole' } },
                       ],
                     },
                     { type: 'attachment', attrs: { fileId: uploadId, name: 'shot.png', kind: 'image' } },
                   ],
                 } as never)},
                 41, 'high', '2026-12-01', ${[colleague.ctx.actorId]}::uuid[], ${cycleId}, 'a0')`
await db`insert into task (id, workspace_id, project_id, author_id, list_id, title, number, sort_key, parent_id)
         values (${partId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, ${listId}, 'A part of it', 42, 'a1', ${taskId})`
await db`insert into task (id, workspace_id, project_id, author_id, list_id, title, number, sort_key, deleted_at)
         values (${goneTaskId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, ${listId}, 'IN THE BIN', 43, 'a2', now())`
await db`insert into task_label (id, workspace_id, task_id, label_id) values (gen_random_uuid(), ${a.workspaceId}, ${taskId}, ${labelId})`
const firstComment = uuidv7()
await db`insert into comment (id, workspace_id, project_id, object_type, object_id, author_id, body)
         values (${firstComment}, ${a.workspaceId}, ${projectId}, 'task', ${taskId}, ${colleague.ctx.actorId}, ${db.json(doc('Looks good') as never)})`
await db`insert into comment (id, workspace_id, project_id, object_type, object_id, author_id, body, parent_id)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, 'task', ${taskId}, ${a.ctx.actorId}, ${db.json(doc('Thanks') as never)}, ${firstComment})`
await db`insert into post (id, workspace_id, project_id, author_id, title, body, published_at)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'We launch Monday', ${db.json(doc('All hands') as never)}, now())`
await db`insert into file (id, workspace_id, project_id, author_id, name, body)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Brief', ${db.json(doc('The brief, written') as never)})`
await db`insert into file (id, workspace_id, project_id, author_id, name, url)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Figma', 'https://figma.com/file/x')`

/* Everything else that has a number, and what a document keeps. */
const [{ slug: sourceSlug } = { slug: '' }] = await db<{ slug: string }[]>`select slug::text as slug from project where id = ${projectId}`
const [draftPost] = await db<{ id: string }[]>`
  insert into post (id, workspace_id, project_id, author_id, title, body, audience)
  values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'My own draft', ${db.json(doc('Not yet') as never)}, 'author')
  returning id`
await db`insert into post (id, workspace_id, project_id, author_id, title, body, audience)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${colleague.ctx.actorId}, 'THEIR DRAFT', ${db.json(doc('x') as never)}, 'author')`
const folderId = uuidv7()
await db`insert into file (id, workspace_id, project_id, author_id, name) values (${folderId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Designs')`
const insideId = uuidv7()
await db`insert into file (id, workspace_id, project_id, author_id, name, body, folder_id)
         values (${insideId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Inside', ${db.json(doc('In the folder') as never)}, ${folderId})`
const [brief] = await db<{ id: string }[]>`select id from file where project_id = ${projectId} and name = 'Brief'`
await db`update file set version = 3 where id = ${brief!.id}`
await db`insert into file_version (workspace_id, id, file_id, version, body, contributors)
         values (${a.workspaceId}, ${uuidv7()}, ${brief!.id}, 1, ${db.json(doc('The brief, first') as never)}, '{}'),
                (${a.workspaceId}, ${uuidv7()}, ${brief!.id}, 2, ${db.json(doc('The brief, second') as never)}, '{}'),
                (${a.workspaceId}, ${uuidv7()}, ${brief!.id}, 3, ${db.json(doc('The brief, written') as never)}, '{}')`
/* The owner's own draft document, with a picture sent into it, and one kept to the colleague. */
const keptId = uuidv7()
await db`insert into file (id, workspace_id, project_id, author_id, name, body, audience)
         values (${keptId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Kept', ${db.json(doc('placeholder') as never)}, 'author')`
const heldForm = new FormData()
heldForm.set('file', new File([PNG], 'held.png', { type: 'image/png' }))
const held = await app.request(`/api/projects/${projectId}/uploads?into=${keptId}`, {
  method: 'POST',
  headers: { authorization: `Bearer ${a.token}` },
  body: heldForm,
})
assert.equal(held.status, 201, await held.clone().text())
const heldId = ((await held.json()) as { id: string }).id
await db`update file set body = ${db.json({
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'Only mine' }] },
    { type: 'attachment', attrs: { fileId: heldId, name: 'held.png', kind: 'image' } },
  ],
} as never)} where id = ${keptId}`
const chosenId = uuidv7()
await db`insert into file (id, workspace_id, project_id, author_id, name, body, audience)
         values (${chosenId}, ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'For Cole', ${db.json(doc('Between us') as never)}, 'chosen')`
await db`insert into file_reader (workspace_id, file_id, actor_id) values (${a.workspaceId}, ${chosenId}, ${colleague.ctx.actorId})`
/* Two events: one at a time, with the colleague in it, and one all day. */
await db`insert into event (id, workspace_id, project_id, author_id, title, all_day, starts_at, ends_at, time_zone, participant_ids, link)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Kick-off', false,
                 '2026-12-20T10:00:00Z', '2026-12-20T11:00:00Z', 'Europe/Paris', ${[colleague.ctx.actorId]}::uuid[], 'https://meet.example.com/x')`
await db`insert into event (id, workspace_id, project_id, author_id, title, all_day, starts_on, ends_on, time_zone)
         values (gen_random_uuid(), ${a.workspaceId}, ${projectId}, ${a.ctx.actorId}, 'Offsite', true, '2027-01-10', '2027-01-11', 'Europe/Paris')`
/* What each numbered thing is called there, by its kind and number. */
const numbered = await db<{ kind: string; number: number; name: string }[]>`
  select 'task' as kind, number, title as name from task where project_id = ${projectId} and deleted_at is null
  union all select 'post', number, title from post where project_id = ${projectId} and audience = 'project'
  union all select 'file', number, name from file where project_id = ${projectId} and deleted_at is null
  union all select 'event', number, title from event where project_id = ${projectId}`

/* The project's open room, and a room of chosen people the owner is not among. */
const roomId = uuidv7()
await db`insert into conversation (id, workspace_id, project_id, name, created_by) values (${roomId}, ${a.workspaceId}, ${projectId}, 'general', ${a.ctx.actorId})`
const firstMessage = uuidv7()
await db`insert into message (id, workspace_id, conversation_id, author_id, body, created_at)
         values (${firstMessage}, ${a.workspaceId}, ${roomId}, ${colleague.ctx.actorId}, ${db.json(doc('Morning all') as never)}, now() - interval '2 hours')`
await db`insert into message (id, workspace_id, conversation_id, author_id, body, parent_id, created_at)
         values (gen_random_uuid(), ${a.workspaceId}, ${roomId}, ${a.ctx.actorId}, ${db.json(doc('Morning') as never)}, ${firstMessage}, now() - interval '1 hour')`
const secretRoom = uuidv7()
await db`insert into conversation (id, workspace_id, project_id, name, created_by, chosen) values (${secretRoom}, ${a.workspaceId}, ${projectId}, 'pay', ${colleague.ctx.actorId}, true)`
await db`insert into conversation_member (id, workspace_id, conversation_id, actor_id, joined_at)
         values (gen_random_uuid(), ${a.workspaceId}, ${secretRoom}, ${colleague.ctx.actorId}, now()),
                (gen_random_uuid(), ${a.workspaceId}, ${secretRoom}, ${outsider.ctx.actorId}, now())`
await db`insert into message (id, workspace_id, conversation_id, author_id, body)
         values (gen_random_uuid(), ${a.workspaceId}, ${secretRoom}, ${colleague.ctx.actorId}, ${db.json(doc('SECRET SALARIES') as never)})`
/* A direct conversation between the two members. */
const direct = uuidv7()
await db`insert into conversation (id, workspace_id, project_id, name) values (${direct}, ${a.workspaceId}, null, null)`
await db`insert into conversation_member (id, workspace_id, conversation_id, actor_id, joined_at)
         values (gen_random_uuid(), ${a.workspaceId}, ${direct}, ${colleague.ctx.actorId}, now()),
                (gen_random_uuid(), ${a.workspaceId}, ${direct}, ${outsider.ctx.actorId}, now())`
await db`insert into message (id, workspace_id, conversation_id, author_id, body)
         values (gen_random_uuid(), ${a.workspaceId}, ${direct}, ${colleague.ctx.actorId}, ${db.json(doc('A DIRECT WORD') as never)})`
/* And a channel outside every project, the owner in it. */
const lobby = uuidv7()
await db`insert into conversation (id, workspace_id, project_id, name, channel, created_by) values (${lobby}, ${a.workspaceId}, null, 'lobby', true, ${a.ctx.actorId})`
await db`insert into conversation_member (id, workspace_id, conversation_id, actor_id, joined_at)
         values (gen_random_uuid(), ${a.workspaceId}, ${lobby}, ${a.ctx.actorId}, now()),
                (gen_random_uuid(), ${a.workspaceId}, ${lobby}, ${colleague.ctx.actorId}, now())`
await db`insert into message (id, workspace_id, conversation_id, author_id, body, created_at)
         values (gen_random_uuid(), ${a.workspaceId}, ${lobby}, ${colleague.ctx.actorId}, ${db.json(doc('Hello lobby') as never)}, now() - interval '1 hour')`

/* ----------------------------------------------------------------- rights */

test('a member is refused, and so is a token, a wrong password and a missing one', async () => {
  const r = await as(memberToken, '/workspace/export', { method: 'POST', body: JSON.stringify({ password: PASSWORD }) })
  assert.equal(r.status, 403)
  assert.equal((await as(memberToken, '/workspace/exports')).status, 403)
  assert.equal((await as(outsiderToken, '/workspace/export', { method: 'POST', body: JSON.stringify({ dry: true }) })).status, 403)

  const key = await issueApiToken(a.ctx.actorId, a.workspaceId, 'agent', [], 30)
  assert.equal((await as(key, '/workspace/export', { method: 'POST', body: JSON.stringify({ password: PASSWORD }) })).status, 403)
  assert.equal((await as(key, '/workspace/exports')).status, 403)

  /* An import's own token is not the owner at the screen either. */
  const imp = await issueAccessToken({ sub: a.ctx.actorId, workspace_id: a.workspaceId, via: 'import', imp: uuidv7() })
  assert.equal((await as(imp, '/workspace/export', { method: 'POST', body: JSON.stringify({ password: PASSWORD }) })).status, 403)

  const wrong = await as(a.token, '/workspace/export', { method: 'POST', body: JSON.stringify({ password: 'not it' }) })
  assert.equal(wrong.status, 403)
  const none = await as(a.token, '/workspace/export', { method: 'POST', body: JSON.stringify({}) })
  assert.equal(none.status, 403)
  const [{ n } = { n: -1 }] = await db<
    { n: number }[]
  >`select count(*)::int as n from workspace_export where workspace_id = ${a.workspaceId}`
  assert.equal(n, 0, 'nothing started without the proof')
})

test('the dry run says what it would hold and what it asks', async () => {
  const r = await as(a.token, '/workspace/export', { method: 'POST', body: JSON.stringify({ dry: true }) })
  assert.equal(r.status, 200)
  const facts = (await r.json()) as { projects: number; people: number; asks: string }
  assert.equal(facts.projects, 1)
  assert.equal(facts.people, 3)
  assert.equal(facts.asks, 'password')
})

/* ----------------------------------------------------------- the archive */

let archivePath = ''
let exportId = ''

test('the press starts one, writes it to the security log, and a second waits', async () => {
  const r = await as(a.token, '/workspace/export', { method: 'POST', body: JSON.stringify({ password: PASSWORD }) })
  assert.equal(r.status, 202)
  exportId = ((await r.json()) as { id: string }).id
  const again = await as(a.token, '/workspace/export', { method: 'POST', body: JSON.stringify({ password: PASSWORD }) })
  assert.equal(again.status, 409)
  const [line] = await db<{ kind: string; meta: { export_id: string } }[]>`
    select kind, meta from security_event where workspace_id = ${a.workspaceId} and kind = 'workspace.export'`
  assert.equal(line?.meta.export_id, exportId)
})

test('the worker builds it, and only the owner gets a link to it', async () => {
  await buildExport({ id: exportId, workspace_id: a.workspaceId, actor_id: a.ctx.actorId })
  const list = (await (await as(a.token, '/workspace/exports')).json()) as {
    exports: { id: string; state: string; size: number; counts: Record<string, number>; error: string | null }[]
  }
  const mine = list.exports.find((e) => e.id === exportId)!
  assert.equal(mine.error, null)
  assert.equal(mine.state, 'ready')
  assert.ok(mine.size > 0)
  assert.equal(mine.counts.tasks, 2, 'the task in the bin is not in it')

  assert.equal((await as(memberToken, `/workspace/exports/${exportId}/link`, { method: 'POST' })).status, 403)
  const link = await as(a.token, `/workspace/exports/${exportId}/link`, { method: 'POST' })
  assert.equal(link.status, 200)
  const { url } = (await link.json()) as { url: string }
  /* For its reader only: the link alone, or in somebody else's hands, opens nothing. */
  assert.equal((await app.request(url)).status, 403)
  assert.equal((await app.request(url, { headers: { authorization: `Bearer ${memberToken}` } })).status, 403)
  /* Not a way round NEVER_VIA_MCP: the owner's own API token opens nothing, nor an import's. */
  const tool = await issueApiToken(a.ctx.actorId, a.workspaceId, 'agent', [], 30)
  assert.equal((await app.request(url, { headers: { authorization: `Bearer ${tool}` } })).status, 403)
  const imp = await issueAccessToken({ sub: a.ctx.actorId, workspace_id: a.workspaceId, via: 'import', imp: uuidv7() })
  assert.equal((await app.request(url, { headers: { authorization: `Bearer ${imp}` } })).status, 403)
  /* A signature changed by a character is no link. */
  assert.equal(
    (await app.request(`${url.slice(0, -1)}${url.endsWith('0') ? '1' : '0'}`, { headers: { authorization: `Bearer ${a.token}` } })).status,
    403,
  )
  const got = await app.request(url, { headers: { authorization: `Bearer ${a.token}` } })
  assert.equal(got.status, 200)
  assert.match(got.headers.get('content-disposition') ?? '', /attachment; filename="tuff-.*\.zip"/)
  archivePath = join(dir, 'a.zip')
  await writeFile(archivePath, new Uint8Array(await got.arrayBuffer()))
  const [seen] = await db<{ n: number }[]>`
    select count(*)::int as n from security_event where workspace_id = ${a.workspaceId} and kind = 'workspace.export.download'`
  assert.equal(seen?.n, 1)
  /* Every fetch is a line, not every link: the same link again is another. */
  await app.request(url, { headers: { authorization: `Bearer ${a.token}` } })
  const [again] = await db<{ n: number }[]>`
    select count(*)::int as n from security_event where workspace_id = ${a.workspaceId} and kind = 'workspace.export.download'`
  assert.equal(again?.n, 2)
  /* Ten minutes to the second. */
  assert.equal(
    ((await (await as(a.token, `/workspace/exports/${exportId}/link`, { method: 'POST' })).json()) as { expires_in: number }).expires_in,
    600,
  )
})

test('it holds the work, and nothing the owner could not read or should not take', async () => {
  const zip = await ZipReader.open(archivePath, { names: ENTRY_NAMES })
  const all: string[] = []
  for (const name of zip.entries.keys()) {
    if (!name.startsWith('files/')) all.push((await zip.read(name)).toString('utf8'))
  }
  const text = all.join('\n')
  assert.match(text, /Ship the site/)
  assert.match(text, /Morning all/)
  assert.match(text, /Hello lobby/)
  assert.doesNotMatch(text, /SECRET SALARIES/, 'a room of chosen people the owner is not in')
  assert.doesNotMatch(text, /A DIRECT WORD/, 'a direct conversation')
  assert.doesNotMatch(text, /IN THE BIN/, 'a deleted task')
  assert.doesNotMatch(text, /THEIR DRAFT/, 'somebody else’s draft')
  assert.match(text, /My own draft/)
  assert.ok(!zip.has(`projects/${projectId}/messages/${secretRoom}.ndjson`))
  assert.doesNotMatch(text, /password|token_hash|totp|refresh|key_enc|storage_key/i)
  const people = await zip.json<{ name: string; email: string; role: string }[]>('people.json')
  assert.equal(people.length, 3)
  for (const p of people) assert.deepEqual(Object.keys(p).sort(), ['email', 'name', 'ref', 'role'])
  assert.deepEqual(new Uint8Array(await zip.read(`files/${uploadId}`)), PNG)
  const manifest = await zip.json<{ format: string; version: number; workspace: { slug: string } }>('tuff-export.json')
  assert.equal(manifest.format, 'tuff-export')
  assert.equal(manifest.version, 1)
  assert.ok(manifest.workspace.slug)
  assert.ok(zip.has(`projects/${projectId}/events.ndjson`))
  assert.doesNotMatch(text, /signature=|X-Amz|\/api\/files\//, 'no signed link and no address of this server')
})

test('handed over between the press and the build, it stops', async () => {
  const id = uuidv7()
  await db`insert into workspace_export (id, workspace_id, actor_id) values (${id}, ${a.workspaceId}, ${colleague.ctx.actorId})`
  await buildExport({ id, workspace_id: a.workspaceId, actor_id: colleague.ctx.actorId })
  const [row] = await db<{ state: string; storage_key: string | null }[]>`select state, storage_key from workspace_export where id = ${id}`
  assert.equal(row?.state, 'failed')
  assert.equal(row?.storage_key, null)
})

/* --------------------------------------------------------------- back in */

const b = await makeOwner()
/* The colleague is in B too, so the import finds them by email. */
await db`insert into membership (id, workspace_id, actor_id, role, joined_at)
         values (gen_random_uuid(), ${b.workspaceId}, ${colleague.ctx.actorId}, 'member', now())`

const upload = (token: string, bytes: Uint8Array) =>
  app.request('/api/import/tuff/archive', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/zip', 'content-length': String(bytes.byteLength) },
    body: bytes,
  })

/** Uploaded, shown, then started by the press — what the screen does. */
/** The worker's reading of a waiting archive, until this one has its preview. */
async function prepared(id: string): Promise<Preview> {
  /* Oldest first, across every workspace on the shared database: others' may come before. */
  for (let i = 0; i < 300; i++) {
    const [row] = await db<{ progress: { preview?: Preview } }[]>`select progress from linear_import where id = ${id}`
    if (row?.progress.preview) return row.progress.preview
    await prepareWork()
  }
  throw new Error('the preview was never read')
}

async function bring(token: string, bytes: Uint8Array): Promise<{ id: string; preview: Preview }> {
  const r = await upload(token, bytes)
  assert.equal(r.status, 201, await r.clone().text())
  const { id } = (await r.json()) as { id: string }
  const out = { id, preview: await prepared(id) }
  const started = await as(token, `/import/tuff/${out.id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })
  assert.equal(started.status, 202, await started.clone().text())
  return out
}
type Preview = {
  partial: boolean
  projects: { ref: string; name: string; slug: string; exists: boolean; people: { email: string; rights: string[] }[] }[]
  matched: number
  unmatched: number
  absent: { name: string; email: string; projects: string[] }[]
  left_behind: Record<string, number>
}

/** An archive's entries written again, its manifest changed — another archive, by its print. */
async function rewritten(
  from: string,
  to: string,
  change: (manifest: Record<string, unknown>) => void,
  project?: (p: Record<string, unknown>) => void,
) {
  const zip = await ZipReader.open(from, { names: ENTRY_NAMES })
  const w = new ZipWriter(to)
  for (const name of zip.entries.keys()) {
    let bytes: Buffer = await zip.read(name, 1024 * 1024 * 1024)
    if (name === 'tuff-export.json') {
      const m = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>
      change(m)
      bytes = Buffer.from(JSON.stringify(m))
    } else if (project && name.endsWith('/project.json')) {
      const p = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>
      project(p)
      bytes = Buffer.from(JSON.stringify(p))
    }
    await w.add(name, new Uint8Array(bytes))
  }
  await w.close()
  return new Uint8Array(await readFile(to))
}

async function runImport(id: string) {
  for (let i = 0; i < 50; i++) {
    const [job] = await db<(Claimed & { state: string; key_enc: string })[]>`
      select id, workspace_id, actor_id, key_enc, teams, progress, source, state from linear_import where id = ${id}`
    if (!job || job.state !== 'running') return job
    await tuffTurn(job, openSecret(job.key_enc)!)
  }
  throw new Error('the import never ended')
}

test('only the owner of the workspace it goes into may bring an archive', async () => {
  const bytes = new Uint8Array(await readFile(archivePath))
  const bMember = await issueAccessToken({ sub: colleague.ctx.actorId, workspace_id: b.workspaceId })
  assert.equal((await upload(bMember, bytes)).status, 403)
  const key = await issueApiToken(b.ctx.actorId, b.workspaceId, 'agent', [], 30)
  assert.equal((await upload(key, bytes)).status, 403)
})

test('what is not a Tuff archive is refused, and one from a newer Tuff by name', async () => {
  const junk = await upload(b.token, new TextEncoder().encode('not a zip at all, just words'))
  assert.equal(junk.status, 400)
  const newer = join(dir, 'newer.zip')
  const w = new ZipWriter(newer)
  await w.add('tuff-export.json', JSON.stringify({ format: 'tuff-export', version: 99 }))
  await w.close()
  const r = await upload(b.token, new Uint8Array(await readFile(newer)))
  assert.equal(r.status, 400)
  assert.match(((await r.json()) as { error: { message: string } }).error.message, /newer version/)
})

test('the worker’s doors take nothing but a running Tuff import’s token', async () => {
  for (const path of ['/import/tuff/tasks', '/import/tuff/project', '/import/tuff/messages', '/import/tuff/docs']) {
    assert.equal((await as(b.token, path, { method: 'POST', body: '{}' })).status, 403, path)
    const stray = await issueAccessToken({ sub: b.ctx.actorId, workspace_id: b.workspaceId, via: 'import', imp: uuidv7() })
    assert.equal((await as(stray, path, { method: 'POST', body: '{}' })).status, 403, path)
  }
})

let print = ''
test('an uploaded archive waits, showing whom it adds where, and starts only on the press', async () => {
  const r = await upload(b.token, new Uint8Array(await readFile(archivePath)))
  assert.equal(r.status, 201, await r.clone().text())
  const { id, preview: answered } = (await r.json()) as { id: string; preview?: Preview }
  assert.equal(answered, undefined, 'the request reads no preview: the worker does')
  /* Not before the screen could show what it adds. */
  const early = await as(b.token, `/import/tuff/${id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })
  assert.equal(early.status, 409)
  assert.equal(((await early.json()) as { error: { code: string } }).error.code, 'not_ready')
  const preview = await prepared(id)
  assert.equal(preview.partial, false)
  const website = preview.projects.find((x) => x.ref === projectId)!
  assert.equal(website.name, 'Website')
  assert.deepEqual(
    website.people.map((x) => [x.email, [...x.rights].sort()]),
    [[colleagueEmail!.email, ['manage', 'task.create']]],
    'the colleague, with the rights they would have',
  )
  const [row] = await db<{ state: string; archive_print: string }[]>`select state, archive_print from linear_import where id = ${id}`
  assert.equal(row?.state, 'waiting')
  print = row!.archive_print
  /* Nothing happens by itself: a turn of the worker brings nothing, and no line is logged yet. */
  const [none] = await db`select 1 from project where workspace_id = ${b.workspaceId} and imported_from like ${`tuff:%`}`
  assert.equal(none, undefined)
  const [unlogged] = await db`select 1 from security_event where workspace_id = ${b.workspaceId} and kind = 'workspace.import'`
  assert.equal(unlogged, undefined)
  /* The press must say it is the press. */
  assert.equal((await as(b.token, `/import/tuff/${id}/start`, { method: 'POST', body: '{}' })).status, 400)
  const bMember = await issueAccessToken({ sub: colleague.ctx.actorId, workspace_id: b.workspaceId })
  assert.equal((await as(bMember, `/import/tuff/${id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })).status, 403)
  /* Cancelled, it goes, archive and all. */
  assert.equal((await as(b.token, `/import/linear/${id}/stop`, { method: 'POST' })).status, 200)
  const [gone] = await db<{ state: string; archive_key: string | null }[]>`select state, archive_key from linear_import where id = ${id}`
  assert.equal(gone?.state, 'failed')
  assert.equal(gone?.archive_key, null)
})

let roundTrip = ''
test('exported here and imported there, the work is the same', async () => {
  const { id, preview } = await bring(b.token, new Uint8Array(await readFile(archivePath)))
  roundTrip = id
  assert.equal(preview.projects[0]!.slug, sourceSlug, 'the screen says the address it keeps')
  const away = await db<{ email: string }[]>`
    select email::text from app_user where actor_id in (${outsider.ctx.actorId}, ${a.ctx.actorId}) order by email`
  assert.deepEqual(
    preview.absent.map((x) => [x.email, x.projects]).sort(),
    away.map((x) => [x.email, ['Website']]),
    'who is not here, and where they were',
  )
  const [logged] = await db`select 1 from security_event where workspace_id = ${b.workspaceId} and kind = 'workspace.import'`
  assert.ok(logged)
  const job = await runImport(id)
  assert.equal(job?.state, 'done', JSON.stringify(job))
  const [gone] = await db<{ archive_key: string | null }[]>`select archive_key from linear_import where id = ${id}`
  assert.equal(gone?.archive_key, null, 'the archive goes when the import ends')

  const [p] = await db<{ id: string; name: string; key: string }[]>`
    select id, name, key from project where workspace_id = ${b.workspaceId} and imported_from = ${`tuff:${print}:${projectId}`}`
  assert.equal(p?.name, 'Website')
  assert.equal(p?.key, 'WEB')
  const tasks = await db<
    {
      id: string
      number: number
      title: string
      body: unknown
      priority: string
      assignee_ids: string[]
      parent_id: string | null
      cycle_id: string | null
    }[]
  >`
    select id, number, title, body, priority::text, assignee_ids, parent_id, cycle_id from task where project_id = ${p!.id} and deleted_at is null order by number`
  assert.deepEqual(
    tasks.map((t) => [t.number, t.title]),
    [
      [41, 'Ship the site'],
      [42, 'A part of it'],
    ],
  )
  const ship = tasks[0]!
  assert.equal(ship.priority, 'high')
  assert.deepEqual(ship.assignee_ids, [colleague.ctx.actorId], 'matched by email')
  assert.ok(ship.cycle_id)
  assert.equal(tasks[1]!.parent_id, ship.id)
  assert.match(words(ship.body), /Written by/)
  assert.match(words(ship.body), new RegExp(`"id":"${colleague.ctx.actorId}"`), 'a mention of somebody matched names them here')
  /* The picture is the copy brought into this project, never the old id. */
  const fileIds = [...words(ship.body).matchAll(/"fileId":"([0-9a-f-]{36})"/g)].map((m) => m[1])
  assert.equal(fileIds.length, 1)
  assert.notEqual(fileIds[0], uploadId)
  const [brought] = await db<{ project_id: string; storage_key: string; name: string }[]>`
    select project_id, storage_key, name from file where id = ${fileIds[0]!}`
  assert.equal(brought?.project_id, p!.id)
  assert.equal(brought?.name, 'shot.png')

  const [labelled] =
    await db`select 1 from task_label tl join label l on l.id = tl.label_id where tl.task_id = ${ship.id} and l.name = 'Launch'`
  assert.ok(labelled)
  const comments = await db<{ said_as: string; author_id: string; parent_id: string | null; origin: string }[]>`
    select said_as, author_id, parent_id, origin::text from comment where object_id = ${ship.id} order by created_at`
  assert.equal(comments.length, 2)
  assert.ok(
    comments.every((c) => c.author_id === b.ctx.actorId && c.origin === 'import'),
    'every row is the importer’s',
  )
  assert.ok(comments[1]!.parent_id, 'a reply stays a reply')

  const [post] = await db<{ title: string }[]>`select title from post where project_id = ${p!.id}`
  assert.equal(post?.title, 'We launch Monday')
  const docs = await db<
    {
      id: string
      name: string
      url: string | null
      body: unknown
      folder_id: string | null
      audience: string
      held_by: string | null
      version: number
    }[]
  >`
    select id, name, url, body, folder_id, audience, held_by, version from file
    where project_id = ${p!.id} and deleted_at is null order by name`
  assert.deepEqual(docs.map((d) => d.name).sort(), ['Brief', 'Designs', 'Figma', 'For Cole', 'Inside', 'Kept', 'held.png', 'shot.png'])
  const named = (n: string) => docs.find((d) => d.name === n)!
  assert.match(words(named('Brief').body), /The brief, written/)
  assert.equal(named('Figma').url, 'https://figma.com/file/x')
  /* A folder, and what is in it. */
  assert.equal(named('Inside').folder_id, named('Designs').id)
  /* A document's versions, as it had them. */
  const versions = await db<{ version: number; body: unknown }[]>`
    select version, body from file_version where file_id = ${named('Brief').id} order by version`
  assert.deepEqual(
    versions.map((v) => v.version),
    [1, 2, 3],
  )
  assert.match(words(versions[0]!.body), /The brief, first/)
  assert.equal(named('Brief').version, 3)
  /* The owner's draft stays theirs, its picture held by it and named by it. */
  assert.equal(named('Kept').audience, 'author')
  assert.equal(named('held.png').held_by, named('Kept').id)
  assert.match(words(named('Kept').body), new RegExp(`"fileId":"${named('held.png').id}"`))
  assert.match(words(named('Kept').body), /Only mine/)
  /* Kept to chosen people, it stays kept to them. */
  assert.equal(named('For Cole').audience, 'chosen')
  const readers = await db<{ actor_id: string }[]>`select actor_id from file_reader where file_id = ${named('For Cole').id}`
  assert.deepEqual(
    readers.map((r) => r.actor_id),
    [colleague.ctx.actorId],
  )

  /* The addresses: the project's, and every number in it opens the same thing. */
  const listed = (await (await as(b.token, '/projects')).json()) as
    | { projects?: { id: string; slug: string }[] }
    | { id: string; slug: string }[]
  const all = Array.isArray(listed) ? listed : (listed.projects ?? [])
  assert.equal(all.find((x) => x.id === p!.id)?.slug, sourceSlug, 'the project keeps its address')
  for (const n of numbered) {
    const r = await as(b.token, `/projects/${p!.id}/at/${n.number}?kind=${n.kind}`)
    assert.equal(r.status, 200, `${n.kind} ${n.number}`)
    const { id: there } = (await r.json()) as { id: string }
    const [row] =
      n.kind === 'task'
        ? await db<{ name: string }[]>`select title as name from task where id = ${there}`
        : n.kind === 'post'
          ? await db<{ name: string }[]>`select title as name from post where id = ${there}`
          : n.kind === 'file'
            ? await db<{ name: string }[]>`select name from file where id = ${there}`
            : await db<{ name: string }[]>`select title as name from event where id = ${there}`
    assert.equal(row?.name, n.name, `${n.kind} ${n.number} is ${n.name}`)
  }
  /* The next thing made comes after every number brought. */
  const [seqs] = await db<{ seq: number; task_seq: number }[]>`select seq, task_seq from project where id = ${p!.id}`
  assert.ok(seqs!.task_seq >= 42)
  assert.ok(seqs!.seq >= Math.max(...numbered.filter((n) => n.kind !== 'task').map((n) => n.number)))

  /* A draft is made only in person, never through a tool: counted, not brought — and nobody else's came. */
  const posts = await db<{ title: string; audience: string }[]>`
    select title, audience from post where project_id = ${p!.id} order by title`
  assert.deepEqual(
    posts.map((x) => [x.title, x.audience]),
    [['We launch Monday', 'project']],
  )
  void draftPost

  /* Events, with the colleague in the one they were in. */
  const events = await db<{ title: string; participant_ids: string[]; all_day: boolean; link: string | null }[]>`
    select title, participant_ids, all_day, link from event where project_id = ${p!.id} order by title`
  assert.deepEqual(
    events.map((e) => [e.title, e.all_day]),
    [
      ['Kick-off', false],
      ['Offsite', true],
    ],
  )
  assert.deepEqual(events[0]!.participant_ids, [colleague.ctx.actorId])
  assert.equal(events[0]!.link, 'https://meet.example.com/x')

  /* What came, said; the import is read at its own door, not the apps' list of imports. */
  const mine = (await (await as(b.token, '/import/tuff')).json()) as {
    imports: { id: string; state: string; report: Record<string, number>; preview: Preview | null; done: number; of: number }[]
  }
  const run = mine.imports.find((i) => i.id === id)!
  assert.equal(run.state, 'done')
  assert.equal(run.done, run.of)
  assert.equal(run.report.tasks, 2)
  assert.equal(run.report.events, 2)
  assert.equal(run.report.folders, 1)
  assert.equal(run.report.projects, 1)
  assert.equal(run.report.drafts_left, 1)
  const general = (await (await as(b.token, '/import')).json()) as { imports: { id: string }[] }
  assert.ok(!general.imports.some((i) => i.id === id), 'GET /import lists only what the apps decode')

  const rooms = await db<
    { id: string; name: string }[]
  >`select id, name from conversation where project_id = ${p!.id} and deleted_at is null`
  assert.deepEqual(
    rooms.map((r) => r.name),
    ['general'],
    'the room of chosen people did not come',
  )
  const msgs = await db<{ said_as: string; parent_id: string | null; created_at: Date }[]>`
    select said_as, parent_id, created_at from message where conversation_id = ${rooms[0]!.id} order by created_at`
  assert.equal(msgs.length, 2)
  assert.ok(msgs[1]!.parent_id, 'a thread stays a thread')
  assert.ok(msgs[0]!.created_at < new Date(Date.now() - 60 * 60 * 1000), 'dated when it was said')

  const [lobbyHere] = await db<{ id: string }[]>`
    select id from conversation where workspace_id = ${b.workspaceId} and project_id is null and name = 'lobby'`
  assert.ok(lobbyHere)
  const members = await db<{ actor_id: string }[]>`select actor_id from conversation_member where conversation_id = ${lobbyHere!.id}`
  assert.deepEqual(new Set(members.map((m) => m.actor_id)), new Set([b.ctx.actorId, colleague.ctx.actorId]))
  const [hello] = await db`select 1 from message where conversation_id = ${lobbyHere!.id}`
  assert.ok(hello)

  /* The colleague, on the project, with the rights they had there. */
  const [on] = await db<
    { rights: string[] }[]
  >`select rights::text[] as rights from project_member where project_id = ${p!.id} and actor_id = ${colleague.ctx.actorId}`
  assert.deepEqual([...(on?.rights ?? [])].sort(), ['manage', 'task.create'])
  void colleagueEmail
})

test('the archive’s people who are not here are invited only on the press, and once', async () => {
  const [o] = await db<{ email: string }[]>`select email::text from app_user where actor_id = ${outsider.ctx.actorId}`
  const invites = () => db<{ project_ids: string[]; rights: string[] }[]>`
    select project_ids, rights::text[] as rights from invite where workspace_id = ${b.workspaceId} and email = ${o!.email}`
  assert.equal((await invites()).length, 0, 'the import invited nobody by itself')
  const bMember = await issueAccessToken({ sub: colleague.ctx.actorId, workspace_id: b.workspaceId })
  const press = (token: string, body: unknown) =>
    as(token, `/import/tuff/${roundTrip}/invite`, { method: 'POST', body: JSON.stringify(body) })
  assert.equal((await press(bMember, { confirm: true })).status, 403)
  assert.equal((await press(b.token, {})).status, 400, 'the press says it is the press')
  const r = await press(b.token, { confirm: true })
  assert.equal(r.status, 200, await r.clone().text())
  assert.deepEqual(await r.json(), { invited: 2, skipped: 0, not_sent: 0 }, 'the outsider, and the owner there, who is not here')
  const [p] = await db<{ id: string }[]>`
    select id from project where workspace_id = ${b.workspaceId} and imported_from = ${`tuff:${print}:${projectId}`}`
  const sent = await invites()
  assert.equal(sent.length, 1)
  assert.deepEqual(sent[0]!.project_ids, [p!.id], 'onto the project they were on')
  assert.deepEqual(sent[0]!.rights, ['task.create'], 'with the rights they had there')
  assert.equal((await press(b.token, { confirm: true })).status, 409, 'once')
  const run = ((await (await as(b.token, '/import/tuff')).json()) as { imports: { id: string; invited: number }[] }).imports.find(
    (i) => i.id === roundTrip,
  )
  assert.equal(run?.invited, 2)
})

test('the same archive brought twice brings only what is missing, and puts nobody back', async () => {
  /* The colleague is taken off the project here after the first import. */
  const [p0] = await db<
    { id: string }[]
  >`select id from project where workspace_id = ${b.workspaceId} and imported_from = ${`tuff:${print}:${projectId}`}`
  await db`update project_member set deleted_at = now() where project_id = ${p0!.id} and actor_id = ${colleague.ctx.actorId}`
  const { id, preview } = await bring(b.token, new Uint8Array(await readFile(archivePath)))
  assert.equal(preview.projects.find((x) => x.ref === projectId)!.exists, true, 'the screen says it adds to a project here')
  const job = await runImport(id)
  assert.equal(job?.state, 'done')
  const [back] =
    await db`select 1 from project_member where project_id = ${p0!.id} and actor_id = ${colleague.ctx.actorId} and deleted_at is null`
  assert.equal(back, undefined, 'somebody taken off is not put back')
  const [{ n } = { n: -1 }] = await db<{ n: number }[]>`
    select count(*)::int as n from project where workspace_id = ${b.workspaceId} and imported_from = ${`tuff:${print}:${projectId}`} and deleted_at is null`
  assert.equal(n, 1)
  const [p] = await db<
    { id: string }[]
  >`select id from project where workspace_id = ${b.workspaceId} and imported_from = ${`tuff:${print}:${projectId}`}`
  const [{ t } = { t: -1 }] = await db<{ t: number }[]>`select count(*)::int as t from task where project_id = ${p!.id}`
  assert.equal(t, 2)
  const [{ f } = { f: -1 }] = await db<{ f: number }[]>`select count(*)::int as f from file where project_id = ${p!.id}`
  assert.equal(f, 8)
  const [{ e } = { e: -1 }] = await db<{ e: number }[]>`select count(*)::int as e from event where project_id = ${p!.id}`
  assert.equal(e, 2)
})

test('another archive naming a known project’s id takes up nothing: it makes a project of its own', async () => {
  const [real] = await db<
    { id: string }[]
  >`select id from project where workspace_id = ${b.workspaceId} and imported_from = ${`tuff:${print}:${projectId}`}`
  const before = await db<{ actor_id: string; rights: string[] }[]>`
    select actor_id, rights::text[] as rights from project_member where project_id = ${real!.id} order by actor_id, created_at`
  /* The same refs, another manifest, and the outsider written in with manage. */
  await db`insert into membership (id, workspace_id, actor_id, role, joined_at)
           values (gen_random_uuid(), ${b.workspaceId}, ${outsider.ctx.actorId}, 'member', now())`
  const [o] = await db<{ email: string }[]>`select email::text from app_user where actor_id = ${outsider.ctx.actorId}`
  const crafted = await rewritten(
    archivePath,
    join(dir, 'crafted.zip'),
    (m) => {
      m.exported_at = new Date().toISOString()
    },
    (p) => {
      p.members = [{ email: o!.email, rights: ['manage'] }]
    },
  )
  const { id, preview } = await bring(b.token, crafted)
  assert.equal(preview.projects.find((x) => x.ref === projectId)!.exists, false, 'another archive’s project is a new one')
  /* The screen said so before the press. */
  assert.deepEqual(preview.projects.find((x) => x.ref === projectId)!.people.find((x) => x.email === o!.email)?.rights, ['manage'])
  assert.equal((await runImport(id))?.state, 'done')
  const after = await db<{ actor_id: string; rights: string[] }[]>`
    select actor_id, rights::text[] as rights from project_member where project_id = ${real!.id} order by actor_id, created_at`
  assert.deepEqual(after, before, 'the real project is untouched')
  const copies = await db<{ id: string }[]>`
    select id from project where workspace_id = ${b.workspaceId} and imported_from like ${`tuff:%:${projectId}`} and deleted_at is null`
  assert.equal(copies.length, 2)
})

test('a ref twice in one page is written once, and a body names no row of the archive’s but its files', async () => {
  const crafted = await rewritten(archivePath, join(dir, 'doors.zip'), (m) => {
    m.exported_at = '2026-01-01T00:00:00.000Z'
  })
  const r = await upload(b.token, crafted)
  assert.equal(r.status, 201)
  const { id } = (await r.json()) as { id: string }
  await prepared(id)
  await as(b.token, `/import/tuff/${id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })
  const token = await issueAccessToken({ sub: b.ctx.actorId, workspace_id: b.workspaceId, via: 'import', imp: id })
  const zip = await ZipReader.open(join(dir, 'doors.zip'), { names: ENTRY_NAMES })
  const project = await zip.json(`projects/${projectId}/project.json`)
  const made = (await (await as(token, '/import/tuff/project', { method: 'POST', body: JSON.stringify({ project }) })).json()) as {
    project_id: string
  }
  const ref = uuidv7()
  const line = {
    ref,
    number: 900,
    parent: null,
    list: null,
    title: 'Twice in one page',
    body: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          attrs: {
            taskId: uuidv7(),
            project_id: 'x',
            textAlign: 'left',
            anything: uploadId,
            nested: { taskId: uuidv7(), keep: 'y', deeper: { id: 'z', ref: uploadId, word: 'w' } },
            list: [uploadId, 'ok'],
          },
          fileId: uploadId,
          stray: { anything: 'not a node key' },
          content: [{ type: 'text', text: 'words', marks: [{ type: 'link', attrs: { href: 'https://example.com', id: uploadId } }] }],
        },
      ],
    },
    priority: null,
    due_on: null,
    starts_at: null,
    ends_at: null,
    completed_at: null,
    created_at: null,
    author: null,
    assignees: [],
    labels: [],
    cycle: null,
    comments: [],
  }
  const w = await as(token, '/import/tuff/tasks', {
    method: 'POST',
    body: JSON.stringify({ project_id: made.project_id, tasks: [line, line] }),
  })
  assert.deepEqual(await w.json(), { written: 1 })
  const [t] = await db<
    { body: { content: { attrs: Record<string, unknown>; content: { marks: { attrs: Record<string, unknown> }[] }[] }[] } }[]
  >`
    select body from task where project_id = ${made.project_id} and title = 'Twice in one page'`
  assert.deepEqual(t!.body.content[0]!.attrs, { textAlign: 'left', nested: { keep: 'y', deeper: { word: 'w' } }, list: ['ok'] })
  assert.deepEqual(Object.keys(t!.body.content[0]!).sort(), ['attrs', 'content', 'type'], 'no key a node does not have')
  assert.deepEqual(t!.body.content[0]!.content[0]!.marks[0]!.attrs, { href: 'https://example.com' })
  await as(b.token, `/import/linear/${id}/stop`, { method: 'POST' })
})

/* A workspace of its own for the last two: the ones above spent the owner's ten uploads an hour. */
const c2 = await makeOwner()

test('the worker’s copy of an archive goes when its import fails, and the sweep takes stopped ones', async () => {
  const crafted = await rewritten(archivePath, join(dir, 'copy.zip'), (m) => {
    m.exported_at = '2025-01-01T00:00:00.000Z'
  })
  const { id } = await bring(c2.token, crafted)
  /* A copy that cannot be read: the turn stops the import, and the copy goes. */
  const copy = join(tmpdir(), `tuff-import-${id}.zip`)
  await writeFile(copy, 'not an archive any more')
  const [job] = await db<(Claimed & { key_enc: string })[]>`
    select id, workspace_id, actor_id, key_enc, teams, progress, source from linear_import where id = ${id}`
  await tuffTurn(job!, openSecret(job!.key_enc)!)
  const [after] = await db<{ state: string }[]>`select state from linear_import where id = ${id}`
  assert.equal(after?.state, 'failed')
  assert.equal(await stat(copy).catch(() => null), null)

  /* Stopped by the person, its copy left behind: the sweep takes it, and keeps a running one's. */
  const stopped = join(tmpdir(), `tuff-import-${id}.zip`)
  await writeFile(stopped, 'left behind')
  const live = await bring(
    c2.token,
    await rewritten(archivePath, join(dir, 'live.zip'), (m) => {
      m.exported_at = '2024-01-01T00:00:00.000Z'
    }),
  )
  const kept = join(tmpdir(), `tuff-import-${live.id}.zip`)
  await writeFile(kept, 'in use')
  await sweepCopies(Date.now() + 3_600_000)
  assert.equal(await stat(stopped).catch(() => null), null)
  assert.ok(await stat(kept).catch(() => null))
  await as(c2.token, `/import/linear/${live.id}/stop`, { method: 'POST' })
  await rm(kept, { force: true })
})

test('an upload says its size, and waits behind an import already running', async () => {
  const r = await app.request('/api/import/tuff/archive', {
    method: 'POST',
    headers: { authorization: `Bearer ${c2.token}`, 'content-type': 'application/zip' },
    body: new ReadableStream({
      start(c) {
        c.enqueue(new Uint8Array([1, 2, 3]))
        c.close()
      },
    }),
    duplex: 'half',
  } as RequestInit)
  assert.equal(r.status, 411)
  const running = await bring(
    c2.token,
    await rewritten(archivePath, join(dir, 'running.zip'), (m) => {
      m.exported_at = '2023-01-01T00:00:00.000Z'
    }),
  )
  assert.equal((await upload(c2.token, new Uint8Array(await readFile(archivePath)))).status, 409)
  await as(c2.token, `/import/linear/${running.id}/stop`, { method: 'POST' })
})

test('the print covers every entry, not only the manifest', async () => {
  /* The manifest kept as it is, a project's description changed. */
  const changed = await rewritten(
    archivePath,
    join(dir, 'same-manifest.zip'),
    () => {},
    (p) => {
      p.description = 'changed behind the manifest'
    },
  )
  const r = await upload(c2.token, changed)
  assert.equal(r.status, 201)
  const { id } = (await r.json()) as { id: string }
  const [row] = await db<{ archive_print: string }[]>`select archive_print from linear_import where id = ${id}`
  assert.notEqual(row?.archive_print, print)
  await as(c2.token, `/import/linear/${id}/stop`, { method: 'POST' })
})

test('a turn ends on junk lines too, with its place kept past them', async () => {
  /* Five thousand lines that are no task, and one that is, at the end. */
  const zip = await ZipReader.open(archivePath, { names: ENTRY_NAMES })
  const path = join(dir, 'junk.zip')
  const w = new ZipWriter(path)
  for (const name of zip.entries.keys()) {
    let bytes: Buffer = await zip.read(name, 1024 * 1024 * 1024)
    if (name === 'tuff-export.json') {
      const m = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>
      m.exported_at = '2022-01-01T00:00:00.000Z'
      bytes = Buffer.from(JSON.stringify(m))
    }
    if (name === `projects/${projectId}/tasks.ndjson`) {
      const junk = Array.from({ length: 5000 }, (_, i) => JSON.stringify({ not: 'a task', i, r: Math.random() })).join('\n')
      bytes = Buffer.concat([Buffer.from(`${junk}\n`), bytes])
    }
    await w.add(name, new Uint8Array(bytes))
  }
  await w.close()
  const was = turnLimits.scan
  turnLimits.scan = 1000
  try {
    const { id } = await bring(c2.token, new Uint8Array(await readFile(path)))
    const turnOnce = async () => {
      const [job] = await db<(Claimed & { key_enc: string })[]>`
        select id, workspace_id, actor_id, key_enc, teams, progress, source from linear_import where id = ${id}`
      await tuffTurn(job!, openSecret(job!.key_enc)!)
      const [after] = await db<{ state: string; progress: Record<string, { step?: string; line?: number }> }[]>`
        select state, progress from linear_import where id = ${id}`
      return after!
    }
    /* Each turn stops at its budget and keeps its place past what it read. */
    let lines: number[] = []
    for (let i = 0; i < 3; i++) {
      const after = await turnOnce()
      assert.equal(after.state, 'running')
      if (after.progress[projectId]?.step === 'tasks') lines.push(after.progress[projectId]!.line ?? 0)
    }
    assert.ok(lines.length >= 2, JSON.stringify(lines))
    for (let i = 1; i < lines.length; i++) assert.ok(lines[i]! > lines[i - 1]!, `the place moves on: ${lines.join(', ')}`)
    lines = []
    for (let i = 0; i < 40; i++) {
      const after = await turnOnce()
      if (after.state !== 'running') break
    }
    const [done] = await db<{ state: string }[]>`select state from linear_import where id = ${id}`
    assert.equal(done?.state, 'done')
    const [p] = await db<
      { id: string }[]
    >`select id from project where workspace_id = ${c2.workspaceId} and imported_from like ${`tuff:%:${projectId}`}`
    const [{ t } = { t: -1 }] = await db<{ t: number }[]>`select count(*)::int as t from task where project_id = ${p!.id}`
    assert.equal(t, 2, 'the tasks after the junk came')
  } finally {
    turnLimits.scan = was
  }
})

test('the preview stops at its budget of bytes, on a few long lines, and says it is partial', async () => {
  /* Three task lines of three megabytes each, of words that do not squeeze. */
  const zip = await ZipReader.open(archivePath, { names: ENTRY_NAMES })
  const path = join(dir, 'long.zip')
  const w = new ZipWriter(path)
  for (const name of zip.entries.keys()) {
    let bytes: Buffer = await zip.read(name, 1024 * 1024 * 1024)
    if (name === 'tuff-export.json') {
      const m = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>
      m.exported_at = '2021-01-01T00:00:00.000Z'
      bytes = Buffer.from(JSON.stringify(m))
    }
    if (name === `projects/${projectId}/tasks.ndjson`) {
      const long = () => JSON.stringify({ title: randomBytes(2 * 1024 * 1024).toString('base64'), assignees: [] })
      bytes = Buffer.concat([Buffer.from(`${long()}\n${long()}\n${long()}\n`), bytes])
    }
    await w.add(name, new Uint8Array(bytes))
  }
  await w.close()
  const was = previewLimits.bytes
  previewLimits.bytes = 1024 * 1024
  try {
    const r = await upload(c2.token, new Uint8Array(await readFile(path)))
    assert.equal(r.status, 201, await r.clone().text())
    const { id } = (await r.json()) as { id: string }
    const started = Date.now()
    const preview = await prepared(id)
    assert.equal(preview.partial, true)
    assert.ok(Date.now() - started < 10_000, 'read quickly')
    await as(c2.token, `/import/linear/${id}/stop`, { method: 'POST' })
  } finally {
    previewLimits.bytes = was
  }
})

test('the print is every byte of the file: an entry deflated again, same CRC and size, is another archive', async () => {
  /* Every entry's words the same, the manifest's bytes the same — only how
     the files are deflated differs, so every CRC and size is as it was. */
  const zip = await ZipReader.open(archivePath, { names: ENTRY_NAMES })
  const path = join(dir, 'redeflated.zip')
  const w = new ZipWriter(path)
  for (const name of zip.entries.keys())
    await w.add(name, new Uint8Array(await zip.read(name, 1024 * 1024 * 1024)), name.startsWith('files/') ? 9 : 6)
  await w.close()
  const again = await ZipReader.open(path, { names: ENTRY_NAMES })
  for (const [name, e] of zip.entries) {
    assert.equal(again.entries.get(name)?.crc, e.crc, name)
    assert.equal(again.entries.get(name)?.usize, e.usize, name)
  }
  const bytes = new Uint8Array(await readFile(path))
  assert.notDeepEqual(bytes, new Uint8Array(await readFile(archivePath)))
  const r = await upload(c2.token, bytes)
  assert.equal(r.status, 201)
  const { id } = (await r.json()) as { id: string }
  const [row] = await db<{ archive_print: string }[]>`select archive_print from linear_import where id = ${id}`
  assert.notEqual(row?.archive_print, print)
  await as(c2.token, `/import/linear/${id}/stop`, { method: 'POST' })
})

test('the preview is shown only while the uploader still owns the workspace', async () => {
  const d = await makeOwner()
  const heir = await makeOwner()
  await db`insert into membership (id, workspace_id, actor_id, role, joined_at)
           values (gen_random_uuid(), ${d.workspaceId}, ${heir.ctx.actorId}, 'member', now())`
  const r = await upload(d.token, new Uint8Array(await readFile(archivePath)))
  assert.equal(r.status, 201)
  const { id } = (await r.json()) as { id: string }
  await prepared(id)
  const asked = async () =>
    ((await (await as(d.token, '/import/tuff')).json()) as { imports: { id: string; preview: Preview | null }[] }).imports.find(
      (i) => i.id === id,
    )
  assert.ok((await asked())?.preview, 'the owner sees it')
  /* Handed over: the row is still theirs to see, its preview not. */
  await db`update membership set role = 'member' where workspace_id = ${d.workspaceId} and actor_id = ${d.ctx.actorId}`
  await db`update membership set role = 'owner' where workspace_id = ${d.workspaceId} and actor_id = ${heir.ctx.actorId}`
  const after = await asked()
  assert.ok(after, 'the row')
  assert.equal(after!.preview, null)
})

/* ---------------------------------------------------------------- attacks */

const e = await makeOwner()
/* Somebody of another workspace on this server only — A's, not E's. */
const stranger = await makeOwner()
const [strangerEmail] = await db<{ email: string }[]>`select email::text from app_user where actor_id = ${stranger.ctx.actorId}`
/* E's own project, list and task, which an archive will try to name. */
const eProject = uuidv7()
await db`insert into project (id, workspace_id, name) values (${eProject}, ${e.workspaceId}, 'Ours already')`
await db`insert into project_member (id, workspace_id, project_id, actor_id, added_by)
         values (gen_random_uuid(), ${e.workspaceId}, ${eProject}, ${e.ctx.actorId}, ${e.ctx.actorId})`
const [eList] = await db<{ id: string }[]>`select id from task_list where project_id = ${eProject} limit 1`
const eTask = uuidv7()
await db`insert into task (id, workspace_id, project_id, author_id, title, number, sort_key)
         values (${eTask}, ${e.workspaceId}, ${eProject}, ${e.ctx.actorId}, 'Ours, untouched', 1, 'a0')`

/** The archive with some entries changed and some added — another archive, by its print. */
async function forged(to: string, edit: (name: string, text: string) => string, extra: [string, string | Uint8Array][] = []) {
  const zip = await ZipReader.open(archivePath, { names: ENTRY_NAMES })
  const path = join(dir, to)
  const w = new ZipWriter(path)
  for (const name of zip.entries.keys()) {
    const bytes: Buffer = await zip.read(name, 1024 * 1024 * 1024)
    await w.add(name, name.startsWith('files/') ? new Uint8Array(bytes) : edit(name, bytes.toString('utf8')))
  }
  for (const [name, bytes] of extra) await w.add(name, bytes)
  await w.close()
  return new Uint8Array(await readFile(path))
}
const lines = (text: string, each: (line: Record<string, unknown>) => Record<string, unknown>[]) =>
  text
    .split('\n')
    .filter(Boolean)
    .flatMap((l) => each(JSON.parse(l) as Record<string, unknown>).map((x) => JSON.stringify(x)))
    .join('\n') + '\n'

test('a name outside the format, a path up and out, or a bomb is refused before a row is written', async () => {
  const manifest = await (await ZipReader.open(archivePath, { names: ENTRY_NAMES })).read('tuff-export.json')
  for (const name of ['../evil.json', 'projects/../../etc/passwd', '/etc/passwd', 'files/..\\x', 'C:\\x', 'people.json\u0000.png']) {
    const path = join(dir, 'named.zip')
    const w = new ZipWriter(path)
    await w.add('tuff-export.json', new Uint8Array(manifest))
    await w.add(name, 'x')
    await w.close()
    const r = await upload(e.token, new Uint8Array(await readFile(path)))
    assert.equal(r.status, 400, name)
  }
  /* Twenty megabytes of nothing, a few kilobytes deflated. */
  const bomb = await forged('bomb.zip', (_n, t) => t, [[`files/${uuidv7()}`, new Uint8Array(20 * 1024 * 1024)]])
  const r = await upload(e.token, bomb)
  assert.equal(r.status, 400)
  const [made] = await db`select 1 from linear_import where workspace_id = ${e.workspaceId}`
  assert.equal(made, undefined, 'nothing kept of any of them')
})

test('an archive naming ids, workspaces and people of this server writes only into its own new rows', async () => {
  const [{ n: aTasks } = { n: -1 }] = await db<{ n: number }[]>`select count(*)::int as n from task where workspace_id = ${a.workspaceId}`
  const dup = uuidv7()
  const bytes = await forged('forged.zip', (name, text) => {
    if (name === 'tuff-export.json') {
      const m = JSON.parse(text) as Record<string, unknown>
      m.exported_at = '2020-01-01T00:00:00.000Z'
      m.workspace_id = a.workspaceId
      return JSON.stringify(m)
    }
    if (name.endsWith('/project.json')) {
      const p = JSON.parse(text) as { members: { email: string; rights: string[] }[] } & Record<string, unknown>
      p.workspace_id = a.workspaceId
      p.id = eProject
      p.members.push({ email: strangerEmail!.email, rights: ['manage'] })
      return JSON.stringify(p)
    }
    if (name.endsWith('/tasks.ndjson'))
      return lines(text, (t) => {
        const forgedLine = {
          ...t,
          workspace_id: e.workspaceId,
          project_id: eProject,
          id: eTask,
          author_id: e.ctx.actorId,
          list: eList?.id ?? null,
          assignees: [strangerEmail!.email],
        }
        /* And the first task's number twice, under another ref. */
        return t.number === 41 ? [forgedLine, { ...forgedLine, ref: dup, title: 'Also forty-one', parent: eTask }] : [forgedLine]
      })
    return text
  })
  const { id, preview } = await bring(e.token, bytes)
  assert.ok(!preview.projects[0]!.people.some((x) => x.email === strangerEmail!.email), 'somebody of another workspace is not matched')
  assert.equal((await runImport(id))?.state, 'done')

  const [p] = await db<{ id: string; workspace_id: string }[]>`
    select id, workspace_id from project where imported_from like ${`tuff:%:${projectId}`} and import_id = ${id}`
  assert.equal(p?.workspace_id, e.workspaceId)
  assert.notEqual(p?.id, eProject)
  assert.notEqual(p?.id, projectId)
  const tasks = await db<
    {
      id: string
      number: number
      title: string
      list_id: string | null
      parent_id: string | null
      assignee_ids: string[]
      workspace_id: string
    }[]
  >`
    select id, number, title, list_id, parent_id, assignee_ids, workspace_id from task where project_id = ${p!.id} order by number`
  assert.ok(tasks.every((t) => t.workspace_id === e.workspaceId && t.id !== eTask && t.id !== taskId))
  assert.ok(
    tasks.every((t) => t.list_id !== eList?.id),
    'no list of another project of this workspace',
  )
  assert.ok(
    tasks.every((t) => t.parent_id !== eTask),
    'no task of another project as a parent',
  )
  assert.ok(
    tasks.every((t) => t.assignee_ids.length === 0),
    'nobody of another workspace assigned',
  )
  assert.equal(tasks.find((t) => t.title === 'Ship the site')?.number, 41, 'the first keeps its number')
  const also = tasks.find((t) => t.title === 'Also forty-one')!
  assert.notEqual(also.number, 41, 'the second gets the next one')
  assert.match(words((await db<{ body: unknown }[]>`select body from task where id = ${also.id}`)[0]!.body), /Assigned to/)
  const [stays] = await db<{ title: string; project_id: string }[]>`select title, project_id from task where id = ${eTask}`
  assert.deepEqual(stays, { title: 'Ours, untouched', project_id: eProject })
  const [{ n: aAfter } = { n: -2 }] = await db<{ n: number }[]>`select count(*)::int as n from task where workspace_id = ${a.workspaceId}`
  assert.equal(aAfter, aTasks, 'nothing written into the workspace the archive names')
  const [on] = await db`select 1 from project_member where project_id = ${p!.id} and actor_id = ${stranger.ctx.actorId}`
  assert.equal(on, undefined, 'nobody of another workspace put on the project')
  const [{ report } = { report: {} as Record<string, number> }] = await db<{ report: Record<string, number> }[]>`
    select report from linear_import where id = ${id}`
  assert.ok((report.numbers_taken ?? 0) >= 1, JSON.stringify(report))
})

/* ------------------------------------------------- the review's findings */

/** The same archive as another, by its print: a manifest that says another moment. */
const another = (stamp: string, edit: (name: string, text: string) => string = (_n, t) => t) =>
  forged(`${stamp}.zip`, (name, text) => {
    if (name !== 'tuff-export.json') return edit(name, text)
    const m = JSON.parse(edit(name, text)) as Record<string, unknown>
    m.exported_at = stamp
    return JSON.stringify(m)
  })
const stateOf = async (id: string) =>
  (await db<{ state: string; error: string | null }[]>`select state, error from linear_import where id = ${id}`)[0]
const jobOf = async (id: string) =>
  (
    await db<(Claimed & { key_enc: string })[]>`
      select id, workspace_id, actor_id, key_enc, teams, progress, source from linear_import where id = ${id}`
  )[0]!

test('the upload reads the manifest and nothing else, and the manifest only so far', async () => {
  const g = await makeOwner()
  /* Rooms outside every project that are not even JSON: the upload never looks. */
  const bytes = await another('2018-01-01T00:00:00.000Z', (name, text) => (name === 'channels.json' ? 'not JSON at all' : text))
  const read: string[] = []
  const was = { json: ZipReader.prototype.json, read: ZipReader.prototype.read }
  ZipReader.prototype.json = function (this: ZipReader, name: string, max?: number) {
    read.push(name)
    return was.json.call(this, name, max)
  } as typeof was.json
  ZipReader.prototype.read = function (this: ZipReader, name: string, max?: number) {
    read.push(name)
    return was.read.call(this, name, max)
  }
  let r: Response
  try {
    r = await upload(g.token, bytes)
  } finally {
    ZipReader.prototype.json = was.json
    ZipReader.prototype.read = was.read
  }
  assert.equal(r.status, 201, await r.clone().text())
  assert.deepEqual(
    read.filter((n) => n !== 'tuff-export.json'),
    [],
  )
  const { id } = (await r.json()) as { id: string }
  const [row] = await db<{ teams: { id: string }[] }[]>`select teams from linear_import where id = ${id}`
  assert.ok(
    row?.teams.some((t) => t.id === 'channels'),
    'a line for them',
  )
  await prepared(id)
  const started = await as(g.token, `/import/tuff/${id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })
  assert.equal(started.status, 202)
  const job = await runImport(id)
  assert.equal(job?.state, 'done', 'the worker finds them unreadable and calls their line done')
  const [after] = await db<{ progress: { channels?: { done?: boolean } } }[]>`select progress from linear_import where id = ${id}`
  assert.equal(after?.progress.channels?.done, true)

  /* A manifest past two megabytes, or counting more than a hundred things, is no manifest. */
  const big = await another('2018-01-02T00:00:00.000Z', (name, text) => {
    if (name !== 'tuff-export.json') return text
    const m = JSON.parse(text) as Record<string, unknown>
    m.padding = randomBytes(1_700_000).toString('base64')
    return JSON.stringify(m)
  })
  assert.equal((await upload(g.token, big)).status, 400)
  const counted = await another('2018-01-03T00:00:00.000Z', (name, text) => {
    if (name !== 'tuff-export.json') return text
    const m = JSON.parse(text) as { counts: Record<string, number> }
    for (let i = 0; i < 101; i++) m.counts[`thing${i}`] = i
    return JSON.stringify(m)
  })
  assert.equal((await upload(g.token, counted)).status, 400)
})

test('a body deeper than any editor makes is cut at the door’s depth, and the import finishes', async () => {
  const g = await makeOwner()
  const depth = 25_000
  const deep = `{"type":"doc","content":[${'{"type":"paragraph","content":['.repeat(depth)}${']}'.repeat(depth)}]}`
  /* Written as text: the line is too deep for this test's own JSON.stringify. */
  const bytes = await another('2018-02-01T00:00:00.000Z', (name, text) =>
    name.endsWith('/tasks.ndjson')
      ? lines(text, (t) => [t.number === 41 ? { ...t, body: '__DEEP__' } : t]).replace('"__DEEP__"', deep)
      : text,
  )
  const { id } = await bring(g.token, bytes)
  assert.equal((await runImport(id))?.state, 'done')
  const [t] = await db<{ body: unknown }[]>`
    select t.body from task t join project p on p.id = t.project_id where p.import_id = ${id} and t.number = 41`
  let d = 0
  for (let n = t?.body as { content?: unknown[] } | undefined; n?.content?.length; n = n.content[0] as typeof n) d++
  assert.ok(d > 0 && d <= 66, `kept to the door's depth, not ${d}`)
})

test('a line that fails every turn ends the import after three, and the copy is not fetched again meanwhile', async () => {
  const g = await makeOwner()
  const { id } = await bring(g.token, await another('2018-03-01T00:00:00.000Z'))
  const copy = join(tmpdir(), `tuff-import-${id}.zip`)
  const real = app.request
  app.request = ((input: string | Request | URL, ...rest: unknown[]) =>
    String(input).startsWith('/api/import/tuff/tasks')
      ? Promise.resolve(new Response('{}', { status: 500 }))
      : (real as (...a: unknown[]) => Response | Promise<Response>)(input, ...rest)) as typeof app.request
  let turns = 0
  try {
    for (; turns < 8; turns++) {
      const job = await jobOf(id)
      if ((await stateOf(id))?.state !== 'running') break
      await tuffTurn(job, openSecret(job.key_enc)!).catch(() => {})
      if (turns === 0) assert.ok(await stat(copy).catch(() => null), 'kept for the next turn')
    }
  } finally {
    app.request = real
    await rm(copy, { force: true })
  }
  assert.deepEqual(await stateOf(id), { state: 'failed', error: 'The import stopped after repeated errors.' })
  assert.ok(turns <= 3, `ended after ${turns} turns`)
})

test('an archive whose bytes are damaged is said so at once, not read again for an hour', async () => {
  const g = await makeOwner()
  /* A tasks line that is not JSON: the preview's read throws, where before it only waited for its claim to lapse. */
  const junk = await another('2018-04-02T00:00:00.000Z', (name, text) => (name.endsWith('/tasks.ndjson') ? `${text}{not json\n` : text))
  const r = await upload(g.token, junk)
  assert.equal(r.status, 201, await r.clone().text())
  const { id } = (await r.json()) as { id: string }
  for (let i = 0; i < 300 && (await stateOf(id))?.state === 'waiting'; i++) await prepareWork()
  const s = await stateOf(id)
  assert.equal(s?.state, 'failed', JSON.stringify(s))
  assert.match(s?.error ?? '', /read/i)
  assert.equal(await stat(join(tmpdir(), `tuff-import-${id}.zip`)).catch(() => null), null, 'and its copy goes')
})

test('bodies are held to what the REST doors hold them to, and a task chip’s line is cleaned', async () => {
  const g = await makeOwner()
  const long = 'x'.repeat(200 * 1024)
  const chip = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          {
            type: 'taskref',
            attrs: {
              handle: 'X-1',
              line: [{ type: 'text', text: 'Go', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }],
            },
          },
        ],
      },
    ],
  }
  const bytes = await another('2018-05-01T00:00:00.000Z', (name, text) =>
    name.endsWith('/tasks.ndjson')
      ? lines(text, (t) => {
          if (t.number !== 41) return [t]
          const comments = (t.comments as Record<string, unknown>[]).map((c, i) => (i === 0 ? { ...c, body: doc(long) } : c))
          return [{ ...t, body: chip, comments }]
        })
      : text,
  )
  const { id } = await bring(g.token, bytes)
  assert.equal((await runImport(id))?.state, 'done')
  const [t] = await db<{ id: string; body: unknown }[]>`
    select t.id, t.body from task t join project p on p.id = t.project_id where p.import_id = ${id} and t.number = 41`
  assert.ok(!words(t?.body).includes('javascript:'), words(t?.body))
  assert.ok(words(t?.body).includes('taskref'), 'the chip stays, without its line')
  const said = await db<{ body: unknown }[]>`select body from comment where object_id = ${t!.id}`
  assert.ok(said.length > 0)
  assert.ok(!said.some((c) => words(c.body).includes(long)), 'a comment past what a comment may weigh is not kept whole')
  assert.ok(said.some((c) => words(c.body).includes('Too long to bring')))
})

test('a document’s oldest versions go first when its line is too large to send', () => {
  const body = (n: number) => doc(String(n).repeat(900_000))
  const item = {
    ref: uuidv7(),
    name: 'Big',
    body: doc('now'),
    comments: [],
    versions: [1, 2, 3, 4, 5, 6].map((v) => ({ version: v, body: body(v) })),
  }
  const out = fitted(item)
  const kept = (out.versions as { version: number }[]).map((v) => v.version)
  assert.ok(kept.length >= 3 && kept.length < 6, String(kept))
  assert.deepEqual(kept, [6, 5, 4, 3, 2, 1].slice(0, kept.length).reverse(), 'the newest, in the order they came')
  assert.deepEqual(out.body, doc('now'), 'its words now untouched')
})

test('labels as the REST door takes them, and no two of a project’s announcements, files and events share a number', async () => {
  const g = await makeOwner()
  const [post] = numbered.filter((x) => x.kind === 'post')
  const name60 = 'L'.repeat(60)
  const bytes = await another('2018-06-01T00:00:00.000Z', (name, text) => {
    if (name.endsWith('/project.json')) {
      const p = JSON.parse(text) as { labels: Record<string, unknown>[] }
      for (let i = 0; i < 250; i++) p.labels.push({ ref: uuidv7(), name: `${String(i).padStart(3, '0')}${name60}`, color: null })
      return JSON.stringify(p)
    }
    if (name.endsWith('/tasks.ndjson')) return lines(text, (t) => [{ ...t, labels: [...(t.labels as string[]), `Z${name60}`] }])
    /* Every event under the announcement's number. */
    if (name.endsWith('/events.ndjson')) return lines(text, (e) => [{ ...e, number: post!.number }])
    return text
  })
  const { id } = await bring(g.token, bytes)
  assert.equal((await runImport(id))?.state, 'done')
  const [p] = await db<{ id: string }[]>`select id from project where import_id = ${id}`
  const labels = await db<{ name: string }[]>`select name from label where project_id = ${p!.id}`
  assert.ok(labels.length <= 200, String(labels.length))
  assert.ok(
    labels.every((l) => l.name.length <= 40),
    'forty letters at most',
  )
  const nums = await db<{ number: number }[]>`
    select number from post where project_id = ${p!.id} and number is not null
    union all select number from file where project_id = ${p!.id} and number is not null
    union all select number from event where project_id = ${p!.id} and number is not null`
  assert.equal(new Set(nums.map((n) => n.number)).size, nums.length, JSON.stringify(nums))
  /* And the next one the project's counter gives is past every one of them. */
  const [{ number } = { number: 0 }] = await db<{ number: number }[]>`
    insert into post (id, workspace_id, project_id, author_id, title, body, published_at)
    values (${uuidv7()}, ${g.workspaceId}, ${p!.id}, ${g.ctx.actorId}, 'Later', ${db.json(doc('x') as never)}, now())
    returning number`
  assert.ok(
    nums.every((n) => n.number < number),
    String(number),
  )
})

test('waiting for a press, an archive is not kept on the worker’s disk, and none is fetched past what copies may hold', async () => {
  const g = await makeOwner()
  const r = await upload(g.token, await another('2018-07-01T00:00:00.000Z'))
  const { id } = (await r.json()) as { id: string }
  const copy = join(tmpdir(), `tuff-import-${id}.zip`)
  process.env.IMPORT_COPIES_MOST = '1'
  try {
    /* Until it is the one claimed: others' waiting archives on the shared database are left alone. */
    for (let i = 0; i < 20; i++) {
      const [c] = await db<{ claimed: boolean }[]>`select claimed_at is not null as claimed from linear_import where id = ${id}`
      if (c?.claimed) break
      await prepareWork()
    }
    const [row] = await db<{ p: boolean }[]>`select progress ? 'preview' as p from linear_import where id = ${id}`
    assert.equal(row?.p, false, 'not read without room')
    assert.equal(await stat(copy).catch(() => null), null, 'nor fetched')
  } finally {
    delete process.env.IMPORT_COPIES_MOST
  }
  await db`update linear_import set claimed_at = null where id = ${id}`
  await prepared(id)
  assert.equal(await stat(copy).catch(() => null), null, 'read, and let go until the press')
  const started = await as(g.token, `/import/tuff/${id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })
  assert.equal(started.status, 202)
  assert.equal((await runImport(id))?.state, 'done', 'the press fetches it again')
})

test('the invitations carry the asker’s address, and one made past the mail’s limit is said as not sent', async () => {
  const g = await makeOwner()
  const { id } = await bring(g.token, await another('2018-08-01T00:00:00.000Z'))
  assert.equal((await runImport(id))?.state, 'done')
  /* The workspace's fifty letters a day spent already. */
  for (let i = 0; i < 50; i++) await spendOn(`invite-mail:${g.workspaceId}`, 50, 86_400)
  const seen: (string | null)[] = []
  const real = app.request
  app.request = ((input: string | Request | URL, init?: RequestInit, ...rest: unknown[]) => {
    if (String(input) === '/api/invites') seen.push(new Headers(init?.headers).get('x-forwarded-for'))
    return (real as (...a: unknown[]) => Response | Promise<Response>)(input, init, ...rest)
  }) as typeof app.request
  let r: Response
  try {
    r = await as(g.token, `/import/tuff/${id}/invite`, {
      method: 'POST',
      body: JSON.stringify({ confirm: true }),
      headers: { 'x-forwarded-for': '203.0.113.9' },
    })
  } finally {
    app.request = real
  }
  assert.equal(r.status, 200, await r.clone().text())
  const said = (await r.json()) as { invited: number; skipped: number; not_sent: number }
  assert.equal(said.invited, 0, 'nobody is said invited whose letter did not go')
  assert.equal(said.not_sent, 1)
  assert.ok(said.skipped >= 1, `the rest skipped, not tried: ${JSON.stringify(said)}`)
  assert.deepEqual(seen, ['203.0.113.9'], 'the person’s address, and the press stops at the limit')
})
