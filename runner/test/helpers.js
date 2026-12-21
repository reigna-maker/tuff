/* A fake Tuff on localhost and stub CLIs in a temp folder. No real
   `claude` or `codex` is ever started, and nothing leaves the machine. */
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRunner } from '../src/runner.js'

export const TOKEN = 'tuff_test_token'

export const tmp = () => mkdtempSync(join(tmpdir(), 'tuff-runner-'))

export const FAST = {
  helloIdle: 200,
  helloBusy: 50,
  flush: 30,
  killAfter: 300,
  backoffBase: 20,
  backoffMax: 200,
  claimTimeout: 3000,
  claimGap: 50,
  probeEvery: 60000,
  acpStart: 3000,
  acpGrace: 50,
  inputIdle: 60,
}

/**
 * A stub CLI: answers `--version`, writes what it was started with to
 * `record`, prints `lines` and exits with `exit` — or, with `sleep`, waits
 * until it is killed.
 *
 * Started with `--input-format stream-json` (Claude Code's streaming
 * input), it reads its input as Claude Code does: each line a user
 * message, recorded as `{ stdin }`, echoed back with `--replay-user-messages`
 * (unless `echo` is false), and — when `after[n]` is given — answered with
 * those lines once the n-th message is read. It ends when its input closes,
 * or as above when nothing it prints is a result (a CLI that fails exits
 * by itself).
 */
export function stub(dir, name, cfg = {}) {
  const c = {
    version: '2.1.332 (Claude Code)',
    lines: [],
    exit: 0,
    sleep: false,
    ignoreTerm: false,
    stderr: '',
    record: null,
    after: {},
    echo: true,
    ...cfg,
  }
  const p = join(dir, name)
  writeFileSync(
    p,
    `#!${process.execPath}
const fs = require('fs')
const cfg = ${JSON.stringify(c)}
if (process.argv[2] === '--version') { console.log(cfg.version); process.exit(0) }
/* \`agy models\`: no list, and not a run. */
if (process.argv[2] === 'models') { if (cfg.models) process.stdout.write(cfg.models); process.exit(0) }
/* \`codex debug models\`: no catalog unless the test gives one, and not a run. */
if (process.argv[2] === 'debug' && process.argv[3] === 'models') { if (cfg.catalog) { process.stdout.write(cfg.catalog); process.exit(0) } process.exit(1) }
const cfgArg = process.argv.find((a) => a.startsWith('--mcp-config='))
const mcpFile = cfgArg ? cfgArg.slice('--mcp-config='.length) : null
const mcp = mcpFile ? { file: mcpFile, mode: fs.statSync(mcpFile).mode & 0o777, body: JSON.parse(fs.readFileSync(mcpFile, 'utf8')) } : null
/* Antigravity's run folder: the workspace given with --add-dir and the settings file, read while they exist. */
const after = (p) => { const a = process.argv.find((x) => x.startsWith(p)); return a ? a.slice(p.length) : null }
const room = process.argv.filter((x) => x.startsWith('--add-dir=')).map((x) => x.slice(10)).find((d) => fs.existsSync(d + '/.agents/mcp_config.json'))
const settingsFile = after('--settings=')
const agy = room ? { workspace: room, mode: fs.statSync(room + '/.agents/mcp_config.json').mode & 0o777, dirMode: fs.statSync(require('path').dirname(room)).mode & 0o777, config: JSON.parse(fs.readFileSync(room + '/.agents/mcp_config.json', 'utf8')), settings: settingsFile ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : null, settingsMode: settingsFile ? fs.statSync(settingsFile).mode & 0o777 : null } : null
if (cfg.record) fs.appendFileSync(cfg.record, JSON.stringify({ argv: process.argv.slice(2), cwd: process.cwd(), token: process.env.TUFF_TOKEN ?? null, agentToken: process.env.TUFF_AGENT_TOKEN ?? null, claudeAi: process.env.ENABLE_CLAUDEAI_MCP_SERVERS ?? null, mcp, agy, pid: process.pid }) + '\\n')
if (cfg.ignoreTerm) process.on('SIGTERM', () => {})
const say = (l) => process.stdout.write((typeof l === 'string' ? l : JSON.stringify(l)) + '\\n')
const streaming = process.argv.includes('--input-format') && process.argv[process.argv.indexOf('--input-format') + 1] === 'stream-json'
const answers = [...cfg.lines, ...Object.values(cfg.after).flat()].some((l) => l && l.type === 'result')
if (streaming) {
  let n = 0
  let buf = ''
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', (d) => {
    buf += d
    let i
    while ((i = buf.indexOf('\\n')) >= 0) {
      const line = buf.slice(0, i)
      buf = buf.slice(i + 1)
      if (!line.trim()) continue
      n++
      const o = JSON.parse(line)
      if (cfg.record) fs.appendFileSync(cfg.record, JSON.stringify({ stdin: o, n }) + '\\n')
      /* \`echoAs[n]\`: 'none' echoes nothing; 'loose' drops the id and spaces the words otherwise; 'garbled' says something else. */
      const how = (cfg.echoAs ?? {})[n]
      if (cfg.echo && how !== 'none' && process.argv.includes('--replay-user-messages')) {
        if (how === 'loose') say({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: '  ' + o.message.content.replace(/\\n/g, '\\n\\n') + ' ' }] }, isReplay: true })
        else if (how === 'garbled') say({ type: 'user', message: { role: 'user', content: '[a message]' }, isReplay: true })
        else say({ type: 'user', message: o.message, uuid: o.uuid, isReplay: true })
      }
      if (n === 1 && answers) for (const l of cfg.lines) say(l)
      for (const l of cfg.after[n] ?? []) say(l)
    }
  })
  /* One that answers reads until its input closes; one that does not says what it says and ends, as a CLI that fails does. */
  if (!answers) for (const l of cfg.lines) say(l)
  if (answers && !cfg.sleep) process.stdin.on('end', () => { process.exitCode = cfg.exit })
  else if (cfg.sleep) setInterval(() => {}, 1000)
  else { process.stdin.unref(); process.exitCode = cfg.exit }
} else {
  for (const l of cfg.lines) say(l)
}
if (cfg.stderr) process.stderr.write(cfg.stderr)
/* \`write\`: a file written in the working folder once it has started, as an agent writing its own config would. */
/* \`write.once\`: only the first time this stub runs (a file beside it says it has). */
const wroteMark = __filename + ".wrote"
const wroteBefore = Boolean(cfg.write && cfg.write.once && fs.existsSync(wroteMark))
if (cfg.write && !wroteBefore) { fs.mkdirSync(require("path").dirname(cfg.write.path), { recursive: true }); fs.writeFileSync(cfg.write.path, cfg.write.content); if (cfg.write.once) fs.writeFileSync(wroteMark, "1") }
/* After its one write, a stub that slept runs as one that answers. */
if (!streaming && cfg.sleep && !wroteBefore) setInterval(() => {}, 1000)
else if (!streaming) process.exitCode = cfg.exit
`,
  )
  chmodSync(p, 0o755)
  return p
}

