/**
 * What each CLI has on this machine, for the agent's Capabilities tab:
 * its skills and its MCP servers, by name,
 * kind and where they come from — never their configuration. A server's
 * command, address, headers and environment stay here; so does a skill's
 * text. Only `ours` says anything about where a server points: whether it
 * reaches the same Tuff, which a run already turns off (`mcp.js`).
 *
 * Claude Code: skills in `~/.claude/skills/<name>/SKILL.md`, in the working
 * folder's `.claude/skills` and above, and in the enabled plugins'
 * `skills`; MCP servers in `~/.claude.json` (its own and the working
 * folder's project entry), `.mcp.json` in the working folder and above, and
 * the plugins' `.mcp.json`. Codex: skills in `~/.codex/skills`,
 * `~/.agents/skills` and the working folder's `.agents/skills` and
 * `.codex/skills`; MCP servers in `~/.codex/config.toml` and the working
 * folder's `.codex/config.toml`. Antigravity: below, at `agy`.
 *
 * Read in the background, at most every few minutes (`capabilities`), so
 * a slow disk never holds a hello up; a file that cannot be read or parsed
 * is skipped.
 */
import { readdir, readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { cursorServers, grokServers, opencodeHome, opencodeServers } from './acp.js'
import { flat, MCP_NAME } from './fields.js'
import { agyServers, geminiHome, parseCodexToml, pointsAt } from './mcp.js'

export const MAX_SKILLS = 200
export const MAX_MCP = 100
export const NAME_MAX = 100
export const SOURCE_MAX = 60
const TRANSPORTS = ['stdio', 'http', 'sse', 'ws']

/** The working folder and every folder above it. */
function upwards(dir) {
  const out = []
  let d = resolve(dir)
  for (;;) {
    out.push(d)
    const up = dirname(d)
    if (up === d) return out
    d = up
  }
}

const text = async (file, max = 1 << 20) => {
  try {
    const t = await readFile(file, 'utf8')
    return t.length > max ? null : t
  } catch {
    return null
  }
}

const json = async (file) => {
  const t = await text(file, 8 << 20)
  if (t === null) return null
  try {
    const v = JSON.parse(t)
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null
  } catch {
    return null
  }
}

const objectOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)

/** A name as the hello sends it: one line, no quotes, at most 100 characters. */
const nameOf = (v) => flat(v, NAME_MAX)
const sourceOf = (v) => flat(v, SOURCE_MAX) ?? 'unknown'

/** A skill's name: its `SKILL.md`'s own `name:`, or its folder's. */
async function skillName(folder, entry) {
  const t = await text(join(folder, entry, 'SKILL.md'), 256 << 10)
  if (t === null) return null
  const head = t.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const said = head?.[1].match(/^name:\s*["']?([^"'\r\n]+?)["']?\s*$/m)?.[1]
  return nameOf(said) ?? nameOf(entry)
}

/** Every `<folder>/<name>/SKILL.md`, as `{ name, source }`. */
async function skillsIn(folder, source, prefix = '') {
  let entries
  try {
    entries = await readdir(folder, { withFileTypes: true })
  } catch {
    return []
  }
  const out = []
  for (const e of entries) {
    if (out.length >= MAX_SKILLS) break
    if (e.name.startsWith('.') || !(e.isDirectory() || e.isSymbolicLink())) continue
    const name = await skillName(folder, e.name)
    if (name) out.push({ name: nameOf(`${prefix}${name}`), source: sourceOf(source) })
  }
  return out
}

/** One MCP server's kind, from its config's own words. */
function transportOf(config) {
  const c = objectOf(config) ?? {}
  if (typeof c.type === 'string' && TRANSPORTS.includes(c.type)) return c.type
  if (typeof c.transport === 'string' && TRANSPORTS.includes(c.transport)) return c.transport
  if (typeof c.command === 'string') return 'stdio'
  if (typeof c.url === 'string' || typeof c.serverUrl === 'string' || typeof c.httpUrl === 'string') return 'http'
  return 'unknown'
}

const ourOf = (config, server) => {
  try {
    return pointsAt(config, server)
  } catch {
    return false
  }
}

