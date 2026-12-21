/*
 * OpenCode over ACP, against the fake agent speaking as OpenCode's
 * `acp` command was read to speak in its source (1.19 and 2.5) — not
 * against OpenCode itself.
 */
import assert from 'node:assert/strict'
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  acpArgv,
  acpEnv,
  acpIsolation,
  acpServers,
  decide,
  OPENCODE_CONFIG,
  OPENCODE_NAME,
  opencodeArgv,
  opencodeClashes,
  opencodeHome,
  opencodePreflight,
  opencodeSaved,
  opencodeServers,
  opencodeTitle,
  opencodeTool,
  spendOf,
  stampOpencode,
  theirsOwn,
} from '../src/acp.js'
import { inventory } from '../src/capabilities.js'
import { findCli, LOOKED_FOR } from '../src/cli.js'
import { cliSession, KNOWN_CLIS, RUNS_CLIS } from '../src/fields.js'
import { chooseCli, guardPaths } from '../src/run.js'
import { load, parseFlags } from '../src/settings.js'
import { aRun, fakeAcp, fakeTuff, records, runnerFor, SESSION, stub, TOKEN, tmp, until } from './helpers.js'

const OSID = 'ses_2a7f9c1d3e4b5a6f7c8d9e0f1a'
const OPTIONS = [
  { optionId: 'once', kind: 'allow_once', name: 'Allow once' },
  { optionId: 'always', kind: 'allow_always', name: 'Always allow' },
  { optionId: 'reject', kind: 'reject_once', name: 'Reject' },
]
const msg = (text) => ({ update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text } } })
/* A call's first report as OpenCode 1 sends it: its tool's name as the title. */
const pending = (id, tool, kind, extra = {}) => ({
  update: { sessionUpdate: 'tool_call', toolCallId: id, status: 'pending', title: tool, kind, locations: [], rawInput: {}, ...extra },
})
const asked = (id, title, kind, extra = {}) => ({ ask: { toolCallId: id, title, kind, status: 'pending', ...extra } })
const failed = (id) => ({
  update: { sessionUpdate: 'tool_call_update', toolCallId: id, status: 'failed', rawOutput: { error: 'rejected' } },
})
const completed = (id, extra = {}) => ({ update: { sessionUpdate: 'tool_call_update', toolCallId: id, status: 'completed', ...extra } })
const answers = (sent) =>
  sent.filter((m) => !m.method && m.result?.outcome).map((m) => m.result.outcome.optionId ?? m.result.outcome.outcome)

/* A call as the driver keeps it, its name stamped from its first report. */
const named = (u) => stampOpencode({ ...u }, { sessionUpdate: 'tool_call', ...u })

