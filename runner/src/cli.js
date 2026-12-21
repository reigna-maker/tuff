/**
 * Finding the CLI. The known names are looked up on `PATH`. A runner
 * started as a service does not see the `PATH` a person's shell sets up
 * (nvm, fnm, volta, `~/.local/bin`), so for a name not found there it asks
 * the person's login shell once and keeps the answer half an hour. A path
 * in the settings wins over both. Then `--version`, compared with the
 * oldest that works; every copy found is reported, with the one taken.
 */
import { execFile } from 'node:child_process'
import { constants } from 'node:fs'
import { access, realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, delimiter, dirname, isAbsolute, join } from 'node:path'
import { TRIAL_CLIS } from './fields.js'

/**
 * The oldest Claude Code that works with the current models. Older ones
 * fail on a task with `claude_code_version_too_old` — which is how a
 * machine with three copies of `claude` on it failed every run when
 * another runner took the oldest. Keep this current: raise it when
 * Anthropic retires a version, and the agent's page says to update rather
 * than a task failing. Set in November 2026, when 2.1.332 was the newest.
 */
export const CLAUDE_MIN = '2.1.300'

/**
 * The oldest Antigravity a run is given to: the one its way of keeping
 * the person's Tuff out was tried against live — a deny rule in
 * `--settings` holding under `--dangerously-skip-permissions`, over a
 * saved "always allow" and in a subagent; a workspace folder's
 * `.agents/mcp_config.json` read from an `--add-dir` folder; the run's
 * folder closed to its file tools. Deny rules were ignored for some MCP
 * tools before 1.5.8, and 1.5.18 was tried on less.
 */
export const AGY_MIN = '1.5.21'

/**
 * The oldest Grok Build a run is given to: the one its ACP was tried
 * against live — `mcpServers` in `session/new` honoured, and a permission
 * asked before every MCP tool (`acp.js`).
 */
export const GROK_MIN = '1.0.92'

/** Codex, Cursor and OpenCode state no oldest that works, so there is none to hold them to. */
export const MINIMUM = { claude: CLAUDE_MIN, codex: null, agy: AGY_MIN, grok: GROK_MIN, cursor: null, opencode: null }

export const NAMES = ['claude', 'codex', 'agy', 'grok', 'cursor', 'opencode']

/**
 * The CLIs a person is offered on the agent's page (`RUNNER_CLIS_OFFERED`
 * in the shared schema): while one of these is not here, or too old, the
 * runner looks again every minute, so one installed meanwhile is offered
 * without a restart. Cursor is opted into in the settings file, and is not
 * waited for.
 */
export const LOOKED_FOR = ['claude', 'codex', 'grok', 'agy', 'opencode']

/**
 * The file names each CLI goes by, when not its own name. Cursor's CLI is
 * `cursor-agent`, with `agent` beside it — and Grok Build installs a link
 * called `agent` to itself, so an `agent` is Cursor only when it proves it
 * (`isCursor`).
 */
export const BINARIES = { cursor: ['cursor-agent', 'agent'] }
const binaries = (name) => BINARIES[name] ?? [name]

/**
 * Whether a program found as Cursor's is Cursor, from where it really is
 * and what `--version` printed: never one that says grok or lives in Grok
 * Build's folder; one that is really `cursor-agent`, or says a version the
 * way Cursor's does (`2026.11.20-1a2b3c4`), is.
 */
export function isCursor(real, text) {
  const t = typeof text === 'string' ? text : ''
  if (/grok/i.test(t)) return false
  if (typeof real !== 'string') return false
  if (basename(real) === 'grok' || /[/\\]\.grok[/\\]/.test(real)) return false
  if (basename(real) === 'cursor-agent' || /[/\\]cursor-agent[/\\]/.test(real)) return true
  return /^\s*\d{4}\.\d{1,2}\.\d{1,2}-[0-9a-f]{6,}/m.test(t)
}

/* Where the installers put them, for a service whose PATH has none of it. */
const WELL_KNOWN = (home, env = {}) => [
  join(home, '.local', 'bin'),
  /* Antigravity's installer: `agy install` puts it on the shell's PATH from here. */
  join(home, '.gemini', 'bin'),
  /* Grok Build's installer. */
  join(home, '.grok', 'bin'),
  /* OpenCode's installer (`curl -fsSL https://opencode.ai/install | bash`). */
  join(home, '.opencode', 'bin'),
  join(home, '.claude', 'local'),
  join(home, '.npm-global', 'bin'),
  join(home, '.bun', 'bin'),
  join(home, '.volta', 'bin'),
  /* The machine's own, which a test of a made-up HOME and PATH says to
     leave out — or whatever the machine running the tests has installed
     there is found. */
  ...(env.TUFF_RUNNER_NO_SYSTEM_DIRS === '1' ? [] : ['/opt/homebrew/bin', '/usr/local/bin']),
]

