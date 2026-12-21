import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { can, DEFAULT_SETTINGS } from '@tracker/shared-schema'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { addPerson, asTableOwner, bearerFor, closeDb, inWorkspace, makeOwner, makeProject, uuidv7, withActor } from './helpers.js'

after(async () => {
  await closeRealtime()
  await closeDb()
})

/*
 * A 👍 on a task. Whoever can read the
 * task, once each, taken back by pressing again; the same count on every
 * read; ordered by it; never an agent's or a token's; nobody told.
 */
type J = Record<string, any>
async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}
let n = 0
async function tool(token: string, name: string, args: J = {}) {
  const r = await app.request('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++n, method: 'tools/call', params: { name, arguments: args } }),
  })
  const result = ((await r.json()) as { result: { content: { text?: string }[]; isError?: boolean } }).result
  assert.notEqual(result.isError, true, `${name}: ${result.content[0]?.text}`)
  return result.content.map((c) => c.text ?? '').join('\n')
}

async function taskIn(workspaceId: string, projectId: string, authorId: string, title: string): Promise<string> {
  const id = uuidv7()
  await withActor(authorId, async (tx) => {
    await tx`insert into task (id, workspace_id, project_id, author_id, title, sort_key)
             values (${id}, ${workspaceId}, ${projectId}, ${authorId}, ${title}, ${`a${title}`})`
  })
  return id
}

const votesOf = (rows: J[], id: string) => {
  const t = rows.find((r) => r.id === id)!
  return [t.votes, t.voter_ids, t.voter_names]
}

test('whoever can read a task votes once, takes it back, and every read says the same count', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Acme')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Dark mode')
  /* On the project and holding nothing — may read it, may not write in it. */
  const reader = await addPerson(ctx, workspaceId, 'member', [p], [])
  const asReader = await bearerFor(reader.actorId, workspaceId)
  const ownerName = (await send('GET', `/api/tasks/${t}`, owner)).body.task.author_name as string

  const first = await send('PUT', `/api/tasks/${t}/vote`, owner)
  assert.equal(first.status, 200, JSON.stringify(first.body))
  assert.equal(first.body.votes, 1)
  assert.deepEqual(first.body.voter_ids, [ctx.actorId])
  assert.equal(first.body.task.id, t)
  assert.equal(first.body.task.votes, 1)
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, owner)).body.votes, 1, 'twice is once')
  const second = await send('PUT', `/api/tasks/${t}/vote`, asReader)
  assert.equal(second.status, 200, 'a reader votes')
  assert.deepEqual(second.body.voter_ids, [ctx.actorId, reader.actorId], 'in the order they voted')
  assert.deepEqual(second.body.voter_names, [ownerName, 'member'])

  /* The list, the board's read by list, and the task itself agree. */
  const list = await send('GET', `/api/projects/${p}/tasks`, owner)
  assert.deepEqual(votesOf(list.body.tasks, t), [2, [ctx.actorId, reader.actorId], [ownerName, 'member']])
  const board = await send('GET', `/api/projects/${p}/tasks?by=list`, asReader)
  assert.equal(board.status, 200)
  /* A task in no list is not a card: put it in one and read again. */
  const lists = (await send('GET', `/api/projects/${p}/lists`, owner)).body.lists as { id: string }[]
  if (lists.length) {
    await asTableOwner()`update task set list_id = ${lists[0]!.id} where id = ${t}`
    const again = await send('GET', `/api/projects/${p}/tasks?by=list`, asReader)
    assert.equal(votesOf(again.body.tasks, t)[0], 2)
  }
  const one = await send('GET', `/api/tasks/${t}`, asReader)
  assert.equal(one.body.task.votes, 2)
  assert.deepEqual(one.body.task.voter_ids, [ctx.actorId, reader.actorId])

  /* Taken back: only one's own, and taking back what is not there takes nothing. */
  const back = await send('DELETE', `/api/tasks/${t}/vote`, asReader)
  assert.equal(back.status, 200)
  assert.deepEqual(back.body.voter_ids, [ctx.actorId])
  assert.equal((await send('DELETE', `/api/tasks/${t}/vote`, asReader)).body.votes, 1)

  /* A task with none says nought, not nothing. */
  const other = await taskIn(workspaceId, p, ctx.actorId, 'Nobody wants it')
  const listed = await send('GET', `/api/projects/${p}/tasks`, owner)
  assert.deepEqual(votesOf(listed.body.tasks, other), [0, [], []])

  /* Nobody was told: no notification about it, and no line in the feed. */
  const [said] = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from notification where object_id = ${t}`
  assert.equal(said?.n, 0)
  const [fed] = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from activity_event where object_id = ${t}`
  assert.equal(fed?.n, 0)
})

