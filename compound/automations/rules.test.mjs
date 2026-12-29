// node --test compound/automations
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compile, happened, triggered, holds, plan, dayFrom, richText } from './rules.mjs'

const BIDEMI = 'p-bidemi'
const TEMI = 'p-temi'
const world = {
  projects: [
    {
      id: 'proj-awards',
      name: 'APVA Awards 2027',
      slug: 'apva-awards-2027',
      key: 'AWD',
      lists: [
        { id: 'l-todo', name: 'To do' },
        { id: 'l-doing', name: 'Doing' },
        { id: 'l-review', name: 'In Review' },
        { id: 'l-complete', name: 'Complete' },
      ],
      members: [
        { actor_id: BIDEMI, name: 'Bidemi Adedire' },
        { actor_id: TEMI, name: 'Temi Okafor' },
      ],
      labels: [{ id: 'lab-comms', name: 'Comms' }],
    },
    {
      id: 'proj-comms',
      name: 'Comms',
      slug: 'comms',
      key: 'COM',
      lists: [{ id: 'c-inbox', name: 'Inbox' }],
      members: [{ actor_id: BIDEMI, name: 'Bidemi Adedire' }],
      labels: [],
    },
  ],
}
const awards = world.projects[0]
const task = (over = {}) => ({
  id: 't1',
  project_id: 'proj-awards',
  number: 41,
  title: 'Book the venue',
  list_id: 'l-doing',
  assignee_ids: [TEMI],
  priority: null,
  labels: [],
  parent_id: null,
  completed_at: null,
  ...over,
})

test('names become ids, any case', () => {
  const { rules, problems } = compile(
    {
      rules: [
        {
          name: 'Done goes to Complete',
          project: 'apva awards 2027',
          when: { completed: true },
          do: [{ move_to: 'complete' }, { comment: 'Done: {task}', mention: ['Bidemi Adedire', 'assignees'] }],
        },
      ],
    },
    world,
  )
  assert.deepEqual(problems, [])
  assert.equal(rules.length, 1)
  assert.equal(rules[0].project, 'proj-awards')
  assert.deepEqual(rules[0].steps[0], { kind: 'move_to', list: 'l-complete' })
  assert.deepEqual(rules[0].steps[1].mention, [BIDEMI, 'assignees'])
})

test('a rule naming something that is not there is left out and said', () => {
  const { rules, problems } = compile(
    {
      rules: [
        { project: 'APVA Awards 2027', when: { moved_to: 'Nowhere' }, do: [{ complete: true }] },
        { project: 'Missing', when: { added: true }, do: [{ complete: true }] },
        { project: 'APVA Awards 2027', when: { added: true, completed: true }, do: [{ complete: true }] },
        { project: 'APVA Awards 2027', when: { added: true }, do: [] },
        { project: 'APVA Awards 2027', on: false, when: { added: true }, do: [{ complete: true }] },
      ],
    },
    world,
  )
  assert.equal(rules.length, 0)
  assert.equal(problems.length, 4)
  assert.match(problems[0], /no list called "Nowhere"/)
  assert.match(problems[1], /no project called "Missing"/)
  assert.match(problems[2], /exactly one/)
  assert.match(problems[3], /at least one action/)
})

test('what an activity line says happened', () => {
  assert.deepEqual(happened({ object_type: 'task', object_id: 't1', action: 'task.create' }), { added: true })
  assert.deepEqual(
    happened({
      object_type: 'task',
      object_id: 't1',
      action: 'task.update',
      meta: { finished: true, moved_to: 'Done', moved_from: 'In Review' },
    }),
    { moved_to: 'Done', completed: true },
  )
  assert.deepEqual(happened({ object_type: 'task', object_id: 't1', action: 'task.update', meta: { given_ids: [TEMI] } }), {
    assigned: [TEMI],
  })
  assert.equal(happened({ object_type: 'task', object_id: 't1', action: 'task.update', meta: { reordered: true } }), null)
  assert.equal(happened({ object_type: 'post', object_id: 'x', action: 'post.create' }), null)
})

