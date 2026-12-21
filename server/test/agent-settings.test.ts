import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import postgres from 'postgres'
import { app } from '../src/http/routes.js'
import { RUNNER } from '../src/http/runner.js'
import { closeRealtime } from '../src/realtime.js'
import { startSession } from '../src/auth/flows.js'
import { addPerson, bearerFor, closeDb, makeOwner, makeProject } from './helpers.js'

/*
 * An agent's settings.
 *
 * Yuri's agent is reached by a runner. He says which CLI it runs, the
 * model, how hard it thinks, how many at once and what it is for; the
 * server keeps them, sends them with each claim as values, and holds the
 * agent to its concurrency itself. Nobody else changes them. The runner
 * says what its CLIs have on the machine, by name, capped.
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
  return {
    status: r.status,
    retry: r.headers.get('retry-after'),
    body: (await r.json().catch(() => ({}))) as Record<string, unknown>,
  }
}
const HELLO = {
  machine: 'iMac',
  version: '0.2.0',
  clis: [
    { name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false },
    { name: 'codex', version: '0.80.0', path: '/usr/local/bin/codex', outdated: false },
  ],
  running: [],
}
const CLAIM = { machine: 'iMac', cli: 'claude', cli_version: '2.1.332' }
type Row = {
  takes_work_from?: string
  actor_id: string
  cli?: string
  model?: string | null
  thinking?: string | null
  concurrency?: number
  description?: string | null
  runner?: {
    skills?: Record<string, unknown[]>
    mcp?: Record<string, unknown[]>
    clis: { name: string; models?: { id: string; name: string }[]; path?: string }[]
  } | null
}

async function setUp() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Site')
  const rights = ['task.create', 'channel.create', 'edit.any']
  const yuri = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  const bob = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  await owner`update actor set name = 'Yuri' where id = ${yuri.actorId}`
  assert.equal((await send('PATCH', `/api/people/${yuri.actorId}`, boss.token, { may_connect_agents: true })).status, 200)
  const yuriT = (await startSession(yuri.actorId, boss.workspaceId, {}, null)).access_token
  const bobT = await bearerFor(bob.actorId, boss.workspaceId)
  const made = await send('POST', '/api/agents', yuriT, { name: 'Runner', project_ids: [project], reach: 'runner' })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = { id: made.body.agent_id as string, token: made.body.token as string }
  return { boss, project, yuri, yuriT, bob, bobT, agent }
}
const read = async (token: string, id: string) =>
  ((await send('GET', '/api/agents', token)).body.agents as Row[]).find((a) => a.actor_id === id)!
const task = async (token: string, project: string, title: string, assignee_ids: string[]) => {
  const r = await send('POST', `/api/projects/${project}/tasks`, token, { title, assignee_ids })
  assert.equal(r.status, 201, JSON.stringify(r.body))
  return r.body.id as string
}

test('the runtime settings start at their defaults, are changed by its connector alone, and read back to everybody', async () => {
  const { boss, yuriT, bobT, agent } = await setUp()
  const fresh = await read(yuriT, agent.id)
  assert.deepEqual([fresh.cli, fresh.model, fresh.thinking, fresh.concurrency, fresh.description], ['claude', null, null, 8, null])

  const set = { cli: 'codex', model: 'gpt-5.1-codex', thinking: 'high', concurrency: 2, description: 'Fixes the build.' }
  for (const token of [bobT, boss.token, agent.token]) {
    assert.equal((await send('PATCH', `/api/agents/${agent.id}`, token, set)).status, 403)
  }
  const changed = await send('PATCH', `/api/agents/${agent.id}`, yuriT, set)
  assert.equal(changed.status, 200, JSON.stringify(changed.body))
  for (const token of [yuriT, bobT]) {
    const r = await read(token, agent.id)
    assert.deepEqual([r.cli, r.model, r.thinking, r.concurrency, r.description], ['codex', 'gpt-5.1-codex', 'high', 2, 'Fixes the build.'])
  }
  // list_people says what it is for.
  const people = (await send('GET', '/api/people', bobT)).body.people as { actor_id: string; description?: string | null }[]
  assert.equal(people.find((p) => p.actor_id === agent.id)!.description, 'Fixes the build.')
  // Logged with what changed, never the description's words.
  const [logged] = await owner<{ meta: Record<string, unknown> }[]>`
    select meta from activity_event where action = 'agent.settings' and workspace_id = ${boss.workspaceId}`
  assert.deepEqual(logged!.meta.changed, ['cli', 'model', 'thinking', 'concurrency', 'description'])
  assert.equal(JSON.stringify(logged!.meta).includes('Fixes the build'), false)

  // One field leaves the rest; empty is none.
  assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, { model: '', thinking: null })).status, 200)
  const after = await read(yuriT, agent.id)
  assert.deepEqual([after.cli, after.model, after.thinking, after.concurrency], ['codex', null, null, 2])
})

test('Antigravity chosen makes Everyone on its projects Only me, in the same write and logged; what its manager says after is kept', async () => {
  const { boss, yuriT, agent } = await setUp()
  const patch = async (body: unknown) => assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, body)).status, 200)
  const now = async () => {
    const r = await read(yuriT, agent.id)
    return [r.cli, r.takes_work_from]
  }
  await patch({ takes_work_from: 'project' })
  await patch({ cli: 'agy' })
  assert.deepEqual(await now(), ['agy', 'connector'])
  const logged = await owner<{ n: number }[]>`
    select count(*)::int as n from activity_event
    where action = 'agent.work_from' and workspace_id = ${boss.workspaceId}
      and meta->>'was' = 'project' and meta->>'takes_work_from' = 'connector'`
  assert.equal(logged[0]!.n, 1)
  // Its manager may choose Everyone again; Antigravity said again, or with a model, moves nothing.
  await patch({ takes_work_from: 'project' })
  await patch({ cli: 'agy', model: 'gemini-4' })
  assert.deepEqual(await now(), ['agy', 'project'])
  // Said in the same request, whom it takes work from is as said.
  await patch({ cli: 'codex' })
  await patch({ cli: 'agy', takes_work_from: 'project' })
  assert.deepEqual(await now(), ['agy', 'project'])
  // An empty list of people beside it is nothing said: Everyone still becomes Only me.
  await patch({ cli: 'codex' })
  await patch({ cli: 'agy', people: [] })
  assert.deepEqual(await now(), ['agy', 'connector'])
  await patch({ takes_work_from: 'project' })
  // So is a list of nobody who can be chosen: counted after the write, it is none.
  await patch({ cli: 'codex' })
  await patch({ cli: 'agy', people: ['00000000-0000-4000-8000-000000000000'] })
  assert.deepEqual(await now(), ['agy', 'connector'])
  await patch({ takes_work_from: 'project' })
  // Another CLI moves nothing, and Only me stays Only me.
  await patch({ cli: 'grok' })
  assert.deepEqual(await now(), ['grok', 'project'])
  await patch({ takes_work_from: 'connector' })
  await patch({ cli: 'agy' })
  assert.deepEqual(await now(), ['agy', 'connector'])
})

test('Grok Build and Cursor are CLIs an agent may be set to run, claimed as such, and named in a hello with their skills and servers', async () => {
  const { project, yuriT, agent } = await setUp()
  for (const cli of ['grok', 'cursor'] as const) {
    assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, { cli, model: 'grok-4.6', thinking: 'max' })).status, 200)
    assert.equal((await read(yuriT, agent.id)).cli, cli)
  }
  const hello = {
    ...HELLO,
    clis: [
      ...HELLO.clis,
      { name: 'grok', version: '1.0.92', path: '/Users/y/.grok/bin/grok', outdated: false, models: [{ id: 'grok-4.7', name: 'grok-4.7' }] },
      { name: 'cursor', version: '2026.11.20', path: '/Users/y/.local/bin/cursor-agent', outdated: false },
    ],
    skills: { grok: [{ name: 'ship', source: 'user' }], cursor: [] },
    mcp: { grok: [{ name: 'tuff', transport: 'http', source: 'user', ours: true }] },
  }
  const hi = await send('POST', '/api/runner/hello', agent.token, hello)
  assert.equal(hi.status, 200, JSON.stringify(hi.body))
  const r = await read(yuriT, agent.id)
  assert.deepEqual(
    r.runner!.clis.map((c) => c.name),
    ['claude', 'codex', 'grok', 'cursor'],
  )
  assert.deepEqual(r.runner!.skills!.grok, [{ name: 'ship', source: 'user' }])
  await task(yuriT, project, 'For Cursor', [agent.id])
  const claimed = await send('POST', '/api/runner/claim', agent.token, { machine: 'iMac', cli: 'cursor', cli_version: '2026.11.20' })
  assert.deepEqual((claimed.body.run as { agent: unknown }).agent, { cli: 'cursor', model: 'grok-4.6', thinking: 'max' })
})

test('OpenCode is a CLI an agent may be set to run, claimed as such, and named in a hello with its skills and servers', async () => {
  const { project, yuriT, agent } = await setUp()
  const set = await send('PATCH', `/api/agents/${agent.id}`, yuriT, {
    cli: 'opencode',
    model: 'anthropic/claude-sonnet-5',
    thinking: 'high',
  })
  assert.equal(set.status, 200, JSON.stringify(set.body))
  assert.equal((await read(yuriT, agent.id)).cli, 'opencode')
  const hello = {
    ...HELLO,
    clis: [...HELLO.clis, { name: 'opencode', version: '1.19.6', path: '/Users/y/.opencode/bin/opencode', outdated: false }],
    skills: { opencode: [{ name: 'deploy', source: 'user' }] },
    mcp: { opencode: [{ name: 'figma', transport: 'http', source: 'project', ours: false }] },
  }
  const hi = await send('POST', '/api/runner/hello', agent.token, hello)
  assert.equal(hi.status, 200, JSON.stringify(hi.body))
  const r = await read(yuriT, agent.id)
  assert.deepEqual(
    r.runner!.clis.map((c) => c.name),
    ['claude', 'codex', 'opencode'],
  )
  assert.deepEqual(r.runner!.skills!.opencode, [{ name: 'deploy', source: 'user' }])
  await task(yuriT, project, 'For OpenCode', [agent.id])
  const claimed = await send('POST', '/api/runner/claim', agent.token, { machine: 'iMac', cli: 'opencode', cli_version: '1.19.6' })
  assert.deepEqual((claimed.body.run as { agent: unknown }).agent, {
    cli: 'opencode',
    model: 'anthropic/claude-sonnet-5',
    thinking: 'high',
  })
})

test('a setting that could become a flag, a path or a shell word is refused, and nothing changes', async () => {
  const { yuriT, agent } = await setUp()
  for (const bad of [
    { cli: 'bash' },
    { cli: '/usr/bin/claude' },
    { cli: 'claude --dangerously-skip-permissions' },
    { model: '--dangerously-skip-permissions' },
    { model: 'opus; rm -rf ~' },
    { model: 'a b' },
    { model: 'x'.repeat(101) },
    { thinking: 'ultra' },
    { concurrency: 0 },
    { concurrency: 9 },
    { concurrency: 2.5 },
    { description: 'x'.repeat(256) },
    { people: Array.from({ length: 101 }, () => crypto.randomUUID()) },
  ]) {
    const r = await send('PATCH', `/api/agents/${agent.id}`, yuriT, bad)
    assert.equal(r.status, 400, `${JSON.stringify(bad).slice(0, 80)}: ${r.status}`)
  }
  const r = await read(yuriT, agent.id)
  assert.deepEqual([r.cli, r.model, r.thinking, r.concurrency, r.description], ['claude', null, null, 8, null])
  // On the row too: the database's own checks.
  await assert.rejects(owner`update agent set model = '-x' where actor_id = ${agent.id}`)
  await assert.rejects(owner`update agent set cli = 'a b' where actor_id = ${agent.id}`)
  await assert.rejects(owner`update agent set concurrency = 9 where actor_id = ${agent.id}`)
})

test('the claim carries the agent’s settings as values, and the run is its CLI', async () => {
  const { project, yuriT, agent } = await setUp()
  assert.equal((await send('POST', '/api/runner/hello', agent.token, HELLO)).status, 200)
  await task(yuriT, project, 'First', [agent.id])
  const first = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(first.status, 200, JSON.stringify(first.body))
  assert.deepEqual((first.body.run as { agent: unknown }).agent, { cli: 'claude', model: null, thinking: null })
  const one = (first.body.run as { id: string }).id
  assert.equal((await send('POST', `/api/runner/runs/${one}/finish`, agent.token, { outcome: 'done' })).status, 200)

  assert.equal(
    (await send('PATCH', `/api/agents/${agent.id}`, yuriT, { cli: 'codex', model: 'gpt-5.1-codex', thinking: 'max' })).status,
    200,
  )
  await task(yuriT, project, 'Second', [agent.id])
  const second = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(second.status, 200, JSON.stringify(second.body))
  const run = second.body.run as { id: string; agent: unknown }
  assert.deepEqual(run.agent, { cli: 'codex', model: 'gpt-5.1-codex', thinking: 'max' })
  // The run says the agent's CLI, at the version its hello said for it.
  const [row] = await owner<{ cli: string; cli_version: string | null }[]>`select cli, cli_version from agent_run where id = ${run.id}`
  assert.deepEqual({ ...row }, { cli: 'codex', cli_version: '0.80.0' })

  // A CLI the runner does not have fails the run with cli_missing, said on the run.
  const failed = await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, { outcome: 'failed', error_code: 'cli_missing' })
  assert.equal(failed.status, 200, JSON.stringify(failed.body))
  const shown = await send('GET', `/api/runs/${run.id}`, yuriT)
  const said = shown.body.run as { error_code: string; cli: string; machine: string }
  assert.deepEqual([said.error_code, said.cli, said.machine], ['cli_missing', 'codex', 'iMac'])
})

test('the server holds the agent to its concurrency: past it a claim is 429 with Retry-After 5, and a run finished makes room', async () => {
  const { project, yuriT, agent } = await setUp()
  const was = RUNNER.poll
  RUNNER.poll = 5000
  try {
    assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, { concurrency: 1 })).status, 200)
    await task(yuriT, project, 'One', [agent.id])
    await task(yuriT, project, 'Two', [agent.id])
    const first = await send('POST', '/api/runner/claim', agent.token, CLAIM)
    assert.equal(first.status, 200, JSON.stringify(first.body))
    // One running and the agent takes one at a time: the next claim waits.
    const refused = await send('POST', '/api/runner/claim', agent.token, CLAIM)
    assert.equal(refused.status, 429, JSON.stringify(refused.body))
    assert.equal(refused.retry, '5')
    const [n] = await owner<{ n: number }[]>`select count(*)::int as n from agent_run where agent_id = ${agent.id} and state = 'running'`
    assert.equal(n!.n, 1)

    // Finished: room for the second.
    const id = (first.body.run as { id: string }).id
    assert.equal((await send('POST', `/api/runner/runs/${id}/finish`, agent.token, { outcome: 'done' })).status, 200)
    const next = await send('POST', '/api/runner/claim', agent.token, CLAIM)
    assert.equal(next.status, 200, JSON.stringify(next.body))
    assert.notEqual((next.body.run as { id: string }).id, id)
  } finally {
    RUNNER.poll = was
  }

  // Two at once: one more runs beside the one running, and the next waits.
  assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, { concurrency: 2 })).status, 200)
  await task(yuriT, project, 'Three', [agent.id])
  await task(yuriT, project, 'Four', [agent.id])
  const third = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(third.status, 200, JSON.stringify(third.body))
  assert.equal((await send('POST', '/api/runner/claim', agent.token, CLAIM)).status, 429)
})

test('the hello says what its CLIs have, by name: kept with its presence, read by its manager alone, and refused past its caps', async () => {
  const { yuriT, bobT, agent } = await setUp()
  const skills = { claude: [{ name: 'review', source: 'user' }], codex: [{ name: 'deploy', source: 'project' }] }
  const mcp = {
    claude: [
      { name: 'tuff', transport: 'http', source: 'user', ours: true },
      { name: 'github', transport: 'stdio', source: 'project', ours: false },
    ],
  }
  const hi = await send('POST', '/api/runner/hello', agent.token, { ...HELLO, skills, mcp })
  assert.equal(hi.status, 200, JSON.stringify(hi.body))
  const mine = await read(yuriT, agent.id)
  assert.deepEqual(mine.runner!.skills, skills)
  assert.deepEqual(mine.runner!.mcp, mcp)
  const bobs = await read(bobT, agent.id)
  assert.equal(bobs.runner!.skills, undefined)
  assert.equal(bobs.runner!.mcp, undefined)

  // A hello from a runner that says neither keeps what was said.
  assert.equal((await send('POST', '/api/runner/hello', agent.token, HELLO)).status, 200)
  assert.deepEqual((await read(yuriT, agent.id)).runner!.skills, skills)

  for (const [why, body] of [
    ['201 skills', { skills: { claude: Array.from({ length: 201 }, (_, i) => ({ name: `s${i}`, source: 'user' })) } }],
    [
      '101 servers',
      { mcp: { claude: Array.from({ length: 101 }, (_, i) => ({ name: `m${i}`, transport: 'http', source: 'user', ours: false })) } },
    ],
    ['a name past 100', { skills: { claude: [{ name: 'x'.repeat(101), source: 'user' }] } }],
    ['a source past 60', { skills: { claude: [{ name: 'x', source: 'y'.repeat(61) }] } }],
    [
      'a configuration',
      { mcp: { claude: [{ name: 'x', transport: 'stdio', source: 'user', ours: false, command: 'node', env: { KEY: 's' } }] } },
    ],
    ['a CLI not on the list', { skills: { bash: [{ name: 'x', source: 'user' }] } }],
    ['a list, not by CLI', { skills: [{ name: 'x', source: 'user' }] }],
  ] as const) {
    const r = await send('POST', '/api/runner/hello', agent.token, { ...HELLO, ...body })
    assert.equal(r.status, 400, `${why}: ${r.status}`)
  }
  assert.deepEqual((await read(yuriT, agent.id)).runner!.skills, skills)

  // A CLI the list has, said in the hello.
  const more = await send('POST', '/api/runner/hello', agent.token, {
    ...HELLO,
    clis: [...HELLO.clis, { name: 'gemini', version: '1.0.0', path: '/usr/local/bin/gemini', outdated: false }],
  })
  assert.equal(more.status, 200, JSON.stringify(more.body))
})

test('the hello says the models each CLI offers: kept with it, read by everybody who reads the agent, refused past their caps, and absent from an older runner', async () => {
  const { yuriT, bobT, agent } = await setUp()
  const claude = [
    { id: 'opus', name: 'Opus' },
    { id: 'sonnet', name: 'Sonnet' },
  ]
  const codex = [{ id: 'gpt-5.5', name: 'GPT-5.5' }]
  const withModels = (c: { claude?: unknown; codex?: unknown }) => ({
    ...HELLO,
    clis: [
      { ...HELLO.clis[0]!, ...(c.claude === undefined ? {} : { models: c.claude }) },
      { ...HELLO.clis[1]!, ...(c.codex === undefined ? {} : { models: c.codex }) },
    ],
  })
  const hi = await send('POST', '/api/runner/hello', agent.token, withModels({ claude, codex }))
  assert.equal(hi.status, 200, JSON.stringify(hi.body))
  const models = (r: Row, cli: string) => r.runner!.clis.find((c) => c.name === cli)?.models
  const mine = await read(yuriT, agent.id)
  assert.deepEqual(models(mine, 'claude'), claude)
  assert.deepEqual(models(mine, 'codex'), codex)
  // Bob reads the names too — not where the CLI lives.
  const bobs = await read(bobT, agent.id)
  assert.deepEqual(models(bobs, 'claude'), claude)
  assert.equal(bobs.runner!.clis[0]!.path, undefined)

  for (const [why, list] of [
    ['41 models', Array.from({ length: 41 }, (_, i) => ({ id: `m${i}`, name: `M ${i}` }))],
    ['an id that is a flag', [{ id: '--yolo', name: 'Flag' }]],
    ['an id with a space', [{ id: 'a b', name: 'Spaced' }]],
    ['an id past 100', [{ id: 'm'.repeat(101), name: 'Long' }]],
    ['a name past 60', [{ id: 'opus', name: 'x'.repeat(61) }]],
    ['an empty name', [{ id: 'opus', name: '  ' }]],
    ['a name with a control character', [{ id: 'opus', name: 'Op\u0007us' }]],
    ['a name with a line in it', [{ id: 'opus', name: 'Opus\nSonnet' }]],
    ['a name with a bidi override', [{ id: 'opus', name: '‮SUPO' }]],
    ['a name with a zero-width mark', [{ id: 'opus', name: 'Op​us' }]],
    ['a name with a soft hyphen', [{ id: 'opus', name: 'Op­us' }]],
    ['a key besides', [{ id: 'opus', name: 'Opus', args: ['--dangerously-skip-permissions'] }]],
    ['not a list', { opus: 'Opus' }],
  ] as const) {
    const r = await send('POST', '/api/runner/hello', agent.token, withModels({ claude: list }))
    assert.equal(r.status, 400, `${why}: ${r.status}`)
  }
  assert.deepEqual(models(await read(yuriT, agent.id), 'claude'), claude)

  // Forty is fine.
  const forty = Array.from({ length: 40 }, (_, i) => ({ id: `m${i}`, name: `M ${i}` }))
  assert.equal((await send('POST', '/api/runner/hello', agent.token, withModels({ claude: forty }))).status, 200)
  assert.equal(models(await read(yuriT, agent.id), 'claude')!.length, 40)

  // A name in any script, with a dash and a sign, is a name.
  const worded = [{ id: 'gemini-3', name: 'Gémini 3 — Flash ✨' }]
  assert.equal((await send('POST', '/api/runner/hello', agent.token, withModels({ claude: worded }))).status, 200)
  assert.deepEqual(models(await read(yuriT, agent.id), 'claude'), worded)

  // An older runner says none, and its hello is taken as before.
  assert.equal((await send('POST', '/api/runner/hello', agent.token, HELLO)).status, 200)
  const older = await read(yuriT, agent.id)
  assert.equal(models(older, 'claude'), undefined)
  assert.equal(models(older, 'codex'), undefined)
})

test('a hello that says the same lists again does not write them', async () => {
  const { yuriT, agent } = await setUp()
  const skills = { claude: [{ name: 'review', source: 'user' }] }
  const mcp = { claude: [{ name: 'github', transport: 'stdio', source: 'project', ours: false }] }
  assert.equal((await send('POST', '/api/runner/hello', agent.token, { ...HELLO, skills, mcp })).status, 200)

  /* A write to either list of this agent's row is refused while the guard
     stands, so a hello that wrote them would fail. */
  const guard = `refuse_lists_${agent.id.replaceAll('-', '')}`
  await owner.unsafe(`
    create function ${guard}() returns trigger language plpgsql as $$
    begin raise exception 'the lists were written'; end $$`)
  await owner.unsafe(`
    create trigger ${guard} before update of skills, mcp on agent_runner
    for each row when (old.agent_id = '${agent.id}') execute function ${guard}()`)
  try {
    // Said again, the same, in another order of keys: nothing written.
    const again = await send('POST', '/api/runner/hello', agent.token, {
      ...HELLO,
      skills: { claude: [{ source: 'user', name: 'review' }] },
      mcp,
    })
    assert.equal(again.status, 200, JSON.stringify(again.body))
    // Changed: written, which the guard refuses — so it is the guard that held above.
    const changed = await send('POST', '/api/runner/hello', agent.token, {
      ...HELLO,
      skills: { claude: [{ name: 'deploy', source: 'user' }] },
      mcp,
    })
    assert.notEqual(changed.status, 200)
  } finally {
    await owner.unsafe(`drop trigger ${guard} on agent_runner`)
    await owner.unsafe(`drop function ${guard}()`)
  }
  const after = await send('POST', '/api/runner/hello', agent.token, { ...HELLO, skills: { claude: [] }, mcp })
  assert.equal(after.status, 200)
  assert.deepEqual((await read(yuriT, agent.id)).runner!.skills, { claude: [] })
})

