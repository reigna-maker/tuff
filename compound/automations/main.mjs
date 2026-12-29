// Compound Automations: Asana-style rules for Compound.
//
// Every few seconds it reads the activity of each project that has rules,
// as the Automations agent, and for each new event checks the rules: When
// (what happened) → If (the task as it is now) → Do (actions). Each morning
// it also looks at due dates (due_in, overdue) and writes the day's summary
// (every_day). What it does in Compound shows in Activity under
// "Automations"; what it says in Slack is said by the Compound app.
//
//   node main.mjs           run
//   node main.mjs --check   say what each rule resolves to, and any problems
//
// Settings (environment):
//   COMPOUND_URL      where Compound answers, e.g. http://tuff.railway.internal:8080
//   COMPOUND_TOKEN    the Automations agent's token (tok_…), one workspace
//   COMPOUND_TOKEN_*  one more per further workspace: COMPOUND_TOKEN_TSO, …
//                     (an agent and its token belong to one workspace)
//   PUBLIC_URL        Compound's address for links, default https://compound.adedire.net
//   SLACK_BOT_TOKEN   the Compound Slack app's bot token (xoxb-…), for the slack actions
//   RULES_FILE        default ./rules.json
//   POLL_SECONDS      default 10
//   TIMEZONE          default Africa/Lagos, for due dates and the morning
//   DRY_RUN=1         decide and log, change nothing and say nothing

import { readFile } from 'node:fs/promises'
import { Api } from './api.mjs'
import { Slack } from './slack.mjs'
import {
  compile,
  happened,
  triggered,
  holds,
  plan,
  dayFrom,
  richText,
  slackText,
  sayDay,
  whoIs,
  SLACK_SAYS,
  RELATED,
  TIMED,
} from './rules.mjs'

const BASE = process.env.COMPOUND_URL ?? 'http://localhost:8787'
const PUBLIC_URL = (process.env.PUBLIC_URL ?? 'https://compound.adedire.net').replace(/\/+$/, '')
const RULES_FILE = process.env.RULES_FILE ?? new URL('./rules.json', import.meta.url).pathname
const POLL = Math.max(3, Number(process.env.POLL_SECONDS ?? 10)) * 1000
const TIMEZONE = process.env.TIMEZONE ?? 'Africa/Lagos'
const DRY = process.env.DRY_RUN === '1'
/* What one look may bring before it is treated as a bulk change (an
   import, a big move) and passed over rather than acted on line by line. */
const BULK = 150
/* Actions a minute at most, across every rule and workspace: a rule that
   loops or a mistake in rules.json does a minute's damage, not a night's. */
const PER_MINUTE = 60
/* How often names (lists, people, labels) are read again. */
const REFRESH = 5 * 60_000
/* The same news about the same task in the same place, said twice within
   this, is said once: a task made and then given to someone a moment later
   is one announcement, not two. */
const ONCE = 2 * 60_000

const log = (msg, extra) => console.log(JSON.stringify({ at: new Date().toISOString(), msg, ...(extra ?? {}) }))

const tokens = Object.entries(process.env)
  .filter(([k, v]) => /^COMPOUND_TOKEN(_[A-Z0-9_]+)?$/.test(k) && String(v ?? '').startsWith('tok_'))
  .map(([k, v]) => ({ label: k === 'COMPOUND_TOKEN' ? 'main' : k.slice('COMPOUND_TOKEN_'.length).toLowerCase(), token: v }))
if (tokens.length === 0) {
  log('COMPOUND_TOKEN is not set: connect the Automations agent in Compound and put its token here')
  process.exit(1)
}
const slackToken = process.env.SLACK_BOT_TOKEN ?? ''
const slack = slackToken.startsWith('xoxb-') ? new Slack(slackToken) : null

let config = { rules: [] }
let spent = []
const recent = new Map() // what was said where, and when → once in ONCE

function allowed() {
  const now = Date.now()
  spent = spent.filter((t) => now - t < 60_000)
  if (spent.length >= PER_MINUTE) return false
  spent.push(now)
  return true
}