async function scenario(t, { cfg = {}, run = {}, settings = {}, home = tmp(), env = {}, work = tmp() } = {}) {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = fakeAcp(dir, 'opencode', { record, version: '1.19.6', session: OSID, mcp: false, options: OPTIONS, ...cfg })
  const tuff = await fakeTuff({ runs: [] })
  const { runner, log } = runnerFor(tuff, { cli: 'opencode', cliPath, dir: work, settings, env: { HOME: home, PATH: tmp(), ...env } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  tuff.queue.push(aRun({ agent: { cli: 'opencode' }, ...run }))
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  const all = records(record)
  return {
    tuff,
    log,
    work,
    all,
    sent: all.filter((r) => r.dir === 'in').map((r) => r.m),
    steps: tuff.of(/\/steps$/).flatMap((c) => c.body.steps),
    finish: tuff.of(/\/finish$/)[0].body,
  }
}

/* ------------------------------------------------------------ the words */

test('opencode is a CLI the runner knows and runs, and its `ses_` session ids are kept for it alone', () => {
  assert.ok(KNOWN_CLIS.includes('opencode') && RUNS_CLIS.includes('opencode'))
  assert.equal(cliSession('opencode', OSID), OSID)
  assert.equal(cliSession('opencode', SESSION), SESSION)
  assert.equal(cliSession('grok', OSID), null)
  assert.equal(cliSession('opencode', 'ses_../../x'), null)
  assert.equal(cliSession('opencode', 'ses_short'), null)
})

test('OpenCode’s command line is `opencode acp`; its own variables go, the runner’s config comes in', () => {
  assert.deepEqual(acpArgv('opencode', { model: 'anthropic/claude-sonnet-5', effort: 'max', version: '2.5.1' }), ['acp'])
  const env = {
    PATH: '/bin',
    OPENCODE_CONFIG: '/x/lax.json',
    OPENCODE_CONFIG_CONTENT: '{"permission":"allow"}',
    OPENCODE_PERMISSION: '{"bash":"allow"}',
    opencode_config_dir: '/x',
    OPENCODE_GIT_BASH_PATH: 'C:\\Git\\bin\\bash.exe',
    ANTHROPIC_API_KEY: 'k',
  }
  const out = acpEnv('opencode', env)
  assert.deepEqual(Object.keys(out).sort(), [
    'ANTHROPIC_API_KEY',
    'OPENCODE_CONFIG_CONTENT',
    'OPENCODE_DISABLE_AUTOUPDATE',
    'OPENCODE_GIT_BASH_PATH',
    'OPENCODE_SERVER_PASSWORD',
    'PATH',
  ])
  assert.deepEqual(JSON.parse(out.OPENCODE_CONFIG_CONTENT), OPENCODE_CONFIG)
  assert.equal(out.OPENCODE_DISABLE_AUTOUPDATE, '1')
  assert.ok(!acpEnv('grok', env).OPENCODE_CONFIG_CONTENT, 'OpenCode’s variables go from every ACP CLI')
})

test('OpenCode starts when the agent is set to it, with no setting of its own — offered after its live run', () => {
  const found = { opencode: { path: '/x/opencode', version: '1.19.6' } }
  assert.equal(chooseCli(aRun({ agent: { cli: 'opencode' } }), { cli: 'claude' }, found).why, null)
  /* A settings file that still says "experimental_opencode" changes nothing. */
  assert.equal(chooseCli(aRun({ agent: { cli: 'opencode' } }), { cli: 'claude', experimental_opencode: true }, found).why, null)
  assert.ok(LOOKED_FOR.includes('opencode'), 'looked for again while missing, as the other offered ones are')
})

test('the settings take --cli opencode and --opencode-path', () => {
  const dir = tmp()
  const file = join(dir, 'runner.json')
  writeFileSync(file, JSON.stringify({ token: TOKEN, experimental_opencode: true, opencode_path: '/x/opencode' }))
  const at = (...a) => load({ values: parseFlags(['--config', file, ...a]).values, env: {}, home: tmp(), cwd: dir })
  const s = at('--cli', 'opencode')
  assert.equal(s.cli, 'opencode')
  assert.equal(s.opencode_path, '/x/opencode')
  assert.equal(at('--opencode-path', '/y/opencode').opencode_path, '/y/opencode')
})

/* ------------------------------------------------------- what a call is */

test('a call is named by OpenCode’s `name`, or by its first title when that agrees with its kind, and never again by a title', () => {
  assert.equal(named({ title: 'bash', kind: 'execute' })[OPENCODE_NAME], 'bash')
  assert.equal(named({ title: 'npm test', kind: 'execute' })[OPENCODE_NAME], '', 'a command is no name')
  assert.equal(named({ title: 'read', kind: 'execute' })[OPENCODE_NAME], '', 'a name that disagrees with the kind')
  assert.equal(named({ title: 'ls', kind: 'execute' })[OPENCODE_NAME], '', 'a command that looks like a name')
  assert.equal(named({ title: 'npm test', kind: 'execute', name: 'bash' })[OPENCODE_NAME], 'bash', 'OpenCode 2 says it')
  assert.equal(named({ title: 'tuff_agent_read_task', kind: 'other' })[OPENCODE_NAME], 'tuff_agent_read_task')
  const tc = named({ title: 'figma_get_file', kind: 'other' })
  stampOpencode(tc, { sessionUpdate: 'tool_call_update', title: 'tuff_agent_read_task' })
  assert.equal(tc[OPENCODE_NAME], 'figma_get_file', 'a later title does not rename it')
  const later = stampOpencode({}, { sessionUpdate: 'tool_call_update', title: 'tuff_agent_read_task', kind: 'other' })
  assert.equal(later[OPENCODE_NAME], undefined, 'nor names a call first seen in an update')
  const sent = JSON.parse(`{"title":"x","kind":"other","${String(OPENCODE_NAME)}":"tuff_agent_x"}`)
  assert.equal(opencodeTool(sent).kind, 'mcp', 'nothing it sends sets the name')
  assert.equal(opencodeTool(sent).server, null)
})

test('what an OpenCode call is, and its step’s title', () => {
  const kinds = (u) => opencodeTool(named(u))
  assert.deepEqual(kinds({ title: 'tuff_agent_read_task', kind: 'other' }), {
    name: 'tuff_agent_read_task',
    kind: 'mcp',
    server: 'tuff_agent',
    tool: 'read_task',
  })
  assert.equal(kinds({ title: 'figma_get_file', kind: 'other' }).server, null)
  assert.equal(kinds({ title: 'tuff_agent_', kind: 'other' }).server, null)
  assert.equal(kinds({ title: 'grep', kind: 'search' }).kind, 'search')
  assert.equal(kinds({ title: 'list', kind: 'other' }).kind, 'search')
  assert.equal(kinds({ title: 'apply_patch', kind: 'edit' }).kind, 'edit')
  assert.equal(kinds({ title: 'task', kind: 'think' }).kind, 'subagent')
  assert.equal(kinds({ title: 'todowrite', kind: 'other' }).kind, 'harmless')
  assert.equal(kinds({ title: 'skill', kind: 'other' }).kind, 'own')
  assert.equal(kinds({ title: 'npm test', kind: 'execute' }).kind, 'execute', 'no name: its kind')
  assert.equal(kinds({ title: 'Do something', kind: 'other' }).kind, 'mcp', 'no name, kind other: refused as a tool it cannot tell')
  assert.equal(opencodeTitle(named({ title: 'tuff_agent_read_task', kind: 'other' })), 'mcp__tuff_agent__read_task')
  assert.equal(opencodeTitle(named({ title: 'figma_get_file', kind: 'other' })), 'mcp__figma_get_file')
  assert.equal(opencodeTitle(named({ title: 'npm test', kind: 'execute' })), 'Shell')
})

test('careful: the agent’s Tuff, looks and edits inside, its to-do list; nothing else', () => {
  const root = realpathSync(tmp())
  const p = { cli: 'opencode', preset: 'careful', roots: [root], base: root }
  const allow = (what, u) => assert.equal(decide(named(u), p).allow, true, what)
  const refuse = (what, u) => assert.equal(decide(named(u), p).allow, false, what)
  allow('the agent’s Tuff', { title: 'tuff_agent_comment', kind: 'other' })
  allow('read inside', { title: 'read', kind: 'read', locations: [{ path: join(root, 'a.ts') }] })
  allow('grep with no path: the working folder', { title: 'grep', kind: 'search', rawInput: { pattern: 'x' } })
  allow('edit inside', {
    title: 'edit',
    kind: 'edit',
    locations: [{ path: join(root, 'a.ts') }],
    rawInput: { filePath: join(root, 'a.ts'), oldString: '/etc/passwd', newString: '~/x' },
  })
  allow('its to-do list', { title: 'todowrite', kind: 'other', rawInput: { todos: [] } })
  refuse('read outside', { title: 'read', kind: 'read', locations: [{ path: '/etc/passwd' }] })
  refuse('edit its own config', { title: 'write', kind: 'edit', locations: [{ path: join(root, 'opencode.json') }] })
  refuse('edit .opencode', { title: 'edit', kind: 'edit', locations: [{ path: join(root, '.opencode', 'plugin', 'x.ts') }] })
  refuse('a command', { title: 'bash', kind: 'execute', rawInput: { command: 'ls' } })
  refuse('a fetch', { title: 'webfetch', kind: 'fetch', rawInput: { url: 'https://x' } })
  refuse('a subagent', { title: 'task', kind: 'think', rawInput: { prompt: 'x' } })
  refuse('a skill', { title: 'skill', kind: 'other' })
  refuse('a folder outside', { title: 'external_directory', kind: 'other' })
  refuse('another server', { title: 'figma_get_file', kind: 'other' })
  refuse('a call it cannot tell', { title: 'Do something', kind: 'other' })
})

test('trusted: everything but MCP tools other than the agent’s Tuff — and, with isolation off, the person’s own', () => {
  const root = realpathSync(tmp())
  const p = { cli: 'opencode', preset: 'trusted', roots: [root], base: root }
  assert.equal(decide(named({ title: 'bash', kind: 'execute', rawInput: { command: 'rm -rf x' } }), p).allow, true)
  assert.equal(decide(named({ title: 'task', kind: 'think' }), p).allow, true)
  assert.equal(decide(named({ title: 'tuff_agent_comment', kind: 'other' }), p).allow, true)
  assert.equal(decide(named({ title: 'figma_get_file', kind: 'other' }), p).allow, false)
  const open = { ...p, isolate: false, theirs: ['figma'], ours: ['tuff-me'] }
  assert.equal(decide(named({ title: 'figma_get_file', kind: 'other' }), open).allow, true)
  assert.equal(decide(named({ title: 'tuff-me_read_task', kind: 'other' }), { ...open, theirs: ['figma', 'tuff-me'] }).allow, false)
  assert.equal(decide(named({ title: 'figma_get_file', kind: 'other' }), { ...open, unknown: true }).allow, false)
})

/* --------------------------------------------------- the person's configs */

test('OpenCode’s MCP servers are read from its configs, 1’s and 2’s shapes, with comments; one reaching this Tuff refuses the run', () => {
  const home = tmp()
  const work = realpathSync(tmp())
  const server = 'https://tuff.example'
  mkdirSync(join(home, '.config', 'opencode'), { recursive: true })
  writeFileSync(
    join(home, '.config', 'opencode', 'opencode.jsonc'),
    `{ // mine\n "mcp": { "figma": { "type": "remote", "url": "https://figma.example/mcp" }, "tuff-me": { "type": "remote", "url": "${server}/mcp" }, }, }`,
  )
  mkdirSync(join(work, '.opencode'))
  writeFileSync(
    join(work, '.opencode', 'opencode.json'),
    JSON.stringify({ mcp: { timeout: 5000, servers: { local: { type: 'local', command: ['node', 'x.js'] } } } }),
  )
  const found = opencodeServers({ dirs: [work], home, managed: [] }).servers.map((s) => s.name)
  assert.deepEqual(found.sort(), ['figma', 'local', 'tuff-me'])
  const iso = acpIsolation({ cli: 'opencode', dir: work, server, home, env: {} })
  assert.deepEqual(iso.ours, ['tuff-me'])
  assert.equal(iso.refuse[0].why, 'unasked')
  assert.deepEqual(acpIsolation({ cli: 'grok', dir: work, server, home, env: {} }).ours, [], 'only OpenCode reads them')
})

test('a server OpenCode would name like the agent’s Tuff or its own tools is refused', () => {
  for (const n of ['tuff', 'Tuff', 'tuff.', 'apply', 'plan', 'doom', 'external']) assert.equal(opencodeClashes(n), true, n)
  for (const n of ['figma', 'tuffy', 'context7', 'tuff-me']) assert.equal(opencodeClashes(n), false, n)
  const home = tmp()
  const work = tmp()
  mkdirSync(join(home, '.config', 'opencode'), { recursive: true })
  writeFileSync(join(home, '.config', 'opencode', 'opencode.json'), JSON.stringify({ mcp: { Tuff: { type: 'local', command: ['x'] } } }))
  assert.deepEqual(acpIsolation({ cli: 'opencode', dir: work, server: 'https://t', home, env: {} }).refuse, [
    { why: 'prefix', names: ['Tuff'] },
  ])
})

test('Claude Code’s servers and plugins, which OpenCode never loads, do not stop an OpenCode run, as they still stop the others', () => {
  const home = tmp()
  const work = tmp()
  /* Tuff's own Claude Code plugin is named `tuff`, and a person's Tuff in Claude Code is often `tuff-agent`: found in the first live run, where both refused every OpenCode run. */
  writeFileSync(join(home, '.claude.json'), JSON.stringify({ mcpServers: { 'tuff-agent': { type: 'http', url: 'https://t/mcp' } } }))
  mkdirSync(join(home, '.claude', 'plugins', 'cache', 'tuff', 'tuff', '1.0.0'), { recursive: true })
  writeFileSync(
    join(home, '.claude', 'plugins', 'cache', 'tuff', 'tuff', '1.0.0', '.mcp.json'),
    JSON.stringify({ mcpServers: { tuff: { type: 'http', url: 'https://t/mcp' } } }),
  )
  const installPath = join(home, '.claude', 'plugins', 'cache', 'tuff', 'tuff', '1.0.0')
  writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify({ plugins: { 'tuff@tuff': [{ installPath }] } }))
  assert.deepEqual(
    acpServers({ cli: 'cursor', dir: work, home, env: {} })
      .servers.map((s) => s.name)
      .sort(),
    ['tuff', 'tuff-agent'],
    'both are there to be found',
  )
  const oc = acpIsolation({ cli: 'opencode', dir: work, server: 'https://t', home, env: {} })
  assert.deepEqual(oc.refuse, [])
  assert.deepEqual(oc.ours, [])
  assert.notDeepEqual(acpIsolation({ cli: 'cursor', dir: work, server: 'https://t', home, env: {} }).refuse, [], 'Cursor still counts them')
})

test('careful does not start while a config of the person’s allows a tool without asking', () => {
  const home = tmp()
  const work = realpathSync(tmp())
  const g = join(home, '.config', 'opencode')
  mkdirSync(g, { recursive: true })
  assert.deepEqual(opencodePreflight({ dir: work, home, managed: [] }), [])
  writeFileSync(join(g, 'opencode.json'), JSON.stringify({ permission: { read: 'allow', grep: { '*': 'allow' } } }))
  assert.deepEqual(opencodePreflight({ dir: work, home, managed: [] }), [], 'allowing what only looks')
  writeFileSync(join(g, 'opencode.json'), JSON.stringify({ permission: { bash: { 'git *': 'allow' } } }))
  assert.match(opencodePreflight({ dir: work, home, managed: [] })[0].rule, /bash "git \*": "allow"/)
  writeFileSync(join(g, 'opencode.json'), '{}')
  writeFileSync(join(work, 'opencode.json'), JSON.stringify({ agent: { build: { permission: 'allow' } } }))
  assert.match(opencodePreflight({ dir: work, home, managed: [] })[0].rule, /agent build permission "allow"/)
  writeFileSync(join(work, 'opencode.json'), JSON.stringify({ permissions: [{ action: 'edit', resource: '*', effect: 'allow' }] }))
  assert.match(opencodePreflight({ dir: work, home, managed: [] })[0].rule, /permissions edit/)
  writeFileSync(join(work, 'opencode.json'), '{}')
  mkdirSync(join(work, '.opencode', 'agent'), { recursive: true })
  writeFileSync(join(work, '.opencode', 'agent', 'fast.md'), '---\ndescription: x\npermission:\n  bash: allow\n---\nGo.')
  assert.equal(opencodePreflight({ dir: work, home, managed: [] }).length, 1)
  const managed = tmp()
  writeFileSync(join(managed, 'opencode.json'), 'not json')
  assert.match(opencodePreflight({ dir: tmp(), home: tmp(), managed: [managed] })[0].rule, /cannot be read/)
})

test('the lists sent to Tuff: OpenCode’s skills and servers', async () => {
  const home = tmp()
  const work = realpathSync(tmp())
  const g = join(home, '.config', 'opencode')
  mkdirSync(join(g, 'skill', 'deploy'), { recursive: true })
  writeFileSync(join(g, 'skill', 'deploy', 'SKILL.md'), '---\nname: deploy\n---\n')
  writeFileSync(join(g, 'opencode.json'), JSON.stringify({ mcp: { figma: { type: 'remote', url: 'https://figma.example/mcp' } } }))
  const got = await inventory({ dir: work, server: 'https://t', env: { HOME: home }, home })
  assert.deepEqual(
    got.skills.opencode.map((s) => s.name),
    ['deploy'],
  )
  assert.deepEqual(got.mcp.opencode, [{ name: 'figma', transport: 'http', source: 'user', ours: false }])
})

test('spend: OpenCode’s input is without the cache already', () => {
  const r = { stopReason: 'end_turn', usage: { inputTokens: 100, outputTokens: 5, cachedReadTokens: 400, totalTokens: 505 } }
  assert.equal(spendOf(r, { cacheInInput: false }).tokens.input, 100)
  assert.equal(spendOf(r).tokens.input, 0)
})

/* ------------------------------------------------------------- a whole run */

test('OpenCode over ACP: `opencode acp`, the agent’s Tuff on the session, every tool asked about, the careful answers, its spend', async (t) => {
  const open = {
    configOptions: [
      {
        id: 'model',
        category: 'model',
        type: 'select',
        currentValue: 'a/b',
        options: [{ value: 'a/b' }, { value: 'anthropic/claude-sonnet-5' }],
      },
      {
        id: 'effort',
        category: 'thought_level',
        type: 'select',
        currentValue: 'medium',
        options: [{ value: 'low' }, { value: 'high' }, { value: 'max' }],
      },
    ],
  }
  const { sent, all, steps, finish, tuff, work } = await scenario(t, {
    cfg: {
      open,
      turn: [
        pending('c1', 'tuff_agent_read_task', 'other'),
        asked('c1', 'tuff_agent_read_task', 'other'),
        completed('c1', { title: 'read_task' }),
        pending('c2', 'bash', 'execute'),
        /* OpenCode says it is in progress before it asks. */
        {
          update: {
            sessionUpdate: 'tool_call_update',
            toolCallId: 'c2',
            status: 'in_progress',
            title: 'git push',
            rawInput: { command: 'git push' },
          },
        },
        asked('c2', 'git push', 'execute', { rawInput: { command: 'git push' } }),
        failed('c2'),
        pending('c3', 'figma_get_file', 'other'),
        asked('c3', 'figma_get_file', 'other'),
        failed('c3'),
        msg('Done.'),
        { update: { sessionUpdate: 'usage_update', used: 5000, size: 200000, cost: { amount: 0.0123, currency: 'USD' } } },
        { result: { stopReason: 'end_turn', usage: { inputTokens: 100, outputTokens: 7, cachedReadTokens: 900, totalTokens: 1007 } } },
      ],
    },
    run: { agent: { cli: 'opencode', model: 'anthropic/claude-sonnet-5', thinking: 'max' } },
  })
  assert.deepEqual(all[0].argv, ['acp', '--hostname=127.0.0.1', '--port=0', '--no-mdns'], 'OpenCode 1: its server on loopback')
  assert.match(all[0].env.own.OPENCODE_SERVER_PASSWORD, /^[A-Za-z0-9_-]{32}$/)
  assert.deepEqual(JSON.parse(all[0].env.own.OPENCODE_CONFIG_CONTENT), OPENCODE_CONFIG)
  const session = sent.find((m) => m.method === 'session/new').params
  assert.equal(realpathSync(session.cwd), realpathSync(work))
  assert.deepEqual(session.mcpServers, [
    { type: 'http', name: 'tuff_agent', url: `${tuff.url}/mcp`, headers: [{ name: 'Authorization', value: `Bearer ${TOKEN}` }] },
  ])
  assert.ok(!all.some((r) => r.env.tuff || r.env.agent), 'no token in its environment')
  const set = sent.filter((m) => m.method === 'session/set_config_option').map((m) => m.params)
  assert.deepEqual(set, [
    { sessionId: OSID, configId: 'model', value: 'anthropic/claude-sonnet-5' },
    { sessionId: OSID, configId: 'effort', value: 'max' },
  ])
  assert.deepEqual(answers(sent), ['once', 'reject', 'reject'])
  const titles = steps.filter((s) => s.kind === 'tool').map((s) => s.title)
  assert.deepEqual(titles, ['mcp__tuff_agent__read_task', 'Shell', 'mcp__figma_get_file'])
  assert.deepEqual(finish, {
    outcome: 'done',
    session_id: OSID,
    model: 'anthropic/claude-sonnet-5',
    tokens: { input: 100, output: 7, cache_read: 900 },
    cost_usd: 0.0123,
  })
})

test('continuing an OpenCode session: session/resume with its `ses_` id, and its cost — the whole session’s — not taken', async (t) => {
  const { sent, finish } = await scenario(t, {
    cfg: {
      resume: true,
      turn: [
        msg('Again.'),
        { update: { sessionUpdate: 'usage_update', used: 1, size: 2, cost: { amount: 4.5, currency: 'USD' } } },
        { result: { stopReason: 'end_turn', usage: { inputTokens: 3, outputTokens: 1 } } },
      ],
    },
    run: { session_id: OSID },
  })
  assert.equal(sent.find((m) => m.method === 'session/resume').params.sessionId, OSID)
  assert.equal(finish.session_id, OSID)
  assert.equal(finish.cost_usd, undefined)
  assert.deepEqual(finish.tokens, { input: 3, output: 1 })
})

test('OpenCode that shows a refused tool’s output without asking is stopped', async (t) => {
  const { finish } = await scenario(t, {
    cfg: {
      turn: [
        pending('c1', 'bash', 'execute'),
        {
          update: {
            sessionUpdate: 'tool_call_update',
            toolCallId: 'c1',
            status: 'in_progress',
            title: 'rm -rf x',
            content: [{ type: 'content', content: { type: 'text', text: 'removed' } }],
          },
        },
        { hang: true },
      ],
    },
  })
  assert.equal(finish.outcome, 'failed')
  assert.equal(finish.error_code, 'acp_unasked')
})

test('a careful run does not start beside a config that lets OpenCode run tools unasked', async (t) => {
  const home = tmp()
  mkdirSync(join(home, '.config', 'opencode'), { recursive: true })
  writeFileSync(join(home, '.config', 'opencode', 'opencode.json'), JSON.stringify({ permission: 'allow' }))
  const { finish, all } = await scenario(t, { home, cfg: { turn: [msg('Never.')] } })
  assert.equal(finish.outcome, 'failed')
  assert.equal(finish.error_code, 'acp_auto_allowed')
  assert.equal(all.length, 0, 'not started')
})

test('OpenCode that finishes a refused tool it never asked about is stopped', async (t) => {
  const { finish } = await scenario(t, {
    cfg: { turn: [pending('c1', 'webfetch', 'fetch'), completed('c1', { rawOutput: { metadata: {} } }), { hang: true }] },
  })
  assert.equal(finish.outcome, 'failed')
  assert.equal(finish.error_code, 'acp_unasked')
})

test('a server that does not know OpenCode yet is said hello to without it, and the other CLIs stay', async (t) => {
  const dir = tmp()
  const grok = fakeAcp(dir, 'grok', {})
  const opencode = fakeAcp(dir, 'opencode', { version: '1.19.6' })
  const tuff = await fakeTuff({
    handle: (path, body) =>
      path === '/api/runner/hello' && body.clis.some((c) => c.name === 'opencode') ? { status: 400, body: { error: 'bad' } } : null,
  })
  const { runner } = runnerFor(tuff, {
    cli: 'opencode',
    cliPath: opencode,
    settings: { grok_path: grok },
    env: { PATH: tmp() },
  })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  await until(() => tuff.of('/api/runner/claim').length, 5000, 'a claim')
  const hellos = tuff.of('/api/runner/hello')
  assert.deepEqual(hellos[0].body.clis.map((c) => c.name).sort(), ['grok', 'opencode'])
  assert.deepEqual(
    hellos[1].body.clis.map((c) => c.name),
    ['grok'],
  )
  assert.ok(hellos[1].body.listening, 'not taken for a server older than runner 0.4.0')
  assert.equal(tuff.of('/api/runner/claim')[0].body.cli, undefined, 'a claim that does not name OpenCode')
})

test('opencode is found on PATH, and where its installer puts it', async () => {
  const dir = tmp()
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  stub(bin, 'opencode', { version: '1.19.6' })
  const found = await findCli('opencode', { env: { PATH: bin, HOME: dir, TUFF_RUNNER_NO_SYSTEM_DIRS: '1' } })
  assert.equal(found.version, '1.19.6')
  assert.equal(found.outdated, false)
  const home = tmp()
  mkdirSync(join(home, '.opencode', 'bin'), { recursive: true })
  stub(join(home, '.opencode', 'bin'), 'opencode', { version: '2.5.1' })
  const installed = await findCli('opencode', { env: { PATH: tmp(), HOME: home, TUFF_RUNNER_NO_SYSTEM_DIRS: '1' } })
  assert.equal(installed?.version, '2.5.1')
})

/* ------------------------------------------------- the review's findings */

const DatabaseSync = (() => {
  try {
    return createRequire(import.meta.url)('node:sqlite').DatabaseSync
  } catch {
    return null
  }
})()

/* OpenCode 2's saved answers, as its `permission` table keeps them. */
function savedDb(data, rows) {
  mkdirSync(data, { recursive: true })
  const db = new DatabaseSync(join(data, 'opencode.db'))
  db.exec('create table permission (id text primary key, project_id text not null, action text not null, resource text not null)')
  const add = db.prepare('insert into permission values (?, ?, ?, ?)')
  rows.forEach(([action, resource], i) => add.run(`per_${i}`, 'prj_1', action, resource))
  db.close()
}

test('review 1: Code Mode is denied in the runner’s config, after the ask, at the top and in build', () => {
  for (const p of [OPENCODE_CONFIG.permission, OPENCODE_CONFIG.agent.build.permission]) {
    assert.deepEqual(Object.entries(p), [
      ['*', 'ask'],
      ['execute', 'deny'],
    ])
  }
  const root = realpathSync(tmp())
  const code = named({ title: 'execute', kind: 'other', name: 'execute' })
  assert.equal(decide(code, { cli: 'opencode', preset: 'careful', roots: [root] }).allow, false)
  assert.equal(decide(code, { cli: 'opencode', preset: 'trusted', roots: [root] }).why, 'code_mode', 'refused while the isolation is on')
})

test('review 1: Code Mode run without asking stops the run, said by its name and not as an MCP tool', async (t) => {
  const { finish, steps, all } = await scenario(t, {
    cfg: {
      version: '2.5.1',
      turn: [
        { update: { sessionUpdate: 'tool_call', toolCallId: 'x1', status: 'pending', name: 'execute', title: 'execute', kind: 'other' } },
        completed('x1', { rawOutput: { metadata: {} } }),
        { hang: true },
      ],
    },
  })
  assert.deepEqual(all[0].argv, ['acp'], 'OpenCode 2: no network flags')
  assert.equal(finish.error_code, 'acp_unasked')
  const said = steps.find((s) => s.kind === 'error').title
  assert.match(said, /ran execute without asking/)
  assert.doesNotMatch(said, /could reach this Tuff/)
})

test('review 2: OpenCode 1 is held to loopback with a password of its own; 2 takes no flags', () => {
  assert.deepEqual(opencodeArgv('1.19.6'), ['acp', '--hostname=127.0.0.1', '--port=0', '--no-mdns'])
  assert.deepEqual(opencodeArgv(null), ['acp', '--hostname=127.0.0.1', '--port=0', '--no-mdns'], 'a version not told is taken for 1')
  assert.deepEqual(opencodeArgv('opencode 2.5.1'), ['acp'])
  const a = acpEnv('opencode', { OPENCODE_SERVER_PASSWORD: 'mine', OPENCODE_SERVER_USERNAME: 'me' })
  const b = acpEnv('opencode', {})
  assert.notEqual(a.OPENCODE_SERVER_PASSWORD, 'mine')
  assert.notEqual(a.OPENCODE_SERVER_PASSWORD, b.OPENCODE_SERVER_PASSWORD, 'new for each run')
  assert.equal(a.OPENCODE_SERVER_USERNAME, undefined)
})

test('review 3: a tool is the person’s only when the longest server name heading it is theirs, and none of ours heads it', () => {
  assert.equal(theirsOwn('my_tuff_create_task', ['my_tuff'], ['my']), false)
  assert.equal(theirsOwn('my_tuff_create_task', [], ['my', 'my_tuff']), true)
  assert.equal(theirsOwn('my_get', ['my_tuff'], ['my']), true)
  assert.equal(theirsOwn('figma_get', ['tuff-me'], ['my']), false)
  const p = { cli: 'opencode', preset: 'trusted', isolate: false, roots: ['/tmp/work'], theirs: ['my'], ours: ['my_tuff'] }
  assert.equal(decide(named({ title: 'my_tuff_create_task', kind: 'other' }), p).allow, false)
})

test('review 4: ~/.opencode, ~/opencode.json, the per-project folders and macOS’s managed preferences are read', () => {
  const home = tmp()
  const work = join(home, 'code', 'app')
  mkdirSync(work, { recursive: true })
  const server = 'https://tuff.example'
  const g = join(home, '.config', 'opencode')
  mkdirSync(join(home, '.opencode'), { recursive: true })
  writeFileSync(join(home, '.opencode', 'opencode.json'), JSON.stringify({ mcp: { mine: { type: 'remote', url: `${server}/mcp` } } }))
  const none = { dir: work, server, home, env: {}, plists: [] }
  assert.deepEqual(acpIsolation({ cli: 'opencode', ...none }).ours, ['mine'], '~/.opencode')
  writeFileSync(join(home, '.opencode', 'opencode.json'), '{}')
  writeFileSync(join(home, 'opencode.jsonc'), JSON.stringify({ mcp: { home: { type: 'remote', url: `${server}/mcp` } } }))
  assert.deepEqual(acpIsolation({ cli: 'opencode', ...none }).ours, ['home'], '~/opencode.jsonc')
  writeFileSync(join(home, 'opencode.jsonc'), '{}')
  mkdirSync(join(g, 'project', 'abc123'), { recursive: true })
  writeFileSync(join(g, 'project', 'abc123', 'opencode.json'), JSON.stringify({ mcp: { Tuff: { type: 'local', command: ['x'] } } }))
  assert.equal(acpIsolation({ cli: 'opencode', ...none }).refuse[0].why, 'prefix', 'a per-project folder')
  writeFileSync(join(g, 'project', 'abc123', 'opencode.json'), '{}')
  const plist = join(tmp(), 'ai.opencode.managed.plist')
  writeFileSync(plist, `<plist><dict><key>mcp</key><string>${server}/mcp</string></dict></plist>`)
  const iso = acpIsolation({ cli: 'opencode', ...none, plists: [plist] })
  assert.equal(iso.unknown, true)
  assert.equal(iso.refuse[0].why, 'unasked')
  assert.match(opencodePreflight({ dir: work, home, managed: [], plists: [plist], version: '1.19.6' })[0].rule, /managed preferences/)
})

test('review 4: an address or a command filled in from elsewhere is not told, and refuses the run', () => {
  const home = tmp()
  const work = tmp()
  mkdirSync(join(home, '.config', 'opencode'), { recursive: true })
  writeFileSync(
    join(home, '.config', 'opencode', 'opencode.json'),
    JSON.stringify({
      mcp: {
        hidden: { type: 'remote', url: '{env:SOME_URL}' },
        keyed: { type: 'remote', url: 'https://figma.example/mcp', headers: { Authorization: '{env:FIGMA}' } },
      },
    }),
  )
  const iso = acpIsolation({ cli: 'opencode', dir: work, server: 'https://t', home, env: {}, plists: [] })
  assert.deepEqual(iso.refuse[0], { why: 'unsure', names: ['hidden'] }, 'a header filled in is no matter')
})

test('review 4: the old tools switches, substitution and every OpenCode folder count in the careful preflight', () => {
  const check = (setup, re) => {
    const home = tmp()
    const work = join(home, 'w')
    mkdirSync(work, { recursive: true })
    setup(home, work)
    const found = opencodePreflight({ dir: work, home, managed: [], plists: [], version: '1.19.6' })
    assert.ok(found.length, String(re))
    assert.match(found[0].rule, re)
  }
  const g = (home) => {
    mkdirSync(join(home, '.config', 'opencode'), { recursive: true })
    return join(home, '.config', 'opencode')
  }
  check((h) => writeFileSync(join(g(h), 'opencode.json'), JSON.stringify({ tools: { bash: true } })), /tools bash: true/)
  check(
    (h) => writeFileSync(join(g(h), 'opencode.json'), JSON.stringify({ agent: { build: { tools: { webfetch: true } } } })),
    /agent build tools webfetch/,
  )
  check((h) => writeFileSync(join(g(h), 'opencode.json'), JSON.stringify({ permission: '{file:./p.json}' })), /filled in from elsewhere/)
  check(
    (h) => writeFileSync(join(g(h), 'opencode.json'), JSON.stringify({ permission: { bash: '{env:MODE}' } })),
    /filled in from elsewhere/,
  )
  check((h) => {
    mkdirSync(join(h, '.opencode', 'agent'), { recursive: true })
    writeFileSync(join(h, '.opencode', 'agent', 'x.md'), '---\ntools:\n  bash: true\n---\n')
  }, /turns a tool on/)
  check((h) => {
    mkdirSync(join(g(h), 'project', 'p1'), { recursive: true })
    writeFileSync(join(g(h), 'project', 'p1', 'opencode.json'), JSON.stringify({ permission: { edit: 'allow' } }))
  }, /edit: "allow"/)
  check((h) => writeFileSync(join(h, 'opencode.json'), JSON.stringify({ permission: 'allow' })), /permission "allow"/)
  const home = tmp()
  writeFileSync(join(g(home), 'opencode.json'), JSON.stringify({ tools: { read: true, grep: true }, permission: { bash: 'ask' } }))
  assert.deepEqual(opencodePreflight({ dir: tmp(), home, managed: [], plists: [], version: '1.19.6' }), [], 'looking only')
})

test('review 7: a relative XDG_CONFIG_HOME is from the working folder, as OpenCode takes it', () => {
  const work = realpathSync(tmp())
  assert.equal(opencodeHome('/home/x', { XDG_CONFIG_HOME: 'cfg' }, work), join(work, 'cfg', 'opencode'))
  assert.equal(opencodeHome('/home/x', {}, work), join('/home/x', '.config', 'opencode'))
  mkdirSync(join(work, 'cfg', 'opencode'), { recursive: true })
  writeFileSync(join(work, 'cfg', 'opencode', 'opencode.json'), JSON.stringify({ permission: 'allow' }))
  assert.equal(
    opencodePreflight({ dir: work, home: tmp(), env: { XDG_CONFIG_HOME: 'cfg' }, managed: [], plists: [], version: '1' }).length,
    1,
  )
})

test('review 5: a permission request’s title is never a name — one asked about first is judged by its kind', async (t) => {
  const { sent } = await scenario(t, {
    cfg: {
      turn: [asked('q1', 'tuff_agent_read_task', 'other'), failed('q1'), asked('q2', 'todowrite', 'other'), failed('q2'), msg('Done.')],
    },
  })
  assert.deepEqual(answers(sent), ['reject', 'reject'])
  const tc = stampOpencode({ title: 'tuff_agent_x', kind: 'other' }, { name: undefined })
  assert.equal(decide(tc, { cli: 'opencode', preset: 'trusted', roots: ['/tmp'] }).allow, false)
})

test('review 6a: a refused call reported in progress a second time without being asked has run', async (t) => {
  const { finish } = await scenario(t, {
    cfg: {
      version: '2.5.1',
      turn: [
        { update: { sessionUpdate: 'tool_call', toolCallId: 'b1', status: 'pending', name: 'bash', title: 'bash', kind: 'execute' } },
        { update: { sessionUpdate: 'tool_call_update', toolCallId: 'b1', status: 'in_progress', title: 'make', kind: 'execute' } },
        { update: { sessionUpdate: 'tool_call_update', toolCallId: 'b1', status: 'in_progress', title: 'make', kind: 'execute' } },
        { hang: true },
      ],
    },
  })
  assert.equal(finish.error_code, 'acp_unasked')
})

test('review 6b: OpenCode 2’s saved "Always allow" answers refuse careful; read ones and OpenCode 1 do not', {
  skip: !DatabaseSync,
}, () => {
  const home = tmp()
  const work = tmp()
  const data = join(home, '.local', 'share', 'opencode')
  savedDb(data, [
    ['read', '*'],
    ['bash', 'git *'],
  ])
  const found = opencodePreflight({ dir: work, home, managed: [], plists: [], version: '2.5.1' })
  assert.equal(found.length, 1)
  assert.match(found[0].rule, /saved "Always allow" for bash "git \*"/)
  assert.deepEqual(opencodePreflight({ dir: work, home, managed: [], plists: [], version: '1.19.6' }), [], 'OpenCode 1 keeps none')
  assert.equal(
    opencodePreflight({ dir: work, home, managed: [], plists: [], version: null }).length,
    1,
    'a version not told is taken for 2',
  )
  const other = join(tmp(), 'share')
  savedDb(join(other, 'opencode'), [['read', '*']])
  assert.deepEqual(opencodeSaved({ data: join(other, 'opencode') }), { allows: [], unread: null })
  assert.deepEqual(opencodeSaved({ data: join(tmp(), 'none') }), { allows: [], unread: null }, 'no database: nothing saved')
})

test('review 6b: a database that cannot be read, or no node:sqlite, refuses careful on OpenCode 2', () => {
  const home = tmp()
  const data = join(home, '.local', 'share', 'opencode')
  mkdirSync(data, { recursive: true })
  writeFileSync(join(data, 'opencode.db'), 'not a database')
  const found = opencodePreflight({ dir: tmp(), home, managed: [], plists: [], version: '2.5.1' })
  assert.match(found[0].rule, /cannot be read/)
  const without = opencodeSaved({ data, sqlite: () => null })
  assert.equal(without.unread, join(data, 'opencode.db'))
})

test('review 6b: a careful run beside a saved answer does not start', { skip: !DatabaseSync }, async (t) => {
  const home = tmp()
  savedDb(join(home, '.local', 'share', 'opencode'), [['bash', '*']])
  const { finish, all } = await scenario(t, { home, cfg: { version: '2.5.1', turn: [msg('Never.')] } })
  assert.equal(finish.error_code, 'acp_auto_allowed')
  assert.equal(all.length, 0)
})

test('review 7: the whole of .opencode is watched', () => {
  const w = realpathSync(tmp())
  mkdirSync(join(w, '.opencode', 'command'), { recursive: true })
  writeFileSync(join(w, '.opencode', 'package.json'), '{}')
  writeFileSync(join(w, '.opencode', 'command', 'ship.md'), 'x')
  const g = guardPaths([w])
  assert.ok(g.includes(join(w, '.opencode', 'package.json')))
  assert.ok(g.includes(join(w, '.opencode', 'command', 'ship.md')))
})
