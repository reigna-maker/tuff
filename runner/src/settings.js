/**
 * Settings: `~/.config/tuff/runner.json`, then the environment's
 * `TUFF_TOKEN`, then flags, each over the one before. Nothing the server
 * sends is read here: the preset, the folder, the CLI, its path and whether
 * output is sent are the machine's.
 *
 * Two of them are taken only from the file — `"preset": "trusted"` and
 * `"send_output": true` — never from a flag. Both widen what the agent may
 * do or what leaves the machine, and a command line is the thing people
 * copy from a page, a chat or a README without reading it to the end;
 * writing one line in a file is a decision somebody made on this machine.
 * `--preset careful` is a flag, since it can only narrow. `"isolate_mcp":
 * false` is file-only for the same reason.
 */
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { DEFAULT_SERVER, isLocalHost } from './basics.js'

export { DEFAULT_SERVER }

/** At most this many more folders for one agent, as the Mac app keeps. */
export const MAX_DIRS = 10

export const MAX_RUNS = 8

/** Each CLI's own copy, as the file names it: checked here and written by install, one list for both. */
export const PATH_KEYS = ['claude_path', 'codex_path', 'agy_path', 'grok_path', 'cursor_path', 'opencode_path']

export const configPath = (home = homedir()) => join(home, '.config', 'tuff', 'runner.json')

export const FLAGS = {
  server: { type: 'string' },
  token: { type: 'string' },
  cli: { type: 'string' },
  dir: { type: 'string' },
  max: { type: 'string' },
  preset: { type: 'string' },
  'claude-path': { type: 'string' },
  'codex-path': { type: 'string' },
  'agy-path': { type: 'string' },
  'grok-path': { type: 'string' },
  'cursor-path': { type: 'string' },
  'opencode-path': { type: 'string' },
  config: { type: 'string' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
}

export class SettingsError extends Error {}

export function parseFlags(args) {
  try {
    return parseArgs({ args, options: FLAGS, allowPositionals: true, strict: true })
  } catch (e) {
    throw new SettingsError(`${e.message}. See tuff-runner --help.`)
  }
}

const expand = (p, home) => (p === '~' ? home : p.startsWith('~/') ? join(home, p.slice(2)) : p)

export function readFile(path) {
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch (e) {
    if (e.code === 'ENOENT') return {}
    throw new SettingsError(`Could not read ${path}: ${e.message}`)
  }
  try {
    const v = JSON.parse(text)
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not an object')
    return v
  } catch (e) {
    throw new SettingsError(`${path} is not valid JSON (${e.message}).`)
  }
}

/**
 * Which settings file: `--config` from where the command was given, `~`
 * as home, else the default. Alone, so `uninstall` can find its service
 * without a token or anything else in the file.
 */
export const settingsFile = ({ values = {}, home = homedir(), cwd = process.cwd() } = {}) =>
  values.config ? resolve(cwd, expand(values.config, home)) : configPath(home)

/**
 * The settings a run uses, checked. `values` are the parsed flags; `cwd`
 * is where a folder that is not given defaults to.
 */
export function load({ values = {}, env = process.env, home = env.HOME || homedir(), cwd = process.cwd() } = {}) {
  const file = settingsFile({ values, home, cwd })
  const f = readFile(file)

  if (values.preset === 'trusted') {
    throw new SettingsError(`The trusted preset is taken only from the settings file. Add "preset": "trusted" to ${file} if you mean it.`)
  }

  const s = {
    file,
    server: values.server ?? f.server ?? DEFAULT_SERVER,
    token: values.token ?? env.TUFF_TOKEN ?? f.token ?? null,
    cli: values.cli ?? f.cli ?? 'claude',
    dir: values.dir ?? f.dir ?? cwd,
    /* As many at once as Tuff lets this agent take — its "How many at
       once", which the server holds its claims to — unless this machine
       says fewer. One at a time made a long conversation hold a task back. */
    max: values.max ?? f.max ?? MAX_RUNS,
    preset: values.preset ?? f.preset ?? 'careful',
    send_output: f.send_output === true,
    /* Under trusted a run loads no MCP server of the person's but the
       agent's own; `"isolate_mcp": false` in the file lets them back. Only
       the file can widen it, as with trusted itself. */
    isolate_mcp: f.isolate_mcp !== false,
    claude_path: values['claude-path'] ?? f.claude_path ?? null,
    codex_path: values['codex-path'] ?? f.codex_path ?? null,
    agy_path: values['agy-path'] ?? f.agy_path ?? null,
    grok_path: values['grok-path'] ?? f.grok_path ?? null,
    cursor_path: values['cursor-path'] ?? f.cursor_path ?? null,
    opencode_path: values['opencode-path'] ?? f.opencode_path ?? null,
    /* Antigravity runs from its direct launch (`agy -p`) for everybody
       from 0.5.0. Over ACP it is still only for somebody who has said
       `"acp"` in the settings file, never because the server asked: its
       isolation there was not tried live again.
       `true`, which turned on the direct launch before, means nothing now. */
    experimental_agy: f.experimental_agy === 'acp' ? 'acp' : false,
    /* Cursor was not seen in a live run ('s second review, L8): the
       runner starts it only for somebody who said so in the settings file. */
    experimental_cursor: f.experimental_cursor === true,
  }

  let url
  try {
    url = new URL(String(s.server))
  } catch {
    throw new SettingsError(`The server ${s.server} is not an address.`)
  }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLocalHost(url.hostname))) {
    throw new SettingsError(
      'The server must be https:// — http:// only for a server on this machine, since the token goes with every call.',
    )
  }
  s.server = url.origin

  if (typeof s.token !== 'string' || !s.token.trim()) {
    throw new SettingsError(`No token. Set TUFF_TOKEN, or put "token" in ${file}. The agent's page in Tuff gives it.`)
  }
  s.token = s.token.trim()

  if (!['claude', 'codex', 'agy', 'grok', 'cursor', 'opencode'].includes(s.cli))
    throw new SettingsError(`--cli is claude, codex, agy, grok, cursor or opencode, not ${s.cli}.`)
  if (s.preset !== 'careful' && s.preset !== 'trusted') throw new SettingsError(`The preset is careful or trusted, not ${s.preset}.`)

  const max = Number(s.max)
  if (!Number.isInteger(max) || max < 1 || max > MAX_RUNS) throw new SettingsError(`--max is a whole number from 1 to ${MAX_RUNS}.`)
  s.max = max

  s.dir = resolve(cwd, expand(String(s.dir), home))
  let isDir = false
  try {
    isDir = statSync(s.dir).isDirectory()
  } catch {}
  if (!isDir) throw new SettingsError(`The folder ${s.dir} does not exist.`)

  for (const k of PATH_KEYS) {
    if (s[k] === null) continue
    if (typeof s[k] !== 'string' || !isAbsolute(expand(s[k], home))) throw new SettingsError(`${k} must be an absolute path.`)
    s[k] = expand(s[k], home)
    /* Held to the rule a copy found on the path is (`cli.js`): a file any
       user could have replaced is not the person's to run. One that is not
       there yet is said as missing once the runner looks. */
    let real
    try {
      real = realpathSync(s[k])
    } catch {
      continue
    }
    for (const q of new Set([s[k], dirname(s[k]), real, dirname(real)])) {
      if (openToAll(q)) throw new SettingsError(`${k}: ${q} can be changed by any user on this machine. Use a copy only you can write to.`)
    }
  }
  return s
}

