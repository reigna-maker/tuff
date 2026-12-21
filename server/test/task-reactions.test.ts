import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { addPerson, asTableOwner, asWorker, bearerFor, closeDb, inWorkspace, makeOwner, makeProject, uuidv7, withActor } from './helpers.js'

after(async () => {
  await closeRealtime()
  await closeDb()
})

/*
 * An emoji on a task. A comment's reaction
 * on the task itself: whoever can read the task, once per emoji, nobody
 * told; the plain 👍 is its vote, kept in `task_vote` and counted once.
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
  return { text: result.content.map((c) => c.text ?? '').join('\n'), error: result.isError === true }
}

async function taskIn(workspaceId: string, projectId: string, authorId: string, title: string): Promise<string> {
  const id = uuidv7()
  await withActor(authorId, async (tx) => {
    await tx`insert into task (id, workspace_id, project_id, author_id, title, sort_key)
             values (${id}, ${workspaceId}, ${projectId}, ${authorId}, ${title}, ${`a${title}`})`
  })
  return id
}

const on = (t: string, emoji: string) => `/api/tasks/${t}/reactions/${encodeURIComponent(emoji)}`
const reactionsOf = async (t: string, token: string) => (await send('GET', `/api/tasks/${t}`, token)).body.task.reactions as J[]

test('whoever can read a task reacts to it, once per emoji, takes it back, and nobody is told', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Acme')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Dark mode')
  /* On the project and holding nothing — may read it, may not write in it. */
  const reader = await addPerson(ctx, workspaceId, 'member', [p], [])
  const asReader = await bearerFor(reader.actorId, workspaceId)
  const ownerName = (await send('GET', `/api/tasks/${t}`, owner)).body.task.author_name as string

  assert.deepEqual(await reactionsOf(t, owner), [], 'none yet is an empty list')
  assert.equal((await send('PUT', on(t, '🎉'), owner)).status, 204)
  assert.equal((await send('PUT', on(t, '🎉'), owner)).status, 204, 'twice is once')
  assert.equal((await send('PUT', on(t, '🎉'), asReader)).status, 204, 'a reader reacts')
  assert.equal((await send('PUT', on(t, '👀'), asReader)).status, 204)

  const read = await reactionsOf(t, asReader)
  assert.deepEqual(read, [
    { emoji: '🎉', actors: [ctx.actorId, reader.actorId], names: [ownerName, 'member'] },
    { emoji: '👀', actors: [reader.actorId], names: ['member'] },
  ])

  /* Taken back: only one's own, and taking back what is not there takes nothing. */
  assert.equal((await send('DELETE', on(t, '🎉'), asReader)).status, 204)
  assert.equal((await send('DELETE', on(t, '🎉'), asReader)).status, 204)
  assert.deepEqual(
    (await reactionsOf(t, owner)).map((r) => [r.emoji, r.actors]),
    [
      ['🎉', [ctx.actorId]],
      ['👀', [reader.actorId]],
    ],
  )

  /* Not an emoji: a word, or more than sixteen of them. */
  assert.equal((await send('PUT', on(t, 'hi'), owner)).status, 400)
  assert.equal((await send('PUT', on(t, '🎉'.repeat(17)), owner)).status, 400)

  /* Nobody was told: no notification about it, and no line in the feed. */
  const [said] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from notification where object_id = ${t}`
  assert.equal(said?.n, 0)
  const [fed] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from activity_event where object_id = ${t}`
  assert.equal(fed?.n, 0)
})