/** `1.2.3` → [1, 2, 3], from the first such run in the text. */
export function parseVersion(text) {
  const m = typeof text === 'string' ? text.match(/(\d+)\.(\d+)\.(\d+)/) : null
  return m ? `${Number(m[1])}.${Number(m[2])}.${Number(m[3])}` : null
}

export function compareVersions(a, b) {
  const x = a.split('.').map(Number)
  const y = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1
  return 0
}

/**
 * The CLIs whose isolation hangs on the version: one that says no version
 * it can be held to is taken for too old, since which it is cannot be
 * known. Claude Code's oldest is about the models, not keeping Tuff out,
 * and a `--version` that timed out is not a reason to stop its runs.
 */
const NEEDS_VERSION = ['agy']
export const isOutdated = (name, version) =>
  Boolean(MINIMUM[name] && (version ? compareVersions(version, MINIMUM[name]) < 0 : NEEDS_VERSION.includes(name)))

/* Writable by anybody: a file anyone could have replaced, in a folder
   anyone could have put it in. */
const openToAll = async (p) => {
  try {
    return ((await stat(p)).mode & 0o002) !== 0
  } catch {
    return true
  }
}

/**
 * Whether `p` is a program the runner may start: a file it can execute,
 * and neither it, its folder, nor — through a link — the real file or the
 * real file's folder writable by every user on the machine. A copy in
 * `/tmp`, or in a folder somebody left open, could be anybody's.
 */
/**
 * Whether a file that is there could be anybody's: it, its folder, or —
 * through a link — the real file or the real file's folder writable by
 * every user. False for a file that is not there, which is said as
 * missing instead.
 */
export async function openPath(p) {
  try {
    await stat(p)
    const real = await realpath(p)
    for (const q of new Set([p, dirname(p), real, dirname(real)])) if (await openToAll(q)) return true
    return false
  } catch {
    return false
  }
}

async function executable(p) {
  try {
    const s = await stat(p)
    if (!s.isFile()) return false
    await access(p, constants.X_OK)
    const real = await realpath(p)
    for (const q of new Set([p, dirname(p), real, dirname(real)])) if (await openToAll(q)) return false
    return true
  } catch {
    return false
  }
}

/**
 * Every copy of `name` in these folders, in their order — `which -a`. A
 * folder that is not an absolute path is skipped: `.` or an empty entry in
 * `PATH` means whatever folder the runner was started in, which is the
 * agent's working folder — a file the agent itself could write.
 */
export async function whichAll(name, dirs) {
  const out = []
  for (const dir of dirs) {
    if (!dir || !isAbsolute(dir)) continue
    const p = join(dir, name)
    if (!out.includes(p) && (await executable(p))) out.push(p)
  }
  return out
}

/**
 * Ask the person's login shell for its `PATH` and for where it finds each
 * name — an alias included, which is how the old local install of Claude
 * Code was reached. The output is fenced with markers, because an
 * interactive shell prints whatever its rc files print.
 */
export function askLoginShell({ env = process.env, timeoutMs = 8000 } = {}) {
  const shell = env.SHELL
  if (!shell || !shell.startsWith('/')) return Promise.resolve(null)
  const script = `echo __TUFF_ENV__; env; echo __TUFF_CMD__; ${NAMES.flatMap(binaries)
    .map((n) => `command -v ${n}`)
    .join('; ')}; echo __TUFF_END__`
  return new Promise((resolve) => {
    /* A spawn can throw rather than call back — a binary the system will
       not load does — and a throw here was the probe's unhandled end. */
    try {
      execFile(shell, ['-l', '-i', '-c', script], { timeout: timeoutMs, env, maxBuffer: 1 << 20 }, (_err, stdout) => {
        resolve(parseShell(String(stdout ?? '')))
      })
    } catch {
      resolve(null)
    }
  })
}

