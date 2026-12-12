// Compound Automations: Asana-style rules for Compound.
//
// Every few seconds it reads the activity of each project that has rules,
// as the Automations agent, and for each new event checks the rules: When
// (what happened) → If (the task as it is now) → Do (actions). What it does
// shows in Activity under "Automations".
//
//   node main.mjs           run
//   node main.mjs --check   say what each rule resolves to, and any problems
//
// Settings (environment):
//   COMPOUND_URL   where Compound answers, e.g. http://tuff.railway.internal:8080
//   COMPOUND_TOKEN the Automations agent's token (tok_…)
//   RULES_FILE     default ./rules.json
//   POLL_SECONDS   default 10
//   TIMEZONE       default Africa/Lagos, for due dates
//   DRY_RUN=1      decide and log, change nothing

import { readFile } from 'node:fs/promises'
import { Api } from './api.mjs'
import { compile, happened, triggered, holds, plan, RELATED } from './rules.mjs'

const BASE = process.env.COMPOUND_URL ?? 'http://localhost:8787'
const TOKEN = process.env.COMPOUND_TOKEN ?? ''
const RULES_FILE = process.env.RULES_FILE ?? new URL('./rules.json', import.meta.url).pathname
const POLL = Math.max(3, Number(process.env.POLL_SECONDS ?? 10)) * 1000
const TIMEZONE = process.env.TIMEZONE ?? 'Africa/Lagos'
const DRY = process.env.DRY_RUN === '1'
/* What one look may bring before it is treated as a bulk change (an
   import, a big move) and passed over rather than acted on line by line. */
const BULK = 150
/* Actions a minute at most, across every rule: a rule that loops or a
   mistake in rules.json does a minute's damage, not a night's. */
const PER_MINUTE = 60
/* How often names (lists, people, labels) are read again. */
const REFRESH = 5 * 60_000

const log = (msg, extra) => console.log(JSON.stringify({ at: new Date().toISOString(), msg, ...(extra ?? {}) }))

if (!TOKEN.startsWith('tok_')) {
  log('COMPOUND_TOKEN is not set: connect the Automations agent in Compound and put its token here')
  process.exit(1)
}

const api = new Api(BASE, TOKEN)
let me = null
let world = { projects: [] }
let rules = []
let readAt = 0
const cursors = new Map() // project id → { at, seen: Set }
let spent = []

async function loadWorld() {
  const projects = await api.projects()
  world = {
    projects: await Promise.all(
      projects
        .filter((p) => !p.archived_at)
        .map(async (p) => {
          const [lists, members, labels] = await Promise.all([
            api.lists(p.id),
            api.members(p.id),
            api.labels(p.id).catch(() => []),
          ])
          return { id: p.id, name: p.name, slug: p.slug, key: p.key, lists, members, labels }
        }),
    ),
  }
  const config = JSON.parse(await readFile(RULES_FILE, 'utf8'))
  const made = compile(config, world)
  rules = made.rules
  for (const p of made.problems) log('rule problem', { problem: p })
  readAt = Date.now()
  return made
}

async function check() {
  me = (await api.me()).actor
  const made = await loadWorld()
  console.log(`Signed in as ${me.name}; on ${world.projects.length} project(s): ${world.projects.map((p) => p.name).join(', ')}`)
  for (const r of made.rules) {
    const p = world.projects.find((x) => x.id === r.project)
    console.log(`✓ ${r.name} — ${p.name}: when ${r.trigger}, ${r.steps.length} action(s)`)
  }
  for (const p of made.problems) console.log(`✗ ${p}`)
  process.exit(made.problems.length ? 1 : 0)
}

/* New lines of a project's activity since the last look, oldest first. */
async function fresh(projectId) {
  let cur = cursors.get(projectId)
  const out = []
  let cursor = null
  for (let page = 0; page < 5; page++) {
    const d = await api.activity(projectId, cursor)
    const events = d.events ?? []
    let reached = false
    for (const e of events) {
      if (cur && e.at < cur.at) {
        reached = true
        break
      }
      if (cur?.seen.has(e.id)) continue
      out.push(e)
    }
    if (!cur || reached || !d.next_cursor || events.length === 0) break
    cursor = d.next_cursor
  }
  if (!cur) {
    // First look: start from now; what happened before is not acted on.
    cur = { at: out[0]?.at ?? new Date(0).toISOString(), seen: new Set(out.map((e) => e.id)) }
    cursors.set(projectId, cur)
    return []
  }
  for (const e of out) {
    cur.seen.add(e.id)
    if (e.at > cur.at) cur.at = e.at
  }
  if (cur.seen.size > 3000) cur.seen = new Set([...cur.seen].slice(-1500))
  return out.reverse()
}

function allowed() {
  const now = Date.now()
  spent = spent.filter((t) => now - t < 60_000)
  if (spent.length >= PER_MINUTE) return false
  spent.push(now)
  return true
}

async function directWith(personId) {
  const rooms = await api.conversations()
  return rooms.find((c) => !c.channel && !c.project_id && c.other_id === personId) ?? null
}

/* The project's own chat room: its main channel, else its first one. */
async function roomOf(projectId) {
  const rooms = (await api.conversations()).filter((c) => c.channel && c.project_id === projectId)
  return rooms.find((c) => c.name === 'main') ?? rooms[0] ?? null
}