test('the plain 👍 is the vote, both ways, and nobody is counted twice', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Roadmap')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Exports')
  const member = await addPerson(ctx, workspaceId, 'member', [p], [])
  const asMember = await bearerFor(member.actorId, workspaceId)

  /* 🎉 first, then a 👍 through the reaction: the vote is written. */
  assert.equal((await send('PUT', on(t, '🎉'), owner)).status, 204)
  assert.equal((await send('PUT', on(t, '👍'), owner)).status, 204)
  const [voted] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from task_vote where task_id = ${t}`
  assert.equal(voted?.n, 1, 'a 👍 reaction is a vote')
  const [kept] = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from message_reaction where task_id = ${t} and emoji = '👍'`
  assert.equal(kept?.n, 0, 'and not a reaction row beside it')

  /* A vote through /vote is the 👍 among the reactions, in its place. */
  assert.equal((await send('PUT', `/api/tasks/${t}/vote`, asMember)).status, 200)
  /* With the colour selector it is the same 👍. */
  assert.equal((await send('PUT', on(t, '👍️'), asMember)).status, 204, 'twice is once')
  const read = (await send('GET', `/api/tasks/${t}`, owner)).body.task
  assert.equal(read.votes, 2)
  assert.deepEqual(read.voter_ids, [ctx.actorId, member.actorId])
  assert.deepEqual(
    read.reactions.map((r: J) => [r.emoji, r.actors]),
    [
      ['🎉', [ctx.actorId]],
      ['👍', [ctx.actorId, member.actorId]],
    ],
  )
  assert.deepEqual(read.reactions[1].names, read.voter_names)

  /* A row somebody kept in the reactions' table by hand is not counted again. */
  await asTableOwner()`insert into message_reaction (id, workspace_id, task_id, actor_id, emoji)
                       values (${uuidv7()}, ${workspaceId}, ${t}, ${ctx.actorId}, '👍')`
  const again = await reactionsOf(t, owner)
  assert.deepEqual(again.find((r) => r.emoji === '👍')?.actors, [ctx.actorId, member.actorId])
  await asTableOwner()`delete from message_reaction where task_id = ${t} and emoji = '👍'`

  /* A skin tone is another emoji, and a reaction like any other. */
  assert.equal((await send('PUT', on(t, '👍🏽'), asMember)).status, 204)
  const toned = await reactionsOf(t, owner)
  assert.deepEqual(toned.find((r) => r.emoji === '👍🏽')?.actors, [member.actorId])
  assert.equal(toned.find((r) => r.emoji === '👍')?.actors.length, 2)

  /* Taken back through the reaction: the vote goes, and the list says so. */
  assert.equal((await send('DELETE', on(t, '👍'), asMember)).status, 204)
  const list = await send('GET', `/api/projects/${p}/tasks`, owner)
  const row = (list.body.tasks as J[]).find((x) => x.id === t)!
  assert.equal(row.votes, 1)
  assert.deepEqual(row.voter_ids, [ctx.actorId])
  /* And taken back through /vote: the 👍 leaves the reactions. */
  assert.equal((await send('DELETE', `/api/tasks/${t}/vote`, owner)).status, 200)
  assert.equal(
    (await reactionsOf(t, owner)).find((r) => r.emoji === '👍'),
    undefined,
  )
})

