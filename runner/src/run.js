/**
 * One run: a fresh process of the CLI in the configured folder, its stream
 * read into steps and sent about once a second, and its end reported once.
 * Stop is SIGTERM to the process and everything it started, then SIGKILL
 * after five seconds.
 */
import { execFileSync, spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import {
  chmodSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  watch,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import {
  aliasesOf,
  allowedKinds,
  configFilesOf,
  gitLock,
  gitTooOld,
  gitVersionOf,
  lockArgVars,
  opensOf,
  pushRewrites,
  repoOf,
  unheldOf,
} from './approvals.js'
import {
  ACP_CLIS,
  acpArgv,
  acpEnv,
  acpIsolation,
  AUTO_ALLOWED,
  driveAcp,
  grokPreflight,
  isAcp,
  LINE_MAX,
  NEEDS_TRUSTED,
  NEEDS_TRUSTED_SAID,
  needsTrusted,
  opencodePreflight,
  PROTECTED_DIRS,
  PROTECTED_FILES,
} from './acp.js'
import {
  agentOf,
  answerOf,
  argv,
  cliSession,
  flat,
  followUp,
  waitingOf,
  isUuid,
  label,
  MCP_NAME,
  mcpUrl,
  prompt,
  RUNS_CLIS,
  TOKEN_ENV,
  TRIAL_CLIS,
  trialOf,
  trialToken,
  userLine,
} from './fields.js'
import { agyFingerprint, agyIsolation, agySettings, bothSpellings, DOT_DIRS, isolation, realAndGiven } from './mcp.js'
import { contentKey, hold, stillHeld } from './held.js'
import { runRoom, tuffProxy } from './proxy.js'
import { PROGRAM_ENV, SOCKET_ENV } from './upload.js'
import { checkDirs } from './settings.js'
import { reader, TOO_OLD } from './stream.js'

export const PRODUCT = {
  claude: 'Claude Code',
  codex: 'Codex',
  agy: 'Antigravity',
  gemini: 'Gemini CLI',
  grok: 'Grok Build',
  cursor: 'Cursor',
  opencode: 'OpenCode',
}

export const minutes = (ms) => (ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))} s` : `${Math.round(ms / 60000)} min`)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * What the CLI is started with: this environment, less the runner's own
 * token and any agent token it inherited — plus, for Codex, the agent's
 * token under the name its MCP config reads it from. It is set on the
 * child alone; the runner's own environment is never changed.
 *
 * Claude Code also loads the connectors of the claude.ai account it is
 * signed in with, and a Tuff connector there is Tuff signed in as the
 * person. `ENABLE_CLAUDEAI_MCP_SERVERS=false` turns them all off for the
 * run — the switch Claude Code reads for that, and sets itself on the
 * processes it sandboxes; the local config cannot say which connector is
 * Tuff, so none comes.
 *
 * Antigravity is given neither: its MCP config cannot read a header from
 * the environment (tried in 1.5.18: `${VAR}` reaches the server as
 * written), so its token stays in the runner, which forwards (`proxy.js`), and nothing of
 * Tuff's is in its environment.
 *
 * Every CLI is given the run's id as `TUFF_RUN_ID`: Tuff's plugin for
 * Claude Code and Codex, when the person installed it, runs hooks after
 * every tool that send the steps of a session started by hand
 * (`hook.js`), and a hook that sees the
 * variable exits at once — the runner already sends this run's steps, and
 * they would arrive twice. One inherited from wherever the runner was
 * started is dropped, so it names this run and no other.
 *
 * And the run's upload, when it has one (`runRoom`): `TUFF_UPLOAD`, the
 * program that puts a file from the disk into Tuff through the run's
 * socket — the token stays in the runner. An
 * inherited one is dropped as the run's id is: it would name another
 * run's; and so is `TUFF_UPLOAD_SOCKET`, which a runner before 0.7.1 set.
 */
export function childEnv(env, cli, token, { preset = 'careful', more = [], allowed = [], runId, upload = null } = {}) {
  const { TUFF_TOKEN, [TOKEN_ENV]: inherited, TUFF_RUN_ID: outer, [PROGRAM_ENV]: p, [SOCKET_ENV]: s, ...kept } = env
  const own = upload?.program ? { [PROGRAM_ENV]: upload.program } : {}
  const rest = { ...kept, ...(typeof runId === 'string' && runId ? { TUFF_RUN_ID: runId } : {}), ...own }
  /* Every CLI, git's lock on pushing unless a person approved one for
     this run (`approvals.js`). */
  if (cli === 'codex') return gitLock({ ...rest, [TOKEN_ENV]: token }, allowed)
  if (cli === 'agy') return gitLock(rest, allowed)
  /* Over ACP the agent's token goes down the pipe in `session/new`. */
  if (ACP_CLIS.includes(cli)) return gitLock(acpEnv(cli, rest, { preset, more }), allowed)
  return gitLock({ ...rest, ENABLE_CLAUDEAI_MCP_SERVERS: 'false' }, allowed)
}

/* The folders holding a run's MCP config, while it runs. Each is removed
   when its run ends; whatever a crash leaves is removed as the runner
   exits, on any path that lets it, and what a hard exit leaves is swept at
   the next start (`sweepStale`). */
const configs = new Set()
process.on('exit', () => {
  for (const dir of configs) rmSync(dir, { recursive: true, force: true })
})

export const PREFIX = 'tuff-runner-'

/** The step a run ends with when its guard's folder changed under it (`guardTampered`). */
export const GUARD_TAMPERED =
  'Stopped: the guard of this run was tampered with. The folders of its guard and its upload changed while the run went, so the run was ended at once.'

/* The step a run ends on when the Mac app's settings for the agent changed
   and the runner could not wait for it to finish (`shutdown(step)`). */
export const SETTINGS_CHANGED = 'Stopped: the agent settings changed'

/** As many of a run's processes as are looked for and ended. */
export const TREE_MOST = 1024

/**
 * Every process started from `pid`, children first found first, from
 * `ps -A -o pid=,ppid=` (`table`), at most `TREE_MOST`. A tool's process
 * that put itself in a session or group of its own is in no process group
 * of the run's, but is still a descendant.
 */
export function descendants(pid, table) {
  const kids = new Map()
  for (const line of String(table).split('\n')) {
    const m = line.trim().match(/^(\d+)\s+(\d+)$/)
    if (!m) continue
    const [c, p] = [Number(m[1]), Number(m[2])]
    if (!kids.has(p)) kids.set(p, [])
    kids.get(p).push(c)
  }
  const out = []
  const seen = new Set([pid])
  const queue = [pid]
  while (queue.length && out.length < TREE_MOST) {
    for (const c of kids.get(queue.shift()) ?? []) {
      if (seen.has(c) || out.length >= TREE_MOST) continue
      seen.add(c)
      out.push(c)
      queue.push(c)
    }
  }
  return out
}

/* The process table, as `descendants` reads it, or nothing when `ps` cannot be run. */
function processTable() {
  try {
    return execFileSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8', timeout: 2000, maxBuffer: 8 << 20 })
  } catch {
    return ''
  }
}

/**
 * SIGKILL to `pid`'s process group and to every process started from it,
 * found before any is ended: once the parent is gone, its children are
 * nobody's and can no longer be told apart. The group and what was found
 * are stopped (SIGSTOP) while the tree is read, then read again for what
 * was started in between.
 */
export function killTree(pid, { table = processTable, kill = process.kill.bind(process) } = {}) {
  if (!pid || process.platform === 'win32') return
  const send = (p, sig) => {
    try {
      kill(p, sig)
    } catch {}
  }
  /* Frozen first, so nothing writes, starts a process or is orphaned while the tree is read. */
  send(-pid, 'SIGSTOP')
  const all = new Set(descendants(pid, table()))
  for (const p of all) send(p, 'SIGSTOP')
  if (all.size) for (const p of descendants(pid, table())) all.add(p)
  send(-pid, 'SIGKILL')
  for (const p of all) send(p, 'SIGKILL')
}
const DAY = 24 * 60 * 60 * 1000

/** A folder and every folder above it. */
const upwardsOf = (d) => {
  const out = []
  for (let p = d; ; p = dirname(p)) {
    out.push(p)
    if (dirname(p) === p) return out
  }
}

/**
 * The run folders a runner killed outright left behind: `tuff-runner-*`
 * in the temporary directory, older than a day, that are folders (never a
 * link to one — `lstat`, not `stat`) owned by this user. A day leaves alone
 * whatever a runner still going on this machine is using. Removing one
 * removes links inside it, never what they point at.
 */
export function sweepStale({ root, now = Date.now(), uid = process.getuid?.() } = {}) {
  /* Where runs are made now, and the temporary directory, where a runner
     before 0.5.0 made them on Linux too. */
  if (root === undefined) {
    let own = null
    try {
      own = runRoot()
    } catch {}
    return [...new Set([own, tmpdir()].filter(Boolean))].reduce((n, r) => n + sweepStale({ root: r, now, uid }), 0)
  }
  let names
  try {
    names = readdirSync(root)
  } catch {
    return 0
  }
  let swept = 0
  for (const name of names) {
    if (!name.startsWith(PREFIX)) continue
    const dir = join(root, name)
    try {
      const st = lstatSync(dir)
      if (!st.isDirectory() || st.isSymbolicLink()) continue
      if (uid !== undefined && st.uid !== uid) continue
      if (now - st.mtimeMs < DAY) continue
      rmSync(dir, { recursive: true, force: true })
      swept++
    } catch {}
  }
  return swept
}

/**
 * Where a run's folder is made: a folder only this user can open. On
 * macOS the temporary directory is one already (`/var/folders/…/T`, per
 * user). On Linux it is `/tmp`, shared by every user, so the folder is
 * made in `$XDG_RUNTIME_DIR` — the user's own, mode 700, gone at sign-out
 * — or else in `~/.cache/tuff-runner`, made mode 700. A folder that is a
 * link, someone else's, or open to others is not used; with neither, the
 * run does not start rather than put its token in a shared place.
 */
export function runRoot({ platform = process.platform, env = process.env, home = env.HOME || homedir(), uid = process.getuid?.() } = {}) {
  if (platform !== 'linux') return tmpdir()
  const own = (d) => {
    try {
      const st = lstatSync(d)
      return st.isDirectory() && !st.isSymbolicLink() && (uid === undefined || st.uid === uid) && (st.mode & 0o077) === 0
    } catch {
      return false
    }
  }
  const xdg = env.XDG_RUNTIME_DIR
  if (typeof xdg === 'string' && xdg.startsWith('/') && own(xdg)) return xdg
  const cache = join(home, '.cache', 'tuff-runner')
  try {
    mkdirSync(cache, { recursive: true, mode: 0o700 })
    const st = lstatSync(cache)
    if (st.isDirectory() && !st.isSymbolicLink() && (uid === undefined || st.uid === uid)) chmodSync(cache, 0o700)
  } catch {}
  if (own(cache)) return cache
  throw new Error('no private folder for the run: $XDG_RUNTIME_DIR and ~/.cache/tuff-runner are not this user’s alone')
}

/**
 * Claude Code's MCP config for one run: the agent's Tuff, in a file only
 * this user can read, in a folder of its own. The token is written into
 * it: Claude Code documents `${VAR}` in `.mcp.json` and not in a file
 * given with `--mcp-config`, and a token that failed to expand would be a
 * run that cannot reach Tuff.
 */
export function writeMcpConfig(server, token, { root = runRoot() } = {}) {
  const dir = mkdtempSync(join(root, PREFIX))
  configs.add(dir)
  const file = join(dir, 'mcp.json')
  const config = { mcpServers: { [MCP_NAME]: { type: 'http', url: mcpUrl(server), headers: { Authorization: `Bearer ${token}` } } } }
  writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
  return {
    file,
    dir,
    remove() {
      rmSync(dir, { recursive: true, force: true })
      configs.delete(dir)
    },
  }
}

/**
 * Antigravity's folder for one run, private to this user:
 *
 *   tuff-runner-XXXXXX/                 0700
 *     workspace/.agents/mcp_config.json 0600  the agent's Tuff: an address on this machine
 *     settings.json                     0600  the run's permission rules
 *
 * `workspace` is given to the run as one more folder (`--add-dir`), and
 * Antigravity reads the MCP config of every workspace folder it has —
 * tried in 1.5.18, with a header that reached a stub server. The config
 * holds no token: `url` is the runner's own forwarder for this run
 * (`proxy.js`), which adds it. The folder is removed when the run ends —
 * done, failed or stopped — as the runner exits, and at the next start if
 * a hard exit left it (`sweepStale`). The agent's file tools may not read
 * or write anything in it, by deny rules on the whole folder, its path
 * spelled both ways on macOS (`/private/var`, `/var`; tried in 1.5.21). On
 * a disk that ignores letter case a path in other letters passes those
 * rules, which is why there is no token here to find.
 */
export function writeAgyRoom(url, settings, { root = runRoot() } = {}) {
  const dir = realpathSync(mkdtempSync(join(root, PREFIX)))
  configs.add(dir)
  try {
    const workspace = join(dir, 'workspace')
    mkdirSync(join(workspace, '.agents'), { recursive: true, mode: 0o700 })
    const config = { mcpServers: { [MCP_NAME]: { serverUrl: url } } }
    writeFileSync(join(workspace, '.agents', 'mcp_config.json'), `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
    const rules = settings?.permissions ?? { allow: [], ask: [], deny: [] }
    const own = {
      ...settings,
      permissions: {
        ...rules,
        deny: [...(rules.deny ?? []), ...bothSpellings(dir).flatMap((d) => [`read_file(${d}/)`, `write_file(${d}/)`])],
      },
    }
    const file = join(dir, 'settings.json')
    writeFileSync(file, `${JSON.stringify(own, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
    return {
      workspace,
      settings: file,
      remove() {
        rmSync(dir, { recursive: true, force: true })
        configs.delete(dir)
      },
    }
  } catch (e) {
    rmSync(dir, { recursive: true, force: true })
    configs.delete(dir)
    throw e
  }
}

/**
 * The short names a careful run of Antigravity may not write in any letter
 * case, on a disk that ignores case: what git, an agent or a shell starts
 * from next time. Every case of each is a rule — `.git` 8, `.mcp.json` 128,
 * about 490 in all for one spelling of a folder.
 */
export const CASED = [
  { name: '.git', dir: true },
  { name: '.claude', dir: true },
  { name: '.agents', dir: true },
  { name: '_agents', dir: true },
  { name: '.gemini', dir: true },
  { name: '.vscode', dir: true },
  { name: '.envrc', dir: false },
  { name: '.mcp.json', dir: false },
]

/** Every letter case of a name: `.git` → `.git`, `.giT`, … `.GIT`. */
export function everyCase(name) {
  let out = ['']
  for (const ch of name) {
    const lo = ch.toLowerCase()
    const up = ch.toUpperCase()
    out = lo === up ? out.map((s) => s + ch) : out.flatMap((s) => [s + lo, s + up])
  }
  return out
}

/**
 * Whether a folder's disk ignores letter case: its own name in other
 * letters is the same folder. A name with no letter in it is asked of the
 * platform — macOS's and Windows's disks ignore case unless made otherwise.
 */
export function caseless(dir, platform = process.platform) {
  const name = basename(dir)
  const other = name.replace(/[a-zA-Z]/g, (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()))
  if (other === name) return platform === 'darwin' || platform === 'win32'
  try {
    const a = statSync(dir)
    const b = statSync(join(dirname(dir), other))
    return a.ino === b.ino && a.dev === b.dev
  } catch {
    return false
  }
}

/* What the run's own customisation folder may hold, watched while it goes: the runner writes its config once and nothing else. */
const ROOM_FILES = ['mcp_config.json', 'hooks.json', 'plugins', 'plugins.json', 'agents', 'settings.json', 'skills', 'rules']

/**
 * Careful's guard: what runs things by itself, in each working folder —
 * fingerprinted before a run of Antigravity, looked at as it goes and
 * after. Written in any letter case on a disk that ignores it, it is the
 * same file, so a write the rules did not hold is seen here. Only what
 * starts something with nobody asking (the final review, M-final-1), not
 * an editor's state, which editors rewrite all day:
 *
 * - git's: `.git/config` (`core.fsmonitor`, `core.hooksPath` run on the
 *   next `git status`), `.git/hooks/` and each hook, and the same for each
 *   submodule under `.git/modules/`; husky's `.husky/`;
 * - the agents': `.agents/` and `_agents/` whole (a server, a hook or a
 *   plugin there runs at once); Claude Code's a file of the hosted service and
 *   `settings.local.json` (hooks, a status line, a key helper — the local
 *   one too, which can hold hooks; its `permissions`, which Claude Code
 *   rewrites itself, are not compared, `contentKey`) and `.claude/hooks/`;
 *   Gemini CLI's `.gemini/settings.json` and `.gemini/extensions/`; Codex's
 *   `.codex/config.toml`; Cursor's `.cursor/mcp.json` and `hooks.json`;
 *   Grok Build's `.grok/config.toml` and `settings.json`; OpenCode's
 *   `.opencode/opencode.json(c)` and its plugins', agents' and tools'
 *   folders, and `opencode.json(c)`;
 * - the next install's, commit's or shell's: `.envrc`, `.npmrc`, `.yarnrc`,
 *   `.yarnrc.yml`, `.pnpmfile.cjs`, `.mcp.json`, `.pre-commit-config.yaml`,
 *   lefthook's files, mise's; VS Code's `.vscode/tasks.json` (a task can run
 *   when the folder opens) and a dev container's `devcontainer.json`.
 *
 * A folder holds at most 200 looked at.
 */
export function guardPaths(folders) {
  const out = []
  const within = (d) => {
    out.push(d)
    try {
      for (const e of readdirSync(d).slice(0, 200)) out.push(join(d, e))
    } catch {}
  }
  /* git's config and hooks — and the folder `core.hooksPath` points at, a
     tracked `.githooks/` say, which git runs in place of `hooks/`; a path
     not from `/` or `~` is from the working tree (`top`). */
  const git = (g, top) => {
    out.push(join(g, 'config'))
    within(join(g, 'hooks'))
    let text = ''
    try {
      text = readFileSync(join(g, 'config'), 'utf8')
    } catch {}
    for (const m of text.matchAll(/^\s*hookspath\s*=\s*"?([^"\n]+?)"?\s*$/gim)) {
      const p = m[1].trim()
      const home = process.env.HOME || homedir()
      within(isAbsolute(p) ? p : p === '~' || p.startsWith('~/') ? join(home, p.slice(1)) : join(top, p))
    }
  }
  for (const d of folders) {
    git(join(d, '.git'), d)
    try {
      for (const m of readdirSync(join(d, '.git', 'modules')).slice(0, 50)) git(join(d, '.git', 'modules', m), d)
    } catch {}
    within(join(d, '.husky'))
    for (const a of ['.agents', '_agents']) {
      within(join(d, a))
      within(join(d, a, 'plugins'))
    }
    out.push(join(d, '.claude', 'settings.json'), join(d, '.claude', 'settings.local.json'))
    within(join(d, '.claude', 'hooks'))
    out.push(join(d, '.gemini', 'settings.json'))
    within(join(d, '.gemini', 'extensions'))
    /* OpenCode's folder: its plugins, agents, modes, commands, skills, tools and the packages it installs there run at its next start. */
    within(join(d, '.opencode'))
    for (const sub of [
      'plugin',
      'plugins',
      'agent',
      'agents',
      'mode',
      'modes',
      'command',
      'commands',
      'skill',
      'skills',
      'tool',
      'tools',
      'node_modules',
    ])
      within(join(d, '.opencode', sub))
    out.push(
      join(d, '.codex', 'config.toml'),
      join(d, '.cursor', 'mcp.json'),
      join(d, '.cursor', 'hooks.json'),
      join(d, '.grok', 'config.toml'),
      join(d, '.grok', 'settings.json'),
      join(d, '.opencode', 'opencode.json'),
      join(d, '.opencode', 'opencode.jsonc'),
      join(d, '.vscode', 'tasks.json'),
      join(d, '.devcontainer', 'devcontainer.json'),
      join(d, '.devcontainer.json'),
    )
    for (const f of PROTECTED_FILES) out.push(join(d, f))
  }
  return [...new Set(out)]
}

/* Why a run of Antigravity does not start, on the terminal (with the
   file, which stays here) and in the step Tuff shows. */
export const AGY_TUFF_SERVER = 'agy_tuff_server'
/* Why one was ended while it went: its config, or what an agent or git starts from, changed (`watchAgy`). */
export const AGY_CHANGED = 'agy_config_changed'
const AGY_REFUSED = {
  clash: (r) =>
    `Antigravity has an MCP server of yours called ${r.name ?? MCP_NAME}, which it would take for ${MCP_NAME}, the name the agent's own Tuff takes for a run. Rename it.`,
  name: (r) => `Your Antigravity MCP server ${r.name} reaches this Tuff as you, and no rule can name it. Remove it, or point it elsewhere.`,
  unreadable: (r) => `${r.file} names this Tuff and cannot be read. Fix it, or remove that server.`,
  hidden: (r) => `${r.file} names this Tuff somewhere other than a server the runner can turn off. Remove it, or point it elsewhere.`,
  agent: (r) => `${r.file} gives an Antigravity subagent a server that reaches this Tuff. Remove it, or point it elsewhere.`,
  unread: () => 'The Antigravity MCP config could not be read, so a server of yours that reaches this Tuff could not be turned off.',
  capped: (r) =>
    `There is more Antigravity config than the runner reads (${r.file}), so a server of yours that reaches this Tuff could not be ruled out.`,
  wildcard: () =>
    'Antigravity is set to allow MCP servers by a wildcard without asking (mcp(*) in a saved grant), so one that reaches this Tuff could not be ruled out. Remove that grant, or turn on Run commands without asking for the agent.',
  settings: (r) => `${r.file} cannot be read, so your own Antigravity rules would be lost for the run. Fix it.`,
  changed: () =>
    'The Antigravity config changed while the run went, so the run was ended before Antigravity could start anything new from it.',
  room: () => 'The config folder of the run itself changed while it went, which only the runner writes. The run was ended.',
  guarded: (file) =>
    `The run changed ${file}, which git or an AI reads to run things by itself, and careful does not allow that. The run was ended, and no run starts in this folder until that file is as it was. Check it, then put it back or remove it, or run tuff-runner release.`,
  held: (files) =>
    `An earlier run changed ${files}, which git or an AI reads to run things by itself, so no run starts in this folder until it is as it was. Check it, then put it back or remove it, or run tuff-runner release on that computer.`,
  heldUnread: () =>
    'The list of folders an earlier run changed cannot be read on that computer, so no run starts until it is checked. Run tuff-runner release there once you have.',
}
/* Why a run does not start at all, whatever its CLI: an earlier careful run planted something in its folder (`held.js`). */
export const FOLDER_HELD = 'folder_held'