function sayOnce(key) {
  const now = Date.now()
  for (const [k, t] of recent) if (now - t > ONCE) recent.delete(k)
  if (recent.has(key)) return false
  recent.set(key, now)
  return true
}

/* The time of day in TIMEZONE, as HH:MM. */
const clock = (now = new Date()) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TIMEZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now)

/* Announcing and being given a task are one kind of news; the rest are each their own. */
const family = (trigger) => (trigger === 'added' || trigger === 'assigned' ? 'given' : trigger)

/* Words for Compound's own chat, from a Slack line: no Slack markup. */
const plain = (text, filled) =>
  String(text)
    .replace(/\*/g, '')
    .replace(/\{assignees\}/g, filled.assignees)
    .replace(/\{due\}/g, filled.due)
    .replace(/\{link\}/g, filled.link)

class Workspace {
  constructor(label, token) {
    this.label = label
    this.api = new Api(BASE, token)
    this.me = null
    this.slug = null
    this.name = label
    this.world = { projects: [] }
    this.rules = []
    this.readAt = 0
    this.cursors = new Map() // project id → { at, seen: Set }
    this.ranOn = new Map() // timed rule key → the day it last ran
    this.known = new Set() // timed rule keys seen, so a restart doesn't catch up
  }

  async load() {
    this.me ??= (await this.api.me()).actor
    if (!this.slug) {
      const ws = await this.api.workspace().catch(() => null)
      if (ws) {
        this.slug = ws.slug
        this.name = ws.name ?? this.label
      }
    }
    const projects = await this.api.projects()
    this.world = {
      projects: await Promise.all(
        projects
          .filter((p) => !p.archived_at)
          .map(async (p) => {
            const [lists, members, labels] = await Promise.all([
              this.api.lists(p.id),
              this.api.members(p.id),
              this.api.labels(p.id).catch(() => []),
            ])
            return { id: p.id, name: p.name, slug: p.slug, key: p.key, lists, members, labels }
          }),
      ),
    }
    const made = compile(config, this.world)
    this.rules = made.rules
    for (const p of made.problems) log('rule problem', { workspace: this.name, problem: p })
    /* A morning rule first seen after its hour starts tomorrow: a restart at
       noon does not say the morning's things again. */
    const today = dayFrom(0, TIMEZONE)
    for (const r of this.rules.filter((x) => TIMED.includes(x.trigger))) {
      const key = this.timedKey(r)
      if (this.known.has(key)) continue
      this.known.add(key)
      if (clock() >= r.at) this.ranOn.set(key, today)
    }
    this.readAt = Date.now()
    return made
  }

  timedKey(r) {
    return r.trigger === 'every_day' ? `${r.id}:all` : `${r.id}:${r.project}`
  }

  link(project, task) {
    return this.slug ? `${PUBLIC_URL}/${this.slug}/${project.slug}/tasks/${task.number}` : null
  }

  /* New lines of a project's activity since the last look, oldest first. */
  async fresh(projectId) {
    let cur = this.cursors.get(projectId)
    const out = []
    let cursor = null
    for (let page = 0; page < 5; page++) {
      const d = await this.api.activity(projectId, cursor)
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
      this.cursors.set(projectId, cur)
      return []
    }
    for (const e of out) {
      cur.seen.add(e.id)
      if (e.at > cur.at) cur.at = e.at
    }
    if (cur.seen.size > 3000) cur.seen = new Set([...cur.seen].slice(-1500))
    return out.reverse()
  }

  async directWith(personId) {
    const rooms = await this.api.conversations()
    return rooms.find((c) => !c.channel && !c.project_id && c.other_id === personId) ?? null
  }

  /* The project's own chat room: its main channel, else its first one. */
  async roomOf(projectId) {
    const rooms = (await this.api.conversations()).filter((c) => c.channel && c.project_id === projectId)
    return rooms.find((c) => c.name === 'main') ?? rooms[0] ?? null
  }