export function parseShell(out) {
  const envAt = out.indexOf('__TUFF_ENV__')
  const cmdAt = out.indexOf('__TUFF_CMD__')
  if (envAt < 0 || cmdAt < envAt) return null
  const endAt = out.indexOf('__TUFF_END__', cmdAt)
  const envPart = out.slice(envAt, cmdAt).split('\n')
  const cmdPart = out.slice(cmdAt, endAt < 0 ? undefined : endAt).split('\n')
  const pathLine = envPart.find((l) => l.startsWith('PATH='))
  const found = []
  for (const raw of cmdPart) {
    const l = raw.trim()
    if (l.startsWith('/')) found.push(l)
    else {
      /* `alias claude=/Users/x/.claude/local/claude` (zsh) or
         `alias claude='~/.claude/local/claude'` (bash). */
      const m = l.match(/^alias [\w-]+=['"]?([^'"\s]+)['"]?$/)
      if (m) found.push(m[1].replace(/^~(?=\/)/, homedir()))
    }
  }
  return { path: pathLine ? pathLine.slice(5) : '', found }
}

/**
 * The login shell's answer, kept half an hour, and asked again when PATH,
 * SHELL or HOME change — or after `clear()`, which a search the person
 * asked for makes (the Mac app's window coming back, `runner.recheck`):
 * an installer that just put a folder on the shell's PATH is seen at
 * once rather than in half an hour.
 */
export function shellCache({ ask = askLoginShell, ttlMs = 30 * 60 * 1000, now = () => Date.now() } = {}) {
  let kept = null
  const cached = async (env = process.env) => {
    const key = `${env.PATH}\n${env.SHELL}\n${env.HOME}`
    if (kept && kept.key === key && now() - kept.at < ttlMs) return kept.answer
    const answer = await ask({ env })
    kept = { key, at: now(), answer }
    return answer
  }
  cached.clear = () => {
    kept = null
  }
  return cached
}

/**
 * The PATH a CLI is started with: its own folder first, then the login
 * shell's PATH, then the runner's. Codex is a Node script (`#!/usr/bin/env
 * node`), and the Mac app, started from the Dock, has a PATH of
 * `/usr/bin:/bin:/usr/sbin:/sbin` with no `node` on it — so Codex said no
 * version there, and a run would have died on `env: node: No such file`.
 * Node installed beside it (Homebrew, nvm, npm's global bin) is found
 * by the first; anything else the person's shell reaches, by the second.
 */
export function pathFor(cliPath, env = process.env, shellPath = '') {
  const parts = [cliPath ? dirname(cliPath) : '', ...String(shellPath ?? '').split(delimiter), ...String(env.PATH ?? '').split(delimiter)]
  return [...new Set(parts.filter((p) => p && isAbsolute(p)))].join(delimiter)
}

/** The version `--version` said; null when it said none; false when the program would not start at all (`versionText`). */
export function versionOf(path, { timeoutMs = 10000, env } = {}) {
  return versionText(path, { timeoutMs, env }).then((t) => (t === null || t === false ? t : parseVersion(t)))
}

/**
 * Whether a `--version` that failed failed to start: the spawn refused —
 * a system error's name for a code (`EACCES`, `ENOEXEC`, "Unknown system
 * error -88") rather than an exit status — or the system killed it before
 * it said anything (a signature macOS will not run is killed on exec),
 * where a timeout is our own kill and says `killed`.
 */
export const wontStart = (err) => Boolean(err && (typeof err.code === 'string' || (err.signal && !err.killed)))

/**
 * What `--version` printed, whole; null when it printed nothing; false
 * when the program is there and would not start, Antigravity's
 * self-update cut off halfway, which the installer then refuses to
 * replace, so the page has to say "installed but won't start" rather
 * than "how to install".
 */
export function versionText(path, { timeoutMs = 10000, env } = {}) {
  return new Promise((resolve) => {
    /* A copy the system will not load — a self-update left half-signed,
       a Mach-O cut short — makes the spawn throw (`-88`) rather than call
       back. Uncaught, it ended the probe and every run with it. */
    try {
      execFile(path, ['--version'], { timeout: timeoutMs, ...(env ? { env } : {}) }, (err, stdout, stderr) => {
        resolve(err && !stdout ? (wontStart(err) ? false : null) : `${stdout}\n${stderr}`)
      })
    } catch {
      resolve(false)
    }
  })
}