/* Git config of the person's that pushes past git's lock, under a CLI the hook does not hold — `pushRewrites`. */
export const PUSH_UNLOCKED = 'push_unlocked'
export const PUSH_UNLOCKED_SAID = (what) =>
  `Your git config pushes past the lock the runner puts on git (${what}), and this CLI has no hook to refuse a push, so the run did not start. Remove the pushInsteadOf or pushurl on that computer, or approve git.push for the run.`
/* A git older than 2.38, which ignores `safe.bareRepository` (`gitVersionOf`): no run starts, whatever its CLI. */
export const GIT_TOO_OLD = 'git_too_old'
export const GIT_TOO_OLD_SAID = (version) =>
  `The git on this computer is ${version}, and the runner needs 2.38 or newer to keep a run from using a repository it made itself, so the run did not start. Update git on that computer, then try again.`
/* Why a run over ACP does not start (`acpIsolation`). */
/* A trial run that cannot be one here: its CLI
   has no no-change mode the runner starts, or its claim carried no token
   of its own. Either ends before anything is read or started. */
export const TRIAL_UNSUPPORTED = 'trial_unsupported'
export const TRIAL_NO_TOKEN = 'trial_no_token'
export const ACP_TUFF_SERVER = 'acp_tuff_server'
const ACP_REFUSED = {
  clash: () =>
    `You have an MCP server called ${MCP_NAME}, or a name a CLI would make ${MCP_NAME}, the name the agent's own Tuff takes for a run. Rename it.`,
  prefix: (product, r) =>
    `You have an MCP server called ${flat(r.names[0], 60) ?? 'tuff'}, and ${product} would name its tools like its own or like the agent's own Tuff's. Rename it.`,
  unsure: (product, r) =>
    `Your MCP server ${r.names.join(', ')} takes its address or command from {env:…} or {file:…}, so whether it reaches this Tuff cannot be told. Write it out, or remove it.`,
  unasked: (product, r) =>
    `${product} was not seen asking before it runs an MCP tool, and your MCP server ${r.names.length ? r.names.join(', ') : 'in a config that cannot be read'} reaches this Tuff as you. Remove it, or point it elsewhere.`,
  unread: () => 'The MCP configs on this machine could not be read, so a server of yours that reaches this Tuff could not be ruled out.',
}
const AGY_SAID = {
  ...AGY_REFUSED,
  unreadable: () => 'An Antigravity MCP config on this machine names this Tuff and cannot be read. Fix it, or remove that server.',
  hidden: () =>
    'An Antigravity config on this machine names this Tuff somewhere the runner cannot turn off. Remove it, or point it elsewhere.',
  agent: () => 'An Antigravity subagent on this machine has a server that reaches this Tuff. Remove it, or point it elsewhere.',
  capped: () =>
    'There is more Antigravity config on this machine than the runner reads, so a server that reaches this Tuff could not be ruled out.',
  settings: () => 'The Antigravity settings file on this machine cannot be read, so its own rules would be lost for the run. Fix it.',
}

