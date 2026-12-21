import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { v7 as uuidv7 } from 'uuid'
import { app } from '../src/http/routes.js'
import { HOME } from '../src/http/home.js'
import { addManager, addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject } from './helpers.js'

after(async () => {
  await closeDb()
})

/**
 * A project's home (migration 509).
 *
 * The flag is off for a new project and travels beside `tools`; only
 * whoever holds `project.tools` turns it; the one read answers each part
 * as the tool's own read does — nothing the reader could not see there,
 * never another project's, never another workspace's — and every part is
 * held to a handful of rows.
 */
type J = Record<string, any>
const db = asTableOwner()

async function call(token: string, method: string, path: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}

const doc = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] })
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)

/** A room of the project's, made with the table's owner as a fixture. */
async function room(workspaceId: string, projectId: string, name: string, chosen = false, members: string[] = []) {
  const id = uuidv7()
  await db`insert into conversation (id, workspace_id, project_id, name, channel, chosen)
           values (${id}, ${workspaceId}, ${projectId}, ${name}, true, ${chosen})`
  for (const a of members)
    await db`insert into conversation_member (id, workspace_id, conversation_id, actor_id, joined_at)
             values (${uuidv7()}, ${workspaceId}, ${id}, ${a}, now())`
  return id
}
async function say(workspaceId: string, roomId: string, authorId: string, text: string) {
  await db`insert into message (id, workspace_id, conversation_id, author_id, body)
           values (${uuidv7()}, ${workspaceId}, ${roomId}, ${authorId}, ${db.json(doc(text) as never)})`
}

test('off for a new project, on its read and its list; turned by whoever holds the tools, recorded, and copied', async () => {
  const owner = await makeOwner()
  const id = await makeProject(owner.ctx, owner.workspaceId, 'Website')
  assert.equal((await call(owner.token, 'GET', `/api/projects/${id}`)).body.home, false)
  const listed = ((await call(owner.token, 'GET', '/api/projects')).body.projects as J[]).find((p) => p.id === id)
  assert.equal(listed?.home, false)

  const on = await call(owner.token, 'PATCH', `/api/projects/${id}`, { home: true })
  assert.equal(on.status, 200, JSON.stringify(on.body))
  assert.equal((await call(owner.token, 'GET', `/api/projects/${id}`)).body.home, true)
  const [line] = await db<{ meta: J }[]>`
    select meta from activity_event where action = 'project.update' and project_id = ${id} order by id desc limit 1`
  assert.equal(line?.meta.home, true)

  /* The same value again writes no line. */
  const lines = async () =>
    (await db<{ n: number }[]>`select count(*)::int as n from activity_event where action = 'project.update' and project_id = ${id}`)[0]!.n
  const before = await lines()
  assert.equal((await call(owner.token, 'PATCH', `/api/projects/${id}`, { home: true })).status, 200)
  assert.equal(await lines(), before)

  /* Whoever runs the project may; somebody on it without the right may not. */
  const runner = await addManager(owner.ctx, owner.workspaceId, [id])
  assert.equal(
    (await call(await bearerFor(runner.actorId, owner.workspaceId), 'PATCH', `/api/projects/${id}`, { home: false })).status,
    200,
  )
  assert.equal((await call(owner.token, 'GET', `/api/projects/${id}`)).body.home, false)
  const member = await addPerson(owner.ctx, owner.workspaceId, 'member', [id])
  const refused = await call(await bearerFor(member.actorId, owner.workspaceId), 'PATCH', `/api/projects/${id}`, { home: true })
  assert.equal(refused.status, 403)
  assert.equal((await call(owner.token, 'GET', `/api/projects/${id}`)).body.home, false, 'the refused change wrote nothing')

  /* Not a boolean: refused. */
  assert.equal((await call(owner.token, 'PATCH', `/api/projects/${id}`, { home: 'yes' })).status, 400)

  /* A copy keeps it. */
  assert.equal((await call(owner.token, 'PATCH', `/api/projects/${id}`, { home: true })).status, 200)
  const copy = await call(owner.token, 'POST', `/api/projects/${id}/copy`, { name: 'Website again' })
  assert.equal(copy.status, 201, JSON.stringify(copy.body))
  assert.equal((await call(owner.token, 'GET', `/api/projects/${copy.body.id}`)).body.home, true)
})