  /*
   * Tasks a finished task sets rules off on, besides itself: its parent, when
   * this was the last of its subtasks still open, and each task it was
   * holding up that now waits on nothing.
   */
  async related(task) {
    const out = []
    if (task.parent_id) {
      const parent = await this.api.taskWithSteps(task.parent_id).catch(() => null)
      if (parent && !parent.completed_at && parent.steps.length && parent.steps.every((s) => s.done_at))
        out.push({ task: parent, facts: { all_subtasks_completed: true } })
    }
    for (const b of task.blocks ?? []) {
      if (b.completed_at) continue
      const held = await this.api.task(b.id).catch(() => null)
      if (held && !held.completed_at && (held.blocked_by ?? []).every((x) => x.completed_at))
        out.push({ task: held, facts: { unblocked: true } })
    }
    return out
  }

  /* A message to one person: in Slack when they are found there, else in
     Compound's own chat, else on the task with them mentioned. */
  async tell(personId, slackLine, compoundDoc, task, project, said) {
    const people = project.members
    const name = people.find((p) => p.actor_id === personId)?.name
    if (slack && name) {
      const sid = await slack.personId(name, config.slack_people ?? {}).catch(() => null)
      if (sid) {
        if (!sayOnce(`dm:${sid}:${task.id}:${said.family}`)) return
        await slack.dm(sid, slackLine)
        log('did', { ...said, to: name, where: 'slack' })
        return
      }
    }
    if (!sayOnce(`dm:${personId}:${task.id}:${said.family}`)) return
    const room = await this.directWith(personId)
    if (room) {
      await this.api.message(room.id, compoundDoc)
      log('did', { ...said, to: name, where: 'compound' })
      return
    }
    // Automations can only write to someone who has opened a chat with it
    // once. Until then the message goes on the task as a mention.
    const doc = structuredClone(compoundDoc)
    doc.content[0].content.unshift({ type: 'mention', attrs: { id: personId, label: name ?? 'them' } }, { type: 'text', text: ' ' })
    await this.api.comment(task.id, doc)
    log('no chat with this person yet, so it went on the task', { ...said, to: name })
  }