test('moved_to fires only for the lists it names', () => {
  const { rules } = compile(
    { rules: [{ project: 'APVA Awards 2027', when: { moved_to: ['In Review'] }, do: [{ priority: 'high' }] }] },
    world,
  )
  const facts = { moved_to: 'In Review' }
  assert.equal(triggered(rules[0], facts, task({ list_id: 'l-review' })), true)
  assert.equal(triggered(rules[0], facts, task({ list_id: 'l-doing' })), false)
  assert.equal(triggered(rules[0], { completed: true }, task({ list_id: 'l-review' })), false)
})

test('assigned fires for anyone, or for the people named', () => {
  const { rules } = compile(
    {
      rules: [
        { project: 'APVA Awards 2027', when: { assigned: true }, do: [{ priority: 'high' }] },
        { project: 'APVA Awards 2027', when: { assigned: 'Bidemi Adedire' }, do: [{ priority: 'high' }] },
      ],
    },
    world,
  )
  assert.equal(triggered(rules[0], { assigned: [TEMI] }, task()), true)
  assert.equal(triggered(rules[1], { assigned: [TEMI] }, task()), false)
  assert.equal(triggered(rules[1], { assigned: [BIDEMI] }, task()), true)
})

test('If: every condition must hold, and subtasks only when asked', () => {
  const { rules } = compile(
    {
      rules: [
        {
          project: 'APVA Awards 2027',
          when: { added: true },
          if: { in_list: 'Doing', assignee: 'Temi Okafor', title_contains: 'venue' },
          do: [{ priority: 'high' }],
        },
      ],
    },
    world,
  )
  const r = rules[0]
  assert.equal(holds(r, task()), true)
  assert.equal(holds(r, task({ list_id: 'l-todo' })), false)
  assert.equal(holds(r, task({ assignee_ids: [BIDEMI] })), false)
  assert.equal(holds(r, task({ title: 'Print badges' })), false)
  assert.equal(holds(r, task({ parent_id: 'parent' })), false)
  assert.equal(holds({ ...r, subtasks: true }, task({ parent_id: 'parent' })), true)
})

test('plan: task changes in one PATCH, then comment, copy and message', () => {
  const { rules } = compile(
    {
      rules: [
        {
          project: 'APVA Awards 2027',
          when: { completed: true },
          do: [
            { move_to: 'Complete' },
            { add_assignee: 'Bidemi Adedire' },
            { due_in_days: 2 },
            { add_label: 'Comms' },
            { comment: '{task} is done, moved to {list} by {by}.', mention: ['assignees'] },
            { copy_to: 'Comms', list: 'Inbox' },
            { message: 'New for comms: {task}', to: ['Bidemi Adedire'] },
          ],
        },
      ],
    },
    world,
  )
  const ops = plan(rules[0], task({ completed_at: '2026-12-12T00:00:00Z' }), {
    project: awards,
    people: awards.members,
    timeZone: 'Africa/Lagos',
    byName: 'Temi Okafor',
    now: new Date('2026-12-12T10:00:00Z'),
  })
  assert.deepEqual(ops[0], {
    kind: 'change',
    change: { list_id: 'l-complete', assignee_ids_add: [BIDEMI], due_on: '2026-12-14', labels_add: ['lab-comms'] },
  })
  assert.equal(ops[1].kind, 'comment')
  const para = ops[1].doc.content[0].content
  assert.deepEqual(para[0], { type: 'mention', attrs: { id: TEMI, label: 'Temi Okafor' } })
  assert.equal(para.find((n) => n.type === 'taskref').attrs.key, 'AWD')
  assert.ok(para.some((n) => n.type === 'text' && n.text.includes('moved to Complete by Temi Okafor')))
  assert.deepEqual(ops[2], { kind: 'copy', project: 'proj-comms', list: 'c-inbox' })
  assert.equal(ops[3].kind, 'message')
  assert.equal(ops[3].to, BIDEMI)
})