/**
 * Each line a CLI writes, as it comes. A line longer than `LINE_MAX` is
 * dropped whole, the rest of it too as it comes in, so one line with no
 * end — a program gone wrong, or a tool's output written into it — never
 * holds more than that much of the runner's memory. Answers how many were
 * dropped, so far.
 */
export function eachLine(stream, fn, max = LINE_MAX) {
  let buf = ''
  /* What of `buf` has been searched for a line's end already. */
  let scanned = 0
  let skipping = false
  let dropped = 0
  stream.setEncoding?.('utf8')
  stream.on('data', (d) => {
    buf += d
    let start = 0
    for (;;) {
      const i = buf.indexOf('\n', Math.max(start, scanned))
      if (i < 0) break
      const line = buf.slice(start, i).replace(/\r$/, '')
      start = i + 1
      if (skipping) skipping = false
      else if (line.length > max) dropped++
      else fn(line)
    }
    buf = buf.slice(start)
    scanned = buf.length
    if (buf.length > max) {
      scanned = 0
      if (!skipping) dropped++
      skipping = true
      buf = ''
    }
  })
  stream.on('end', () => {
    if (buf && !skipping && buf.length <= max) fn(buf.replace(/\r$/, ''))
    buf = ''
  })
  return () => dropped
}

/**
 * Which CLI a run uses, and why it cannot when it cannot. The claim's
 * `run.agent.cli` when the server sent one — an older server sends none,
 * and the settings file's holds. `found` is what discovery found.
 */