test('a task out of sight is a 404, a read-only token is refused, and the table keeps to the task’s policies', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Acme')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Webhooks')
  assert.equal((await send('PUT', on(t, '🎉'), owner)).status, 204)

  /* In the workspace and not on the project. */
  const stranger = await addPerson(ctx, workspaceId, 'member', [])
  const asStranger = await bearerFor(stranger.actorId, workspaceId)
  assert.equal((await send('PUT', on(t, '🎉'), asStranger)).status, 404)
  assert.equal((await send('DELETE', on(t, '🎉'), asStranger)).status, 404)
  assert.equal((await send('PUT', on(t, '👍'), asStranger)).status, 404, 'the vote too, before its right')
  assert.equal((await send('PUT', on(uuidv7(), '🎉'), owner)).status, 404)
  assert.equal((await send('PUT', '/api/tasks/not-a-task/reactions/%F0%9F%8E%89', owner)).status, 404)

  /* Another company's owner: nothing, through the endpoint or the table. */
  const elsewhere = await makeOwner()
  assert.equal((await send('PUT', on(t, '🎉'), elsewhere.token)).status, 404)
  const seen = await inWorkspace(
    elsewhere.ctx.actorId,
    elsewhere.workspaceId,
    (tx) => tx`select 1 from message_reaction where task_id = ${t}`,
  )
  assert.equal(seen.length, 0)
  const seenHere = await inWorkspace(stranger.actorId, workspaceId, (tx) => tx`select 1 from message_reaction where task_id = ${t}`)
  assert.equal(seenHere.length, 0, 'nor the stranger')
  await assert.rejects(
    inWorkspace(
      stranger.actorId,
      workspaceId,
      (tx) => tx`insert into message_reaction (id, workspace_id, task_id, actor_id, emoji)
                 values (${uuidv7()}, ${workspaceId}, ${t}, ${stranger.actorId}, '🙃')`,
    ),
  )
  /* Nobody puts one in somebody else's name, nor takes the owner's back. */
  const member = await addPerson(ctx, workspaceId, 'member', [p], [])
  await assert.rejects(
    inWorkspace(
      member.actorId,
      workspaceId,
      (tx) => tx`insert into message_reaction (id, workspace_id, task_id, actor_id, emoji)
                 values (${uuidv7()}, ${workspaceId}, ${t}, ${ctx.actorId}, '🙃')`,
    ),
  )
  await inWorkspace(member.actorId, workspaceId, (tx) => tx`delete from message_reaction where task_id = ${t}`)
  assert.equal((await reactionsOf(t, owner)).length, 1)
  /* A row on a task and a comment both is refused. */
  const said = await send('POST', `/api/tasks/${t}/comments`, owner, {
    body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Nice' }] }] },
  })
  assert.equal(said.status, 201, JSON.stringify(said.body))
  await assert.rejects(
    asTableOwner()`insert into message_reaction (id, workspace_id, task_id, comment_id, actor_id, emoji)
                   values (${uuidv7()}, ${workspaceId}, ${t}, ${said.body.id}, ${ctx.actorId}, '🙃')`,
  )

  /* A read-only token reads them and puts none. */
  const ro = (await send('POST', '/api/tokens', owner, { name: 'Reader', read_only: true })).body.token as string
  assert.ok(ro)
  assert.equal((await reactionsOf(t, ro)).length, 1)
  for (const method of ['PUT', 'DELETE']) {
    const r = await send(method, on(t, '🎉'), ro)
    assert.equal(r.status, 403, JSON.stringify(r.body))
    assert.equal(r.body.error?.code, 'read_only')
  }

  /* A deleted task takes none. */
  await asTableOwner()`update task set deleted_at = now() where id = ${t}`
  assert.equal((await send('PUT', on(t, '👀'), owner)).status, 404)
})

test('the clear-out takes a task’s reactions with it', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Purged')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Gone soon')
  assert.equal((await send('PUT', on(t, '🎉'), owner)).status, 204)
  assert.equal((await send('PUT', on(t, '👍'), owner)).status, 204)
  /* Ten years, not thirty-one days: the tests share the development
     database, and a clear-out at thirty days would take whatever else is there. */
  await asTableOwner()`update task set deleted_at = now() - interval '10 years 7 days' where id = ${t}`
  await asWorker((tx) => tx`select purge_deleted(3653)`)
  const [task] = await asTableOwner()`select id from task where id = ${t}`
  assert.equal(task, undefined, 'the task went')
  const [left] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from message_reaction where task_id = ${t}`
  assert.equal(left?.n, 0, 'and its reactions with it')
  const [votes] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from task_vote where task_id = ${t}`
  assert.equal(votes?.n, 0, 'and its vote')
})

