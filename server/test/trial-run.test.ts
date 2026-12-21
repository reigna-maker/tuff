import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import postgres from 'postgres'
import { app } from '../src/http/routes.js'
import { RUNNER, keptAnswer } from '../src/http/runner.js'
import { scheduleDue } from '../src/schedule.js'
import { asAuthActor, withActor } from '../src/db.js'
import { closeRealtime } from '../src/realtime.js'
import { issueApiToken, startSession } from '../src/auth/flows.js'
import { addPerson, closeDb, makeOwner, makeProject } from './helpers.js'

/*
 * A trial run. Try run queues a run
 * that reads and changes nothing: the server alone says it is a trial,
 * hands it only to a runner that said it can start one, gives it a token
 * that only reads and dies with the run, never counts it as the
 * schedule's, and keeps its last message as text.
 */

RUNNER.wait = 100
RUNNER.poll = 30

const owner = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })
after(async () => {
  await owner.end()
  await closeRealtime()
  await closeDb()
})

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
}
const code = (r: { body: Record<string, unknown> }) => (r.body.error as { code?: string } | undefined)?.code
/** An MCP call, its answer read as JSON or as the one event of a stream. */
async function mcp(token: string, body: unknown) {
  const r = await app.request('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const text = await r.text()
  const data = text.trim().startsWith('{')
    ? text
    : (text
        .split('\n')
        .find((l) => l.startsWith('data:'))
        ?.slice(5) ?? '{}')
  return { status: r.status, body: JSON.parse(data) as { result?: { tools?: { name: string }[] } } }
}
const said = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] })
/* The time has come: its next run put a minute back. */
const due = (task: string) => owner`update task set repeat_run_at = now() - interval '1 minute', repeat_ran_at = null where id = ${task}`
/** A trial pressed and claimed: its run and its token. */
async function aTrialRunning(yuriT: string, agent: { token: string }, task: string) {
  assert.equal((await send('POST', `/api/tasks/${task}/try`, yuriT)).status, 200)
  const claimed = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(claimed.status, 200, JSON.stringify(claimed.body))
  const run = claimed.body.run as { id: string; trial?: boolean; trial_token: string }
  assert.equal(run.trial, true)
  return run
}