test('the home read: each tool’s latest, a part null when its tool is off, answered whether or not the home is on', async () => {
  const owner = await makeOwner()
  const id = await makeProject(owner.ctx, owner.workspaceId, 'Website')
  const list = await call(owner.token, 'POST', `/api/projects/${id}/lists`, { name: 'Todo' })
  assert.equal(list.status, 201, JSON.stringify(list.body))
  const soon = await call(owner.token, 'POST', `/api/projects/${id}/tasks`, { title: 'Due soon', list_id: list.body.id, due_on: day(2) })
  assert.equal(soon.status, 201, JSON.stringify(soon.body))
  await call(owner.token, 'POST', `/api/projects/${id}/tasks`, { title: 'Due later', list_id: list.body.id, due_on: day(9) })
  await call(owner.token, 'POST', `/api/projects/${id}/tasks`, { title: 'No date', list_id: list.body.id })
  const post = await call(owner.token, 'POST', `/api/projects/${id}/posts`, {
    title: 'Launch on Monday',
    body: doc('We launch on Monday.'),
  })
  assert.equal(post.status, 201, JSON.stringify(post.body))
  const file = await call(owner.token, 'POST', `/api/projects/${id}/files`, { name: 'Plan', body: doc('The plan.') })
  assert.equal(file.status, 201, JSON.stringify(file.body))
  /* A picture at the top of Files, drawn on the card as itself. */
  const picture = uuidv7()
  await db`
    insert into file (id, workspace_id, project_id, author_id, name, storage_key, content_type, size_bytes, uploaded_at)
    values (${picture}, ${owner.workspaceId}, ${id}, ${owner.ctx.actorId}, 'shot.png',
            ${`${owner.workspaceId}/home-${picture}`}, 'image/png', 10, now())`
  const ev = await call(owner.token, 'POST', `/api/projects/${id}/events`, {
    title: 'Review',
    all_day: true,
    starts_on: day(3),
    ends_on: day(3),
  })
  assert.equal(ev.status, 201, JSON.stringify(ev.body))
  const main = await room(owner.workspaceId, id, 'main')
  await say(owner.workspaceId, main, owner.ctx.actorId, 'Hello there')

  const h = await call(owner.token, 'GET', `/api/projects/${id}/home?from=${day(-7)}&to=${day(30)}`)
  assert.equal(h.status, 200, JSON.stringify(h.body))
  assert.deepEqual(
    (h.body.tasks.next as J[]).map((t) => t.title),
    ['Due soon', 'Due later', 'No date'],
    'the soonest due first, then the undated',
  )
  assert.equal((h.body.tasks.lists as J[]).find((l) => l.id === list.body.id)?.tasks, 3)
  assert.equal(h.body.posts[0].title, 'Launch on Monday')
  assert.equal(h.body.posts[0].excerpt, 'We launch on Monday.')
  assert.ok((h.body.files as J[]).some((f) => f.id === file.body.id && f.kind === 'document' && f.thumb_url === null))
  const shot = (h.body.files as J[]).find((f) => f.id === picture)
  assert.equal(shot?.kind, 'upload')
  assert.ok(shot?.thumb_url, 'a picture signed for the reader')
  assert.ok(!('storage_key' in shot) && !('display_key' in shot), 'the keys do not leave')
  assert.equal(h.body.messages.room.id, main)
  assert.equal(h.body.messages.messages[0].excerpt, 'Hello there')
  assert.ok((h.body.calendar.events as J[]).some((e) => e.id === ev.body.id && e.occurrences.length === 1))
  assert.deepEqual(
    (h.body.calendar.due as J[]).map((d) => d.day),
    [day(2), day(9)],
  )
  assert.ok(
    (h.body.faces as J[]).some((f) => f.id === owner.ctx.actorId),
    'who did something lately',
  )

  /* A tool off: its part is null, the rest as they were. */
  assert.equal((await call(owner.token, 'PATCH', `/api/projects/${id}`, { tools: ['tasks', 'files'], calendar: false })).status, 200)
  const off = (await call(owner.token, 'GET', `/api/projects/${id}/home`)).body
  assert.equal(off.posts, null)
  assert.equal(off.messages, null)
  assert.equal(off.calendar, null)
  assert.ok(Array.isArray(off.files))
  assert.ok(off.tasks)

  /* Days that are not days, or too many of them: refused. */
  assert.equal((await call(owner.token, 'GET', `/api/projects/${id}/home?from=nope&to=${day(1)}`)).status, 400)
  assert.equal((await call(owner.token, 'GET', `/api/projects/${id}/home?from=${day(0)}&to=${day(200)}`)).status, 400)
})

test('nothing the reader could not see in the tool: a draft, a private document, a room of chosen people', async () => {
  const owner = await makeOwner()
  const id = await makeProject(owner.ctx, owner.workspaceId, 'Website')
  const member = await addPerson(owner.ctx, owner.workspaceId, 'member', [id])
  const memberToken = await bearerFor(member.actorId, owner.workspaceId)

  /* The owner's draft announcement — not even the owner's own home shows it. */
  const draft = await call(owner.token, 'POST', `/api/projects/${id}/posts`, { title: 'Not yet', body: doc('Draft'), publish: false })
  assert.equal(draft.status, 201, JSON.stringify(draft.body))
  /* The owner's private document. */
  const secret = await call(owner.token, 'POST', `/api/projects/${id}/files`, {
    name: 'Salaries',
    body: doc('Numbers'),
    audience: 'author',
  })
  assert.equal(secret.status, 201, JSON.stringify(secret.body))
  /* The project's first room is the owner's and one other's alone; the
     next one is everybody's. */
  const chosen = await room(owner.workspaceId, id, 'leads', true, [owner.ctx.actorId])
  await say(owner.workspaceId, chosen, owner.ctx.actorId, 'Between us')
  const open = await room(owner.workspaceId, id, 'main')
  await say(owner.workspaceId, open, owner.ctx.actorId, 'For everybody')

  const theirs = await call(memberToken, 'GET', `/api/projects/${id}/home`)
  assert.equal(theirs.status, 200, JSON.stringify(theirs.body))
  const text = JSON.stringify(theirs.body)
  assert.ok(!text.includes('Not yet') && !text.includes(draft.body.id), 'no draft')
  assert.ok(!text.includes('Salaries') && !text.includes(secret.body.id), 'no private document')
  assert.ok(!text.includes('Between us') && !text.includes(chosen), 'no room of chosen people')
  assert.equal(theirs.body.messages.room.id, open)

  const mine = (await call(owner.token, 'GET', `/api/projects/${id}/home`)).body
  assert.ok(!JSON.stringify(mine).includes('Not yet'), 'a draft is in the drafts or nowhere')
  assert.ok(
    (mine.files as J[]).some((f) => f.id === secret.body.id),
    'its author sees their own document',
  )
  assert.equal(mine.messages.room.id, chosen, 'the first room, to somebody in it')
})

