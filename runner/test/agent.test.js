/* An agent's settings: the CLI, model and
   thinking a claim carries, the more folders the Mac app gives, and what
   the CLIs have on the machine, said in the hello by name. */
import assert from 'node:assert/strict'
import { chmodSync, mkdirSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, posix, win32 } from 'node:path'
import { test } from 'node:test'
import { capabilities, inventory, MAX_MCP, MAX_SKILLS } from '../src/capabilities.js'
import { agentOf, argv, fullPath } from '../src/fields.js'
import { chooseCli } from '../src/run.js'
import { checkDirs } from '../src/settings.js'
import { aRun, fakeTuff, records, runnerFor, stub, tmp, until } from './helpers.js'

const SERVER = 'https://usetuff.com'
const SESSION_ID = '7f9f9a2e-1b3c-4c7a-9b0e-1234567890ab'
const base = { prompt: 'Tuff sent you work.', preset: 'careful', server: SERVER }

const RESULT = [{ type: 'result', subtype: 'success', is_error: false, usage: { input_tokens: 1, output_tokens: 1 } }]
const CODEX_DONE = [{ type: 'turn.completed', usage: { input_tokens: 1, output_tokens: 1 } }]

test('the claim’s agent: each value checked on its own, and one that fails is dropped, never passed on', () => {
  assert.equal(agentOf(aRun()), null, 'an older server sends none')
  assert.deepEqual(agentOf(aRun({ agent: { cli: 'codex', model: 'gpt-5.5-codex', thinking: 'high' } })), {
    cli: 'codex',
    model: 'gpt-5.5-codex',
    thinking: 'high',
  })
  assert.deepEqual(agentOf(aRun({ agent: { cli: 'agy', model: null, thinking: null } })), { cli: 'agy', model: null, thinking: null })
  for (const bad of ['--dangerously-skip-permissions', '-x', 'a b', 'a;rm -rf ~', 'x'.repeat(101), '', 'mödel', 'a\nb', 42]) {
    assert.equal(agentOf(aRun({ agent: { model: bad } })).model, null, String(bad))
  }
  for (const bad of ['ultra', 'xhigh', 'HIGH', ' high', 3])
    assert.equal(agentOf(aRun({ agent: { thinking: bad } })).thinking, null, String(bad))
  for (const bad of ['bash', 'claude --x', 'Claude', '', null]) assert.equal(agentOf(aRun({ agent: { cli: bad } })).cli, null, String(bad))
  assert.equal(agentOf(aRun({ agent: ['claude'] })), null)
  assert.equal(agentOf(aRun({ agent: 'claude' })), null)
})

test('the model and thinking become one argument each — Claude Code’s --model and --effort, Codex’s --model and its reasoning effort', () => {
  const c = argv('claude', { ...base, model: 'claude-opus-5-5', effort: 'max' })
  assert.ok(c.includes('--model=claude-opus-5-5'))
  assert.ok(c.includes('--effort=max'))
  assert.ok(!c.includes(base.prompt), 'Claude Code’s prompt is on its input, not its command line')
  const x = argv('codex', { ...base, model: 'gpt-5.5', effort: 'low' })
  assert.ok(x.includes('--model=gpt-5.5'))
  const at = x.indexOf('model_reasoning_effort="low"')
  assert.equal(x[at - 1], '-c')
  assert.equal(x.at(-1), base.prompt)
  /* What fails is not there at all. */
  for (const cli of ['claude', 'codex']) {
    const a = argv(cli, { ...base, model: '--dangerously-skip-permissions', effort: 'ultra' })
    assert.ok(!a.some((v) => v.startsWith('--model') || v.startsWith('--effort') || v.includes('reasoning')), cli)
    assert.ok(!a.includes('--dangerously-skip-permissions') && !a.includes('--dangerously-bypass-approvals-and-sandbox'), cli)
  }
})

test('Codex’s highest effort is its own max: Tuff’s four words pass through as they are', () => {
  /* Codex's ReasoningEffort has none, minimal, low, medium, high, xhigh,
     max and ultra (codex-rs/protocol/src/openai_models.rs), and its config
     reference lists max among them: max is not lowered to xhigh. */
  for (const level of ['low', 'medium', 'high', 'max']) {
    assert.ok(argv('codex', { ...base, effort: level }).includes(`model_reasoning_effort="${level}"`), level)
  }
  assert.ok(!argv('codex', { ...base, effort: 'xhigh' }).some((a) => a.includes('reasoning')), 'only Tuff’s four words')
})

