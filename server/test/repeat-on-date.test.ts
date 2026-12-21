import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import postgres from 'postgres'
import { addDays } from '@tracker/shared-schema'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { OPENING_FAULTS, openOnDates } from '../src/repeat.js'
import { addManager, bearerFor, closeDb, makeOwner, makeProject, withActor } from './helpers.js'

/*
 * Open on its date. The next one of a
 * repeating task opens when its date comes, done or not, made by the
 * worker's pass as whoever turned the switch on; and a finish and the date
 * never make two for one date.
 *
 * No clock is waited on: a task due in the past is a date that has come,
 * and a day further back is written on the row as the table's owner.
 */

const owner = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })

after(async () => {
  await owner.end()
  await closeRealtime()
  await closeDb()
})

type Row = Record<string, any> & { id: string; due_on: string | null }

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(`/api${path}`, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, any> }
}

/* The owner reads UTC, so today is Greenwich's. */
const today = () => new Date().toISOString().slice(0, 10)

async function setUp() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Routine')
  const list = async (name: string, finishes = false) =>
    (await send('POST', `/projects/${project}/lists`, boss.token, { name, finishes })).body.id as string
  const todo = await list('Todo')
  const done = await list('Done', true)
  await withActor(boss.ctx.actorId, (tx) => tx`update app_user set timezone = 'UTC' where actor_id = ${boss.ctx.actorId}`)
  return { ...boss, project, todo, done }
}

const read = async (token: string, id: string) => (await send('GET', `/tasks/${id}`, token)).body as { task: Row; steps: Row[] }
const series = async (token: string, project: string, title: string) =>
  ((await send('GET', `/projects/${project}/tasks`, token)).body.tasks as Row[])
    .filter((t) => t.title === title && !t.parent_id)
    .sort((a, b) => (a.due_on! < b.due_on! ? -1 : a.due_on! > b.due_on! ? 1 : 0))

/** A daily parcel check due yesterday, opening on its date, with a step and a label. */
async function parcels(s: Awaited<ReturnType<typeof setUp>>, title = 'Parcel check') {
  const labelId = (await send('POST', `/projects/${s.project}/labels`, s.token, { name: 'routine' })).body.id as string
  const made = await send('POST', `/projects/${s.project}/tasks`, s.token, {
    title,
    list_id: s.todo,
    due_on: addDays(today(), -1),
    assignee_ids: [s.ctx.actorId],
    labels: [labelId],
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  assert.equal(made.status, 201)
  const id = made.body.id as string
  const step = await send('POST', `/projects/${s.project}/tasks`, s.token, { title: 'Count the boxes', parent_id: id })
  await send('PATCH', `/tasks/${step.body.id}`, s.token, { completed: true })
  return { id, labelId }
}

test('the switch is kept beside a rule counted from the due date, and its day is walked on to today', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  const t = (await read(s.token, id)).task
  assert.equal(t.repeat_on_date, true)
  /* Due yesterday: today's has come. */
  assert.equal(t.repeat_opens_on, today())

  /* Due three weeks ago: not twenty days of copies, only today's. */
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: addDays(today(), -21) })
  assert.equal((await read(s.token, id)).task.repeat_opens_on, today())
  /* Due later: the rule's next date after it. */
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: addDays(today(), 5) })
  assert.equal((await read(s.token, id)).task.repeat_opens_on, addDays(today(), 6))

  /* Counted from done, it means nothing and is not kept. */
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: { every: 'day', from: 'done' } })
  let now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, false)
  assert.equal(now.repeat_opens_on, null)
  const refused = await send('PATCH', `/tasks/${id}`, s.token, { repeat_on_date: true })
  assert.equal(refused.status, 200)
  assert.equal((await read(s.token, id)).task.repeat_on_date, false, 'beside a rule from done the answer says false')

  /* Back on days, and on; then the rule taken off takes it with it. */
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: { every: 'day' }, repeat_on_date: true })
  now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, true)
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: null })
  now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, false)
  assert.equal(now.repeat_opens_on, null)

  /* Without a due date it is kept and opens nothing. */
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: { every: 'day' }, repeat_on_date: true })
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: null })
  now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, true)
  assert.equal(now.repeat_opens_on, null)
})