test('a run resumes only a session its own CLI made', async () => {
  const { project, yuriT, agent } = await setUp()
  assert.equal((await send('POST', '/api/runner/hello', agent.token, HELLO)).status, 200)
  const t = await task(yuriT, project, 'Resume me', [agent.id])
  const naming = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'mention', attrs: { id: agent.id, label: 'Runner' } },
          { type: 'text', text: ' again' },
        ],
      },
    ],
  }
  const runOnce = async (session: string) => {
    const r = await send('POST', '/api/runner/claim', agent.token, CLAIM)
    assert.equal(r.status, 200, JSON.stringify(r.body))
    const run = r.body.run as { id: string; session_id: string | null }
    assert.equal(
      (await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, { outcome: 'done', session_id: session })).status,
      200,
    )
    return run.session_id
  }
  assert.equal(await runOnce('claude-session'), null)

  // Codex next: Claude's session is not handed to it.
  assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, { cli: 'codex' })).status, 200)
  assert.equal((await send('POST', `/api/tasks/${t}/comments`, yuriT, { body: naming })).status, 201)
  assert.equal(await runOnce('codex-thread'), null)

  // Back to Claude: its own session, not Codex's thread.
  assert.equal((await send('PATCH', `/api/agents/${agent.id}`, yuriT, { cli: 'claude' })).status, 200)
  assert.equal((await send('POST', `/api/tasks/${t}/comments`, yuriT, { body: naming })).status, 201)
  assert.equal(await runOnce('claude-again'), 'claude-session')
})