/**
 * One CLI: every copy found, with its version, and the one taken. A path
 * in the settings is taken whatever its version, unless any user on the
 * machine could have changed it (`openPath`). Otherwise the first on the
 * path, as the shell would — unless it is too old (or says no version),
 * and then the newest that is not. Taking the newest outright let any copy
 * that printed 99.0.0 win over the one the person's shell runs.
 */
export async function findCli(name, { env = process.env, explicit = null, shell, version = versionOf, text = versionText } = {}) {
  const home = env.HOME || homedir()
  let paths = []
  const files = binaries(name)
  const lookIn = async (dirs) => {
    const out = []
    for (const f of files) for (const p of await whichAll(f, dirs)) if (!out.includes(p)) out.push(p)
    return out
  }
  let shellPath = ''
  /* A path in the settings is held to the rule a copy on the path is: one
     any user could have replaced is never started, said as such. */
  if (explicit && (await openPath(explicit)))
    return { name, path: explicit, version: null, outdated: false, others: [], missing: true, open: true }
  if (explicit) paths.push(explicit)
  else {
    paths = await lookIn((env.PATH ?? '').split(delimiter))
    if (!paths.length && shell) {
      const answer = await shell(env)
      shellPath = answer?.path ?? ''
      if (answer) {
        for (const p of answer.found)
          if (files.some((f) => p.endsWith(`/${f}`)) && !paths.includes(p) && (await executable(p))) paths.push(p)
        for (const p of await lookIn(answer.path.split(delimiter))) if (!paths.includes(p)) paths.push(p)
      }
    }
    if (!paths.length) paths = await lookIn(WELL_KNOWN(home, env))
  }
  /* The same program reached by two names — a symlink and its target —
     is one copy. */
  const copies = []
  const real = new Set()
  for (const p of paths) {
    let r = p
    try {
      r = await realpath(p)
    } catch {
      if (explicit) return { name, path: p, version: null, outdated: false, others: [], missing: true }
      continue
    }
    if (real.has(r)) continue
    real.add(r)
    const runEnv = { env: { ...env, PATH: pathFor(p, env, shellPath) } }
    let v
    if (name === 'cursor') {
      /* Grok Build's `agent` is never taken for Cursor, a path in the settings included. */
      const said = await text(p, runEnv)
      /* One that will not start proves itself by where it is alone. */
      if (!isCursor(r, said === false ? '' : said)) {
        if (explicit) return { name, path: p, version: null, outdated: false, others: [], missing: true, notCursor: true }
        continue
      }
      v = said === false ? false : parseVersion(said)
    } else v = await version(p, runEnv)
    /* There, and the system will not start it: said as such, never as
       missing, and taken for no run — too old, as one with no version is,
       so the runner keeps looking every minute and takes it once it starts. */
    if (v === false) copies.push({ path: p, version: null, outdated: true, broken: true })
    else copies.push({ path: p, version: v, outdated: isOutdated(name, v) })
  }
  if (!copies.length) return null
  let taken = copies[0]
  if (!explicit && (!taken.version || taken.outdated)) {
    /* The newest, the first on the path among equals. */
    const newest = (list) => list.reduce((a, c) => (compareVersions(c.version, a.version) > 0 ? c : a))
    const good = copies.filter((c) => c.version && !c.outdated)
    const known = copies.filter((c) => c.version)
    if (good.length) taken = newest(good)
    else if (known.length) taken = newest(known)
  }
  return { name, ...taken, others: copies.filter((c) => c !== taken).map((c) => c.path), copies }
}

/** Every CLI the runner knows, as found here. */
export async function probe({ env = process.env, settings = {}, shell, version, text } = {}) {
  const out = {}
  for (const name of NAMES) {
    out[name] = await findCli(name, { env, explicit: settings[`${name}_path`] ?? null, shell, version, text })
  }
  return out
}

/** What the hello sends of what was found, with the models each offers when they are known (`models.js`). */
export const forHello = (found, models = {}) =>
  NAMES.map((n) => found[n])
    .filter((c) => c && !c.missing)
    .map((c) => ({
      name: c.name,
      version: c.version,
      path: c.path,
      outdated: c.outdated,
      ...(c.broken ? { broken: true } : {}),
      others: c.others,
      ...(models[c.name]?.length ? { models: models[c.name] } : {}),
      /* It keeps a no-change mode the runner starts a trial in, and it starts: Try run is offered for it. */
      ...(TRIAL_CLIS.includes(c.name) && !c.outdated && !c.broken ? { trial: true } : {}),
    }))