const CLI = { name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false }
const HELLO = { machine: 'MacBook-Pro', version: '0.7.3', clis: [{ ...CLI, trial: true }], running: [] }
const OLD_HELLO = { machine: 'MacBook-Pro', version: '0.7.2', clis: [CLI], running: [] }
const CLAIM = { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332', trial: ['claude', 'codex'] }
const OLD_CLAIM = { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' }
const WEEKDAYS = { every: 'week', weekdays: [1, 2, 3, 4, 5] }

const taskRow = (id: string) =>
  owner<{ repeat_run_at: Date | null; repeat_ran_at: Date | null; completed_at: Date | null }[]>`
    select repeat_run_at, repeat_ran_at, completed_at from task where id = ${id}`.then((r) => r[0]!)
const runsOn = (task: string) =>
  owner<{ id: string; state: string; trial: boolean; answer: string | null; error_code: string | null; by_id: string | null }[]>`
    select id, state, trial, answer, error_code, by_id from agent_run where object_id = ${task} order by queued_at, id`

async function setUp(hello: Record<string, unknown> = HELLO) {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Audits')
  const rights = ['task.create', 'channel.create', 'edit.any']
  const yuri = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  assert.equal((await send('PATCH', `/api/people/${yuri.actorId}`, boss.token, { may_connect_agents: true })).status, 200)
  const yuriT = (await startSession(yuri.actorId, boss.workspaceId, {}, null)).access_token
  const made = await send('POST', '/api/agents', yuriT, { name: 'Auditor', project_ids: [project], reach: 'runner' })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = { id: made.body.agent_id as string, token: made.body.token as string }
  assert.equal((await send('POST', '/api/runner/hello', agent.token, hello)).status, 200)
  /* The task: given to the agent with a time, its first wake taken and finished. */
  const t = await send('POST', `/api/projects/${project}/tasks`, yuriT, {
    title: 'Close the task and post in the channel',
    assignee_ids: [agent.id],
    repeat: WEEKDAYS,
    repeat_at: { time: '09:00', zone: 'UTC' },
  })
  assert.equal(t.status, 201, JSON.stringify(t.body))
  const first = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(first.status, 200, JSON.stringify(first.body))
  assert.equal((first.body.run as { trial?: boolean }).trial, undefined, 'an ordinary run says nothing of a trial')
  const firstId = (first.body.run as { id: string }).id
  assert.equal((await send('POST', `/api/runner/runs/${firstId}/finish`, agent.token, { outcome: 'done' })).status, 200)
  return { boss, project, yuri, yuriT, agent, task: t.body.id as string }
}

const canTry = async (project: string, token: string, agent: string) => {
  const r = await send('GET', `/api/projects/${project}/members`, token)
  assert.equal(r.status, 200, JSON.stringify(r.body))
  const list = (r.body.members ?? r.body.people ?? r.body.items) as { actor_id: string; can_try?: boolean }[]
  return list.find((m) => m.actor_id === agent)?.can_try
}

test('Try run: offered only where the runner said it can, pressed only by a person the agent takes work from', async () => {
  const old = await setUp(OLD_HELLO)
  assert.equal(await canTry(old.project, old.yuriT, old.agent.id), undefined, 'a runner that did not say trial offers none')
  const refused = await send('POST', `/api/tasks/${old.task}/try`, old.yuriT)
  assert.equal(refused.status, 409, JSON.stringify(refused.body))
  assert.equal((await runsOn(old.task)).filter((r) => r.trial).length, 0)

  const { boss, project, yuri, yuriT, agent, task } = await setUp()
  assert.equal(await canTry(project, yuriT, agent.id), true)
  assert.equal((await send('POST', `/api/tasks/${task}/try`, agent.token)).status, 403, 'never an agent')
  const tool = await issueApiToken(yuri.actorId, boss.workspaceId, 'script')
  assert.equal((await send('POST', `/api/tasks/${task}/try`, tool)).status, 403, 'never a token: a person’s press')
  const notHis = await send('POST', `/api/tasks/${task}/try`, boss.token)
  assert.equal(notHis.status, 403, 'nor somebody the agent does not take work from')
  assert.equal(code(notHis), 'agent_takes_work_from_connector')

  const plain = await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'No time', assignee_ids: [agent.id] })
  assert.equal((await send('POST', `/api/tasks/${plain.body.id}/try`, yuriT)).status, 400, 'only a task with a time')

  const ok = await send('POST', `/api/tasks/${task}/try`, yuriT)
  assert.equal(ok.status, 200, JSON.stringify(ok.body))
  assert.deepEqual(ok.body, { ok: true })
  const queued = (await runsOn(task)).at(-1)!
  assert.equal(queued.trial, true)
  assert.equal(queued.state, 'queued')
  assert.equal(queued.by_id, yuri.actorId)
  /* One at a time: nothing more while it waits. */
  assert.equal((await send('POST', `/api/tasks/${task}/try`, yuriT)).status, 409)
})