export function chooseCli(run, settings, found = {}) {
  const agent = agentOf(run)
  const name = agent?.cli ?? settings.cli
  if (!RUNS_CLIS.includes(name))
    return { name, agent, cli: null, why: 'cli_missing', said: `${PRODUCT[name] ?? name} is not supported by this runner` }
  /* Cursor was not seen in a live run: only for somebody who said so in the settings file, never because the server asked. */
  if (name === 'cursor' && settings.experimental_cursor !== true)
    return { name, agent, cli: null, why: 'cli_missing', said: 'Cursor support is not finished yet' }
  const c = found[name]
  if (!c || c.missing) return { name, agent, cli: null, why: 'cli_missing', said: `${PRODUCT[name]} is not on this machine` }
  if (c.broken) return { name, agent, cli: null, why: 'cli_broken', said: `${PRODUCT[name]} is on this machine but does not start` }
  if (c.outdated)
    return {
      name,
      agent,
      cli: null,
      why: name === 'claude' ? TOO_OLD : 'cli_too_old',
      said: `${PRODUCT[name]} ${c.version} on this machine is too old`,
    }
  return { name, agent, cli: c, why: null, said: null }
}

/**
 * The CLIs that take a message while they work: started with streaming
 * input, so the runner writes a new user message to the running process
 * and the agent reads it between steps.
 * Claude Code alone, for now: `codex exec` reads
 * its standard input only as the prompt, at the start (its `--help`); ACP
 * has no second `session/prompt` while a turn runs, and Grok Build's
 * guide documents its queue and steering for its own terminal only;
 * Antigravity's `--input-format stream-json` runs a turn for each message
 * after the one going, and was not tried. Each of those keeps the queue.
 */
export const TAKES_MESSAGES = ['claude']

/**
 * Start a run. `cli` is what discovery took (`{ path, version }`), or null
 * with `missing` saying why it cannot start; `agent` is the claim's
 * checked runtime settings; `call` is the API client. Answers `{ id, stop,
 * done }`, where `done` resolves when the run has been finished on Tuff
 * (or was closed there first).
 */