/**
 * A Claude Code that works for `ms`, then says `lines` and ends by itself,
 * as a run that finishes well — with what it was started with appended to
 * `record`, a line each.
 */
export function slowStub(dir, { ms, lines, record = null }) {
  const p = join(dir, 'claude')
  writeFileSync(
    p,
    `#!${process.execPath}
const fs = require('fs')
if (process.argv[2] === '--version') { console.log('2.1.332 (Claude Code)'); process.exit(0) }
if (${JSON.stringify(record)}) fs.appendFileSync(${JSON.stringify(record)}, JSON.stringify({ argv: process.argv.slice(2), cwd: process.cwd(), pid: process.pid }) + '\\n')
process.stdin.resume()
process.stdin.on('error', () => {})
setTimeout(() => {
  for (const l of ${JSON.stringify(lines)}) process.stdout.write(JSON.stringify(l) + '\\n')
  process.exit(0)
}, ${Number(ms)})
`,
  )
  chmodSync(p, 0o755)
  return p
}

const FAKE_ACP = fileURLToPath(new URL('./fixtures/fake-acp.js', import.meta.url))

/**
 * A fake ACP agent (`fixtures/fake-acp.js`) at `dir/name`: a script that
 * hands it `cfg` and starts it. What it was sent and said is appended to
 * `cfg.record`, a line each.
 */
export function fakeAcp(dir, name, cfg = {}) {
  const p = join(dir, name)
  writeFileSync(
    p,
    `#!${process.execPath}
process.env.FAKE_ACP_CFG = ${JSON.stringify(JSON.stringify(cfg))}
import(${JSON.stringify(pathToFileURL(FAKE_ACP).href)})
`,
  )
  chmodSync(p, 0o755)
  return p
}

export const records = (file) => {
  try {
    return readFileSync(file, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l))
  } catch {
    return []
  }
}