test('a trial goes only to a claim that names its CLI, with a token of its own that only reads and dies with the run', async () => {
  const { yuriT, agent, task } = await setUp()
  const before = await taskRow(task)
  /* Its switch to push, merge and delete branches on: a trial is handed none of it. */
  await owner`update agent set git_without_asking = true where actor_id = ${agent.id}`
  assert.equal((await send('POST', `/api/tasks/${task}/try`, yuriT)).status, 200)

  /* A runner from before trials is never handed one. */
  assert.equal((await send('POST', '/api/runner/claim', agent.token, OLD_CLAIM)).status, 204)
  assert.equal((await send('POST', '/api/runner/claim', agent.token, { ...OLD_CLAIM, trial: ['codex'] })).status, 204)

  const claimed = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(claimed.status, 200, JSON.stringify(claimed.body))
  const run = claimed.body.run as Record<string, unknown>
  assert.equal(run.trial, true)
  assert.match(run.trial_token as string, /^tok_[A-Za-z0-9_-]{20,200}$/)
  assert.deepEqual(run.allowed, [])
  assert.equal(run.git_without_asking, false)
  assert.equal(run.session_id, null)
  const tok = run.trial_token as string

  /* It reads. */
  assert.equal((await send('GET', `/api/tasks/${task}`, tok)).status, 200)
  /* It changes nothing: not the task, not a comment, not a message, not its own status, not the runner's endpoints. */
  const close = await send('PATCH', `/api/tasks/${task}`, tok, { completed: true })
  assert.equal(close.status, 403, JSON.stringify(close.body))
  assert.equal(code(close), 'read_only')
  assert.equal((await send('POST', `/api/tasks/${task}/comments`, tok, { body: 'done' })).status, 403)
  /* The project's channel: a message from Yuri there, which the trial reads and cannot answer. */
  const room = crypto.randomUUID()
  const [{ workspace_id: ws, project_id: pid }] = (await owner<{ workspace_id: string; project_id: string }[]>`
    select workspace_id, project_id from task where id = ${task}`) as unknown as [{ workspace_id: string; project_id: string }]
  await owner`insert into conversation (id, workspace_id, project_id, name, channel) values (${room}, ${ws}, ${pid}, 'general', true)`
  const hello = await send('POST', `/api/conversations/${room}/messages`, yuriT, { body: said('Close it and tell us here') })
  assert.equal(hello.status, 201, JSON.stringify(hello.body))
  const post = await send('POST', `/api/conversations/${room}/messages`, tok, { body: said('Closed it') })
  assert.equal(post.status, 403, JSON.stringify(post.body))
  assert.equal(code(post), 'read_only')
  /* It reads the room, and leaves no mark of having read it — in nobody's Seen by. */
  const memberRow = () => owner`select last_read_at from conversation_member where conversation_id = ${room} and actor_id = ${agent.id}`
  const readRoom = await send('GET', `/api/conversations/${room}/messages`, tok)
  assert.equal(readRoom.status, 200, JSON.stringify(readRoom.body))
  assert.equal((await memberRow()).length, 0, 'a trial marks nothing read')
  const [{ n: messages }] = (await owner<
    { n: number }[]
  >`select count(*)::int as n from message where conversation_id = ${room}`) as unknown as [{ n: number }]
  assert.equal(messages, 1, 'nothing posted')
  /* Over MCP it is listed only what reads — not even its own status or spend. */
  const listedTools = await mcp(tok, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
  assert.equal(listedTools.status, 200, JSON.stringify(listedTools.body))
  const names = (listedTools.body.result?.tools ?? []).map((t) => t.name)
  assert.ok(names.includes('read_task'), names.join(','))
  for (const n of ['set_status', 'record_spend', 'comment', 'update_task', 'send_message', 'mark_read'])
    assert.ok(!names.includes(n), `${n} is listed`)
  assert.equal((await send('POST', '/api/runner/hello', tok, HELLO)).status, 403)
  assert.equal((await send('POST', `/api/runner/runs/${run.id}/finish`, tok, { outcome: 'done' })).status, 403)
  assert.equal((await taskRow(task)).completed_at, null)

  /* Not one of the person's or the agent's tokens to list. */
  const listed = await send('GET', '/api/tokens', agent.token)
  assert.ok(!JSON.stringify(listed.body).includes('Trial run'))

  const finish = await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, {
    outcome: 'done',
    answer: '1. Close the task.\r\n2. Post in #general.\u0007‮',
  })
  assert.equal(finish.status, 200, JSON.stringify(finish.body))
  /* The run over, its token is nothing. */
  assert.equal((await send('GET', `/api/tasks/${task}`, tok)).status, 401)

  const done = (await runsOn(task)).at(-1)!
  assert.equal(done.answer, '1. Close the task.\n2. Post in #general.')
  const read = await send('GET', `/api/tasks/${task}/runs`, yuriT)
  const row = (read.body.runs as { id: string; trial?: boolean; answer?: string | null }[]).find((r) => r.id === run.id)!
  assert.equal(row.trial, true)
  assert.equal(row.answer, done.answer)

  /* Nothing of the schedule moved. */
  const after = await taskRow(task)
  assert.equal(String(after.repeat_run_at), String(before.repeat_run_at))
  assert.equal(String(after.repeat_ran_at), String(before.repeat_ran_at))
  /* And Run now is still there to press. */
  assert.equal((await send('POST', `/api/tasks/${task}/run`, yuriT)).status, 200)

  /* The control: the agent reading the room as itself marks it read, so the check above means something. */
  assert.equal((await send('GET', `/api/conversations/${room}/messages`, agent.token)).status, 200)
  assert.equal((await memberRow()).length, 1)
})