export function startRun({
  run,
  settings: base,
  cli,
  cliName,
  agent = null,
  missing = null,
  call,
  log,
  timings,
  env = process.env,
  onAuth = () => {},
}) {
  const id = run.id
  const name = label(run)
  /* The run's CLI, which the agent's settings may choose; everything else
     — the preset, the folder, what is sent — is the machine's. */
  const settings = { ...base, cli: cliName ?? base.cli }
  /* What a person's approval opens for this run, kept to the runner's own
     three kinds. Nothing else of the
     claim's reaches a lock. */
  /* A trial is the server's word, read here
     and nowhere decided: it is granted nothing a person approved. */
  const trial = trialOf(run)
  /* And the agent's switch, which opens all three as standing approvals
     would (`opensOf`); a trial is granted none of it either. */
  const allowed = opensOf(run)
  /* Grok Build, Cursor, and Antigravity when the file says `"acp"`: driven over ACP (`acp.js`). */
  const acp = isAcp(settings.cli, settings)
  /* The token the CLI holds: a trial's own, which only reads and dies
     with the run — never the agent's own, which stays with the runner for
     the run's record. */
  const runToken = trial ? trialToken(run.trial_token) : settings.token
  if (trial && !missing) {
    if (acp || !TRIAL_CLIS.includes(settings.cli))
      missing = {
        why: TRIAL_UNSUPPORTED,
        said: `${PRODUCT[settings.cli] ?? settings.cli} has no mode that changes nothing, so it can't do a trial run`,
      }
    else if (!runToken) missing = { why: TRIAL_NO_TOKEN, said: 'This trial run came without a token of its own, so it did not start' }
  }
  let iso = { ours: [], unknown: false }
  let acpMore = []
  let drive = null
  /* Full steps are the machine's — the settings file's `send_output`, or
     the Mac app's switch, which it sets on these same settings while the
     runner goes (`runner-entry.js`) — read at each step, so turning them
     off holds back what follows. Nothing of the claim's is read for it.
     The agent's own token is masked wherever a step would carry it. */
  /* Streaming input: the prompt and every message handed to the run are
     written to its standard input (`TAKES_MESSAGES`). */
  const input = TAKES_MESSAGES.includes(settings.cli) && !acp && Boolean(cli) && !missing
  /* The messages written and not echoed yet, the prompt first; whether the
     CLI echoes them at all, which its echo of the prompt says; and the
     messages it took, to tell Tuff in the next hello or the finish. */
  const awaiting = []
  let echoes = false
  const written = new Set()
  const tookIds = new Set()
  let listening = false
  let idleTimer = null
  let idleRounds = 0
  /* An echo is the runner's message by its id, or else by its words as
     `flat` writes them — whitespace and quotes are not what tells two
     messages apart, and an echo may keep neither the id nor every space. */
  const same = (a, b) => typeof a === 'string' && typeof b === 'string' && flat(a, 100000) === flat(b, 100000)
  const onUser = ({ uuid, text }) => {
    let i = uuid ? awaiting.findIndex((a) => a.uuid === uuid) : -1
    if (i < 0) i = awaiting.findIndex((a) => same(a.text, text))
    if (i < 0) return
    const [a] = awaiting.splice(i, 1)
    echoes = true
    if (a.id) {
      tookIds.add(a.id)
      /* A message of Tuff's taken in after a turn ended: the turn for it is starting. */
      clearTimeout(idleTimer)
      idleTimer = null
    }
  }
  /* A turn ended. Claude Code reads the next message on its input as a
     turn of its own, so the input stays open a moment for one: closed when
     that moment passes with no turn started — whatever else the CLI prints
     meanwhile, a status line or a blank one, which neither starts a turn
     nor holds the input open. A message written, or a turn under way,
     stops the clock; the next result starts it again. */
  let sinceResult = 0
  const onResult = () => {
    if (!input || !listening) return
    sinceResult = 0
    clearTimeout(idleTimer)
    idleRounds = 0
    idleTimer = setTimeout(quiet, timings.inputIdle ?? 3000)
  }
  /* Only a turn for something the runner wrote holds the input open: one
     it did not ask for — work the CLI picks up by itself after a turn —
     goes on as it would after the input closes, which it does on time. */
  function turnStarts() {
    if (!idleTimer || (sinceResult === 0 && !awaiting.some((a) => a.id))) return
    clearTimeout(idleTimer)
    idleTimer = null
  }
  function quiet() {
    idleTimer = null
    if (!listening || exited) return
    /* A message written and not taken in yet: a little longer, a few times
       — at most four of these moments after a turn, then the input closes
       whatever is pending. */
    if (echoes && awaiting.some((a) => a.id) && idleRounds++ < 3) {
      idleTimer = setTimeout(quiet, timings.inputIdle ?? 3000)
      return
    }
    listening = false
    try {
      child?.stdin?.end()
    } catch {}
  }
  /* Masked wherever a step or the terminal would carry them: the token, and for Antigravity its forwarder's address and secret once it listens. */
  const secrets = [settings.token, ...(trial && runToken ? [runToken] : [])]
  const read = reader(settings.cli, {
    sendOutput: () => base.send_output === true,
    secrets,
    /* A file a tool touched is said relative to these, and not at all outside them. */
    dirs: realAndGiven([settings.dir, ...(Array.isArray(settings.add_dirs) ? settings.add_dirs : [])]),
    onUser,
    onResult,
    onTurn: () => turnStarts(),
  })
  const started = Date.now()
  let stopped = false
  let closed = false
  let exited = false
  let killTimer = null
  let stderrTail = ''

  let mcp = null
  /* Antigravity's config as it was read for the run, looked at again as it goes (`watchAgy`); and why it was ended, when it was. */
  let agyWatch = null
  let broke = null
  let spawnError = null
  try {
    if (settings.cli === 'claude' && cli && !missing) mcp = writeMcpConfig(settings.server, runToken)
  } catch (e) {
    spawnError = e
  }
  /* The run's room: its sockets, where the runner itself makes the run's
     uploads with the token kept in it — and
     judges every call Claude Code's hook hands it — `agent-approvals.md`.
     Listening once `listen` returns (a socket is bound there and then), so
     the CLI is not held for it; a run that cannot have one goes without an
     upload, and says so, and Claude Code's does not start (`prepare`).
     Should the guard's folder change while the run goes, the run ends at
     once (`guardTampered`). */
  let upload = null
  let roomless = null
  /* How its prompt names the upload: Claude Code's by the program's path, which its guard reads; another CLI's by `"$TUFF_UPLOAD"` (`prompt`). */
  const uploadTold = () => (upload && !trial ? (settings.cli === 'claude' ? upload.program : true) : null)
  let tamperSeen = false
  if (cli && !missing && !spawnError) {
    try {
      upload = runRoom({ server: settings.server, token: runToken, root: runRoot(), work: settings.dir, prefix: PREFIX })
      if (process.platform === 'win32') secrets.push(upload.socket, upload.uploadSocket)
      upload.onTamper(() => guardTampered())
      upload.ready.then((ok) => {
        if (!ok) log(`  ${name}: no tuff-upload for this run — its socket would not open`)
      })
    } catch (e) {
      roomless = e
      log(`  ${name}: no tuff-upload for this run — ${e?.message ?? e}`)
    }
  }
  const resuming = Boolean(cliSession(settings.cli, run.session_id))
  log(
    `Took ${name}${trial ? ', a trial run' : ''}${run.by_name ? ` (${trial ? 'tried' : (run.reason ?? 'sent')} by ${flat(run.by_name, 40)})` : ''}${resuming ? ', continuing its session' : ''}`,
  )
  /* A run whose CLI cannot start reads nothing of the machine's config
     and builds no command: it ends at once, saying why. */
  /* An earlier careful run planted something in this folder (`held.js`):
     no run of any CLI starts here until it is as it was, or is let go. */
  const home = env.HOME || homedir()
  if (!missing) {
    const folders = realAndGiven([settings.dir, ...(Array.isArray(settings.add_dirs) ? settings.add_dirs : [])])
    let held = []
    try {
      held = stillHeld(home, folders)
    } catch {}
    if (held.length) {
      const rel = (p) => {
        const f = folders.find((x) => p.startsWith(`${x}/`))
        return f ? p.slice(f.length + 1) : basename(p)
      }
      if (held[0].broken) {
        log(`  ${held[0].path} cannot be read, so every folder is held. Check it, then run tuff-runner release.`)
        missing = { why: FOLDER_HELD, said: AGY_REFUSED.heldUnread() }
      } else {
        for (const h of held) log(`  Held since an earlier run changed it: ${h.path}`)
        missing = { why: FOLDER_HELD, said: AGY_REFUSED.held([...new Set(held.map((h) => rel(h.path)))].slice(0, 3).join(', ')) }
      }
    }
  }
  /*
   * The person's own git config that beats git's lock — a `pushInsteadOf`
   * of theirs, a remote's `pushurl` (`pushRewrites`). Under Claude Code the
   * hook still refuses the push, and the run is told so in a step; under
   * any other CLI nothing would, so a run not allowed to push does not
   * start.
   */
  /* A git too old to hold `safe.bareRepository=explicit`: every run, the switch on or off. */
  if (!missing && cli) {
    const git = gitVersionOf(env)
    if (gitTooOld(git)) missing = { why: GIT_TOO_OLD, said: GIT_TOO_OLD_SAID(git.said) }
  }
  let pushOpen = null
  if (!missing && cli && !allowed.includes('git.push')) {
    let keys = []
    /* In the configured folder and every folder the Mac app gives the run beside it. */
    const folders = [settings.dir, ...(Array.isArray(settings.add_dirs) ? settings.add_dirs : [])].filter(
      (d) => typeof d === 'string' && isAbsolute(d),
    )
    for (const d of folders) {
      try {
        keys = [...keys, ...pushRewrites(d, env)]
      } catch {}
    }
    keys = [...new Set(keys)]
    if (keys.length) {
      const what = keys.slice(0, 3).join(', ')
      if (settings.cli === 'claude') {
        pushOpen = `Your git config can push past the lock the runner puts on git (${what}); only the hook refuses pushes in this run. Remove it to have both.`
        log(`  ${pushOpen}`)
      } else missing = { why: PUSH_UNLOCKED, said: PUSH_UNLOCKED_SAID(what) }
    }
  }
  /* The guard's rules as given to the run's room (`guardOf`), kept to hold the run again when the agent's switch is turned off (`holdAgain`). */
  let rules = null
  const args = missing ? null : prepare()
  if (pushOpen) read.steps.add('text', pushOpen)
  /* The guard's rules for the run, given to its room, and the socket Claude
     Code's hook asks: the run's kinds, its repository and default branch
     (`repoOf`), the person's git aliases that are other git commands, read
     where they are used (`aliasesOf`), and the MCP config's folder beside
     the runner's own and the room's as folders no run writes to. */
  function guardOf(room) {
    const own = repoOf(settings.dir, env)
    rules = {
      allowed,
      trial,
      defaults: [own.branch].filter(Boolean),
      repo: own.repo,
      aliases: aliasesOf(settings.dir, env),
      /* Home, which `~` and `$HOME` are in a command the guard reads. */
      home,
      /* The person's own Claude Code folder too — its settings, plugins and the shell snapshots it sources before each command, all but its memory — and `~/.claude.json`, with the MCP servers a later session starts. */
      /* And every file git reads its config from, includes and links followed (`configFilesOf`). */
      guarded: [
        mcp?.dir,
        join(home, '.claude'),
        join(home, '.claude.json'),
        env.CLAUDE_CONFIG_DIR,
        ...configFilesOf(settings.dir, env),
      ].filter((d) => typeof d === 'string' && isAbsolute(d)),
    }
    room.guard(rules)
    return room.socket
  }
  function prepare() {
    /* The more folders the Mac app gave, checked again now. */
    const dirs = checkDirs(settings.add_dirs, { dir: settings.dir })
    for (const r of dirs.refused) log(`  Not giving the agent ${r.dir}: ${r.why}`)
    /* The person's own servers that reach this Tuff, cut off for the run;
       under trusted, unless the settings file says `"isolate_mcp": false`,
       every server of theirs, since nothing asks before a tool is used. */
    /* A trial too, under either preset: a server of theirs could post or push for it. */
    const all = trial || (settings.preset === 'trusted' && settings.isolate_mcp !== false)
    if (acp) return prepareAcp(dirs.ok)
    if (settings.cli === 'agy') return prepareAgy(dirs.ok, all)
    /* Claude Code's hook asks the run's room about every call, and a call
       it cannot ask about is refused: with no room there is nothing to
       ask, and the run does not start rather than refuse every command. */
    if (settings.cli === 'claude' && !upload) {
      spawnError = new Error(`no guard for this run: ${roomless?.message ?? 'its socket could not be made'}`)
      return null
    }
    let cut = { cut: [], clash: false, policy: undefined }
    try {
      cut = isolation(settings.cli, { dir: settings.dir, server: settings.server, env, home: env.HOME || homedir(), all })
    } catch {}
    const strict = settings.cli === 'claude' && (all || cut.clash)
    if (cut.cut.length && !strict) log(`  Not for this run: ${cut.cut.join(', ')} — it reaches Tuff as you`)
    if (cut.clash && !all) log(`  Your own server is called ${MCP_NAME}; this run loads none of your servers`)
    return argv(settings.cli, {
      prompt: prompt(run, settings.server, { upload: uploadTold(), hooked: settings.cli === 'claude' }),
      session: run.session_id,
      preset: settings.preset,
      mcpConfig: mcp?.file,
      server: settings.server,
      cut: cut.cut,
      strict,
      policy: cut.policy,
      model: agent?.model,
      effort: agent?.thinking,
      dirs: dirs.ok,
      /* The runner's own settings folder, its token in it and what it holds (`held.js`): not the agent's to read or change. */
      denyPaths: realAndGiven([join(home, '.config', 'tuff')]),
      /* Claude Code's hook and rules for what a person has not approved. */
      allowed,
      guard: settings.cli === 'claude' ? guardOf(upload) : null,
      lockEnv: lockArgVars(env, allowed),
      trial,
    })
  }

  /* Antigravity: the person's servers that reach this Tuff denied by
     name for the run (`agyIsolation`), and the agent's own in a workspace
     folder of the run's, through the runner's forwarder (`proxy.js`). Where
     one cannot be denied — a server of theirs called `tuff_agent`, a name
     no rule can hold, a config that names this Tuff and cannot be read,
     more config than the runner reads, the config not read at all — the
     run does not start: nothing is written and nothing is spawned. What
     was read is fingerprinted before it is read the last time, and looked
     at again while the run goes (`watchAgy`). Answers a promise of the
     command line, or null. */
  function prepareAgy(more, all) {
    const careful = settings.preset !== 'trusted'
    let root
    try {
      root = runRoot()
    } catch (e) {
      spawnError = e
      return null
    }
    /* The run's own folder is a workspace folder too: the folders above it
       are read as the working folder's are (not the folder itself, which
       holds only the runner's own file). */
    const look = () => agyIsolation({ dir: settings.dir, more, above: [root], server: settings.server, home, all, careful, env })
    let iso
    let base = null
    try {
      const first = look()
      base = {
        paths: first.watch,
        print: agyFingerprint(first.watch),
        /* What each held before the run, for what a careful trip leaves held (`held.js`). */
        keys: new Map(first.watch.map((p) => [p, contentKey(p)])),
        soft: first.soft,
        softPrint: agyFingerprint(first.soft),
      }
      iso = look()
    } catch {
      iso = { deny: [], refuse: [{ why: 'unread' }], skipped: [], names: [], watch: [], soft: [] }
    }
    if (iso.refuse.length) {
      for (const r of iso.refuse) log(`  ${AGY_REFUSED[r.why](r)}`)
      const first = iso.refuse[0]
      missing = { why: AGY_TUFF_SERVER, said: AGY_SAID[first.why](first) }
      return null
    }
    if (iso.deny.length && !all)
      log(`  Not for this run: ${iso.deny.join(', ')} — it reaches Tuff as you, or it is set up where the runner cannot see`)
    if (iso.skipped.length) log(`  Could not turn off ${iso.skipped.join(', ')} for this run: no rule can name it`)
    const rules = agySettings({ deny: iso.deny, preset: settings.preset, home })
    /* Careful: the agent's file tools write nothing an agent or git starts
       from next time — the same folders and files a careful run over ACP
       refuses — in each working folder, as given, as its real path, and
       with `/var` spelled both ways. On a disk that ignores letter case the
       short names are denied in every case too, under the folder's real
       path alone — the one Antigravity matches, after following links
       (`CASED`, 488 rules a folder; 1 200 were tried and held, the first
       step in under three seconds). A change of case higher up the path
       still passes: careful's guard, the watch and the hold are for that. */
    const folders = realAndGiven([settings.dir, ...more])
    if (careful)
      for (const d of folders) {
        rules.permissions.deny.push(
          ...bothSpellings(d).flatMap((s) => [
            ...PROTECTED_DIRS.map((p) => `write_file(${s}/${p}/)`),
            ...PROTECTED_FILES.map((p) => `write_file(${s}/${p})`),
          ]),
        )
      }
    const real = (x) => {
      try {
        return realpathSync(x)
      } catch {
        return null
      }
    }
    if (careful)
      for (const d of new Set([settings.dir, ...more].map(real).filter(Boolean)))
        if (caseless(d))
          rules.permissions.deny.push(
            ...CASED.flatMap(({ name, dir }) => everyCase(name).map((v) => `write_file(${d}/${v}${dir ? '/' : ''})`)),
          )
    /* The runner's own settings folder — its token, what it holds (`held.js`) — closed to the file tools in careful. */
    if (careful)
      for (const d of realAndGiven([join(home, '.config', 'tuff')]).flatMap(bothSpellings))
        rules.permissions.deny.push(`read_file(${d}/)`, `write_file(${d}/)`)
    /* What an agent or git starts from next time, as it was before the run — careful's guard (`guardPaths`). */
    const guard = careful ? guardPaths(folders) : []
    const guardPrints = new Map(guard.map((p) => [p, agyFingerprint([p])]))
    const guardKeys = new Map(guard.map((p) => [p, contentKey(p)]))
    const proxy = tuffProxy(mcpUrl(settings.server), settings.token)
    return proxy.ready.then(
      (url) => {
        if (stopped || closed) {
          proxy.close()
          return null
        }
        try {
          mcp = writeAgyRoom(url, rules, { root })
        } catch (e) {
          proxy.close()
          spawnError = e
          return null
        }
        const remove = mcp.remove
        mcp.remove = () => {
          remove()
          proxy.close()
        }
        secrets.push(url, url.split('/').at(-2))
        /* The run's own customisation folder: the runner writes it once, and nothing else may. */
        const ownDot = join(mcp.workspace, '.agents')
        const room = [mcp.workspace, ownDot, ...ROOM_FILES.map((f) => join(ownDot, f))]
        agyWatch = {
          look,
          careful,
          ...base,
          known: new Set([...iso.names, ...iso.deny]),
          room,
          roomPrint: agyFingerprint(room),
          guard,
          guardPrints,
          guardKeys,
          folders,
          dirs: [...new Set([...folders, ...folders.flatMap((d) => DOT_DIRS.map((s) => join(d, s))), ownDot])],
        }
        return argv('agy', {
          prompt: prompt(run, settings.server, { mentions: false, upload: uploadTold() }),
          session: run.session_id,
          preset: settings.preset,
          model: agent?.model,
          effort: agent?.thinking,
          dirs: more,
          workspace: mcp.workspace,
          settings: mcp.settings,
        })
      },
      (e) => {
        proxy.close()
        spawnError = e
        return null
      },
    )
  }

  /* Over ACP: the person's servers that reach this Tuff, read now, so a
     tool of theirs run without asking stops the run; where the program
     was not seen asking, or one is called `tuff_agent`, it does not start. */
  function prepareAcp(more) {
    /* Grok Build runs only under trusted for now (`needsTrusted`): under
       careful nothing of the machine's is read and nothing is spawned. */
    if (needsTrusted(settings.cli, settings.preset)) {
      log(
        '  Grok Build runs only under trusted for now: "Run commands without asking" in the Mac app, or "preset": "trusted" in the settings file.',
      )
      missing = { why: NEEDS_TRUSTED, said: NEEDS_TRUSTED_SAID }
      return null
    }
    try {
      iso = acpIsolation({ cli: settings.cli, dir: settings.dir, more, server: settings.server, home: env.HOME || homedir(), env })
    } catch {
      iso = { ours: [], unknown: true, refuse: [{ why: 'unread' }] }
    }
    if (iso.refuse.length) {
      const said = ACP_REFUSED[iso.refuse[0].why](PRODUCT[settings.cli], iso.refuse[0])
      missing = { why: ACP_TUFF_SERVER, said }
      return null
    }
    /* Careful: Grok Build does not start while a setting of the person's
       would let it run a tool without asking. Kept for the follow-up that
       lets careful run it; `needsTrusted` stops it above meanwhile. */
    /* And OpenCode does not while a config of the person's that outranks the runner's would (`opencodePreflight`). */
    if ((settings.cli === 'grok' || settings.cli === 'opencode') && settings.preset !== 'trusted') {
      let found
      try {
        found =
          settings.cli === 'grok'
            ? grokPreflight({ dir: settings.dir, home: env.HOME || homedir(), env })
            : opencodePreflight({ dir: settings.dir, home: env.HOME || homedir(), env, version: cli?.version })
      } catch {
        found = [
          {
            file: settings.cli === 'grok' ? 'Grok Build’s and Claude Code’s settings' : 'OpenCode’s settings',
            rule: 'a file that cannot be read',
          },
        ]
      }
      if (found.length) {
        for (const f of found) log(`  ${f.file}: ${f.rule}`)
        const f = found[0]
        missing = {
          why: AUTO_ALLOWED,
          said: `${f.file} has ${f.rule}, which lets ${PRODUCT[settings.cli]} run tools without asking or as an agent of its own, and careful does not allow that. Remove it, then try again.${found.length > 1 ? ` (${found.length - 1} more on the runner’s terminal.)` : ''}`,
        }
        return null
      }
    }
    if (iso.ours.length) log(`  Refused for this run: any tool of ${iso.ours.join(', ')} — it reaches Tuff as you`)
    acpMore = more
    return acpArgv(settings.cli, {
      model: agent?.model,
      effort: agent?.thinking,
      dirs: more,
      preset: settings.preset,
      version: cli?.version,
    })
  }

  if (missing) log(`  ${missing.said}`)

  let child
  function launch(a) {
    try {
      if (!spawnError && !missing && a && !stopped && !closed)
        child = spawn(cli.path, a, {
          cwd: settings.dir,
          env: childEnv(env, settings.cli, runToken, {
            preset: settings.preset,
            more: acpMore,
            allowed,
            runId: id,
            /* A trial puts nothing into Tuff: no upload program in its environment. */
            upload: trial ? null : upload,
          }),
          stdio: [acp || input ? 'pipe' : 'ignore', 'pipe', 'pipe'],
          detached: process.platform !== 'win32',
          shell: false,
        })
    } catch (e) {
      spawnError = e
    }
    if (child) {
      watchFolders()
      /* The messages waiting for this run went in its prompt: given over,
         said as taken in the next hello. */
      for (const m of waitingOf(run, settings.server)) tookIds.add(m.id)
    }
  }
  /* Antigravity's command line waits for its forwarder to listen; every other is here now. */
  const launched = args && typeof args.then === 'function' ? args.then(launch) : launch(args)

  /* The prompt, the first message on its input; from here it takes more. */
  function write(text, id = null) {
    const uuid = randomUUID()
    awaiting.push({ uuid, text, id })
    child.stdin.write(userLine(text, uuid))
  }
  if (input && child && !spawnError) {
    child.stdin.on('error', () => {})
    try {
      write(prompt(run, settings.server, { upload: uploadTold(), hooked: settings.cli === 'claude' }))
      listening = true
    } catch (e) {
      spawnError = e
    }
  }

  /**
   * A message somebody wrote to the agent in the room, handed to this run
   * by Tuff: written to the CLI's input as the next user message, once.
   * Answers whether it was. Only while the input is open; a message that
   * comes after goes back to Tuff's queue when the run finishes.
   */
  function give(m) {
    /* A trial takes no message: it would be spent on a run that may answer nothing. */
    if (trial) return false
    if (!listening || exited || stopped || closed || !m || !isUuid(m.id) || written.has(m.id)) return false
    written.add(m.id)
    try {
      write(followUp(m, settings.server), m.id)
    } catch {
      return false
    }
    sinceResult++
    /* Written while the input waits after a turn: hold it open for the turn this starts. */
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleRounds = 0
      idleTimer = setTimeout(quiet, timings.inputIdle ?? 3000)
    }
    log(`  ${name}: a message from ${flat(m.by_name, 40) ?? 'somebody'}, handed to it while it works`)
    return true
  }

  /*
   * What it took, for Tuff: echoed; or written, when the CLI echoes
   * nothing, or when the run ended well (`all`). A message written and
   * never matched to an echo in a run that went on to finish was most
   * likely read — the echo kept neither its id nor its words — and sending
   * it back would have it answered twice; the miss this risks (one the CLI
   * dropped at the end) is the rarer, and quieter, fault. A run that failed
   * or was stopped sends back what it never echoed.
   */
  function taken(all = false) {
    const ids = new Set(tookIds)
    if (!echoes || all) for (const a of awaiting) if (a.id) ids.add(a.id)
    return [...ids]
  }

  const signal = (sig) => {
    if (!child || exited) return
    /* SIGKILL: the process group and every process started from it (`killTree`). */
    if (sig === 'SIGKILL' && process.platform !== 'win32' && child.pid) return killTree(child.pid)
    try {
      /* The process group: a Bash tool's own children go with it. */
      if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, sig)
      else child.kill(sig)
    } catch {
      try {
        child.kill(sig)
      } catch {}
    }
  }

  /*
   * The room's folders changed while the run went (`runRoom`): the guard's
   * socket removed or replaced, which is how a listener of the agent's own
   * would come to answer the hook, or the upload program, which the judge
   * lets run by its path. Nothing a run does needs those folders, so the
   * run ends at once — its whole tree killed, not asked — as stopped, with
   * a step that says why; the guard has stopped answering already, so no
   * call after it was allowed.
   */
  function guardTampered() {
    if (exited || closed || tamperSeen) return
    tamperSeen = true
    listening = false
    stopped = true
    read.steps.add('error', GUARD_TAMPERED)
    log(`  ${name}: ${GUARD_TAMPERED}`)
    try {
      signal('SIGKILL')
    } catch {}
  }

  /*
   * The agent's switch turned off while the run goes — the hello's
   * `git_without_asking: false` (`runner.js`). Under Claude Code the hook
   * holds the three again from the next command, as a run with only what
   * a person approved; git's lock cannot be put back into a CLI already
   * started, and a CLI with no hook has nothing else to hold them, so
   * that run is stopped, saying why.
   */
  let heldAgain = false
  function holdAgain() {
    if (heldAgain || !unheldOf(run) || exited || stopped || closed) return
    heldAgain = true
    if (settings.cli === 'claude' && upload && rules) {
      upload.guard({ ...rules, allowed: allowedKinds(run.allowed) })
      log('  The agent’s switch was turned off: pushing, merging and deleting branches ask again.')
      read.steps.add(
        'text',
        'The switch to push, merge and delete branches without asking was turned off, so from now on each of them needs approval from a person again.',
      )
      return
    }
    log('  The agent’s switch was turned off, and this CLI has no hook to hold pushes again: stopping the run.')
    stop(
      'stopped',
      'The switch to push, merge and delete branches without asking was turned off, and this CLI cannot be held again while it runs, so the run was stopped.',
    )
  }
  /* `step`: a line said on the run, before its finish, of why it stopped. */
  function stop(why = 'stopped', step) {
    if (exited || stopped || closed) return
    listening = false
    if (why === 'closed') closed = true
    else stopped = true
    if (step && why !== 'closed') read.steps.add('text', String(step))
    if (drive) {
      /* Over ACP the turn is cancelled first, so the program can put its session away; the process is ended after a moment either way. */
      drive.cancel()
      killTimer = setTimeout(() => {
        signal('SIGTERM')
        killTimer = setTimeout(() => signal('SIGKILL'), timings.killAfter)
      }, timings.acpGrace ?? 1000)
      return
    }
    signal('SIGTERM')
    killTimer = setTimeout(() => signal('SIGKILL'), timings.killAfter)
  }

  let flushing = null
  async function flush(all = false) {
    if (flushing) return flushing
    flushing = (async () => {
      while (!closed) {
        const batch = read.steps.take(50, all)
        if (!batch.length) return
        let res
        try {
          res = await call(`/api/runner/runs/${id}/steps`, { steps: batch })
        } catch (e) {
          read.steps.putBack(batch)
          if (e?.name === 'AuthError') onAuth(e)
          return
        }
        if (res.status === 409) {
          log(`${name} was closed on Tuff — stopping it`)
          stop('closed')
          return
        }
        if (res.status >= 500 || res.status === 429) {
          read.steps.putBack(batch)
          return
        }
        if (res.body?.stop === true) stop('stopped')
        if (!all && batch.length < 50) return
      }
    })().finally(() => {
      flushing = null
    })
    return flushing
  }

  /*
   * Antigravity's config, looked at again each tick and once after the
   * run: the rules were given at the start and are not read again, and
   * Antigravity reloads a config that changes — and starts a stdio server
   * from it, a command that needs no tool call (seen in 1.5.21: a server
   * written into `.agents/mcp_config.json` mid-run was started some
   * eighteen seconds later). So the run is ended at once (`SIGKILL` to its
   * tree) and failed, `agy_tuff_server`, when:
   *
   * - under careful, anything the person's config is read from changed at
   *   all — careful writes none of it, and a disk that ignores case lets
   *   a write past the rules that would have kept it out;
   * - any server appeared that was not there at the start, under trusted
   *   too, or something now stops a run (`refuse`).
   *
   * Antigravity's own cache and the saved grants (`soft`) change by
   * themselves: a change there is read again and judged by the second rule
   * alone. A change that passes is the new starting point.
   */
  function watchAgy(after = false) {
    if (!agyWatch || broke || (exited && !after)) return
    /*
     * Ended: under careful, what it changed of the guard's and of
     * Antigravity's config, with what each held before, is held
     * (`held.js`) — no run of any CLI starts in the folder until it is as
     * it was, or somebody lets it go — since ending the run undoes nothing
     * it planted. Only what differs in content is held: a file written
     * back as it was is not.
     */
    const end = (said, also = '') => {
      let held = []
      if (agyWatch.careful) {
        const differs = (keys) => [...keys].filter(([p, before]) => contentKey(p) !== before).map(([path, before]) => ({ path, before }))
        /* Each bears on the folder holding the dot-folder it is in: a
           working folder, or one above it that Antigravity and git read
           from too — the nearest of them that holds it. The person's own
           config in their home (Antigravity's, the runner's) is theirs, and
           holds no folder. */
        const anchors = [...new Set(agyWatch.folders.flatMap((f) => upwardsOf(f)))].sort((a, b) => b.length - a.length)
        const theirs = [join(home, '.gemini'), join(home, '.config')]
        const folderOf = (p) =>
          theirs.some((t) => p === t || p.startsWith(`${t}/`)) ? null : (anchors.find((a) => p.startsWith(`${a}/`)) ?? null)
        const seen = new Set()
        held = [...differs(agyWatch.guardKeys), ...differs(agyWatch.keys)]
          .map((h) => ({ ...h, folder: folderOf(h.path) }))
          .filter((h) => h.folder && !seen.has(h.path) && seen.add(h.path))
        if (held.length) {
          try {
            hold(home, held, said)
          } catch {}
        }
      }
      broke = { why: AGY_CHANGED, said }
      log(`  ${name}: ${said}${also}`)
      for (const h of held) log(`    held until it is as it was: ${h.path}`)
      listening = false
      if (!after) signal('SIGKILL')
    }
    /* The run's own folder: nothing but the runner writes it, under either preset. */
    if (agyFingerprint(agyWatch.room) !== agyWatch.roomPrint) return end(AGY_REFUSED.room())
    /* Careful's guard: the first of what changed in content, named. A file
       only touched, or written back the same, is the new starting point. */
    for (const p of agyWatch.guard) {
      const print = agyFingerprint([p])
      if (print === agyWatch.guardPrints.get(p)) continue
      if (contentKey(p) === agyWatch.guardKeys.get(p)) {
        agyWatch.guardPrints.set(p, print)
        continue
      }
      /* Named from its working folder on the task; whole on this terminal, where the paths stay. */
      const from = agyWatch.folders.find((f) => p.startsWith(`${f}/`))
      return end(AGY_REFUSED.guarded(from ? p.slice(from.length + 1) : basename(p)), ` (${p})`)
    }
    let now
    let soft
    try {
      now = agyFingerprint(agyWatch.paths)
      soft = agyFingerprint(agyWatch.soft)
    } catch {
      return
    }
    if (now === agyWatch.print && soft === agyWatch.softPrint) return
    const changed = now !== agyWatch.print
    let iso
    try {
      iso = agyWatch.look()
    } catch {
      iso = { deny: [], names: [], refuse: [{ why: 'unread' }], watch: agyWatch.paths, soft: agyWatch.soft }
    }
    const fresh = [...new Set([...iso.names, ...iso.deny])].filter((n) => !agyWatch.known.has(n))
    if (iso.refuse.length || fresh.length || (agyWatch.careful && changed))
      return end(AGY_REFUSED.changed(), fresh.length ? ` (${fresh.join(', ')})` : '')
    agyWatch.paths = iso.watch
    agyWatch.print = agyFingerprint(iso.watch)
    agyWatch.soft = iso.soft
    agyWatch.softPrint = agyFingerprint(iso.soft)
  }

  /*
   * And at once, not only on the tick: Antigravity reloads a hook or a
   * server some seconds after it is written (seen in 1.5.21: a hook written
   * mid-run fired on the next tool, about twenty seconds later), and the
   * tick is a second. So each folder that matters — every working folder,
   * its `.agents/` and `_agents/`, the folders of careful's guard, the run's
   * own `.agents/` — is watched (`fs.watch`), and an event there looks again
   * fifty milliseconds later, the events of one write taken together. The
   * tick stays, for what an event misses.
   */
  const watchers = []
  let soon = null
  function watchFolders() {
    if (!agyWatch) return
    const isDir = (p) => {
      try {
        return statSync(p).isDirectory()
      } catch {
        return false
      }
    }
    const dirs = new Set([...agyWatch.dirs, ...agyWatch.guard].filter(isDir))
    const look = () => {
      if (soon) return
      soon = setTimeout(() => {
        soon = null
        watchAgy()
      }, 50)
    }
    let failed = 0
    for (const d of dirs) {
      try {
        const w = watch(d, { persistent: false }, look)
        w.on('error', () => {})
        watchers.push(w)
      } catch {
        failed++
      }
    }
    if (failed)
      log(`  ${name}: ${failed} folder${failed === 1 ? '' : 's'} could not be watched for changes; looked at every second instead`)
  }
  const unwatch = () => {
    clearTimeout(soon)
    soon = null
    for (const w of watchers.splice(0)) {
      try {
        w.close()
      } catch {}
    }
  }

  const ticker = setInterval(() => {
    watchAgy()
    flush(false)
  }, timings.flush)

  const done = (async () => {
    let code = null
    let endTimer = null
    await launched
    if (!spawnError && !missing && acp && child) {
      child.stdin.on('error', () => {})
      drive = driveAcp({
        child,
        cli: settings.cli,
        read,
        product: PRODUCT[settings.cli],
        prompt: prompt(run, settings.server, { upload: uploadTold(), hooked: settings.cli === 'claude' }),
        session: run.session_id,
        server: settings.server,
        token: settings.token,
        cwd: settings.dir,
        more: acpMore,
        preset: settings.preset,
        isolate: settings.isolate_mcp !== false,
        ours: iso.ours,
        theirs: iso.theirs ?? [],
        unknown: iso.unknown,
        model: agent?.model,
        effort: agent?.thinking,
        env,
        log,
        /* A tool run that the rules refuse ends the process group at once. */
        kill: () => signal('SIGKILL'),
        startMs: timings.acpStart ?? 120000,
        mcpWaitMs: timings.acpMcpWait ?? 20000,
      })
      /* The turn is over: the program is told by its input closing, then ended as a stop would end it. */
      drive.done.then(() => {
        if (exited) return
        try {
          child.stdin.end()
        } catch {}
        endTimer = setTimeout(() => {
          signal('SIGTERM')
          endTimer = setTimeout(() => signal('SIGKILL'), timings.killAfter)
        }, timings.acpGrace ?? 1000)
      })
    }
    if (!spawnError && !missing && child) {
      if (!acp) eachLine(child.stdout, (l) => read.line(l))
      child.stderr.setEncoding('utf8')
      child.stderr.on('data', (d) => {
        read.stderr(d)
        stderrTail = (stderrTail + d).slice(-4096)
      })
      code = await new Promise((resolve) => {
        child.on('error', (e) => {
          spawnError = e
          resolve(null)
        })
        child.on('close', (c, sig) => resolve(c ?? (sig ? 128 : null)))
      })
    }
    exited = true
    listening = false
    watchAgy(true)
    unwatch()
    clearTimeout(idleTimer)
    clearTimeout(endTimer)
    if (drive) {
      drive.close()
      await drive.done
    }
    /* The process is gone, and the file with the agent's token goes with
       it — done, failed or stopped alike; and the run's upload socket. */
    mcp?.remove()
    upload?.close()
    clearTimeout(killTimer)
    clearInterval(ticker)
    if (flushing) await flushing

    const seen = read.seen
    let outcome = 'done'
    let errorCode = null
    if (stopped) outcome = 'stopped'
    else if (broke) {
      outcome = 'failed'
      errorCode = broke.why
      read.steps.add('error', broke.said)
    } else if (missing) {
      outcome = 'failed'
      errorCode = missing.why
      read.steps.add('error', missing.said)
    } else if (spawnError) {
      outcome = 'failed'
      errorCode = 'cli_not_started'
      read.steps.add('error', `Could not start ${settings.cli}: ${spawnError.code ?? spawnError.message}`)
    } else if (seen.errorCode) {
      outcome = 'failed'
      errorCode = seen.errorCode
    } else {
      /* Over ACP the turn's answer says how it went; the process is ended after it, whatever its code. */
      const ok = acp
        ? seen.result && !seen.isError
        : settings.cli !== 'codex'
          ? seen.result && !seen.isError && code === 0
          : code === 0 && !seen.failed
      if (!ok) {
        outcome = 'failed'
        errorCode = seen.isError || seen.failed ? 'cli_error' : 'cli_exit'
        if (!seen.result) {
          /* What it said on its standard error carries paths and user
             names: it stays on this terminal, and Tuff is told only how
             it ended. */
          const last = stderrTail
            .split('\n')
            .reverse()
            .find((l) => flat(l))
          if (last) log(`  ${settings.cli}: ${flat(read.say.mask(last), 300)}`)
          read.steps.add('error', `${PRODUCT[settings.cli] ?? settings.cli} exited with code ${code}`)
        }
      }
    }

    /* What is left, all of it, before the finish: the server takes steps
       only while the run is running. */
    for (let tries = 0; read.steps.pending && !closed && tries < 5; tries++) {
      await flush(true)
      if (read.steps.pending) await sleep(timings.backoffBase)
    }
    if (closed) return { outcome: 'closed' }

    const body = { outcome }
    const session = cliSession(settings.cli, seen.session)
    if (session) body.session_id = session
    if (errorCode) body.error_code = errorCode
    const model = flat(seen.model, 100)
    if (model) body.model = model
    if (seen.tokens) body.tokens = seen.tokens
    if (seen.cost !== undefined) body.cost_usd = seen.cost
    /* A trial's last message — what it would have done — masked and cut as untrusted text. */
    if (trial) {
      const answer = answerOf(seen.words, read.say.mask)
      if (answer) body.answer = answer
    }

    for (let tries = 0; tries < 4; tries++) {
      try {
        /* What the CLI took and no hello has said yet: what it never had goes back to Tuff's queue. */
        const ids = taken(outcome === 'done')
        const res = await call(`/api/runner/runs/${id}/finish`, ids.length ? { ...body, took: ids.slice(0, 50) } : body)
        if (res.status < 500) break
      } catch (e) {
        if (e?.name === 'AuthError') {
          onAuth(e)
          break
        }
      }
      await sleep(timings.backoffBase * 2 ** tries)
    }

    const took = minutes(Date.now() - started)
    if (outcome === 'done') log(`Done ${name} in ${took}`)
    else if (outcome === 'stopped') log(`Stopped ${name} after ${took}`)
    else log(`Failed ${name} after ${took}: ${errorCode}`)
    return body
  })()

  /** At once and without waiting: SIGKILL to the process group, for a runner about to exit. */
  function kill() {
    signal('SIGKILL')
  }

  return {
    id,
    stop,
    kill,
    done,
    give,
    holdAgain,
    took: taken,
    /** Tuff heard these: they are not said again. */
    told(ids) {
      for (const i of ids) {
        tookIds.delete(i)
        const a = awaiting.find((x) => x.id === i)
        if (a && !echoes) a.id = null
      }
    },
    get running() {
      return !exited
    },
    /** Whether a message handed to it now would reach the CLI. */
    get listening() {
      return listening && !trial
    },
  }
}
