// Rules: When something happens to a task → If it matches → Do these things.
//
// Pure functions only: turning rules.json into rules with ids, reading what
// an activity event says happened, deciding whether a rule fires, and
// planning what it does. main.mjs carries the plan out through the API.
// Everything here is tested in rules.test.mjs.

export const TRIGGERS = [
  'added',
  'moved_to',
  'completed',
  'all_subtasks_completed',
  'reopened',
  'assigned',
  'unblocked',
  'due_date_changed',
  'priority_set',
  'label_added',
  'commented',
  /* On the clock rather than on something happening: looked at once a day,
     at "at" (default 08:00 in TIMEZONE). */
  'due_in',
  'overdue',
  'every_day',
]
/* Triggers read from the calendar each morning, not from activity. */
export const TIMED = ['due_in', 'overdue', 'every_day']
/* Triggers that fire on a task other than the one the event is about: the
   parent of the subtask that was finished, the tasks a finished task was
   holding up. main.mjs works out which, and asks with these facts. */
export const RELATED = ['all_subtasks_completed', 'unblocked']
export const CONDITIONS = ['in_list', 'not_in_list', 'assignee', 'priority', 'has_label', 'title_contains']
export const ACTIONS = [
  'move_to',
  'complete',
  'reopen',
  'assign',
  'add_assignee',
  'unassign',
  'due_in_days',
  'priority',
  'add_label',
  'comment',
  'add_subtasks',
  'copy_to',
  'message',
  'post_in_chat',
  /* Slack (main.mjs, slack.mjs), with the Slack app's own bot token. */
  'slack',
  'slack_dm',
  'slack_team',
  'slack_summary',
]
/* Actions that need nothing of the task's project but the task: they are
   kept in an every-project rule whatever lists the project has. */
const SLACK = ['slack', 'slack_dm', 'slack_team', 'slack_summary']
export const PRIORITIES = ['urgent', 'high', 'medium', 'low']

const norm = (s) => String(s ?? '').trim().toLowerCase()
const many = (v) => (Array.isArray(v) ? v : [v])

/** Finds a thing by its name, any case; null when there is none. */
function named(things, name, field = 'name') {
  const n = norm(name)
  return things.find((t) => norm(t[field]) === n) ?? null
}

/**
 * Turns rules.json into rules the engine can run, with every name replaced
 * by an id. A rule naming something that does not exist is left out, and
 * said in `problems`, rather than half-run.
 *
 * `world.projects`: [{ id, name, slug, key, lists, members, labels }] — what
 * the Automations agent can see.
 */