export const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

/**
 * A fake Tuff. `runs` are handed out by claim, one each; `handle(path,
 * body, calls)` may answer any call first with `{ status, body }`.
 */
export async function fakeTuff({ runs = [], handle = () => null, hold = 80 } = {}) {
  const calls = []
  const queue = [...runs]
  const server = createServer((req, res) => {
    let text = ''
    req.on('data', (d) => {
      text += d
    })
    req.on('end', async () => {
      const body = text ? JSON.parse(text) : null
      const call = { path: req.url, body, auth: req.headers.authorization, at: Date.now() }
      calls.push(call)
      const send = (status, json, headers = {}) => {
        res.writeHead(status, { 'content-type': 'application/json', ...headers })
        res.end(json === undefined ? '' : JSON.stringify(json))
      }
      if (call.auth !== `Bearer ${TOKEN}`) return send(401, { error: 'unauthorized' })
      const custom = await handle(req.url, body, calls)
      if (custom) return send(custom.status, custom.body, custom.headers)
      if (req.url === '/api/runner/hello') return send(200, { stop: [] })
      if (req.url === '/api/runner/bye') return send(200, { ok: true })
      if (req.url === '/api/runner/claim') {
        const run = queue.shift()
        if (run) return send(200, { run })
        await new Promise((r) => setTimeout(r, hold))
        res.writeHead(204)
        return res.end()
      }
      if (/\/steps$/.test(req.url)) return send(200, { ok: true, stop: false })
      if (/\/finish$/.test(req.url)) return send(200, { ok: true })
      send(404, { error: 'not_found' })
    })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${server.address().port}`
  return {
    url,
    calls,
    queue,
    of: (re) => calls.filter((c) => (typeof re === 'string' ? c.path === re : re.test(c.path))),
    close: () =>
      new Promise((r) => {
        server.closeAllConnections?.()
        server.close(r)
      }),
  }
}

export async function until(pred, ms = 5000, what = 'condition') {
  const end = Date.now() + ms
  while (Date.now() < end) {
    if (await pred()) return
    await new Promise((r) => setTimeout(r, 15))
  }
  throw new Error(`timed out waiting for ${what}`)
}

export const RUN_ID = '0b9d5f3e-6f2a-4c3b-9d7e-2a1b3c4d5e6f'
export const SESSION = '7f9f9a2e-1b3c-4c7a-9b0e-1234567890ab'

export const aRun = (over = {}) => ({
  id: RUN_ID,
  reason: 'assigned',
  object_type: 'task',
  object_id: '11111111-2222-4333-8444-555555555555',
  handle: 'ACM-41',
  title: 'Fix the login',
  by_name: 'Anna',
  link: null,
  path: '/acme/web/tasks/41',
  session_id: null,
  ...over,
})

/** A runner against `tuff`, with a stub CLI at `cliPath`. */
export function runnerFor(tuff, { cli = 'claude', cliPath, dir = tmp(), settings = {}, env = {}, timings = {}, deps = {} } = {}) {
  const log = []
  const s = {
    file: join(dir, 'runner.json'),
    server: tuff.url,
    token: TOKEN,
    cli,
    dir,
    max: 1,
    preset: 'careful',
    send_output: false,
    claude_path: cli === 'claude' ? cliPath : null,
    codex_path: cli === 'codex' ? cliPath : null,
    agy_path: cli === 'agy' ? cliPath : null,
    grok_path: cli === 'grok' ? cliPath : null,
    cursor_path: cli === 'cursor' ? cliPath : null,
    opencode_path: cli === 'opencode' ? cliPath : null,

    experimental_cursor: cli === 'cursor',
    ...settings,
  }
  const runner = createRunner(s, {
    version: '0.1.0-test',
    machine: 'test-mac',
    log: (l) => log.push(l),
    /* A home of its own, so the person's real Claude Code and Codex
       configs are never what a test reads. */
    env: {
      ...process.env,
      HOME: tmp(),
      CLAUDE_CONFIG_DIR: '',
      CODEX_HOME: '',
      XDG_CONFIG_HOME: '',
      TUFF_TOKEN: TOKEN,
      TUFF_RUNNER_NO_SYSTEM_DIRS: '1',
      SHELL: '',
      ...env,
    },
    timings: { ...FAST, ...timings },
    shell: async () => null,
    tmpRoot: tmp(),
    ...deps,
  })
  return { runner, log, settings: s }
}