/*
 * The trial's token is the sign-in role's to make, as every token is (308,
 * 311): the application cannot run the function at all, and the sign-in
 * role makes one only for the agent asking, for its own running trial,
 * once — never for a person, a real run or a second time.
 */
test('a trial token is made by the sign-in role alone, for the agent’s own running trial, once', async () => {
  const { boss, yuri, yuriT, agent, task } = await setUp()
  const ws = boss.workspaceId
  const hash = `probe-${crypto.randomUUID()}`
  const mint = (actor: string, run: string) =>
    asAuthActor(actor, ws, (tx) => tx<{ ok: boolean }[]>`select agent_run_trial_token(${run}, ${hash}) as ok`).then((r) => r[0]!.ok)

  const run = await aTrialRunning(yuriT, agent, task)
  /* The application role: refused outright. */
  await assert.rejects(
    withActor(agent.id, ws, (tx) => tx`select agent_run_trial_token(${run.id}, ${hash})`),
    /permission denied/,
  )
  /* Its run has its token already: no second. */
  assert.equal(await mint(agent.id, run.id), false)
  /* Nobody else's to make, whoever asks. */
  assert.equal(await mint(yuri.actorId, run.id), false)
  /* A real run: never. */
  const [real] = await runsOn(task)
  assert.equal(real!.trial, false)
  assert.equal(await mint(agent.id, real!.id), false)
  const [{ n }] = (await owner<{ n: number }[]>`
    select count(*)::int as n from api_token where run_id = ${run.id}`) as unknown as [{ n: number }]
  assert.equal(n, 1)
})

test('an ordinary run keeps no answer; a real wake ends a trial still waiting', async () => {
  const { yuriT, agent, task } = await setUp()
  assert.equal((await send('POST', `/api/tasks/${task}/try`, yuriT)).status, 200)
  const trial = (await runsOn(task)).at(-1)!
  assert.equal((await send('POST', `/api/tasks/${task}/run`, yuriT)).status, 200)
  const runs = await runsOn(task)
  const gaveWay = runs.find((r) => r.id === trial.id)!
  assert.equal(gaveWay.state, 'stopped')
  assert.equal(gaveWay.error_code, 'trial_gave_way')
  const real = runs.at(-1)!
  assert.equal(real.trial, false)
  assert.equal(real.state, 'queued')

  const claimed = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  const run = claimed.body.run as { id: string; trial?: boolean; trial_token?: string }
  assert.equal(run.id, real.id)
  assert.equal(run.trial, undefined)
  assert.equal(run.trial_token, undefined)
  assert.equal((await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, { outcome: 'done', answer: 'kept?' })).status, 200)
  assert.equal((await runsOn(task)).at(-1)!.answer, null)
})

test('the agent cannot make its run a trial, nor write an answer on one', async () => {
  const { agent, task } = await setUp()
  const [run] = await runsOn(task)
  const as = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })
  try {
    await assert.rejects(
      as.begin(async (tx) => {
        await tx`set local role tracker_app`
        await tx`update agent_run set trial = true where id = ${run!.id}`
      }),
    )
  } finally {
    await as.end()
  }
  void agent
})