/* A folder every user on the machine may write to: anybody could put in it
   what the agent then reads as its own — the same test the CLI's own path
   is held to (`cli.js`). */
const openToAll = (p) => (statSync(p).mode & 0o002) !== 0

/**
 * The more folders an agent may work in, as the Mac app hands them over:
 * each an absolute path to a folder that exists — through a link, the real
 * one too — and that not every user on the machine can write to; not the
 * working folder itself, no two the same, and at most `MAX_DIRS`. Read
 * again before each run, since a folder can go between runs. `refused`
 * says which were left out and why, for the terminal.
 */
export function checkDirs(list, { dir } = {}) {
  const ok = []
  const refused = []
  if (!Array.isArray(list)) return { ok, refused }
  let main = dir
  try {
    if (dir) main = realpathSync(dir)
  } catch {}
  for (const d of list) {
    if (ok.length >= MAX_DIRS) break
    if (typeof d !== 'string' || !isAbsolute(d) || d.length > 4096 || /[\0\n\r]/.test(d)) {
      refused.push({ dir: String(d).slice(0, 200), why: 'not an absolute path' })
      continue
    }
    try {
      const real = realpathSync(d)
      if (!statSync(real).isDirectory()) {
        refused.push({ dir: d, why: 'not a folder' })
        continue
      }
      if (openToAll(d) || openToAll(real)) {
        refused.push({ dir: d, why: 'anybody on this machine can write to it' })
        continue
      }
      if (real === main || ok.includes(real)) continue
      ok.push(real)
    } catch {
      refused.push({ dir: d, why: 'it does not exist' })
    }
  }
  return { ok, refused }
}