/*
 * Tasks a finished task sets rules off on, besides itself: its parent, when
 * this was the last of its subtasks still open, and each task it was
 * holding up that now waits on nothing.
 */
async function related(task) {
  const out = []
  if (task.parent_id) {
    const parent = await api.taskWithSteps(task.parent_id).catch(() => null)
    if (parent && !parent.completed_at && parent.steps.length && parent.steps.every((s) => s.done_at))
      out.push({ task: parent, facts: { all_subtasks_completed: true } })
  }
  for (const b of task.blocks ?? []) {
    if (b.completed_at) continue
    const held = await api.task(b.id).catch(() => null)
    if (held && !held.completed_at && (held.blocked_by ?? []).every((x) => x.completed_at))
      out.push({ task: held, facts: { unblocked: true } })
  }
  return out
}

async function run(rule, task, event, project) {
  const people = project.members
  const byName = event.actor_name ?? people.find((p) => p.actor_id === event.actor_id)?.name
  const ops = plan(rule, task, { project, people, timeZone: TIMEZONE, byName })
  const handle = `${project.key ?? project.name}-${task.number}`
  for (const op of ops) {
    if (!allowed()) {
      log('paused: more than the minute allows', { rule: rule.name, task: handle })
      return
    }
    const said = { rule: rule.name, task: handle, op: op.kind }
    if (DRY) {
      log('would do', { ...said, detail: op.change ?? op.project ?? op.to ?? null })
      continue
    }
    try {
      if (op.kind === 'change') await api.changeTask(task.id, op.change)
      else if (op.kind === 'comment') await api.comment(task.id, op.doc)
      else if (op.kind === 'copy') await api.copyTask(task.id, op.project, op.list)
      else if (op.kind === 'subtask') await api.addSubtask(task.id, op.title)
      else if (op.kind === 'chat') {
        const room = await roomOf(project.id)
        if (!room) {
          log('no chat room for this project that Automations is in', said)
          continue
        }
        await api.message(room.id, op.doc)
      }
      else if (op.kind === 'message') {
        const room = await directWith(op.to)
        if (room) await api.message(room.id, op.doc)
        else {
          // Automations can only write to someone who has opened a chat with
          // it once. Until then the message goes on the task as a mention.
          const name = people.find((p) => p.actor_id === op.to)?.name ?? 'them'
          const doc = structuredClone(op.doc)
          doc.content[0].content.unshift({ type: 'mention', attrs: { id: op.to, label: name } }, { type: 'text', text: ' ' })
          await api.comment(task.id, doc)
          log('no chat with this person yet, so it went on the task', { ...said, to: name })
          continue
        }
      }
      log('did', said)
    } catch (e) {
      log('failed', { ...said, error: e.message })
    }
  }
}

async function look() {
  if (Date.now() - readAt > REFRESH) await loadWorld()
  const ruled = new Set(rules.map((r) => r.project))
  for (const project of world.projects) {
    if (!ruled.has(project.id)) continue
    let events
    try {
      events = await fresh(project.id)
    } catch (e) {
      log('could not read activity', { project: project.name, error: e.message })
      continue
    }
    if (events.length > BULK) {
      log('bulk change passed over', { project: project.name, events: events.length })
      continue
    }
    const mine = rules.filter((r) => r.project === project.id)
    const wantsRelated = mine.some((r) => RELATED.includes(r.trigger))
    /* Two subtasks finished in one look set their parent off once, not twice. */
    const onceThisLook = new Set()
    for (const event of events) {
      if (event.actor_id === me.id) continue // its own doing never sets a rule off
      const facts = happened(event)
      if (!facts) continue
      let first
      try {
        first = await api.task(event.object_id)
      } catch (e) {
        log('could not read the task', { error: e.message })
        continue
      }
      if (!first || first.deleted_at || first.project_id !== project.id) continue
      // The task the event is about, then any it sets off besides itself.
      const targets = [{ task: first, facts }]
      if (facts.completed && wantsRelated) targets.push(...(await related(first).catch(() => [])))
      for (const target of targets) {
        let task = target.task
        for (const rule of mine) {
          if (rule.trigger !== 'commented' && target.facts.commented) continue
          task ??= await api.task(target.task.id).catch(() => null)
          if (!task || task.deleted_at) break
          if (triggered(rule, target.facts, task) && holds(rule, task)) {
            if (RELATED.includes(rule.trigger)) {
              const key = `${rule.id}:${task.id}`
              if (onceThisLook.has(key)) continue
              onceThisLook.add(key)
            }
            log('fired', { rule: rule.name, task: `${project.key}-${task.number}`, by: event.actor_name })
            await run(rule, task, event, project)
            task = null // read it again for the next rule: this one may have changed it
          }
        }
      }
    }
  }
}

async function main() {
  if (process.argv.includes('--check')) return check()
  me = (await api.me()).actor
  await loadWorld()
  log('started', { as: me.name, rules: rules.length, projects: world.projects.length, dry_run: DRY })
  for (;;) {
    try {
      await look()
    } catch (e) {
      log('look failed', { error: e.message })
    }
    await new Promise((r) => setTimeout(r, POLL))
  }
}

main().catch((e) => {
  log('stopped', { error: e.message })
  process.exit(1)
})