test('another project’s and another workspace’s things never appear; a project the reader cannot see is 404', async () => {
  const owner = await makeOwner()
  const id = await makeProject(owner.ctx, owner.workspaceId, 'Website')
  const other = await makeProject(owner.ctx, owner.workspaceId, 'Elsewhere')
  await call(owner.token, 'POST', `/api/projects/${other}/posts`, { title: 'Elsewhere news', body: doc('Away') })
  const otherList = await call(owner.token, 'POST', `/api/projects/${other}/lists`, { name: 'Away list' })
  await call(owner.token, 'POST', `/api/projects/${other}/tasks`, { title: 'Elsewhere task', list_id: otherList.body.id })
  await call(owner.token, 'POST', `/api/projects/${other}/files`, { name: 'Elsewhere doc', body: doc('Away') })
  await say(owner.workspaceId, await room(owner.workspaceId, other, 'away'), owner.ctx.actorId, 'Elsewhere talk')

  const h = await call(owner.token, 'GET', `/api/projects/${id}/home`)
  assert.equal(h.status, 200)
  assert.ok(!JSON.stringify(h.body).includes('Elsewhere'), 'nothing of the other project')
  assert.equal(h.body.messages.room, null)
  assert.deepEqual(h.body.messages.messages, [])

  /* Another workspace's owner, and somebody in this one off the project. */
  const stranger = await makeOwner()
  assert.equal((await call(stranger.token, 'GET', `/api/projects/${id}/home`)).status, 404)
  const outsider = await addPerson(owner.ctx, owner.workspaceId, 'member', [])
  assert.equal((await call(await bearerFor(outsider.actorId, owner.workspaceId), 'GET', `/api/projects/${id}/home`)).status, 404)
  /* Not an id. */
  assert.equal((await call(owner.token, 'GET', '/api/projects/not-an-id/home')).status, 404)
})

test('every part is held to a handful of rows', async () => {
  const owner = await makeOwner()
  const id = await makeProject(owner.ctx, owner.workspaceId, 'Busy')
  const lists: string[] = []
  for (let i = 0; i < HOME.lists + 2; i++)
    lists.push((await call(owner.token, 'POST', `/api/projects/${id}/lists`, { name: `List ${i}` })).body.id)
  for (let i = 0; i < HOME.tasks + 3; i++)
    await call(owner.token, 'POST', `/api/projects/${id}/tasks`, { title: `Task ${i}`, list_id: lists[0] })
  for (let i = 0; i < HOME.posts + 2; i++)
    await call(owner.token, 'POST', `/api/projects/${id}/posts`, { title: `Post ${i}`, body: doc('x') })
  for (let i = 0; i < HOME.files + 2; i++)
    await call(owner.token, 'POST', `/api/projects/${id}/files`, { name: `Doc ${i}`, body: doc('x') })
  const main = await room(owner.workspaceId, id, 'main')
  for (let i = 0; i < HOME.messages + 3; i++) await say(owner.workspaceId, main, owner.ctx.actorId, `Line ${i}`)
  for (let i = 0; i < HOME.faces + 2; i++) {
    const p = await addPerson(owner.ctx, owner.workspaceId, 'member', [id])
    await db`insert into activity_event (id, workspace_id, project_id, actor_id, action) values (${uuidv7()}, ${owner.workspaceId}, ${id}, ${p.actorId}, 'task.create')`
  }

  const h = (await call(owner.token, 'GET', `/api/projects/${id}/home`)).body
  assert.equal(h.tasks.lists.length, HOME.lists)
  assert.equal(h.tasks.next.length, HOME.tasks)
  assert.equal(h.posts.length, HOME.posts)
  assert.equal(h.files.length, HOME.files)
  assert.equal(h.messages.messages.length, HOME.messages)
  assert.equal(h.messages.messages[0].excerpt, `Line ${HOME.messages + 2}`, 'the newest first')
  assert.equal(h.faces.length, HOME.faces)
  assert.equal(h.posts[0].title, `Post ${HOME.posts + 1}`, 'the newest first')
})