  async run(rule, task, event, project, facts = null) {
    const people = project.members
    const byId = event?.actor_id ?? null
    const byName = event?.actor_name ?? people.find((p) => p.actor_id === byId)?.name
    const ops = plan(rule, task, { project, people, timeZone: TIMEZONE, byName })
    const handle = `${project.key ?? project.name}-${task.number}`
    const link = this.link(project, task)
    for (const op of ops) {
      if (!allowed()) {
        log('paused: more than the minute allows', { rule: rule.name, task: handle })
        return
      }
      const said = { workspace: this.name, rule: rule.name, task: handle, op: op.kind, family: family(rule.trigger) }
      const line = (template) =>
        slackText(template || SLACK_SAYS[rule.trigger] || SLACK_SAYS.other, {
          task,
          project,
          listName: op.listName,
          byName,
          people,
          link,
          timeZone: TIMEZONE,
        })
      if (DRY) {
        const detail =
          op.kind === 'slack'
            ? { channel: op.channel, text: line(op.text) }
            : op.kind === 'slack_dm'
              ? { to: op.to, text: line(op.text) }
              : op.kind === 'slack_team'
                ? { text: line(op.text) }
                : (op.change ?? op.project ?? op.to ?? null)
        log('would do', { ...said, detail })
        continue
      }
      try {
        if (op.kind === 'change') await this.api.changeTask(task.id, op.change)
        else if (op.kind === 'comment') await this.api.comment(task.id, op.doc)
        else if (op.kind === 'copy') await this.api.copyTask(task.id, op.project, op.list)
        else if (op.kind === 'subtask') await this.api.addSubtask(task.id, op.title)
        else if (op.kind === 'chat') {
          const room = await this.roomOf(project.id)
          if (!room) {
            log('no chat room for this project that Automations is in', said)
            continue
          }
          await this.api.message(room.id, op.doc)
        } else if (op.kind === 'message') {
          const room = await this.directWith(op.to)
          if (room) await this.api.message(room.id, op.doc)
          else {
            const name = people.find((p) => p.actor_id === op.to)?.name ?? 'them'
            const doc = structuredClone(op.doc)
            doc.content[0].content.unshift({ type: 'mention', attrs: { id: op.to, label: name } }, { type: 'text', text: ' ' })
            await this.api.comment(task.id, doc)
            log('no chat with this person yet, so it went on the task', { ...said, to: name })
            continue
          }
        } else if (op.kind === 'slack') {
          if (!slack) {
            log('no SLACK_BOT_TOKEN, so nothing was said in Slack', said)
            continue
          }
          if (!sayOnce(`ch:${op.channel}:${task.id}:${said.family}`)) continue
          await slack.post(op.channel, line(op.text))
        } else if (op.kind === 'slack_dm') {
          const ids = new Set()
          for (const who of op.to) {
            // Given to someone: the ones just given it, not everyone already on it.
            if (who === 'assignees') for (const id of facts?.assigned ?? task.assignee_ids ?? []) ids.add(id)
            else if (who === 'by') {
              // The one who gave it hears it was given, unless they gave it to themselves.
              if (byId && !(task.assignee_ids ?? []).includes(byId)) ids.add(byId)
            } else ids.add(who)
          }
          ids.delete(this.me.id)
          const names = (task.assignee_ids ?? []).map((id) => people.find((p) => p.actor_id === id)?.name).filter(Boolean)
          const doc = richText(
            plain(op.text || SLACK_SAYS[rule.trigger] || SLACK_SAYS.other, {
              assignees: names.length ? names.join(', ') : 'nobody yet',
              due: sayDay(task.due_on, TIMEZONE),
              link: link ?? '',
            }),
            { task, project, listName: op.listName, byName, people },
          )
          for (const id of ids) await this.tell(id, line(op.text), doc, task, project, said)
          continue
        } else if (op.kind === 'slack_team') {
          if (!slack) {
            log('no SLACK_BOT_TOKEN, so nothing was said in Slack', said)
            continue
          }
          const teams = config.teams ?? {}
          const channels = new Set()
          for (const id of task.assignee_ids ?? []) {
            const name = people.find((p) => p.actor_id === id)?.name
            const hit = Object.entries(teams).find(([k]) => k.trim().toLowerCase() === String(name ?? '').trim().toLowerCase())
            if (hit) channels.add(String(hit[1]).replace(/^#/, ''))
            else if (name) log('no team channel for this person in rules.json "teams"', { ...said, person: name })
          }
          for (const ch of channels) {
            if (!sayOnce(`ch:${ch}:${task.id}:${said.family}`)) continue
            await slack.post(ch, line(op.text))
          }
          if (channels.size === 0) continue
        }
        log('did', said)
      } catch (e) {
        log('failed', { ...said, error: e.message })
      }
    }
  }

  async look() {
    if (Date.now() - this.readAt > REFRESH) await this.load()
    const ruled = new Set(this.rules.filter((r) => !TIMED.includes(r.trigger)).map((r) => r.project))
    for (const project of this.world.projects) {
      if (!ruled.has(project.id)) continue
      let events
      try {
        events = await this.fresh(project.id)
      } catch (e) {
        log('could not read activity', { workspace: this.name, project: project.name, error: e.message })
        continue
      }
      if (events.length > BULK) {
        log('bulk change passed over', { workspace: this.name, project: project.name, events: events.length })
        continue
      }
      const mine = this.rules.filter((r) => r.project === project.id && !TIMED.includes(r.trigger))
      const wantsRelated = mine.some((r) => RELATED.includes(r.trigger))
      /* Two subtasks finished in one look set their parent off once, not twice. */
      const onceThisLook = new Set()
      for (const event of events) {
        if (event.actor_id === this.me.id) continue // its own doing never sets a rule off
        const facts = happened(event)
        if (!facts) continue
        let first
        try {
          first = await this.api.task(event.object_id)
        } catch (e) {
          log('could not read the task', { error: e.message })
          continue
        }
        if (!first || first.deleted_at || first.project_id !== project.id) continue
        // The task the event is about, then any it sets off besides itself.
        const targets = [{ task: first, facts }]
        if (facts.completed && wantsRelated) targets.push(...(await this.related(first).catch(() => [])))
        for (const target of targets) {
          let task = target.task
          for (const rule of mine) {
            if (rule.trigger !== 'commented' && target.facts.commented) continue
            task ??= await this.api.task(target.task.id).catch(() => null)
            if (!task || task.deleted_at) break
            if (triggered(rule, target.facts, task) && holds(rule, task)) {
              if (RELATED.includes(rule.trigger)) {
                const key = `${rule.id}:${task.id}`
                if (onceThisLook.has(key)) continue
                onceThisLook.add(key)
              }
              log('fired', { workspace: this.name, rule: rule.name, task: `${project.key}-${task.number}`, by: event.actor_name })
              await this.run(rule, task, event, project, target.facts)
              task = null // read it again for the next rule: this one may have changed it
            }
          }
        }
      }
    }
    await this.timed()
  }

  /* Open top-level tasks of a project due between two days, both kept. */
  async dueBetween(projectId, from, to) {
    const out = []
    let cursor = null
    for (let page = 0; page < 10; page++) {
      const d = await this.api.tasksOnDays(projectId, from, to, cursor)
      for (const t of d.tasks ?? []) if (!t.completed_at && !t.deleted_at && t.due_on && t.due_on >= from && t.due_on <= to) out.push(t)
      cursor = d.next_cursor
      if (!cursor) break
    }
    return out
  }

  /* The morning's rules, each once a day at its hour. */
  async timed() {
    const today = dayFrom(0, TIMEZONE)
    const now = clock()
    const due = this.rules.filter((r) => TIMED.includes(r.trigger) && now >= r.at && this.ranOn.get(this.timedKey(r)) !== today)
    const summaries = new Map() // rule id → its projects
    for (const rule of due) {
      this.ranOn.set(this.timedKey(rule), today)
      const project = this.world.projects.find((p) => p.id === rule.project)
      if (!project) continue
      if (rule.trigger === 'every_day') {
        if (!summaries.has(rule.id)) summaries.set(rule.id, { rule, projects: [] })
        continue
      }
      try {
        const day = dayFrom(rule.trigger === 'due_in' ? rule.value : -1, TIMEZONE)
        const tasks =
          rule.trigger === 'due_in' ? await this.dueBetween(project.id, day, day) : await this.dueBetween(project.id, dayFrom(-99, TIMEZONE), day)
        for (const task of tasks) {
          if (!holds(rule, task)) continue
          log('fired', { workspace: this.name, rule: rule.name, task: `${project.key}-${task.number}`, due: task.due_on })
          await this.run(rule, task, null, project)
        }
      } catch (e) {
        log('could not read due dates', { workspace: this.name, project: project.name, error: e.message })
      }
    }
    for (const { rule } of summaries.values()) {
      const projects = this.world.projects.filter((p) => this.rules.some((r) => r.id === rule.id && r.project === p.id))
      for (const step of rule.steps.filter((s) => s.kind === 'slack_summary')) await this.summary(rule, step, projects, today)
    }
  }

  /* What happened to a project's tasks in the last day: finished, cancelled. */
  async yesterday(projectId, since) {
    const done = []
    const cancelled = []
    let cursor = null
    for (let page = 0; page < 10; page++) {
      const d = await this.api.activity(projectId, cursor)
      const events = d.events ?? []
      let older = false
      for (const e of events) {
        if (e.at < since) {
          older = true
          break
        }
        if (e.object_type !== 'task' || e.action !== 'task.update') continue
        const m = e.meta && typeof e.meta === 'object' ? e.meta : {}
        const item = { id: e.object_id, title: e.object_title ?? 'A task', number: e.task_number ?? null }
        if (m.finished === true) done.push(item)
        else if (typeof m.moved_to === 'string' && /cancel/i.test(m.moved_to)) cancelled.push(item)
      }
      cursor = d.next_cursor
      if (older || !cursor || events.length === 0) break
    }
    const one = (xs) => [...new Map(xs.map((x) => [x.id, x])).values()]
    return { done: one(done), cancelled: one(cancelled) }
  }

  /* The morning summary: each project with something to say, in one message. */
  async summary(rule, step, projects, today) {
    const since = new Date(Date.now() - 24 * 3600_000).toISOString()
    const blocks = []
    const listOf = (items, project) => {
      const shown = items.slice(0, 5).map((t) => {
        const link = t.number ? this.link(project, t) : null
        const title = String(t.title).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        return link ? `<${link}|${title}>` : title
      })
      return shown.join(' · ') + (items.length > 5 ? ` · and ${items.length - 5} more` : '')
    }
    for (const project of projects) {
      try {
        const dueToday = await this.dueBetween(project.id, today, today)
        const overdue = await this.dueBetween(project.id, dayFrom(-99, TIMEZONE), dayFrom(-1, TIMEZONE))
        const { done, cancelled } = await this.yesterday(project.id, since)
        const lines = []
        if (dueToday.length) lines.push(`• Due today (${dueToday.length}): ${listOf(dueToday, project)}`)
        if (overdue.length) lines.push(`• Overdue (${overdue.length}): ${listOf(overdue, project)}`)
        if (done.length) lines.push(`• Done since yesterday (${done.length}): ${listOf(done, project)}`)
        if (cancelled.length) lines.push(`• Cancelled since yesterday (${cancelled.length}): ${listOf(cancelled, project)}`)
        if (lines.length) blocks.push(`*${project.name}*\n${lines.join('\n')}`)
      } catch (e) {
        log('could not read a project for the summary', { workspace: this.name, project: project.name, error: e.message })
      }
    }
    const head = `*Morning summary · ${this.name} · ${sayDay(today, TIMEZONE)}*`
    const text = blocks.length ? `${head}\n\n${blocks.join('\n\n')}` : `${head}\nNothing due, overdue, done or cancelled. A clear day.`
    const said = { workspace: this.name, rule: rule.name, op: 'slack_summary', channel: step.channel }
    if (DRY) return log('would do', { ...said, detail: text })
    if (!slack) return log('no SLACK_BOT_TOKEN, so nothing was said in Slack', said)
    try {
      await slack.post(step.channel, text)
      log('did', said)
    } catch (e) {
      log('failed', { ...said, error: e.message })
    }
  }
}

const workspaces = tokens.map((t) => new Workspace(t.label, t.token))

async function readConfig() {
  config = JSON.parse(await readFile(RULES_FILE, 'utf8'))
}

async function check() {
  await readConfig()
  let problems = 0
  for (const w of workspaces) {
    const made = await w.load()
    console.log(`\n${w.name}: signed in as ${w.me.name}; on ${w.world.projects.length} project(s)`)
    const byRule = new Map()
    for (const r of made.rules) byRule.set(r.name, [...(byRule.get(r.name) ?? []), r])
    for (const [name, rs] of byRule) console.log(`✓ ${name}: ${rs[0].trigger}${rs[0].at ? ` at ${rs[0].at}` : ''}, in ${rs.length} project(s)`)
    for (const p of made.problems) console.log(`✗ ${p}`)
    problems += made.problems.length
  }
  if (slack) {
    try {
      const auth = await slack.call('auth.test')
      console.log(`\nSlack: signed in to ${auth.team} as ${auth.user}`)
    } catch (e) {
      console.log(`\n✗ Slack: ${e.message}`)
      problems += 1
    }
  } else console.log('\nSlack: no SLACK_BOT_TOKEN, so the slack actions only log')
  process.exit(problems ? 1 : 0)
}

async function main() {
  if (process.argv.includes('--check')) return check()
  await readConfig()
  for (const w of workspaces) {
    try {
      await w.load()
      log('started', { workspace: w.name, as: w.me.name, rules: w.rules.length, projects: w.world.projects.length, dry_run: DRY, slack: !!slack })
    } catch (e) {
      log('could not start a workspace', { workspace: w.label, error: e.message })
    }
  }
  for (;;) {
    for (const w of workspaces) {
      if (!w.me) {
        await w.load().catch((e) => log('could not start a workspace', { workspace: w.label, error: e.message }))
        if (!w.me) continue
      }
      try {
        await w.look()
      } catch (e) {
        log('look failed', { workspace: w.name, error: e.message })
      }
    }
    await new Promise((r) => setTimeout(r, POLL))
  }
}

main().catch((e) => {
  log('stopped', { error: e.message })
  process.exit(1)
})