test('Antigravity: -p and stream-json, its folder and settings as one argument each, careful as accept-edits, trusted as its own flag', () => {
  const room = { workspace: '/tmp/tuff-runner-x/workspace', settings: '/tmp/tuff-runner-x/settings.json' }
  const a = argv('agy', { ...base, ...room, model: 'gemini-4-pro', effort: 'max', dirs: ['/Users/me/apple'], session: SESSION_ID })
  assert.deepEqual(a, [
    '-p',
    base.prompt,
    '--output-format',
    'stream-json',
    '--disable-slash-commands',
    '--model=gemini-4-pro',
    '--effort=max',
    '--add-dir=/tmp/tuff-runner-x/workspace',
    '--add-dir=/Users/me/apple',
    '--settings=/tmp/tuff-runner-x/settings.json',
    '--conversation',
    SESSION_ID,
    '--mode',
    'accept-edits',
  ])
  const t = argv('agy', { ...base, ...room, preset: 'trusted' })
  assert.equal(t.at(-1), '--dangerously-skip-permissions')
  assert.ok(!t.includes('--mode'))
  /* What fails is not there at all. */
  const bad = argv('agy', {
    ...base,
    workspace: 'relative',
    settings: '-x',
    model: '--dangerously-skip-permissions',
    effort: 'ultra',
    session: 'not-a-uuid',
    dirs: ['-x'],
  })
  assert.ok(
    !bad.some((v) => v.startsWith('--add-dir') || v.startsWith('--settings') || v.startsWith('--model') || v.startsWith('--effort')),
  )
  assert.ok(!bad.includes('--conversation') && !bad.includes('--dangerously-skip-permissions'))
})

test('a whole path is one on Windows too: a drive letter or a share, so a run there keeps its folder, its settings and its more folders', () => {
  for (const p of ['C:\\Users\\me\\AppData\\Local\\Temp\\tuff-runner-x\\workspace', 'D:/work', '\\\\server\\share\\repo']) {
    assert.ok(fullPath(p, win32.isAbsolute), p)
    assert.ok(!fullPath(p, posix.isAbsolute), `${p} is not one on a Mac or Linux`)
  }
  for (const p of ['relative', '-x', 'C:relative', 'C:\\x\nrm', 'C:\\x\0', 42, null]) assert.ok(!fullPath(p, win32.isAbsolute), String(p))
  assert.ok(fullPath('/tmp/tuff-runner-x/workspace', posix.isAbsolute))
})

test('more folders are --add-dir, one argument each: Claude Code’s followed by a flag, Codex’s before resume', () => {
  const c = argv('claude', { ...base, dirs: ['/Users/me/apple', '/Users/me/android'] })
  const i = c.indexOf('--add-dir=/Users/me/apple')
  assert.ok(i > 1)
  assert.equal(c[i + 1], '--add-dir=/Users/me/android')
  assert.ok(c[i + 2].startsWith('--'), 'a flag closes its list')
  const x = argv('codex', { ...base, dirs: ['/Users/me/apple'], session: '7f9f9a2e-1b3c-4c7a-9b0e-1234567890ab' })
  assert.ok(x.indexOf('--add-dir=/Users/me/apple') < x.indexOf('resume'))
  for (const cli of ['claude', 'codex']) {
    const a = argv(cli, { ...base, dirs: ['relative', '-x', '/ok\n--x', 5] })
    assert.ok(!a.some((v) => v.startsWith('--add-dir')), cli)
  }
})

test('the folders are checked before each run: absolute, there, a folder, not open to every user, no repeats, not the working folder, at most ten', () => {
  const root = tmp()
  const good = join(root, 'apple')
  const open = join(root, 'open')
  const file = join(root, 'file')
  const link = join(root, 'link')
  mkdirSync(good)
  mkdirSync(open)
  chmodSync(open, 0o777)
  writeFileSync(file, '')
  symlinkSync(open, link)
  const { ok, refused } = checkDirs([good, good, open, link, file, join(root, 'gone'), 'relative', root], { dir: root })
  assert.deepEqual(ok, [realpathSync(good)])
  assert.deepEqual(
    refused.map((r) => r.why),
    [
      'anybody on this machine can write to it',
      'anybody on this machine can write to it',
      'not a folder',
      'it does not exist',
      'not an absolute path',
    ],
  )
  const many = Array.from({ length: 12 }, (_, n) => {
    const d = join(root, `d${n}`)
    mkdirSync(d)
    return d
  })
  assert.equal(checkDirs(many, { dir: root }).ok.length, 10)
  assert.deepEqual(checkDirs('nope'), { ok: [], refused: [] })
})