test('plan does nothing that is already so', () => {
  const { rules } = compile(
    { rules: [{ project: 'APVA Awards 2027', when: { added: true }, do: [{ move_to: 'Doing' }, { reopen: true }] }] },
    world,
  )
  assert.deepEqual(plan(rules[0], task(), { project: awards, people: awards.members, timeZone: 'Africa/Lagos' }), [])
})

test('due dates count from today where Bidemi is', () => {
  // 23:30 UTC on the 11th is already the 12th in Lagos.
  assert.equal(dayFrom(0, 'Africa/Lagos', new Date('2026-12-11T23:30:00Z')), '2026-12-12')
  assert.equal(dayFrom(1, 'Africa/Lagos', new Date('2026-12-31T12:00:00Z')), '2027-01-01')
})

test('rich text never ends on an empty text node', () => {
  const doc = richText('{task}', { task: task(), project: awards, people: awards.members, mention: [] })
  assert.deepEqual(
    doc.content[0].content.map((n) => n.type),
    ['taskref'],
  )
})

test('subtasks, the project chat, everyone and assignees', () => {
  const { rules, problems } = compile(
    {
      rules: [
        {
          project: 'APVA Awards 2027',
          when: { moved_to: 'Doing' },
          do: [
            { add_subtasks: ['Draft', 'Review'] },
            { post_in_chat: '{task} is under way.', mention: ['everyone'] },
            { message: 'You have {task}.', to: ['assignees'] },
          ],
        },
        { project: 'APVA Awards 2027', when: { all_subtasks_completed: true }, do: [{ move_to: 'In Review' }] },
        { project: 'APVA Awards 2027', when: { unblocked: true }, do: [{ comment: '{task} can start.', mention: ['assignees'] }] },
        { project: 'APVA Awards 2027', when: { unblocked: 'yes' }, do: [{ complete: true }] },
      ],
    },
    world,
  )
  assert.equal(problems.length, 1)
  assert.match(problems[0], /takes true/)
  const ops = plan(rules[0], task(), { project: awards, people: awards.members, timeZone: 'Africa/Lagos' })
  assert.deepEqual(
    ops.map((o) => o.kind),
    ['subtask', 'subtask', 'chat', 'message'],
  )
  assert.deepEqual(ops.slice(0, 2).map((o) => o.title), ['Draft', 'Review'])
  const chatMentions = ops[2].doc.content[0].content.filter((n) => n.type === 'mention').map((n) => n.attrs.id)
  assert.deepEqual(chatMentions, [BIDEMI, TEMI])
  assert.equal(ops[3].to, TEMI)
  // Related triggers fire only on their own facts.
  assert.equal(triggered(rules[1], { all_subtasks_completed: true }, task()), true)
  assert.equal(triggered(rules[1], { completed: true }, task()), false)
  assert.equal(triggered(rules[2], { unblocked: true }, task()), true)
})

/* December 2026: rules for every project, Slack, and the morning. */
import { slackText, sayDay, SLACK_SAYS, TIMED } from './rules.mjs'

test('a rule for "every" project runs in each, keeping what each project has', () => {
  const { rules, problems } = compile(
    {
      rules: [
        {
          name: 'Finished',
          project: 'every',
          when: { completed: true },
          do: [{ move_to: ['Complete', 'Done'] }, { slack: '#updates' }],
        },
        { name: 'Cancelled', project: 'every', when: { moved_to: ['Canceled', 'Cancelled'] }, do: [{ slack: '#updates' }] },
      ],
    },
    world,
  )
  assert.deepEqual(problems, [])
  const finished = rules.filter((r) => r.name === 'Finished')
  assert.equal(finished.length, 2)
  // Awards has a Complete list: moved there, then the Slack line.
  assert.deepEqual(finished.find((r) => r.project === 'proj-awards').steps.map((s) => s.kind), ['move_to', 'slack'])
  // Comms has none: only the Slack line, and no problem said.
  assert.deepEqual(finished.find((r) => r.project === 'proj-comms').steps.map((s) => s.kind), ['slack'])
  // Neither project has a Canceled list: nothing to watch, and nothing said.
  assert.equal(rules.filter((r) => r.name === 'Cancelled').length, 0)
})