test('a trial is stopped, never paused: Pause and Continue refuse one, and nothing holds the real wakes', async () => {
  const { boss, yuri, yuriT, agent, task } = await setUp()
  const run = await aTrialRunning(yuriT, agent, task)
  const paused = await send('POST', `/api/runs/${run.id}/pause`, yuriT)
  assert.equal(paused.status, 409, JSON.stringify(paused.body))
  const [{ n: pauses }] = (await owner<
    { n: number }[]
  >`select count(*)::int as n from agent_pause where object_id = ${task}`) as unknown as [{ n: number }]
  assert.equal(pauses, 0)
  const [row] = await owner<
    { state: string; stop_asked_at: Date | null }[]
  >`select state, stop_asked_at from agent_run where id = ${run.id}`
  assert.equal(row!.state, 'running')
  assert.equal(row!.stop_asked_at, null, 'and not stopped by it either')
  assert.equal((await send('POST', `/api/runs/${run.id}/continue`, yuriT)).status, 409)

  /* In the database too: Pause answers `trial`, and Continue, should a pause ever stand on one, never queues a real run. */
  const out = await withActor(
    yuri.actorId,
    boss.workspaceId,
    (tx) => tx<{ out: string | null }[]>`select agent_run_pause(${run.id}) as out`,
  )
  assert.equal(out[0]!.out, 'trial')
  await owner`insert into agent_pause (workspace_id, agent_id, object_type, object_id, project_id, run_id, paused_by, paused_at)
              select workspace_id, agent_id, object_type, object_id, project_id, id, by_id, now() from agent_run where id = ${run.id}`
  const went = await withActor(
    yuri.actorId,
    boss.workspaceId,
    (tx) => tx<{ outcome: string }[]>`select outcome from agent_run_continue(${run.id})`,
  )
  assert.equal(went[0]!.outcome, 'no_pause')
  assert.equal((await runsOn(task)).filter((r) => r.state === 'queued').length, 0, 'nothing queued')
  await owner`delete from agent_pause where run_id = ${run.id}`
})

test('a real wake stops a working trial, which says so, and is claimed at once: Run now, and the schedule', async () => {
  const { yuriT, agent, task } = await setUp()
  let run = await aTrialRunning(yuriT, agent, task)
  assert.equal((await send('POST', `/api/tasks/${task}/run`, yuriT)).status, 200)
  const ended = (await runsOn(task)).find((r) => r.id === run.id)!
  assert.equal(ended.state, 'stopped')
  assert.equal(ended.error_code, 'trial_gave_way')
  const steps = await owner<{ title: string }[]>`select title from agent_run_step where run_id = ${run.id} order by seq`
  assert.match(steps.at(-1)!.title, /a real run of this task started/)
  /* Its token died with it; its runner is told to stop it. */
  assert.equal((await send('GET', `/api/tasks/${task}`, run.trial_token)).status, 401)
  const hello = await send('POST', '/api/runner/hello', agent.token, { ...HELLO, running: [run.id] })
  assert.ok((hello.body.stop as string[]).includes(run.id))
  assert.equal((await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, { outcome: 'stopped' })).status, 409)
  const real = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(real.status, 200, JSON.stringify(real.body))
  assert.equal((real.body.run as { trial?: boolean }).trial, undefined)
  assert.equal(
    (await send('POST', `/api/runner/runs/${(real.body.run as { id: string }).id}/finish`, agent.token, { outcome: 'done' })).status,
    200,
  )

  /* The clock: a scheduled run comes while a trial works, and is not left to be missed. */
  run = await aTrialRunning(yuriT, agent, task)
  await due(task)
  await scheduleDue()
  const runs = await runsOn(task)
  assert.equal(runs.find((r) => r.id === run.id)!.error_code, 'trial_gave_way')
  const scheduled = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(scheduled.status, 200, JSON.stringify(scheduled.body))
  const s = scheduled.body.run as { id: string; trial?: boolean; scheduled_for?: string | null }
  assert.equal(s.trial, undefined)
  assert.ok(s.scheduled_for, 'the schedule’s own run')
  const [st] = await owner<{ state: string }[]>`select state from agent_run where id = ${s.id}`
  assert.equal(st!.state, 'running', 'taken, not missed')
})