test('which CLI: the claim’s, or the settings’ when the server sends none; one not supported or not here is cli_missing, saying which', () => {
  const found = { claude: { name: 'claude', path: '/c', version: '2.1.332' }, codex: null }
  const s = { cli: 'claude' }
  assert.equal(chooseCli(aRun(), s, found).cli.path, '/c')
  assert.equal(chooseCli(aRun({ agent: { cli: 'bash' } }), s, found).cli.path, '/c', 'a CLI failing validation is ignored')
  assert.deepEqual((({ why, said }) => ({ why, said }))(chooseCli(aRun({ agent: { cli: 'codex' } }), s, found)), {
    why: 'cli_missing',
    said: 'Codex is not on this machine',
  })
  /* Antigravity for everybody, from 0.5.0: no setting needed. */
  assert.equal(chooseCli(aRun({ agent: { cli: 'agy' } }), s, found).said, 'Antigravity is not on this machine')
  assert.equal(chooseCli(aRun({ agent: { cli: 'gemini' } }), s, found).said, 'Gemini CLI is not supported by this runner')
  const old = chooseCli(aRun(), s, { claude: { name: 'claude', path: '/c', version: '2.1.2', outdated: true } })
  assert.equal(old.why, 'claude_code_version_too_old')
  const agy = { name: 'agy', path: '/a', version: '1.5.21' }
  const on = s
  assert.equal(chooseCli(aRun({ agent: { cli: 'agy' } }), on, { agy }).cli.path, '/a')
  const agyOld = chooseCli(aRun({ agent: { cli: 'agy' } }), on, { agy: { ...agy, version: '1.5.7', outdated: true } })
  assert.deepEqual([agyOld.why, agyOld.said], ['cli_too_old', 'Antigravity 1.5.7 on this machine is too old'])
  /* There and not starting: said so, not "too old" with no version. */
  const agyBroken = chooseCli(aRun({ agent: { cli: 'agy' } }), on, { agy: { ...agy, version: null, outdated: true, broken: true } })
  assert.deepEqual(
    [agyBroken.why, agyBroken.said, agyBroken.cli],
    ['cli_broken', 'Antigravity is on this machine but does not start', null],
  )
})

/* A runner with both CLIs stubbed, and a PATH that holds neither, so only
   the stubs are found. */
async function both(t, { runs, settings = {}, codex = true, home = tmp() } = {}) {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const claudePath = stub(dir, 'claude', { lines: RESULT, record })
  const codexPath = codex ? stub(dir, 'codex', { lines: CODEX_DONE, record, version: 'codex-cli 0.63.0' }) : null
  const tuff = await fakeTuff({ runs })
  const { runner, log } = runnerFor(tuff, {
    cli: 'claude',
    cliPath: claudePath,
    settings: { codex_path: codexPath, ...settings },
    env: { PATH: tmp(), HOME: home },
  })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  return { tuff, log, record }
}

test('a claim that names Codex, a model and thinking starts Codex with them, on a runner set to Claude Code', async (t) => {
  const { tuff, record } = await both(t, { runs: [aRun({ agent: { cli: 'codex', model: 'gpt-5.5', thinking: 'high' } })] })
  await until(() => tuff.of(/\/finish$/).length, 5000, 'finish')
  const [r] = records(record)
  assert.equal(r.argv[0], 'exec')
  assert.ok(r.argv.includes('--model=gpt-5.5'))
  assert.ok(r.argv.includes('model_reasoning_effort="high"'))
  assert.equal(tuff.of(/\/finish$/)[0].body.outcome, 'done')
})

test('a claim’s values that fail are dropped: Claude Code starts with its own model and thinking', async (t) => {
  const { tuff, record } = await both(t, {
    runs: [aRun({ agent: { cli: 'claude', model: '--dangerously-skip-permissions', thinking: 'ultra' } })],
  })
  await until(() => tuff.of(/\/finish$/).length, 5000, 'finish')
  const [r] = records(record)
  assert.ok(r.argv.includes('-p'))
  assert.ok(!r.argv.some((a) => a.includes('dangerously') || a.startsWith('--model') || a.startsWith('--effort')))
  assert.ok(r.argv.includes('--permission-mode'), 'still careful')
})

