/*
 * A fake ACP agent for the runner's tests: JSON-RPC 2.0 over stdio, one
 * message a line, as Grok Build 1.0.92 was seen speaking it. What it does
 * is in `FAKE_ACP_CFG` (JSON), set by the small script `fakeAcp` in
 * `helpers.js` writes in front of it:
 *
 *   version   what `--version` prints
 *   record    a file every message in and out is appended to, with argv
 *   http      whether it takes an MCP server over HTTP (true)
 *   resume    it offers `session/resume`; load: it offers `session/load`
 *   replay    updates `session/load` sends before it answers
 *   auth      `session/new` is refused (-32000) until `authenticate`
 *   hangInit  never answers `initialize`
 *   newError  `session/new` answers this error
 *   session   the session id it gives
 *   options   the permission options it offers (default: Grok Build's)
 *   open      more of `session/new`'s answer (configOptions, models)
 *   mcp       the MCP report sent once `session/new` is answered, before
 *             afterNew (default: as Grok Build reports the agent's own
 *             server alone — init_progress, server_status ready,
 *             mcp_initialized); false sends none
 *   afterNew  notifications sent once `session/new` is answered, in order:
 *             { notify, params }, or { sleep } ms between them
 *   turn      what it does on `session/prompt`, in order:
 *             { update } a `session/update`; { notify, params } any notification;
 *             { ask } a `session/request_permission` for this tool call, waited for;
 *             { sleep } ms; { exit } code, at once; { hang: true } never answers;
 *             { result } the answer (default `{ stopReason: 'end_turn' }`)
 */
import { appendFileSync } from 'node:fs'

const cfg = JSON.parse(process.env.FAKE_ACP_CFG ?? '{}')
if (process.argv[2] === '--version') {
  process.stdout.write(`${cfg.version ?? 'grok 1.0.92 (fake) [stable]'}\n`)
  process.exit(0)
}
if (process.argv[2] === 'models') {
  process.stdout.write(cfg.models ?? '')
  process.exit(0)
}

const record = (dir, m) => {
  if (cfg.record)
    appendFileSync(
      cfg.record,
      `${JSON.stringify({ dir, m, argv: process.argv.slice(2), pid: process.pid, cwd: process.cwd(), env: { tuff: process.env.TUFF_TOKEN ?? null, agent: process.env.TUFF_AGENT_TOKEN ?? null, claudeMcps: process.env.GROK_CLAUDE_MCPS_ENABLED ?? null, own: Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(GROK|CURSOR|OPENCODE)_/.test(k))) } })}\n`,
    )
}
const send = (m) => {
  record('out', m)
  process.stdout.write(`${JSON.stringify(m)}\n`)
}
let sid = cfg.session ?? '01a228df-c638-7211-9b7a-c439dacfd40b'
let next = 1000
const waiting = new Map()
let authed = false
let prompt = null

const ask = (method, params) =>
  new Promise((resolve) => {
    const id = next++
    waiting.set(id, resolve)
    send({ jsonrpc: '2.0', id, method, params })
  })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const update = (u) => send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: sid, update: u } })

/* As Grok Build reports connecting the agent's own server alone. */
const MCP_OK = [
  { notify: '_x.ai/mcp/init_progress', params: { total: 1, connected: 0 } },
  { notify: '_x.ai/mcp/server_status', params: { name: 'tuff_agent', status: 'ready' } },
  { notify: '_x.ai/mcp_initialized', params: { mcpToolCount: 1 } },
]

const GROK_OPTIONS = [
  { optionId: 'always-allow', name: 'always allow', kind: 'allow_always' },
  { optionId: 'allow-once', name: 'allow once', kind: 'allow_once' },
  { optionId: 'reject-once', name: 'reject once', kind: 'reject_once' },
]

async function turn(id) {
  prompt = id
  for (const a of cfg.turn ?? []) {
    if (prompt === null) return
    if (a.update) update(a.update)
    else if (a.notify) send({ jsonrpc: '2.0', method: a.notify, params: a.params ?? {} })
    else if (a.ask)
      await ask('session/request_permission', { sessionId: sid, toolCall: a.ask, options: a.options ?? cfg.options ?? GROK_OPTIONS })
    else if (a.sleep) await sleep(a.sleep)
    else if (a.exit !== undefined) process.exit(a.exit)
    else if (a.hang) return
    else if (a.result) {
      prompt = null
      return send({ jsonrpc: '2.0', id, result: a.result })
    }
  }
  if (prompt === null) return
  prompt = null
  send({ jsonrpc: '2.0', id, result: { stopReason: 'end_turn' } })
}

function mcpReport() {
  for (const a of cfg.mcp === false ? [] : (cfg.mcp ?? MCP_OK))
    send({ jsonrpc: '2.0', method: a.notify, params: { sessionId: sid, ...(a.params ?? {}) } })
}

async function onRequest(m) {
  const reply = (result) => send({ jsonrpc: '2.0', id: m.id, result })
  const error = (code, message) => send({ jsonrpc: '2.0', id: m.id, error: { code, message } })
  switch (m.method) {
    case 'initialize':
      if (cfg.hangInit) return
      return reply({
        protocolVersion: 1,
        agentCapabilities: {
          loadSession: cfg.load === true,
          mcpCapabilities: { http: cfg.http !== false, sse: true },
          sessionCapabilities: cfg.resume ? { resume: {} } : {},
        },
        authMethods: [
          { id: 'cached_token', name: 'cached_token' },
          { id: 'grok.com', name: 'Grok' },
        ],
      })
    case 'authenticate':
      authed = true
      return reply({})
    case 'session/new':
      if (cfg.newError) return error(cfg.newError.code, cfg.newError.message)
      if (cfg.auth && !authed) return error(-32000, 'Authentication required')
      reply({ sessionId: sid, ...(cfg.open ?? {}) })
      mcpReport()
      for (const a of cfg.afterNew ?? []) {
        if (a.sleep) await sleep(a.sleep)
        else send({ jsonrpc: '2.0', method: a.notify, params: { sessionId: sid, ...(a.params ?? {}) } })
      }
      return
    case 'session/resume':
      sid = m.params.sessionId
      reply({})
      return mcpReport()
    case 'session/load':
      sid = m.params.sessionId
      for (const u of cfg.replay ?? []) update(u)
      reply({})
      return mcpReport()
    case 'session/set_config_option':
    case 'session/set_model':
      return reply({ configOptions: [] })
    case 'session/prompt':
      return turn(m.id)
    default:
      return error(-32601, 'Method not found')
  }
}

let buf = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (d) => {
  buf += d
  let i
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i)
    buf = buf.slice(i + 1)
    if (!line.trim()) continue
    const m = JSON.parse(line)
    record('in', m)
    if (m.method && m.id !== undefined) onRequest(m)
    else if (m.method === 'session/cancel') {
      if (prompt !== null) {
        const id = prompt
        prompt = null
        send({ jsonrpc: '2.0', id, result: { stopReason: 'cancelled' } })
      }
    } else if (!m.method && waiting.has(m.id)) {
      const w = waiting.get(m.id)
      waiting.delete(m.id)
      w(m.result ?? m.error)
    }
  }
})
process.stdin.on('end', () => process.exit(0))