test('an agent reacts to a task through react, reads them in read_task, and never casts the 👍', async () => {
  const boss = await makeOwner()
  const p = await makeProject(boss.ctx, boss.workspaceId, 'Site')
  const t = await taskIn(boss.workspaceId, p, boss.ctx.actorId, 'Search')
  assert.equal((await send('PUT', on(t, '👍'), boss.token)).status, 204)

  const made = await send('POST', '/api/agents', boss.token, { name: 'Researcher', project_ids: [p], reach: 'mcp' })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = made.body.token as string
  const agentId = made.body.actor_id ?? made.body.agent?.actor_id ?? made.body.id

  const put = await tool(agent, 'react', { task_id: t, emoji: '🚀' })
  assert.equal(put.error, false, put.text)
  const read = await reactionsOf(t, boss.token)
  assert.deepEqual(
    read.map((r) => r.emoji),
    ['👍', '🚀'],
  )
  if (typeof agentId === 'string') assert.deepEqual(read[1]!.actors, [agentId])
  assert.deepEqual(read[1]!.names, ['Researcher'])

  /* The 👍 is a vote, which no tool casts — through the tool or the endpoint. */
  const vote = await tool(agent, 'react', { task_id: t, emoji: '👍' })
  assert.equal(vote.error, true, 'the tool is refused the 👍')
  assert.equal((await send('PUT', on(t, '👍'), agent)).status, 403)
  assert.equal((await send('DELETE', on(t, '👍'), agent)).status, 403)
  assert.equal((await send('GET', `/api/tasks/${t}`, boss.token)).body.task.votes, 1)

  /* One of the three, never two or none. */
  assert.equal((await tool(agent, 'react', { emoji: '🚀' })).error, true)
  assert.equal((await tool(agent, 'react', { task_id: t, message_id: uuidv7(), emoji: '🚀' })).error, true)

  /* read_task carries them with the names. */
  const task = await tool(agent, 'read_task', { task: t })
  assert.equal(task.error, false, task.text)
  assert.match(task.text, /"reactions"/)
  assert.match(task.text, /🚀/)
  assert.match(task.text, /Researcher/)

  /* And takes its own back. */
  assert.equal((await tool(agent, 'react', { task_id: t, emoji: '🚀', remove: true })).error, false)
  assert.deepEqual(
    (await reactionsOf(t, boss.token)).map((r) => r.emoji),
    ['👍'],
  )
})

test('a 👍 with anything after it but a skin tone is refused, and one person puts up to twenty on a task', async () => {
  const { ctx, workspaceId, token: owner } = await makeOwner()
  const p = await makeProject(ctx, workspaceId, 'Acme')
  const t = await taskIn(workspaceId, p, ctx.actorId, 'Many')
  /* Lookalikes of the vote would draw as a second 👍 beside it. */
  for (const fake of ['👍‍', '👍⃣', '👍\u{E0041}', '👍‍👍'])
    assert.equal((await send('PUT', on(t, fake), owner)).status, 400, JSON.stringify(fake))
  assert.equal((await send('PUT', on(t, '👍🏽'), owner)).status, 204, 'a skin tone is its own emoji')
  assert.equal((await send('PUT', on(t, '👍️'), owner)).status, 204, 'the vote, asked in colour')
  /* Twenty different ones each — the vote is not one of them. */
  const many = ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚']
  for (const e of many) assert.equal((await send('PUT', on(t, e), owner)).status, 204, e)
  const over = await send('PUT', on(t, '🎉'), owner)
  assert.equal(over.status, 409)
  assert.equal(over.body.error.code, 'too_many')
  assert.equal((await send('PUT', on(t, '😀'), owner)).status, 204, 'one already there is not one more')
  assert.equal((await send('DELETE', on(t, '😀'), owner)).status, 204)
  assert.equal((await send('PUT', on(t, '🎉'), owner)).status, 204, 'taking one off makes room')
  const read = await reactionsOf(t, owner)
  assert.equal(read.length, 21, 'the twenty, and the vote')
})