test('a task out of sight is a 404, in this workspace and from another', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Acme')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Exports')
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, owner)).status, 200)

  /* In the workspace and not on the project. */
  const stranger = await addPerson(ctx, workspaceId, 'member', [])
  const asStranger = await bearerFor(stranger.actorId, workspaceId)
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, asStranger)).status, 404)
  assert.equal((await send('DELETE', `/api/tasks/${t}/vote`, asStranger)).status, 404)
  assert.equal((await send('PUT', `/api/tasks/${uuidv7()}/vote`, owner)).status, 404)
  assert.equal((await send('PUT', '/api/tasks/not-a-task/vote', owner)).status, 404)

  /* Another company's owner: nothing, through the endpoint or the table. */
  const elsewhere = await makeOwner()
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, elsewhere.token)).status, 404)
  const seen = await inWorkspace(elsewhere.ctx.actorId, elsewhere.workspaceId, (tx) => tx`select 1 from task_vote where task_id = ${t}`)
  assert.equal(seen.length, 0)
  /* Nor does the stranger read the row, or write one in by hand. */
  const seenHere = await inWorkspace(stranger.actorId, workspaceId, (tx) => tx`select 1 from task_vote where task_id = ${t}`)
  assert.equal(seenHere.length, 0)
  await assert.rejects(
    inWorkspace(
      stranger.actorId,
      workspaceId,
      (tx) => tx`insert into task_vote (workspace_id, task_id, actor_id) values (${workspaceId}, ${t}, ${stranger.actorId})`,
    ),
  )
  /* And nobody puts a vote in somebody else's name. */
  const member = await addPerson(ctx, workspaceId, 'member', [p], [])
  await assert.rejects(
    inWorkspace(
      member.actorId,
      workspaceId,
      (tx) => tx`insert into task_vote (workspace_id, task_id, actor_id) values (${workspaceId}, ${t}, ${stranger.actorId})`,
    ),
  )
  /* Nor takes the owner's back. */
  await inWorkspace(member.actorId, workspaceId, (tx) => tx`delete from task_vote where task_id = ${t}`)
  const [still] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from task_vote where task_id = ${t}`
  assert.equal(still?.n, 1)

  /* A deleted task takes none. */
  await asTableOwner()`update task set deleted_at = now() where id = ${t}`
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, owner)).status, 404)
})

test('an agent and a token see the count and never vote', async () => {
  const boss = await makeOwner()
  const p = await makeProject(boss.ctx, boss.workspaceId, 'Site')
  const t = await taskIn(boss.workspaceId, p, boss.ctx.actorId, 'Webhooks')
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, boss.token)).status, 200)

  const made = await send('POST', '/api/agents', boss.token, { name: 'Researcher', project_ids: [p], reach: 'mcp' })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = made.body.token as string
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, agent)).status, 403, 'an agent does not vote')
  assert.equal((await send('DELETE', `/api/tasks/${t}/vote`, agent)).status, 403)

  const personal = (await send('POST', '/api/tokens', boss.token, { name: 'Script' })).body.token as string
  assert.ok(personal)
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, personal)).status, 403, 'nor a person’s own token')
  assert.equal((await send('GET', `/api/tasks/${t}`, personal)).body.task.votes, 1, 'the token reads the count')

  /* Through MCP the count is there, on the short rows and on the task. */
  const rows = JSON.parse((await tool(agent, 'list_tasks', { project_id: p })).replace(/^[^{[]*/, '').replace(/[^}\]]*$/, ''))
  const row = (rows.tasks as J[]).find((r) => r.id === t)
  assert.equal(row?.votes, 1)
  const read = await tool(agent, 'read_task', { task: t })
  assert.match(read, /"votes": ?1/)
  assert.doesNotMatch(read, /voter_ids/)

  /* `can()` says so whatever else is true. */
  const base = { role: 'owner' as const, settings: DEFAULT_SETTINGS, inProject: true }
  assert.equal(can('task.vote', base), true)
  assert.equal(can('task.vote', { ...base, role: 'member' }), true)
  assert.equal(can('task.vote', { ...base, viaMcp: true }), false)
  assert.equal(can('task.vote', { ...base, agent: true }), false)
  assert.equal(can('task.vote', { ...base, viaTool: true }), false)
  assert.equal(can('task.vote', { ...base, readOnly: true }), false)
  assert.equal(can('task.vote', { ...base, board: true }), false)
  assert.equal(can('task.vote', { ...base, feedbackPage: true, onItsPage: true }), false)
})

test('ordered by votes: most first, newest first among the same, a page at a time, and turned round', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Roadmap')
  const people = await Promise.all([1, 2, 3].map(() => addPerson(ctx, workspaceId, 'member', [p], [])))
  const tokens = await Promise.all(people.map((x) => bearerFor(x.actorId, workspaceId)))
  /* Made in this order, so their ids are too. */
  const a = await taskIn(workspaceId, p, ctx.actorId, 'A')
  const b = await taskIn(workspaceId, p, ctx.actorId, 'B')
  const c = await taskIn(workspaceId, p, ctx.actorId, 'C')
  const d = await taskIn(workspaceId, p, ctx.actorId, 'D')
  const vote = async (task: string, who: string[]) => {
    for (const tk of who) assert.equal((await send('PUT', `/api/tasks/${task}/vote`, tk)).status, 200)
  }
  await vote(a, [tokens[0]!])
  await vote(b, [owner, ...tokens])
  await vote(d, [tokens[1]!])

  const order = async (q: string) => ((await send('GET', `/api/projects/${p}/tasks?${q}`, owner)).body.tasks as J[]).map((t) => t.id)
  /* B 4; D 1 and A 1, the newer first; C none. */
  assert.deepEqual(await order('order=votes'), [b, d, a, c])
  assert.deepEqual(await order('order=votes&dir=asc'), [c, a, d, b])

  /* Two at a time, by the cursor it gives, and nothing twice or missed. */
  const seen: string[] = []
  let cursor: string | null = null
  for (let i = 0; i < 4; i++) {
    const page: { status: number; body: J } = await send(
      'GET',
      `/api/projects/${p}/tasks?order=votes&limit=2${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
      owner,
    )
    assert.equal(page.status, 200)
    seen.push(...(page.body.tasks as J[]).map((t) => t.id as string))
    cursor = page.body.next_cursor
    if (!cursor) break
    assert.match(cursor, /^\d+\|[0-9a-f-]{36}$/)
  }
  assert.deepEqual(seen, [b, d, a, c])

  /* Not with a read by list or by date, nor a cursor it did not give. */
  assert.equal((await send('GET', `/api/projects/${p}/tasks?order=votes&by=list`, owner)).status, 400)
  assert.equal((await send('GET', `/api/projects/${p}/tasks?order=votes&dated=1`, owner)).status, 400)
  assert.equal((await send('GET', `/api/projects/${p}/tasks?order=votes&cursor=x|${a}`, owner)).status, 400)
})