/** Kept to the caps, first come first kept, one entry per name and source. */
function capped(list, max) {
  const seen = new Set()
  const out = []
  for (const x of list) {
    if (!x?.name || out.length >= max) continue
    const key = `${x.name}\n${x.source}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(x)
  }
  return out
}

/** Claude Code's enabled plugins, `{ name, path }`, from its own record of them. */
async function claudePlugins(base) {
  const installed = await json(join(base, 'plugins', 'installed_plugins.json'))
  const settings = await json(join(base, 'settings.json'))
  const enabled = objectOf(settings?.enabledPlugins) ?? {}
  const out = []
  for (const [key, list] of Object.entries(objectOf(installed?.plugins) ?? {})) {
    if (enabled[key] === false) continue
    const entry = Array.isArray(list) ? list[0] : objectOf(list)
    const path = entry?.installPath
    if (typeof path !== 'string' || !isAbsolute(path)) continue
    const name = nameOf(key.split('@')[0])
    if (name) out.push({ name, path })
    if (out.length >= 50) break
  }
  return out
}

async function claude({ dir, home, env, server }) {
  const base = env.CLAUDE_CONFIG_DIR || join(home, '.claude')
  const ups = upwards(dir)
  const plugins = await claudePlugins(base)

  const skills = [...(await skillsIn(join(base, 'skills'), 'user'))]
  for (const d of ups) {
    if (d === home) continue
    skills.push(...(await skillsIn(join(d, '.claude', 'skills'), 'project')))
  }
  for (const p of plugins) skills.push(...(await skillsIn(join(p.path, 'skills'), `plugin:${p.name}`, `${p.name}:`)))

  /* In Claude Code's own order: the working folder's entry, its
     `.mcp.json`, the person's own, then the plugins'. */
  const mcp = []
  const add = (servers, source) => {
    for (const [name, config] of Object.entries(objectOf(servers) ?? {})) {
      const n = nameOf(name)
      if (n) mcp.push({ name: n, transport: transportOf(config), source: sourceOf(source), ours: ourOf(config, server) })
    }
  }
  const main = await json(join(env.CLAUDE_CONFIG_DIR || home, '.claude.json'))
  const projects = objectOf(main?.projects) ?? {}
  for (const d of ups) add(objectOf(projects[d])?.mcpServers, 'local')
  for (const d of ups) add((await json(join(d, '.mcp.json')))?.mcpServers, 'project')
  add(main?.mcpServers, 'user')
  for (const p of plugins) {
    const file = await json(join(p.path, '.mcp.json'))
    add(file?.mcpServers ?? file, `plugin:${p.name}`)
  }
  return { skills: capped(skills, MAX_SKILLS), mcp: capped(mcp, MAX_MCP) }
}

async function codex({ dir, home, env, server }) {
  const base = env.CODEX_HOME || join(home, '.codex')
  const ups = upwards(dir)
  const skills = [...(await skillsIn(join(base, 'skills'), 'user')), ...(await skillsIn(join(home, '.agents', 'skills'), 'user'))]
  for (const d of ups) {
    if (d === home) continue
    skills.push(...(await skillsIn(join(d, '.agents', 'skills'), 'project')))
    skills.push(...(await skillsIn(join(d, '.codex', 'skills'), 'project')))
  }
  const mcp = []
  const files = [
    { file: join(base, 'config.toml'), source: 'user' },
    ...ups.filter((d) => d !== home).map((d) => ({ file: join(d, '.codex', 'config.toml'), source: 'project' })),
  ]
  for (const { file, source } of files) {
    const t = await text(file)
    if (t === null) continue
    let parsed
    try {
      parsed = parseCodexToml(t)
    } catch {
      continue
    }
    for (const [name, strings] of parsed.servers) {
      const n = nameOf(name)
      if (!n || n === MCP_NAME) continue
      mcp.push({ name: n, transport: parsed.transports?.get(name) ?? 'unknown', source, ours: ourOf(strings, server) })
    }
  }
  return { skills: capped(skills, MAX_SKILLS), mcp: capped(mcp, MAX_MCP) }
}

/* Antigravity: skills in `~/.gemini/config/skills`, `~/.agents/skills`
   and the working folder's `.agents/skills` and above, and in each
   plugin's `skills` in `~/.gemini/config/plugins`; MCP servers wherever a
   run reads them (`agyServers` in `mcp.js`), a plugin's by the name
   Antigravity gives it, `<plugin>_<server>`. */
async function agy({ dir, home, server }) {
  const g = geminiHome(home)
  const ups = upwards(dir)
  const skills = [...(await skillsIn(join(g, 'config', 'skills'), 'user')), ...(await skillsIn(join(home, '.agents', 'skills'), 'user'))]
  for (const d of ups) {
    if (d === home) continue
    skills.push(...(await skillsIn(join(d, '.agents', 'skills'), 'project')))
  }
  let plugins = []
  try {
    plugins = (await readdir(join(g, 'config', 'plugins'), { withFileTypes: true })).filter((e) => e.isDirectory() || e.isSymbolicLink())
  } catch {}
  for (const p of plugins.slice(0, 50))
    skills.push(...(await skillsIn(join(g, 'config', 'plugins', p.name, 'skills'), `plugin:${p.name}`, `${p.name}:`)))

  const mcp = []
  for (const { names, config, source } of agyServers({ dir, home }).servers) {
    const n = nameOf(names[0])
    if (n && n !== MCP_NAME) mcp.push({ name: n, transport: transportOf(config), source: sourceOf(source), ours: ourOf(config, server) })
  }
  return { skills: capped(skills, MAX_SKILLS), mcp: capped(mcp, MAX_MCP) }
}

/* Grok Build: skills in `~/.grok/skills` and `.grok/skills` in the working
   folder and above; MCP servers in `~/.grok/config.toml` and
   `.grok/config.toml` there. Cursor: skills in `~/.cursor/skills` and
   `.cursor/skills`; MCP servers in `~/.cursor/mcp.json` and
   `.cursor/mcp.json`. Each reads more besides — Grok Build reads Claude
   Code's and Cursor's too — which those CLIs' own lists show. */
function acpReader(own, servers) {
  return async ({ dir, home, env, server }) => {
    const ups = upwards(dir)
    const skills = [...(await skillsIn(join(home, own, 'skills'), 'user'))]
    for (const d of ups) {
      if (d === home) continue
      skills.push(...(await skillsIn(join(d, own, 'skills'), 'project')))
    }
    const mcp = []
    for (const { name, config, source } of servers({ dirs: [dir], home, env }).servers) {
      const n = nameOf(name)
      if (!n || n === MCP_NAME) continue
      const transport = Array.isArray(config) ? (config.some((x) => /^https?:/i.test(x)) ? 'http' : 'stdio') : transportOf(config)
      mcp.push({ name: n, transport, source, ours: ourOf(config, server) })
    }
    return { skills: capped(skills, MAX_SKILLS), mcp: capped(mcp, MAX_MCP) }
  }
}

/* OpenCode: skills in its own folder (`~/.config/opencode/skill` or
   `skills`) and `.opencode/skill` or `skills` in the working folder and
   above; MCP servers in its configs (`opencodeServers`). It reads Claude
   Code's skills too, which Claude Code's list shows. */
async function opencode({ dir, home, env, server }) {
  const skills = []
  for (const sub of ['skill', 'skills']) skills.push(...(await skillsIn(join(opencodeHome(home, env, dir), sub), 'user')))
  for (const d of upwards(dir)) {
    if (d === home) continue
    for (const sub of ['skill', 'skills']) skills.push(...(await skillsIn(join(d, '.opencode', sub), 'project')))
  }
  const mcp = []
  for (const { name, config, source } of opencodeServers({ dirs: [dir], home, env }).servers) {
    const n = nameOf(name)
    if (!n || n === MCP_NAME) continue
    /* OpenCode's own words for a transport: `local` is a command it starts, `remote` an address. */
    const transport = config.type === 'local' ? 'stdio' : config.type === 'remote' ? 'http' : transportOf(config)
    mcp.push({ name: n, transport, source: source === 'managed' ? 'user' : source, ours: ourOf(config, server) })
  }
  return { skills: capped(skills, MAX_SKILLS), mcp: capped(mcp, MAX_MCP) }
}

const READERS = { claude, codex, agy, grok: acpReader('.grok', grokServers), cursor: acpReader('.cursor', cursorServers), opencode }

/**
 * Every CLI's lists, read now: `{ skills: { claude, codex, agy }, mcp: {
 * claude, codex, agy } }`. One CLI's lists failing to read is that CLI's
 * lists empty.
 */
export async function inventory({ dir, server, env = process.env, home = env.HOME || homedir() }) {
  const skills = {}
  const mcp = {}
  for (const [cli, read] of Object.entries(READERS)) {
    try {
      const got = await read({ dir, home, env, server })
      skills[cli] = got.skills
      mcp[cli] = got.mcp
    } catch {
      skills[cli] = []
      mcp[cli] = []
    }
  }
  return { skills, mcp }
}

/**
 * The lists, kept: `get(clis)` answers at once with what was last read —
 * for those CLIs alone, or null before the first read has finished — and
 * starts a read in the background when the last is older than `everyMs`.
 */
export function capabilities({ dir, server, env = process.env, home, everyMs = 5 * 60 * 1000, read = inventory, now = () => Date.now() }) {
  let kept = null
  let at = null
  let reading = null
  function refresh() {
    if (reading) return reading
    reading = Promise.resolve()
      .then(() => read({ dir, server, env, home: home ?? env.HOME ?? homedir() }))
      .then((v) => {
        kept = v
      })
      .catch(() => {})
      .finally(() => {
        at = now()
        reading = null
      })
    return reading
  }
  return {
    refresh,
    get(clis = Object.keys(READERS)) {
      if (!reading && (at === null || now() - at >= everyMs)) refresh()
      if (!kept) return null
      const pick = (all) => Object.fromEntries(clis.filter((c) => Array.isArray(all?.[c])).map((c) => [c, all[c]]))
      return { skills: pick(kept.skills), mcp: pick(kept.mcp) }
    },
  }
}