export function compile(config, world) {
  const problems = []
  const rules = []
  const all = Array.isArray(config?.rules) ? config.rules : []
  all.forEach((raw, i) => {
    const label = `Rule ${i + 1}${raw?.name ? ` "${raw.name}"` : ''}`
    if (raw?.on === false) return
    /* "every" (or "*", "all"): each project Automations is on, and a step
       naming a list a project hasn't is left out there, not the rule. */
    const every = ['every', '*', 'all'].includes(norm(raw?.project))
    if (every) {
      for (const project of world.projects) one(raw, i, project, true, label)
      return
    }
    const names = many(raw?.project)
    for (const n of names) {
      const project = named(world.projects, n)
      if (!project) problems.push(`${label}: no project called "${n}" that Automations is on`)
      else one(raw, i, project, false, label)
    }
  })
  return { rules, problems }

  function one(raw, i, project, every, label) {
    const say = (msg) => {
      if (!every) problems.push(`${label}: ${msg}`)
    }

    const list = (n) => named(project.lists, n)
    const person = (n) => named(project.members, n)
    const tag = (n) => named(project.labels, n)
    let ok = true
    const need = (thing, what, n) => {
      if (!thing && !every) {
        say(`no ${what} called "${n}" in ${project.name}`)
        ok = false
      }
      return thing
    }

    // When: exactly one trigger.
    const when = raw?.when ?? {}
    const keys = Object.keys(when).filter((k) => TRIGGERS.includes(k))
    if (keys.length !== 1) {
      problems.push(`${label}: "when" needs exactly one of: ${TRIGGERS.join(', ')}`)
      return
    }
    const trigger = keys[0]
    let value = when[trigger]
    if (trigger === 'moved_to') {
      value = many(value).map((n) => need(list(n), 'list', n)?.id)
      if (every) {
        value = value.filter(Boolean)
        if (value.length === 0) return // no such list here: nothing to watch
      }
    }
    if (trigger === 'due_in' && !(Number.isInteger(value) && value >= 0 && value <= 60)) {
      problems.push(`${label}: due_in takes a number of days, 0 to 60`)
      return
    }
    if (trigger === 'overdue' && value !== true) {
      problems.push(`${label}: overdue takes true`)
      return
    }
    if (trigger === 'every_day' && value !== true) {
      problems.push(`${label}: every_day takes true; the time is "at"`)
      return
    }
    const at = TIMED.includes(trigger) ? String(raw?.at ?? '08:00') : null
    if (at && !/^([01]\d|2[0-3]):[0-5]\d$/.test(at)) {
      problems.push(`${label}: "at" is a time like 08:00`)
      return
    }
    if (trigger === 'assigned' && value !== true) value = many(value).map((n) => need(person(n), 'person', n)?.actor_id)
    if (trigger === 'priority_set' && value !== true) {
      value = many(value).map(norm)
      if (!value.every((p) => PRIORITIES.includes(p))) {
        problems.push(`${label}: priority must be one of ${PRIORITIES.join(', ')}`)
        return
      }
    }
    if (trigger === 'label_added') value = many(value).map((n) => need(tag(n), 'label', n)?.name)
    if (RELATED.includes(trigger) && value !== true) {
      problems.push(`${label}: "${trigger}" takes true`)
      return
    }

    // If: every condition must hold.
    const cond = {}
    for (const [k, v] of Object.entries(raw?.if ?? {})) {
      if (!CONDITIONS.includes(k)) {
        say(`unknown condition "${k}"`)
        ok = false
        continue
      }
      if (k === 'in_list' || k === 'not_in_list') cond[k] = many(v).map((n) => need(list(n), 'list', n)?.id)
      else if (k === 'assignee')
        cond[k] = ['anyone', 'nobody'].includes(norm(v)) ? norm(v) : many(v).map((n) => need(person(n), 'person', n)?.actor_id)
      else if (k === 'priority') cond[k] = many(v).map(norm)
      else if (k === 'has_label') cond[k] = many(v).map((n) => need(tag(n), 'label', n)?.id)
      else if (k === 'title_contains') cond[k] = norm(v)
    }

    // Do: one or more actions, in order.
    const steps = []
    for (const a of many(raw?.do ?? [])) {
      const kind = Object.keys(a ?? {}).find((k) => ACTIONS.includes(k))
      if (!kind) {
        say(`an action needs one of: ${ACTIONS.join(', ')}`)
        ok = false
        continue
      }
      const v = a[kind]
      if (kind === 'move_to') {
        /* Several names: the first this project has ("Complete", "Done"). */
        const names = many(v)
        const into = names.map((n) => list(n)).find(Boolean) ?? need(null, 'list', names.join('" or "'))
        if (into || !every) steps.push({ kind, list: into?.id })
      }
      else if (kind === 'complete' || kind === 'reopen' || kind === 'unassign') steps.push({ kind })
      else if (kind === 'assign' || kind === 'add_assignee') steps.push({ kind, person: need(person(v), 'person', v)?.actor_id })
      else if (kind === 'due_in_days') {
        if (!Number.isInteger(v) || v < 0 || v > 3650) {
          say('due_in_days must be a whole number of days, 0 or more')
          ok = false
        }
        steps.push({ kind, days: v })
      } else if (kind === 'priority') {
        if (!PRIORITIES.includes(norm(v))) {
          say(`priority must be one of ${PRIORITIES.join(', ')}`)
          ok = false
        }
        steps.push({ kind, priority: norm(v) })
      } else if (kind === 'add_label') steps.push({ kind, label: need(tag(v), 'label', v)?.id })
      else if (kind === 'comment') steps.push({ kind, text: String(v), mention: mentions(a.mention, person, need) })
      else if (kind === 'copy_to') {
        const target = named(world.projects, v)
        if (!target) {
          say(`no project called "${v}" that Automations is on`)
          ok = false
        }
        const into = target && a.list ? named(target.lists, a.list) : null
        if (target && a.list && !into) {
          say(`no list called "${a.list}" in ${target.name}`)
          ok = false
        }
        steps.push({ kind, project: target?.id, list: into?.id ?? null })
      } else if (kind === 'message') {
        const to = mentions(a.to, person, need)
        if (to.length === 0) {
          say('message needs "to": the people to write to')
          ok = false
        }
        steps.push({ kind, text: String(v), to })
      } else if (kind === 'add_subtasks') {
        const titles = many(v)
          .map((t) => String(t).trim())
          .filter(Boolean)
        if (titles.length === 0 || titles.some((t) => t.length > 300)) {
          say('add_subtasks takes one or more titles, each up to 300 characters')
          ok = false
        }
        steps.push({ kind, titles })
      } else if (kind === 'post_in_chat') steps.push({ kind, text: String(v), mention: mentions(a.mention, person, need) })
      else if (kind === 'slack' || kind === 'slack_summary') {
        const channel = String(v ?? '').trim().replace(/^#/, '')
        if (!channel) {
          problems.push(`${label}: ${kind} names a Slack channel, like "#task-alerts"`)
          ok = false
        }
        if (kind === 'slack_summary' && trigger !== 'every_day') {
          problems.push(`${label}: slack_summary goes with "every_day"`)
          ok = false
        }
        steps.push({ kind, channel, text: a.text === undefined ? null : String(a.text) })
      } else if (kind === 'slack_dm') {
        const to = many(v).map((n) => (['assignees', 'by'].includes(norm(n)) ? norm(n) : need(person(n), 'person', n)?.actor_id))
        steps.push({ kind, to: to.filter(Boolean), text: String(a.text ?? '') })
      } else if (kind === 'slack_team') steps.push({ kind, text: String(a.text ?? '') })
    }
    if (steps.length === 0) {
      if (every) return
      say('"do" needs at least one action')
      ok = false
    }
    if (!ok) return
    rules.push({
      id: i + 1,
      name: raw.name ?? `Rule ${i + 1}`,
      project: project.id,
      subtasks: raw.subtasks === true,
      trigger,
      value,
      at,
      cond,
      steps,
    })
  }
}

/** People to @mention or write to: names, "assignees" for whoever has the
    task, "everyone" for every person on the project. */
function mentions(list, person, need) {
  return many(list ?? []).map((n) =>
    ['assignees', 'everyone'].includes(norm(n)) ? norm(n) : need(person(n), 'person', n)?.actor_id,
  )
}

/** Those words turned into the ids of people, for one task. */
export function whoIs(list, task, people) {
  return [
    ...new Set(
      (list ?? []).flatMap((m) =>
        m === 'assignees'
          ? (task.assignee_ids ?? [])
          : m === 'everyone'
            ? people.filter((p) => !p.agent).map((p) => p.actor_id)
            : [m],
      ),
    ),
  ]
}

/**
 * What an activity line says happened to a task, as facts a trigger reads.
 * Null for anything that is not about a task.
 */
export function happened(event) {
  if (event?.object_type !== 'task' || !event.object_id) return null
  const m = event.meta && typeof event.meta === 'object' ? event.meta : {}
  if (event.action === 'task.create') return { added: true }
  if (event.action === 'task.comment') return { commented: true }
  if (event.action !== 'task.update') return null
  const f = {}
  if (typeof m.moved_to === 'string') f.moved_to = m.moved_to
  if (m.finished === true) f.completed = true
  if (m.reopened === true) f.reopened = true
  if (Array.isArray(m.given_ids) && m.given_ids.length) f.assigned = m.given_ids
  if ('due' in m) f.due_date_changed = true
  if ('priority' in m) f.priority_set = m.priority
  if (Array.isArray(m.labelled)) f.labels = m.labelled
  return Object.keys(f).length ? f : null
}

/** Whether a rule's When is met by these facts. `task` is the task as it is now. */
export function triggered(rule, facts, task) {
  if (!facts) return false
  switch (rule.trigger) {
    case 'added':
      return facts.added === true
    case 'moved_to':
      // The event names the list; the task says which one it is in now.
      return typeof facts.moved_to === 'string' && rule.value.includes(task.list_id)
    case 'completed':
      return facts.completed === true
    case 'all_subtasks_completed':
      return facts.all_subtasks_completed === true
    case 'unblocked':
      return facts.unblocked === true
    case 'reopened':
      return facts.reopened === true
    case 'assigned':
      return Array.isArray(facts.assigned) && (rule.value === true || facts.assigned.some((id) => rule.value.includes(id)))
    case 'due_date_changed':
      return facts.due_date_changed === true
    case 'priority_set':
      return facts.priority_set !== undefined && (rule.value === true || rule.value.includes(facts.priority_set))
    case 'label_added':
      return Array.isArray(facts.labels) && facts.labels.some((n) => rule.value.some((v) => norm(v) === norm(n)))
    case 'commented':
      return facts.commented === true
    default:
      return false
  }
}

/** Whether every If holds for the task as it is now. */
export function holds(rule, task) {
  if (!rule.subtasks && task.parent_id) return false
  const c = rule.cond
  if (c.in_list && !c.in_list.includes(task.list_id)) return false
  if (c.not_in_list && c.not_in_list.includes(task.list_id)) return false
  if (c.assignee === 'nobody' && (task.assignee_ids ?? []).length) return false
  if (c.assignee === 'anyone' && !(task.assignee_ids ?? []).length) return false
  if (Array.isArray(c.assignee) && !(task.assignee_ids ?? []).some((id) => c.assignee.includes(id))) return false
  if (c.priority && !c.priority.includes(norm(task.priority ?? 'none'))) return false
  if (c.has_label) {
    const on = (task.labels ?? []).map((l) => (typeof l === 'string' ? l : l?.id))
    if (!c.has_label.every((id) => on.includes(id))) return false
  }
  if (c.title_contains && !norm(task.title).includes(c.title_contains)) return false
  return true
}

/** A date `days` from today in a time zone, as YYYY-MM-DD. */
export function dayFrom(days, timeZone, now = new Date()) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  const d = new Date(`${today}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/**
 * Rich text for a comment or message: the people to mention first, then
 * the text with {task} (the task as a chip), {title}, {project}, {list} and
 * {by} filled in.
 */
export function richText(template, { task, project, listName, byName, people, mention = [] }) {
  const nodes = []
  const person = (id) => people.find((p) => p.actor_id === id)
  for (const id of whoIs(mention, task, people)) {
    const p = person(id)
    if (!p) continue
    nodes.push({ type: 'mention', attrs: { id, label: p.name } }, { type: 'text', text: ' ' })
  }
  const parts = String(template).split(/(\{task\}|\{title\}|\{project\}|\{list\}|\{by\})/)
  for (const part of parts) {
    if (!part) continue
    if (part === '{task}')
      nodes.push({
        type: 'taskref',
        attrs: { id: task.id, projectId: task.project_id, number: task.number, key: project.key, title: task.title },
      })
    else {
      const filled =
        part === '{title}'
          ? task.title
          : part === '{project}'
            ? project.name
            : part === '{list}'
              ? (listName ?? '')
              : part === '{by}'
                ? (byName ?? 'someone')
                : part
      if (filled) nodes.push({ type: 'text', text: filled })
    }
  }
  // Neighbouring words become one text node, and a paragraph never ends on
  // a lone space.
  const merged = []
  for (const n of nodes) {
    const last = merged.at(-1)
    if (n.type === 'text' && last?.type === 'text') last.text += n.text
    else merged.push(n.type === 'text' ? { ...n } : n)
  }
  while (merged.length && merged.at(-1).type === 'text' && !merged.at(-1).text.trim()) merged.pop()
  return { type: 'doc', content: [{ type: 'paragraph', content: merged }] }
}

/**
 * What a rule does to a task, as operations for main.mjs to send.
 * Changes to the task itself are sent first, as one PATCH, then the
 * comments, copies and messages in the order written.
 */
export function plan(rule, task, { project, people, timeZone, byName, now }) {
  const change = {}
  const after = []
  const listName = (id) => project.lists.find((l) => l.id === id)?.name ?? null
  for (const s of rule.steps) {
    if (s.kind === 'move_to' && task.list_id !== s.list) change.list_id = s.list
    else if (s.kind === 'complete' && !task.completed_at) change.completed = true
    else if (s.kind === 'reopen' && task.completed_at) change.completed = false
    else if (s.kind === 'assign') change.assignee_ids = [s.person]
    else if (s.kind === 'add_assignee' && !(task.assignee_ids ?? []).includes(s.person))
      change.assignee_ids_add = [...(change.assignee_ids_add ?? []), s.person]
    else if (s.kind === 'unassign') change.assignee_ids = []
    else if (s.kind === 'due_in_days') change.due_on = dayFrom(s.days, timeZone, now)
    else if (s.kind === 'priority') change.priority = s.priority
    else if (s.kind === 'add_label') change.labels_add = [...(change.labels_add ?? []), s.label]
    else if (s.kind === 'comment')
      after.push({
        kind: 'comment',
        doc: richText(s.text, { task, project, listName: listName(change.list_id ?? task.list_id), byName, people, mention: s.mention }),
      })
    else if (s.kind === 'copy_to') after.push({ kind: 'copy', project: s.project, list: s.list })
    else if (s.kind === 'add_subtasks') for (const title of s.titles) after.push({ kind: 'subtask', title })
    else if (s.kind === 'post_in_chat')
      after.push({
        kind: 'chat',
        doc: richText(s.text, { task, project, listName: listName(change.list_id ?? task.list_id), byName, people, mention: s.mention }),
      })
    else if (s.kind === 'slack' || s.kind === 'slack_dm' || s.kind === 'slack_team')
      after.push({ kind: s.kind, channel: s.channel ?? null, to: s.to ?? [], text: s.text, listName: listName(change.list_id ?? task.list_id) })
    else if (s.kind === 'message')
      for (const to of whoIs(s.to, task, people))
        after.push({
          kind: 'message',
          to,
          doc: richText(s.text, { task, project, listName: listName(change.list_id ?? task.list_id), byName, people }),
        })
  }
  // Assigning a whole set and adding to it in one go: the set wins.
  if (change.assignee_ids) delete change.assignee_ids_add
  return [...(Object.keys(change).length ? [{ kind: 'change', change }] : []), ...after]
}


/* Slack's own markup: these three are the only ones it needs escaped. */
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A day as people say it: "Fri 2 Jan", in the time zone given. */
export function sayDay(day, timeZone = 'Africa/Lagos') {
  if (!day) return 'no due date'
  const d = new Date(`${String(day).slice(0, 10)}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return String(day)
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(d)
}

/** What a Slack line says when the rule gives no words of its own. */
export const SLACK_SAYS = {
  added: '📌 {task} in *{project}*, for {assignees}, from {by}. Due {due}.',
  assigned: '📌 {task} in *{project}*: given to {assignees} by {by}. Due {due}.',
  completed: '✅ {task} in *{project}*: done by {by}.',
  moved_to: '➡️ {task} in *{project}*: moved to {list} by {by}.',
  reopened: '↩️ {task} in *{project}*: reopened by {by}.',
  due_in: '⏰ {task} in *{project}*: due {due}, {assignees}.',
  overdue: '⚠️ {task} in *{project}*: overdue since {due}, {assignees}.',
  other: '{task} in *{project}*: {by}.',
}

/**
 * A Slack line for a task: {task} as a link with its handle and title,
 * {title}, {project}, {list}, {by}, {assignees} (their names, or "nobody
 * yet"), {due} and {link} filled in, and everything the task's people wrote
 * escaped so a title can't make Slack markup of its own.
 */
export function slackText(template, { task, project, listName, byName, people, link, timeZone }) {
  const names = (task.assignee_ids ?? []).map((id) => people.find((p) => p.actor_id === id)?.name).filter(Boolean)
  const handle = `${project.key ?? project.name}-${task.number}`
  const fill = {
    '{task}': link ? `<${link}|${esc(handle)} ${esc(task.title)}>` : `${esc(handle)} ${esc(task.title)}`,
    '{title}': esc(task.title),
    '{project}': esc(project.name),
    '{list}': esc(listName ?? ''),
    '{by}': esc(byName ?? 'someone'),
    '{assignees}': names.length ? esc(names.join(', ')) : 'nobody yet',
    '{due}': esc(sayDay(task.due_on, timeZone)),
    '{link}': link ?? '',
  }
  return String(template).replace(/\{task\}|\{title\}|\{project\}|\{list\}|\{by\}|\{assignees\}|\{due\}|\{link\}/g, (k) => fill[k])
}