test('a CLI that is not here, or not supported, ends the run as cli_missing with a step naming it, and starts nothing', async (t) => {
  const { tuff, record } = await both(t, {
    codex: false,
    runs: [aRun({ agent: { cli: 'codex' } }), aRun({ id: '1b9d5f3e-6f2a-4c3b-9d7e-2a1b3c4d5e6f', agent: { cli: 'gemini' } })],
  })
  await until(() => tuff.of(/\/finish$/).length === 2, 5000, 'two finishes')
  for (const f of tuff.of(/\/finish$/)) assert.deepEqual(f.body, { outcome: 'failed', error_code: 'cli_missing' })
  const said = tuff
    .of(/\/steps$/)
    .flatMap((c) => c.body.steps)
    .map((s) => s.title)
  assert.ok(said.includes('Codex is not on this machine'))
  assert.ok(said.includes('Gemini CLI is not supported by this runner'))
  assert.equal(records(record).length, 0, 'no CLI was started')
})

test('the more folders the Mac app gave reach Claude Code as --add-dir, checked; trusted still comes only from the settings', async (t) => {
  const good = tmp()
  const open = tmp()
  chmodSync(open, 0o777)
  const { tuff, record, log } = await both(t, {
    runs: [aRun({ agent: { cli: 'claude', model: null, thinking: null } })],
    settings: { add_dirs: [good, open, '/nowhere/at/all'] },
  })
  await until(() => tuff.of(/\/finish$/).length, 5000, 'finish')
  const [r] = records(record)
  assert.deepEqual(
    r.argv.filter((a) => a.startsWith('--add-dir')),
    [`--add-dir=${realpathSync(good)}`],
  )
  assert.ok(!r.argv.includes('--dangerously-skip-permissions'))
  assert.ok(log.some((l) => l.includes('anybody on this machine can write to it')))
})

/* A home with Claude Code's and Codex's skills and servers in it. */
function aHome(server) {
  const home = tmp()
  const work = tmp()
  for (const n of ['review', 'deploy']) {
    mkdirSync(join(home, '.claude', 'skills', n), { recursive: true })
    writeFileSync(
      join(home, '.claude', 'skills', n, 'SKILL.md'),
      n === 'review' ? '---\nname: code-review\ndescription: x\n---\nbody' : 'no front',
    )
  }
  mkdirSync(join(home, '.claude', 'skills', 'empty'))
  mkdirSync(join(work, '.claude', 'skills', 'local-one'), { recursive: true })
  writeFileSync(join(work, '.claude', 'skills', 'local-one', 'SKILL.md'), '')
  const plugin = join(home, '.claude', 'plugins', 'cache', 'm', 'figma', '1.0.0')
  mkdirSync(join(plugin, 'skills', 'figma-use'), { recursive: true })
  writeFileSync(join(plugin, 'skills', 'figma-use', 'SKILL.md'), '---\nname: figma-use\n---\n')
  writeFileSync(join(plugin, '.mcp.json'), JSON.stringify({ mcpServers: { figma: { type: 'http', url: 'https://mcp.figma.com/mcp' } } }))
  writeFileSync(
    join(home, '.claude', 'plugins', 'installed_plugins.json'),
    JSON.stringify({ version: 2, plugins: { 'figma@m': [{ installPath: plugin }], 'off@m': [{ installPath: plugin }] } }),
  )
  writeFileSync(join(home, '.claude', 'settings.json'), JSON.stringify({ enabledPlugins: { 'figma@m': true, 'off@m': false } }))
  writeFileSync(
    join(home, '.claude.json'),
    JSON.stringify({
      mcpServers: {
        tuff: { type: 'http', url: `${server}/mcp`, headers: { Authorization: 'Bearer tuff_secretsecretsecret1' } },
        github: { command: 'npx', args: ['-y', 'gh-mcp'], env: { GITHUB_TOKEN: 'ghp_aaaaaaaaaaaaaaaaaaaa' } },
      },
      projects: { [work]: { mcpServers: { sentry: { type: 'sse', url: 'https://mcp.sentry.dev/sse' } } } },
    }),
  )
  mkdirSync(join(home, '.codex', 'skills', 'tidy'), { recursive: true })
  writeFileSync(join(home, '.codex', 'skills', 'tidy', 'SKILL.md'), '')
  writeFileSync(
    join(home, '.codex', 'config.toml'),
    `[mcp_servers.tuff]\nurl = "${server}/mcp"\nbearer_token_env_var = "MY_SECRET_VAR"\n\n[mcp_servers.files]\ncommand = "npx"\nargs = ["-y", "fs"]\n`,
  )
  return { home, work }
}