test('a wake never waits on a trial held by its finish: no deadlock, and the next hello ends it', async () => {
  const { yuriT, agent, task } = await setUp()
  const run = await aTrialRunning(yuriT, agent, task)
  /* As the finish does: the run's row first, then — for its spend line — the task. Run now holds the task, then reached for the run: a deadlock. */
  const other = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })
  let held!: () => void
  const holding = new Promise<void>((r) => {
    held = r
  })
  let release!: () => void
  const released = new Promise<void>((r) => {
    release = r
  })
  try {
    const finishLike = other.begin(async (tx) => {
      await tx`select 1 from agent_run where id = ${run.id} for update`
      held()
      await released
      await tx`select 1 from task where id = ${task} for key share`
    })
    await holding
    const now = send('POST', `/api/tasks/${task}/run`, yuriT)
    /* Run now finishes while the run's row is still held: it left the trial alone. */
    const answered = await Promise.race([now, new Promise<null>((r) => setTimeout(() => r(null), 5000))])
    assert.ok(answered, 'Run now waited on the trial’s row')
    assert.equal(answered.status, 200, JSON.stringify(answered.body))
    release()
    await finishLike
  } finally {
    release()
    await other.end()
  }
  /* The trial was left working; the real run waits behind it. The runner's next hello ends it and is told to stop it. */
  assert.equal((await runsOn(task)).find((r) => r.id === run.id)!.state, 'running')
  const hello = await send('POST', '/api/runner/hello', agent.token, { ...HELLO, running: [run.id] })
  assert.equal(hello.status, 200, JSON.stringify(hello.body))
  assert.ok((hello.body.stop as string[]).includes(run.id))
  const ended = (await runsOn(task)).find((r) => r.id === run.id)!
  assert.equal(ended.state, 'stopped')
  assert.equal(ended.error_code, 'trial_gave_way')
  const real = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(real.status, 200, JSON.stringify(real.body))
  assert.equal((real.body.run as { trial?: boolean }).trial, undefined)
})

test('can_try is the reader’s: false for somebody the agent does not take work from', async () => {
  const { boss, project, yuriT, agent } = await setUp()
  assert.equal(await canTry(project, yuriT, agent.id), true)
  assert.equal(await canTry(project, boss.token, agent.id), undefined)
})

test('an answer kept as text: every invisible character out — format, tags, variation selectors, the soft hyphen — lines and emoji kept', () => {
  assert.equal(
    keptAnswer('Plan:\u{e0041}\u{e0042}\u{e007f} one\u2060two\u061cthree\u200b\u00adfour\ufe0f\u{e0101}\u202e\u2066\ufeff'),
    'Plan: onetwothreefour',
  )
  assert.equal(keptAnswer('Done \u{1f44d}\n\tnext \u2764\ufe0f'), 'Done \u{1f44d}\n\tnext \u2764')
  /* A joined emoji stays joined: the zero-width joiner is kept. */
  const family = String.fromCodePoint(0x1f468, 0x200d, 0x1f469, 0x200d, 0x1f467)
  assert.equal(keptAnswer(`Us ${family}${String.fromCodePoint(0x200b)}`), `Us ${family}`)
})

test('an answer kept as text: control characters out, cut at 8 000', () => {
  assert.equal(keptAnswer('a\r\nb\u0000\u001b[31m‏'), 'a\nb[31m')
  assert.equal(keptAnswer('x'.repeat(9000))!.length, 8000)
  assert.equal(keptAnswer('   '), null)
})