test('its date come, the worker opens the next one as a finish would make it, and leaves this one open', async () => {
  const s = await setUp()
  const { id, labelId } = await parcels(s)

  await openOnDates()
  const [old, next] = await series(s.token, s.project, 'Parcel check')
  assert.equal(old!.id, id)
  assert.ok(next, 'the next one is made')
  assert.equal(next.due_on, today())
  assert.equal(next.list_id, s.todo)
  assert.deepEqual(next.assignee_ids, [s.ctx.actorId])
  assert.deepEqual(
    (next.labels as { id: string }[]).map((l) => l.id),
    [labelId],
  )
  assert.deepEqual(next.repeat, { every: 'day' })
  assert.equal(next.repeat_on_date, true, 'the switch handed on')
  assert.equal(next.repeat_opens_on, addDays(today(), 1))
  assert.ok(next.sort_key > old!.sort_key, 'under the one before')
  const full = await read(s.token, next.id)
  assert.deepEqual(
    full.steps.map((p) => [p.title, p.done_at]),
    [['Count the boxes', null]],
    'its steps, none of them done',
  )

  /* The one before stays open and late, gives up the rule, and has no way back. */
  const before = (await read(s.token, id)).task
  assert.equal(before.completed_at, null)
  assert.equal(before.due_on, addDays(today(), -1))
  assert.equal(before.repeat, null)
  assert.equal(before.repeat_on_date, false)
  assert.equal(before.repeat_next_id, null)

  const [line] = await owner<{ actor_id: string; meta: Record<string, unknown> }[]>`
    select actor_id, meta from activity_event where action = 'task.repeat' and object_id = ${next.id}`
  assert.equal(line?.meta.on_date, true)
  assert.equal(line?.meta.from_task_id, id)
  assert.equal(line?.actor_id, s.ctx.actorId, 'made as whoever turned it on')

  /* Another pass the same day: tomorrow's has not come. */
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)

  /* Finishing the one before now makes nothing: the date already made it. */
  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.status, 200)
  assert.equal(r.body.next ?? null, null)
  /* And reopening it takes nothing back. */
  const back = await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
  assert.equal(back.body.withdrawn ?? null, null)
  assert.equal((await read(s.token, next.id)).task.deleted_at ?? null, null)
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})

test('finished before the worker comes, the finish makes today’s and the date makes nothing more', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.body.next.due_on, today())
  assert.equal(r.body.next.repeat_on_date, true)
  assert.equal(r.body.next.repeat_opens_on, addDays(today(), 1))
  await openOnDates()
  const all = await series(s.token, s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => t.due_on),
    [addDays(today(), -1), today()],
    'one task for today',
  )

  /* Reopened after the date of the next one has come: it stays, and the
     reopened one is ordinary work. */
  const back = await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
  assert.equal(back.body.withdrawn ?? null, null)
  const reopened = (await read(s.token, id)).task
  assert.equal(reopened.repeat, null)
  assert.equal(reopened.repeat_next_id, null)
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})

test('a finish and the date at the same moment make one next one, never two', async () => {
  for (let i = 0; i < 4; i++) {
    const s = await setUp()
    const { id } = await parcels(s)
    await Promise.all([openOnDates(), send('PATCH', `/tasks/${id}`, s.token, { completed: true })])
    const today_ = (await series(s.token, s.project, 'Parcel check')).filter((t) => t.due_on === today())
    assert.equal(today_.length, 1, `one for today (round ${i})`)
  }
})

test('days the worker missed are each made, one a pass, and then it stops at today', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  /* Due four days ago and opening three days ago: the worker was down. */
  await owner`update task set due_on = ${addDays(today(), -4)}::date, repeat_opens_on = ${addDays(today(), -3)}::date where id = ${id}`
  for (let i = 0; i < 5; i++) await openOnDates()
  assert.deepEqual(
    (await series(s.token, s.project, 'Parcel check')).map((t) => [t.due_on, t.completed_at]),
    [-4, -3, -2, -1, 0].map((n) => [addDays(today(), n), null]),
    'each missed day a task of its own, all of them open',
  )
})

test('made as whoever turned it on, the series still its author’s; somebody who can no longer read the task makes nothing, and it waits', async () => {
  const s = await setUp()
  const manager = await addManager(s.ctx, s.workspaceId, [s.project])
  const token = await bearerFor(manager.actorId, s.workspaceId)
  const made = await send('POST', `/projects/${s.project}/tasks`, token, {
    title: 'Invoices',
    due_on: addDays(today(), -1),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  assert.equal(made.status, 201)
  assert.equal((await read(s.token, made.body.id)).task.repeat_opens_by, manager.actorId)
  /* Taken off the project. */
  await owner`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${manager.actorId}`
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Invoices')).length, 1)
  assert.equal((await read(s.token, made.body.id)).task.repeat_opens_on, null, 'paused')
  /* Turned on again by somebody else, it opens as them; the series is
     still its author's. */
  await send('PATCH', `/tasks/${made.body.id}`, s.token, { repeat_on_date: true })
  const again = (await read(s.token, made.body.id)).task
  assert.equal(again.repeat_opens_by, s.ctx.actorId)
  assert.equal(again.repeat_opens_on, today())
  await openOnDates()
  const [, next] = await series(s.token, s.project, 'Invoices')
  assert.ok(next)
  const full = (await read(s.token, next.id)).task
  assert.equal(full.author_id, manager.actorId, 'the author of the one before')
  assert.equal(full.repeat_opens_by, s.ctx.actorId, 'made as whoever turned it on, and handed on')
})

test('a failure on the way is left for the next pass', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  OPENING_FAULTS.open = (taskId) => taskId === id
  try {
    await openOnDates()
  } finally {
    OPENING_FAULTS.open = null
  }
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 1)
  assert.equal((await read(s.token, id)).task.repeat_opens_on, today(), 'still waiting')
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})