test('the hello says each CLI’s skills and MCP servers by name, kind and source — ours marked, and no config, address, header or environment', async (t) => {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const claudePath = stub(dir, 'claude', { lines: RESULT, record })
  const codexPath = stub(dir, 'codex', { lines: CODEX_DONE, record, version: 'codex-cli 0.63.0' })
  const tuff = await fakeTuff()
  const { home, work } = aHome(tuff.url)
  const { runner } = runnerFor(tuff, {
    cli: 'claude',
    cliPath: claudePath,
    dir: work,
    settings: { codex_path: codexPath },
    env: { PATH: tmp(), HOME: home },
  })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  await until(() => tuff.of('/api/runner/hello').some((c) => c.body.skills), 5000, 'a hello with the lists')
  const hello = tuff.of('/api/runner/hello').find((c) => c.body.skills).body
  const sorted = (l) => [...l].sort((a, b) => a.name.localeCompare(b.name))
  assert.deepEqual(sorted(hello.skills.claude), [
    { name: 'code-review', source: 'user' },
    { name: 'deploy', source: 'user' },
    { name: 'figma:figma-use', source: 'plugin:figma' },
    { name: 'local-one', source: 'project' },
  ])
  assert.deepEqual(sorted(hello.mcp.claude), [
    { name: 'figma', transport: 'http', source: 'plugin:figma', ours: false },
    { name: 'github', transport: 'stdio', source: 'user', ours: false },
    { name: 'sentry', transport: 'sse', source: 'local', ours: false },
    { name: 'tuff', transport: 'http', source: 'user', ours: true },
  ])
  assert.deepEqual(hello.skills.codex, [{ name: 'tidy', source: 'user' }])
  assert.deepEqual(sorted(hello.mcp.codex), [
    { name: 'files', transport: 'stdio', source: 'user', ours: false },
    { name: 'tuff', transport: 'http', source: 'user', ours: true },
  ])
  const sent = JSON.stringify(tuff.calls.map((c) => c.body))
  for (const secret of [
    'tuff_secretsecret',
    'ghp_',
    'GITHUB_TOKEN',
    'MY_SECRET_VAR',
    'mcp.figma.com',
    'sentry.dev',
    'gh-mcp',
    '"npx"',
    home,
  ]) {
    assert.ok(!sent.includes(secret), `${secret} was sent`)
  }
})

test('Antigravity’s lists: its skills, the plugins’ by plugin, and its servers by the names agy gives them — ours marked, no address or header', async () => {
  const home = tmp()
  const work = tmp()
  const g = join(home, '.gemini', 'config')
  const skill = (folder, name) => {
    mkdirSync(join(folder, name), { recursive: true })
    writeFileSync(join(folder, name, 'SKILL.md'), `---\nname: ${name}\n---\nText.`)
  }
  skill(join(g, 'skills'), 'ship')
  skill(join(home, '.agents', 'skills'), 'shared')
  skill(join(work, '.agents', 'skills'), 'local')
  skill(join(g, 'plugins', 'mobbin', 'skills'), 'search')
  writeFileSync(
    join(g, 'mcp_config.json'),
    JSON.stringify({
      mcpServers: {
        tuff: { serverUrl: 'https://usetuff.com/mcp', headers: { Authorization: 'Bearer tuff_secretsecret' } },
        gh: { command: 'gh-mcp' },
      },
    }),
  )
  writeFileSync(
    join(g, 'plugins', 'mobbin', 'mcp_config.json'),
    JSON.stringify({ mcpServers: { mobbin: { serverUrl: 'https://api.mobbin.com/mcp' } } }),
  )
  const { skills, mcp } = await inventory({ dir: work, server: SERVER, home, env: {} })
  const sorted = (l) => [...l].sort((a, b) => a.name.localeCompare(b.name))
  assert.deepEqual(sorted(skills.agy), [
    { name: 'local', source: 'project' },
    { name: 'mobbin:search', source: 'plugin:mobbin' },
    { name: 'shared', source: 'user' },
    { name: 'ship', source: 'user' },
  ])
  assert.deepEqual(sorted(mcp.agy), [
    { name: 'gh', transport: 'stdio', source: 'user', ours: false },
    { name: 'mobbin_mobbin', transport: 'http', source: 'plugin:mobbin', ours: false },
    { name: 'tuff', transport: 'http', source: 'user', ours: true },
  ])
  assert.ok(!JSON.stringify({ skills, mcp }).includes('secret') && !JSON.stringify(mcp).includes('mobbin.com'))
})