test('a named project that does not exist is still said, and a list in a named project still has to', () => {
  const { problems } = compile(
    { rules: [{ project: ['Nope', 'Comms'], when: { completed: true }, do: [{ move_to: 'Complete' }] }] },
    world,
  )
  assert.equal(problems.length, 2)
  assert.match(problems[0], /no project called "Nope"/)
  assert.match(problems[1], /no list called "Complete" in Comms/)
})

test('the morning triggers take their hour, and slack_summary only goes with every_day', () => {
  const ok = compile(
    {
      rules: [
        { project: 'every', when: { due_in: 1 }, do: [{ slack: '#updates' }] },
        { project: 'every', when: { every_day: true }, at: '07:30', do: [{ slack_summary: '#updates' }] },
      ],
    },
    world,
  )
  assert.deepEqual(ok.problems, [])
  assert.ok(ok.rules.every((r) => TIMED.includes(r.trigger)))
  assert.equal(ok.rules.find((r) => r.trigger === 'due_in').at, '08:00')
  assert.equal(ok.rules.find((r) => r.trigger === 'every_day').at, '07:30')
  const bad = compile(
    {
      rules: [
        { project: 'every', when: { due_in: 'tomorrow' }, do: [{ slack: '#x' }] },
        { project: 'every', when: { completed: true }, do: [{ slack_summary: '#x' }] },
        { project: 'every', when: { every_day: true }, at: '8am', do: [{ slack_summary: '#x' }] },
        { project: 'every', when: { completed: true }, do: [{ slack: '' }] },
      ],
    },
    world,
  )
  // Mistakes in the rule itself are said even for every project (once a project).
  assert.ok(bad.problems.some((p) => /due_in takes a number of days/.test(p)))
  assert.ok(bad.problems.some((p) => /slack_summary goes with "every_day"/.test(p)))
  assert.ok(bad.problems.some((p) => /"at" is a time like 08:00/.test(p)))
  assert.ok(bad.problems.some((p) => /names a Slack channel/.test(p)))
  assert.equal(bad.rules.length, 0)
})

test('a rule given to someone plans its Slack lines and messages after the task changes', () => {
  const { rules } = compile(
    {
      rules: [
        {
          project: 'APVA Awards 2027',
          when: { assigned: true },
          do: [
            { move_to: 'In Review' },
            { slack: '#task-alerts-assigning' },
            { slack_dm: ['assignees', 'by'], text: 'You have {task}' },
            { slack_team: true },
          ],
        },
      ],
    },
    world,
  )
  const ops = plan(rules[0], task(), { project: awards, people: awards.members, timeZone: 'Africa/Lagos', byName: 'Bidemi Adedire' })
  assert.deepEqual(ops.map((o) => o.kind), ['change', 'slack', 'slack_dm', 'slack_team'])
  assert.equal(ops[1].channel, 'task-alerts-assigning')
  assert.equal(ops[1].listName, 'In Review') // where it will be, not where it was
  assert.deepEqual(ops[2].to, ['assignees', 'by'])
})

test('a Slack line names the task as a link, its people, its due day, and lets no title write Slack markup', () => {
  const t = task({ title: 'Draft <deck> & notes', number: 7, assignee_ids: [TEMI], due_on: '2027-01-02' })
  const text = slackText(SLACK_SAYS.assigned, {
    task: t,
    project: awards,
    byName: 'Bidemi Adedire',
    people: awards.members,
    link: 'https://compound.adedire.net/ws/apva-awards-2027/tasks/7',
  })
  assert.equal(
    text,
    '📌 <https://compound.adedire.net/ws/apva-awards-2027/tasks/7|AWD-7 Draft &lt;deck&gt; &amp; notes> in *APVA Awards 2027*: given to Temi Okafor by Bidemi Adedire. Due Sat 2 Jan.',
  )
  assert.equal(slackText('{assignees} / {due}', { task: task({ assignee_ids: [], due_on: null }), project: awards, people: [] }), 'nobody yet / no due date')
  assert.equal(sayDay('2027-01-02'), 'Sat 2 Jan')
})