test('the lists are capped: 200 skills and 100 servers a CLI, names to 100 characters and sources to 60', async () => {
  const home = tmp()
  for (let n = 0; n < 230; n++) {
    mkdirSync(join(home, '.claude', 'skills', `s${n}`), { recursive: true })
    writeFileSync(join(home, '.claude', 'skills', `s${n}`, 'SKILL.md'), n === 0 ? `---\nname: ${'n'.repeat(300)}\n---\n` : '')
  }
  const servers = Object.fromEntries(Array.from({ length: 130 }, (_, n) => [`m${n}${n === 0 ? 'x'.repeat(200) : ''}`, { command: 'x' }]))
  writeFileSync(join(home, '.claude.json'), JSON.stringify({ mcpServers: servers }))
  const got = await inventory({ dir: tmp(), server: SERVER, env: { HOME: home }, home })
  assert.equal(got.skills.claude.length, MAX_SKILLS)
  assert.equal(got.mcp.claude.length, MAX_MCP)
  for (const s of got.skills.claude) assert.ok(s.name.length <= 100 && s.source.length <= 60)
  for (const s of got.mcp.claude) assert.ok(s.name.length <= 100)
  assert.deepEqual(got.skills.codex, [])
})

test('the lists never hold a hello up: read in the background, at most every few minutes, and only for the CLIs found', async () => {
  let reads = 0
  let release
  let clock = 0
  const c = capabilities({
    dir: '/',
    server: SERVER,
    env: {},
    home: '/',
    everyMs: 1000,
    now: () => clock,
    read: () => {
      reads++
      return new Promise((r) => {
        release = () => r({ skills: { claude: [{ name: 'a', source: 'user' }], codex: [] }, mcp: { claude: [], codex: [] } })
      })
    },
  })
  assert.equal(c.get(['claude']), null, 'nothing yet, and no wait')
  assert.equal(c.get(['claude']), null)
  await new Promise((r) => setImmediate(r))
  assert.equal(reads, 1, 'one read at a time')
  release()
  await new Promise((r) => setImmediate(r))
  assert.deepEqual(c.get(['claude']), { skills: { claude: [{ name: 'a', source: 'user' }] }, mcp: { claude: [] } })
  c.get(['claude', 'codex'])
  await new Promise((r) => setImmediate(r))
  assert.equal(reads, 1, 'not read again within everyMs')
  clock = 1000
  c.get()
  await new Promise((r) => setImmediate(r))
  assert.equal(reads, 2)
})

test('Grok Build’s and Cursor’s lists: their own skills and MCP servers, a server reaching this Tuff marked', async () => {
  const home = tmp()
  const work = tmp()
  mkdirSync(join(home, '.grok', 'skills', 'ship'), { recursive: true })
  writeFileSync(join(home, '.grok', 'skills', 'ship', 'SKILL.md'), '')
  writeFileSync(
    join(home, '.grok', 'config.toml'),
    '[mcp_servers.tuff]\nurl = "https://usetuff.com/mcp"\nheaders = { Authorization = "Bearer tuff_secretsecret" }\n\n[mcp_servers.gh]\ncommand = "gh-mcp"\n',
  )
  mkdirSync(join(work, '.cursor'), { recursive: true })
  writeFileSync(join(work, '.cursor', 'mcp.json'), JSON.stringify({ mcpServers: { linear: { url: 'https://mcp.linear.app/mcp' } } }))
  const { skills, mcp } = await inventory({ dir: work, server: SERVER, home, env: {} })
  assert.deepEqual(skills.grok, [{ name: 'ship', source: 'user' }])
  assert.deepEqual(mcp.grok, [
    { name: 'tuff', transport: 'http', source: 'user', ours: true },
    { name: 'gh', transport: 'stdio', source: 'user', ours: false },
  ])
  assert.deepEqual(mcp.cursor, [{ name: 'linear', transport: 'http', source: 'project', ours: false }])
  assert.ok(!JSON.stringify(mcp).includes('secret'))
})
