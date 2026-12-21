import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { issueApiToken } from '../src/auth/flows.js'
import { addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject, severalOn, uuidv7, withActor } from './helpers.js'

after(async () => {
  await closeDb()
})

/*
 * Reports. The open work of everybody across every
 * project: one dashboard and the lists its numbers open, behind its own
 * right, `reports.read`, and bounded by what the reader can open.
 */
type J = Record<string, unknown>
type Person = {
  actor_id: string
  name: string
  agent: boolean
  open: number
  overdue: number
  this_week: number
  later: number
  undated: number
}
type Row = { id: string; title: string; due_on: string | null; assignee_ids: string[]; project_name: string }

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}
const get = (path: string, token: string) => send('GET', path, token)

async function task(
  ownerId: string,
  ws: string,
  project: string,
  title: string,
  extra: { due?: string; assignees?: string[]; done?: boolean; under?: string } = {},
) {
  const id = uuidv7()
  await withActor(ownerId, async (tx) => {
    await tx`
      insert into task (id, workspace_id, project_id, author_id, title, sort_key,
                        due_on, assignee_ids, completed_at, parent_id)
      values (${id}, ${ws}, ${project}, ${ownerId}, ${title}, ${'a' + title.length},
              ${extra.due ?? null}, ${extra.assignees ?? []}::uuid[],
              ${extra.done ? tx`now()` : null}, ${extra.under ?? null})`
  })
  return id
}

const LATE = '2020-01-01'
const AHEAD = '2099-01-01'

/** A workspace of two projects: Sam on both, Ann on Acme only. */
async function world() {
  const owner = await makeOwner()
  const { ctx, workspaceId } = owner
  const acme = await makeProject(ctx, workspaceId, 'Acme')
  const web = await makeProject(ctx, workspaceId, 'Website')
  const sam = await addPerson(ctx, workspaceId, 'member', [acme, web])
  const ann = await addPerson(ctx, workspaceId, 'member', [acme])
  await asTableOwner()`update actor set name = 'Sam' where id = ${sam.actorId}`
  await asTableOwner()`update actor set name = 'Ann' where id = ${ann.actorId}`
  return { owner, acme, web, sam, ann }
}

test('who may open Reports: its own right, decided in can(), defaulting to the person’s Members answer', async () => {
  const { owner, acme, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const samToken = await bearerFor(sam.actorId, workspaceId)
  const annToken = await bearerFor(ann.actorId, workspaceId)
  const can = async (t: string) => (await get('/api/me', t)).body.can as string[]
  const roster = async () =>
    (await get('/api/people', token)).body.people as { actor_id: string; sees_reports: boolean; may_see_reports?: boolean | null }[]

  // The owner always; a member while the switch says members, which is the default.
  assert.equal((await get('/api/overview', token)).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 200)
  assert.equal((await can(samToken)).includes('reports.read'), true)
  assert.equal((await roster()).find((p) => p.actor_id === sam.actorId)?.sees_reports, true)

  // The owner keeps the Members screen to themselves: with nothing said about
  // anybody, Reports go with it.
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"owner"}' where id = ${workspaceId}`,
  )
  assert.equal((await get('/api/overview', samToken)).status, 403)
  assert.equal((await get('/api/overview?view=overdue', samToken)).status, 403)
  assert.equal((await can(samToken)).includes('reports.read'), false)
  assert.equal((await get('/api/overview', token)).status, 200)

  // The owner's word about one person wins over the switch, either way, and
  // is about Reports alone: the Members screen stays as the switch says.
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, annToken, { may_see_reports: true })).status, 403)
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { may_see_reports: true })).status, 200)
  assert.equal((await get('/api/overview', annToken)).status, 200)
  assert.equal((await can(annToken)).includes('reports.read'), true)
  assert.equal((await can(annToken)).includes('members.read'), false)
  assert.equal((await get('/api/overview', samToken)).status, 403, 'Sam was not the one it was said about')
  assert.equal((await roster()).find((p) => p.actor_id === ann.actorId)?.sees_reports, true)

  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"members"}' where id = ${workspaceId}`,
  )
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_reports: false })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 403)
  assert.equal((await can(samToken)).includes('reports.read'), false)
  assert.equal((await can(samToken)).includes('members.read'), true)
  // A word about Reports wins over the Members screen's.
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { may_see_members: false })).status, 200)
  assert.equal((await get('/api/overview', annToken)).status, 200)
  // Null hands it back to the person's Members answer: the switch, here.
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_reports: null })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 200)
  // With nothing said about Reports, the word about the Members screen
  // carries it, either way — what Sam had before Reports had its own right.
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_members: false })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 403)
  assert.equal((await roster()).find((p) => p.actor_id === sam.actorId)?.sees_reports, false)
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"owner"}' where id = ${workspaceId}`,
  )
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_members: true })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 200)
  assert.equal((await roster()).find((p) => p.actor_id === sam.actorId)?.sees_reports, true)
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_members: null })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 403)
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"members"}' where id = ${workspaceId}`,
  )

  // The owner's words about each person are the owner's to read; a member
  // reads the answers, never that somebody was singled out.
  const asSam = (await get('/api/people', samToken)).body.people as Record<string, unknown>[]
  for (const p of asSam) {
    for (const word of [
      'may_create_projects',
      'may_create_channels',
      'may_see_members',
      'may_invite_people',
      'may_connect_agents',
      'may_see_reports',
    ])
      assert.equal(word in p, false, word)
    assert.equal(typeof p.sees_reports, 'boolean')
  }
  assert.equal((await roster()).find((p) => p.actor_id === ann.actorId)?.may_see_reports, true)

  // Never said about the owner, who always may; nobody says it about
  // themselves, their id in capitals included.
  assert.equal((await send('PATCH', `/api/people/${ctx.actorId}`, token, { may_see_reports: false })).status, 403)
  assert.equal((await send('PATCH', `/api/people/${ctx.actorId.toUpperCase()}`, token, { may_see_reports: false })).status, 403)
  assert.equal((await send('DELETE', `/api/people/${ctx.actorId.toUpperCase()}`, token, {})).status, 403)
  const [own] = await asTableOwner()<{ may_see_reports: boolean | null; deleted_at: Date | null }[]>`
    select may_see_reports, deleted_at from membership where workspace_id = ${workspaceId} and actor_id = ${ctx.actorId}`
  assert.deepEqual(own, { may_see_reports: null, deleted_at: null })
  await asTableOwner()`update membership set may_see_reports = false where workspace_id = ${workspaceId} and actor_id = ${ctx.actorId}`
  assert.equal((await get('/api/overview', token)).status, 200)

  // The change is the audit log's line, with what was said.
  const [line] = await asTableOwner()<{ meta: { actor_id: string; may_see_reports: boolean | null } }[]>`
    select meta from activity_event
    where workspace_id = ${workspaceId} and action = 'people.rights' and meta->>'actor_id' = ${sam.actorId}
      and meta ? 'may_see_reports'
    order by id desc limit 1`
  assert.equal(line?.meta.may_see_reports, null)
  const said = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from activity_event
    where workspace_id = ${workspaceId} and action = 'people.rights' and meta ? 'may_see_reports'`
  assert.equal(said[0]!.n, 3)

  // Never an agent, whoever connected it, whatever was said about it.
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  assert.equal(made.status, 201)
  const agentId = made.body.agent_id as string
  // Connected with Reports said no, and the roster says what its token gets.
  const [connected] = await asTableOwner()<{ may_see_reports: boolean | null }[]>`
    select may_see_reports from membership where workspace_id = ${workspaceId} and actor_id = ${agentId}`
  assert.equal(connected?.may_see_reports, false)
  await asTableOwner()`update membership set may_see_reports = true where workspace_id = ${workspaceId} and actor_id = ${agentId}`
  assert.equal((await get('/api/overview', made.body.token as string)).status, 403)
  const agentRow = ((await get('/api/people', token)).body.people as Record<string, unknown>[]).find((p) => p.actor_id === agentId)!
  assert.deepEqual(
    { reports: agentRow.sees_reports, members: agentRow.sees_members, projects: agentRow.creates_projects },
    { reports: false, members: false, projects: false },
  )

  // A token made for some projects is no project's answer; the owner's own
  // token for everything is the owner.
  const limited = await issueApiToken(ctx.actorId, workspaceId, 'For Acme', [acme], 30)
  const wide = await issueApiToken(ctx.actorId, workspaceId, 'Everything', [], 30)
  assert.equal((await get('/api/overview', limited)).status, 403)
  assert.equal((await get('/api/overview', wide)).status, 200)
})

/** The answer's dashboard, and the reader's today and week end in it. */
type Dash = {
  today: string
  week_ends: string
  numbers: Record<string, number | null>
  people: Person[]
  unassigned: Record<string, number>
  weeks: { from: string; to: string; done: number; added: number }[]
  projects: { id: string; name: string; total: number; done: number; late: number }[]
  days: { day: string; count: number; tasks: { id: string; title: string; project_id: string }[] }[]
  started_on: string | null
}
const dashboard = async (token: string) => {
  const r = await get('/api/overview?view=dashboard', token)
  assert.equal(r.status, 200)
  assert.equal(r.body.view, 'dashboard')
  return r.body.dashboard as Dash
}
const plus = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const split = (p: { open?: number; overdue?: number; this_week?: number; later?: number; undated?: number } | undefined) => ({
  open: p?.open,
  overdue: p?.overdue,
  this_week: p?.this_week,
  later: p?.later,
  undated: p?.undated,
})

test('the dashboard: five numbers, each counting what its list lists', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today, week_ends } = await dashboard(token)
  assert.ok(week_ends >= today && week_ends <= plus(today, 6))
  // Monday first: the week ends on a Sunday.
  assert.equal(new Date(`${week_ends}T00:00:00Z`).getUTCDay(), 0)

  await task(ctx.actorId, workspaceId, acme, 'Sam oldest', { due: '2019-06-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Sam today', { due: today, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam ahead', { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam undated', { assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Ann late', { due: LATE, assignees: [ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody late', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Nobody today', { due: today })
  await task(ctx.actorId, workspaceId, acme, 'Nobody undated')
  // Finished: now, eight days ago, and one finished and then put in the bin.
  await task(ctx.actorId, workspaceId, acme, 'Done now', { assignees: [sam.actorId], done: true })
  const before = await task(ctx.actorId, workspaceId, acme, 'Done before', { done: true })
  await asTableOwner()`update task set completed_at = now() - interval '8 days', created_at = now() - interval '20 days' where id = ${before}`
  const binned = await task(ctx.actorId, workspaceId, acme, 'Done and binned', { done: true })
  await asTableOwner()`update task set deleted_at = now() where id = ${binned}`
  // A project put away is nobody's work until it is brought back.
  const shelved = await makeProject(ctx, workspaceId, 'Shelved')
  await task(ctx.actorId, workspaceId, shelved, 'Shelved late', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, shelved, 'Shelved done', { done: true })
  await asTableOwner()`update project set archived_at = now() where id = ${shelved}`

  const d = await dashboard(token)
  assert.deepEqual(d.numbers, {
    open: 8,
    overdue: 3,
    oldest_overdue_days: Math.round((Date.parse(today) - Date.parse('2019-06-01')) / 86_400_000),
    this_week: 2,
    this_week_unassigned: 1,
    unassigned: 3,
    unassigned_dated: 2,
    done: 1,
    done_before: 1,
  })
  // Each number is the length of the list it opens.
  const count = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).length
  assert.equal(await count('view=open'), d.numbers.open)
  assert.equal(await count('view=overdue'), d.numbers.overdue)
  assert.equal(await count('view=week'), d.numbers.this_week)
  assert.equal(await count('view=week&who=nobody'), d.numbers.this_week_unassigned)
  assert.equal(await count('view=unassigned'), d.numbers.unassigned)
  assert.equal(await count('view=done'), d.numbers.done)
})

test('the workload: each person’s open work split by when it is due, the most first', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  await task(ctx.actorId, workspaceId, acme, 'Sam late', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Sam today', { due: today, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam ahead', { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam undated', { assignees: [sam.actorId] })
  // Finished late is history, not a problem.
  await task(ctx.actorId, workspaceId, acme, 'Sam done late', { due: LATE, assignees: [sam.actorId], done: true })
  // Two people on one task, where the project lets it: on each of them.
  await severalOn(acme)
  await task(ctx.actorId, workspaceId, acme, 'Both late', { due: LATE, assignees: [sam.actorId, ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody late', { due: LATE })
  await task(ctx.actorId, workspaceId, acme, 'Nobody undated')

  const d = await dashboard(token)
  const by = (id: string) => d.people.find((p) => p.actor_id === id)
  assert.deepEqual(split(by(sam.actorId)), { open: 5, overdue: 2, this_week: 1, later: 1, undated: 1 })
  assert.deepEqual(split(by(ann.actorId)), { open: 1, overdue: 1, this_week: 0, later: 0, undated: 0 })
  // Somebody with nothing on them is listed: who is free is half the question.
  assert.deepEqual(split(by(ctx.actorId)), { open: 0, overdue: 0, this_week: 0, later: 0, undated: 0 })
  assert.deepEqual(d.unassigned, { open: 2, overdue: 1, this_week: 0, later: 0, undated: 1 })
  // The most pressing work first (late and this week), then the most work.
  assert.deepEqual(
    d.people.map((p) => p.actor_id),
    [sam.actorId, ann.actorId, ctx.actorId],
  )
  // A segment's list is the segment's number.
  const count = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).length
  for (const kind of ['overdue', 'week', 'later', 'undated'] as const) {
    const part = kind === 'week' ? 'this_week' : kind
    assert.equal(await count(`view=${kind}&who=${sam.actorId}`), by(sam.actorId)![part], kind)
    assert.equal(await count(`view=${kind}&who=nobody`), d.unassigned[part], `${kind}, nobody`)
  }
})

test('done and added by week: eight weeks ending today, the last one the Done number', async () => {
  const { owner, acme } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  const made = async (title: string, createdDaysAgo: number, doneDaysAgo?: number) => {
    const id = await task(ctx.actorId, workspaceId, acme, title, { done: doneDaysAgo !== undefined })
    await asTableOwner()`
      update task set created_at = now() - make_interval(days => ${createdDaysAgo}),
                      completed_at = ${doneDaysAgo === undefined ? null : asTableOwner()`now() - make_interval(days => ${doneDaysAgo})`}
      where id = ${id}`
  }
  await made('Made today, open', 0)
  await made('Made and done this week', 1, 0)
  await made('Made last week, done this week', 9, 2)
  await made('Made five weeks ago, done last week', 36, 10)
  // Outside the eight weeks: neither added nor done in them.
  await made('Long ago', 120, 90)
  const step = await task(ctx.actorId, workspaceId, acme, 'A step, done', { done: true })
  await asTableOwner()`update task set parent_id = (select id from task where title = 'Made today, open' and project_id = ${acme}) where id = ${step}`

  const d = await dashboard(token)
  assert.equal(d.weeks.length, 8)
  assert.deepEqual(d.weeks[7], { from: plus(today, -6), to: today, done: 2, added: 2 })
  assert.deepEqual(d.weeks[6], { from: plus(today, -13), to: plus(today, -7), done: 1, added: 1 })
  assert.equal(d.weeks[2]!.added, 1)
  assert.equal(d.weeks[0]!.from, plus(today, -55))
  assert.equal(
    d.weeks.reduce((n, w) => n + w.done, 0),
    3,
  )
  assert.equal(d.numbers.done, d.weeks[7]!.done)
  assert.equal(d.numbers.done_before, d.weeks[6]!.done)
  // The first counted task's day, where the screen starts the weeks.
  assert.equal(d.started_on, plus(today, -120))
})

test('a workspace with no tasks has no first day', async () => {
  const { owner } = await world()
  assert.equal((await dashboard(owner.token)).started_on, null)
})

test('projects: done of all, and how many are late, the most late first', async () => {
  const { owner, acme, web } = await world()
  const { ctx, workspaceId, token } = owner
  await task(ctx.actorId, workspaceId, acme, 'Acme done', { done: true })
  await task(ctx.actorId, workspaceId, acme, 'Acme open', { due: AHEAD })
  await task(ctx.actorId, workspaceId, web, 'Web late', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Web late too', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Web done late', { due: LATE, done: true })
  const empty = await makeProject(ctx, workspaceId, 'Empty')

  const d = await dashboard(token)
  assert.deepEqual(
    d.projects.map(({ name, total, done, late }) => ({ name, total, done, late })),
    [
      { name: 'Website', total: 3, done: 1, late: 2 },
      { name: 'Acme', total: 2, done: 1, late: 0 },
    ],
  )
  assert.equal(
    d.projects.some((p) => p.id === empty),
    false,
  )
})

test('the next two weeks: every day from today, eight deadlines a day at most, and every one counted', async () => {
  const { owner, acme, web } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  for (let i = 0; i < 10; i++) await task(ctx.actorId, workspaceId, acme, `Acme ${i}`, { due: today })
  await task(ctx.actorId, workspaceId, web, 'Web next week', { due: plus(today, 7) })
  await task(ctx.actorId, workspaceId, web, 'Web in two weeks', { due: plus(today, 14) })
  await task(ctx.actorId, workspaceId, web, 'Web done', { due: plus(today, 1), done: true })
  await task(ctx.actorId, workspaceId, web, 'Web late', { due: LATE })

  const d = await dashboard(token)
  assert.deepEqual(
    d.days.map((x) => x.day),
    Array.from({ length: 14 }, (_, i) => plus(today, i)),
  )
  assert.equal(d.days[0]!.count, 10)
  // The first eight named, by project and then by number, for the readout.
  assert.deepEqual(
    d.days[0]!.tasks.map((t) => t.title),
    Array.from({ length: 8 }, (_, i) => `Acme ${i}`),
  )
  assert.deepEqual(
    d.days[7]!.tasks.map((t) => t.title),
    ['Web next week'],
  )
  assert.equal(
    d.days.reduce((n, x) => n + x.count, 0),
    11,
  )
  // A day's column opens its list: every open task due that day, all ten.
  const day = await get(`/api/overview?view=day&on=${today}`, token)
  assert.equal(day.status, 200)
  assert.equal(day.body.view, 'day')
  assert.deepEqual((day.body.tasks as Row[]).map((t) => t.title).sort(), Array.from({ length: 10 }, (_, i) => `Acme ${i}`).sort())
  // Finished is not due: the day after has nothing open on it.
  assert.deepEqual((await get(`/api/overview?view=day&on=${plus(today, 1)}`, token)).body.tasks, [])
})

test('steps are part of their task: not counted, not listed', async () => {
  const { owner, acme, sam } = await world()
  const { ctx, workspaceId, token } = owner
  const parent = await task(ctx.actorId, workspaceId, acme, 'Sam late', { due: LATE, assignees: [sam.actorId] })
  // A late step on Sam, and a late step nobody took, under Sam's task.
  await task(ctx.actorId, workspaceId, acme, 'Step late', { due: LATE, assignees: [sam.actorId], under: parent })
  await task(ctx.actorId, workspaceId, acme, 'Step nobody', { due: LATE, under: parent })

  const d = await dashboard(token)
  const them = d.people.find((p) => p.actor_id === sam.actorId)
  assert.deepEqual({ open: them?.open, overdue: them?.overdue }, { open: 1, overdue: 1 })
  assert.equal(d.unassigned.open, 0)
  assert.equal(d.numbers.open, 1)
  assert.deepEqual(
    d.projects.map((p) => p.total),
    [1],
  )
  for (const lens of ['overdue', 'unassigned']) {
    const titles = ((await get(`/api/overview?view=${lens}`, token)).body.tasks as Row[]).map((t) => t.title)
    assert.deepEqual(titles, lens === 'overdue' ? ['Sam late'] : [], lens)
  }
})

test('a reader’s Reports count only what they can open', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  await task(ctx.actorId, workspaceId, acme, 'Sam on Acme', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam on Website', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody on Website', { due: today })
  await task(ctx.actorId, workspaceId, web, 'Done on Website', { done: true })
  const annToken = await bearerFor(ann.actorId, workspaceId)

  // Ann is not on Website: none of its work is in her answer, not even as a count.
  const d = await dashboard(annToken)
  const samRow = d.people.find((p) => p.actor_id === sam.actorId)
  assert.deepEqual({ open: samRow?.open, overdue: samRow?.overdue }, { open: 1, overdue: 1 })
  assert.equal(d.unassigned.open, 0)
  assert.equal(d.numbers.open, 1)
  assert.equal(d.numbers.done, 0)
  assert.equal(d.numbers.this_week, 0)
  assert.deepEqual(
    d.projects.map((p) => p.name),
    ['Acme'],
  )
  assert.equal(
    d.weeks.reduce((n, w) => n + w.added, 0),
    1,
  )
  assert.equal(
    d.days.reduce((n, x) => n + x.count, 0),
    0,
  )
  const overdue = (await get('/api/overview?view=overdue', annToken)).body.tasks as Row[]
  assert.deepEqual(
    overdue.map((t) => t.title),
    ['Sam on Acme'],
  )
  assert.deepEqual((await get('/api/overview?view=unassigned', annToken)).body.tasks, [])
  assert.deepEqual((await get('/api/overview?view=done', annToken)).body.tasks, [])
})

test('the agent with nothing on it is not a row; with work, it is', async () => {
  const { owner, acme } = await world()
  const { ctx, workspaceId, token } = owner
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  const agent = made.body.agent_id as string
  const listed = async () => (await dashboard(token)).people.find((p) => p.actor_id === agent)
  assert.equal(await listed(), undefined)
  await task(ctx.actorId, workspaceId, acme, 'For the agent', { assignees: [agent] })
  const row = await listed()
  assert.equal(row?.agent, true)
  assert.equal(row?.open, 1)
})

test('a client is left out of Reports’ people; their work still counts, and they may still be given it', async () => {
  const { owner, acme, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const samToken = await bearerFor(sam.actorId, workspaceId)
  await task(ctx.actorId, workspaceId, acme, 'Approve the logo', { due: LATE, assignees: [ann.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Draw the logo', { assignees: [sam.actorId] })
  const roster = async (t: string) => (await get('/api/people', t)).body.people as { actor_id: string; client?: boolean; agent?: boolean }[]
  const row = async () => (await dashboard(token)).people.find((p) => p.actor_id === ann.actorId)

  // Nobody is a client until the owner says so.
  assert.equal((await row())?.overdue, 1)
  assert.equal((await roster(token)).find((p) => p.actor_id === ann.actorId)?.client, false)

  // Only the owner says it, never about themselves.
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, samToken, { client: true })).status, 403)
  assert.equal((await send('PATCH', `/api/people/${ctx.actorId}`, token, { client: true })).status, 403)
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { client: 'yes' })).status, 400)
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { client: true })).status, 200)

  // Said to everybody, the owner's other words about Ann left as they were.
  const seen = (await roster(samToken)).find((p) => p.actor_id === ann.actorId)
  assert.equal(seen?.client, true)
  assert.equal((await roster(samToken)).find((p) => p.actor_id === sam.actorId)?.client, false)

  // Gone from the people; the late task on her still counts as late work.
  const dash = await dashboard(token)
  assert.equal(
    dash.people.find((p) => p.actor_id === ann.actorId),
    undefined,
  )
  assert.equal(dash.numbers.overdue, 1)
  assert.equal(dash.people.find((p) => p.actor_id === sam.actorId)?.open, 1)
  // One person's list still answers for her, and the assign menu still counts her work.
  assert.equal(((await get(`/api/overview?view=overdue&who=${ann.actorId}`, token)).body.tasks as Row[]).length, 1)
  const load = (await get('/api/overview?view=load', token)).body.load as { actor_id: string; open: number }[]
  assert.equal(load.find((l) => l.actor_id === ann.actorId)?.open, 1)

  // A member in every other way: given a task as anybody is.
  const more = await task(ctx.actorId, workspaceId, acme, 'Sign off the copy')
  assert.equal((await send('PATCH', `/api/tasks/${more}`, token, { assignee_ids: [ann.actorId] })).status, 200)

  // Changing it is in the log, and said back takes her into Reports again.
  const [logged] = await asTableOwner()<{ meta: { client?: boolean } }[]>`
    select meta from activity_event where workspace_id = ${workspaceId} and action = 'people.rights'
    order by id desc limit 1`
  assert.equal(logged?.meta.client, true)
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { client: false })).status, 200)
  assert.equal((await row())?.open, 2)
})

test('the owner is never a client, though the workspace was handed to somebody marked one', async () => {
  const { owner, ann } = await world()
  const { ctx, workspaceId, token } = owner
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { client: true })).status, 200)
  // Handed over as transfer_workspace does it: the old owner a member, Ann the owner.
  await asTableOwner()`update membership set role = 'member' where workspace_id = ${workspaceId} and actor_id = ${ctx.actorId}`
  await asTableOwner()`update membership set role = 'owner' where workspace_id = ${workspaceId} and actor_id = ${ann.actorId}`
  const annToken = await bearerFor(ann.actorId, workspaceId)
  const people = (await get('/api/people', annToken)).body.people as { actor_id: string; client?: boolean }[]
  assert.equal(people.find((p) => p.actor_id === ann.actorId)?.client, false)
  assert.notEqual(
    (await dashboard(annToken)).people.find((p) => p.actor_id === ann.actorId),
    undefined,
  )
})

test('an agent is never a client', async () => {
  const { owner, acme } = await world()
  const { token } = owner
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  const agent = made.body.agent_id as string
  assert.equal((await send('PATCH', `/api/people/${agent}`, token, { client: true })).status, 404)
  const people = (await get('/api/people', token)).body.people as { actor_id: string; client?: boolean }[]
  assert.equal(people.find((p) => p.actor_id === agent)?.client, false)
})

test('the lists: by due day and a page at a time, one person’s or nobody’s', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  await task(ctx.actorId, workspaceId, acme, 'Oldest', { due: '2019-06-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Old', { due: LATE, assignees: [ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Old, nobody', { due: '2020-02-01' })
  await task(ctx.actorId, workspaceId, acme, 'Done old', { due: LATE, assignees: [sam.actorId], done: true })
  await task(ctx.actorId, workspaceId, acme, 'Today', { due: today, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Next', { due: '2098-01-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Later', { due: AHEAD })
  await task(ctx.actorId, workspaceId, web, 'Undated, nobody')
  await task(ctx.actorId, workspaceId, web, 'Undated, Sam', { assignees: [sam.actorId] })

  const titles = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).map((t) => t.title)
  assert.deepEqual(await titles('view=overdue'), ['Oldest', 'Old', 'Old, nobody'])
  assert.deepEqual(await titles('view=week'), ['Today'])
  assert.deepEqual(await titles('view=later'), ['Next', 'Later'])
  // The undated by id, which is the order they were made in.
  assert.deepEqual(await titles('view=undated'), ['Undated, nobody', 'Undated, Sam'])
  assert.deepEqual(await titles('view=upcoming'), ['Today', 'Next', 'Later'])
  assert.deepEqual(await titles('view=open'), ['Oldest', 'Old', 'Old, nobody', 'Today', 'Next', 'Later', 'Undated, nobody', 'Undated, Sam'])
  // Nobody's, dated first and the undated after them.
  assert.deepEqual(await titles('view=unassigned'), ['Old, nobody', 'Later', 'Undated, nobody'])
  // One person's, and nobody's: what a press on a workload segment opens.
  assert.deepEqual(await titles(`view=overdue&who=${sam.actorId}`), ['Oldest'])
  assert.deepEqual(await titles(`view=upcoming&who=${sam.actorId}`), ['Today', 'Next'])
  assert.deepEqual(await titles('view=overdue&who=nobody'), ['Old, nobody'])
  assert.deepEqual(await titles('view=undated&who=nobody'), ['Undated, nobody'])
  assert.deepEqual(await titles('view=done'), ['Done old'])
  assert.deepEqual(await titles(`view=done&who=${sam.actorId}`), ['Done old'])

  const row = ((await get('/api/overview?view=overdue', token)).body.tasks as (Row & J)[])[0]!
  assert.equal(row.project_name, 'Acme')
  assert.equal(typeof row.number, 'number')
  assert.deepEqual(row.assignee_ids, [sam.actorId])
  assert.equal('done_on' in row, false)
  const finished = ((await get('/api/overview?view=done', token)).body.tasks as (Row & J)[])[0]!
  assert.equal(finished.done_on, today)

  // A page at a time, on a cursor, and the last page says there is no more.
  const walk = async (view: string) => {
    const seen: string[] = []
    let cursor: string | null = null
    let pages = 0
    do {
      const page: { body: J } = await get(
        `/api/overview?view=${view}&limit=1${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
        token,
      )
      seen.push(...(page.body.tasks as Row[]).map((t) => t.title))
      cursor = (page.body.next_cursor as string | null) ?? null
      pages++
    } while (cursor && pages < 20)
    return { seen, pages }
  }
  assert.deepEqual(await walk('unassigned'), { seen: ['Old, nobody', 'Later', 'Undated, nobody'], pages: 3 })
  await task(ctx.actorId, workspaceId, web, 'Done too', { done: true })
  const done = await walk('done')
  assert.deepEqual([...done.seen].sort(), ['Done old', 'Done too'])
  assert.equal(done.pages, 2)
})

test('the queue found by words and narrowed to a project, on every page, and a reader’s projects only', async () => {
  const { owner, acme, web, ann } = await world()
  const { ctx, workspaceId, token } = owner
  await task(ctx.actorId, workspaceId, acme, 'Post about pricing', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Pricing page', { due: AHEAD })
  await task(ctx.actorId, workspaceId, web, 'Pricing table')
  await task(ctx.actorId, workspaceId, web, 'Logo')
  await task(ctx.actorId, workspaceId, web, '50% off banner')
  await task(ctx.actorId, workspaceId, web, '500 errors')
  await task(ctx.actorId, workspaceId, web, 'Pricing, Ann’s', { assignees: [ann.actorId] })

  const titles = async (q: string, t = token) =>
    ((await get(`/api/overview?view=unassigned&${q}`, t)).body.tasks as Row[]).map((r) => r.title)
  // Any case, anywhere in the title; nobody's only, as the queue is.
  assert.deepEqual(await titles('q=PRICING'), ['Post about pricing', 'Pricing page', 'Pricing table'])
  assert.deepEqual(await titles(`q=pricing&project=${web}`), ['Pricing page', 'Pricing table'])
  assert.deepEqual(await titles(`project=${acme}`), ['Post about pricing'])
  // A percent is a percent, not everything.
  assert.deepEqual(await titles(`q=${encodeURIComponent('50%')}`), ['50% off banner'])
  // Spaces round the words are nothing; an empty search is no search.
  assert.deepEqual(await titles('q=%20logo%20'), ['Logo'])
  assert.equal((await titles('q=')).length, 6)
  // By its handle, as the row shows it.
  const number = ((await get(`/api/overview?view=unassigned&q=logo`, token)).body.tasks as (Row & J)[])[0]!
  assert.deepEqual(await titles(`q=${number.project_key}-${number.number}`), ['Logo'])
  // A page at a time, still narrowed.
  const first = await get(`/api/overview?view=unassigned&q=pricing&limit=1`, token)
  assert.deepEqual(
    (first.body.tasks as Row[]).map((r) => r.title),
    ['Post about pricing'],
  )
  const next = await get(
    `/api/overview?view=unassigned&q=pricing&limit=1&cursor=${encodeURIComponent(first.body.next_cursor as string)}`,
    token,
  )
  assert.deepEqual(
    (next.body.tasks as Row[]).map((r) => r.title),
    ['Pricing page'],
  )
  // The other lists take them too.
  assert.deepEqual(
    ((await get(`/api/overview?view=open&q=pricing&project=${web}`, token)).body.tasks as Row[]).map((r) => r.title),
    ['Pricing page', 'Pricing table', 'Pricing, Ann’s'],
  )
  // A project the reader is not on is a project with nothing in it.
  const annToken = await bearerFor(ann.actorId, workspaceId)
  assert.deepEqual(await titles(`project=${web}`, annToken), [])
})

test('a question Reports cannot answer is 400', async () => {
  const { owner, sam } = await world()
  const { token } = owner
  for (const q of [
    'view=deadlines',
    'view=progress',
    'view=everything',
    // The lens the first version drew, gone with it.
    'view=people',
    'view=dashboard&who=' + sam.actorId,
    'view=unassigned&who=' + sam.actorId,
    'view=unassigned&who=nobody',
    'view=overdue&who=somebody',
    'view=overdue&cursor=nonsense',
    'view=overdue&cursor=2020-01-01_nope',
    // A date to ISO and not to Postgres: refused here, not a 500 there.
    'view=overdue&cursor=0000-01-01_' + sam.actorId,
    'view=dashboard&cursor=2020-01-01_' + sam.actorId,
    // A day's list says which day, and only it does.
    'view=day',
    'view=day&on=tomorrow',
    'view=day&on=0000-01-01',
    'view=overdue&on=2026-12-18',
    'view=dashboard&on=2026-12-18',
    // The assign menu's load is everybody's, whole, in one answer.
    'view=load&who=' + sam.actorId,
    'view=load&cursor=2020-01-01_' + sam.actorId,
    'view=load&on=2026-12-18',
    // The dashboard's numbers are the whole: no search, no one project.
    'view=dashboard&q=late',
    'view=load&q=late',
    'view=dashboard&project=' + sam.actorId,
    'view=unassigned&project=acme',
    'view=unassigned&q=' + 'x'.repeat(201),
  ]) {
    assert.equal((await get(`/api/overview?${q}`, token)).status, 400, q)
  }
})

test('a project called Reports steps aside from the screen’s address', async () => {
  const { owner } = await world()
  const made = await send('POST', '/api/projects', owner.token, { name: 'Reports' })
  assert.equal(made.status, 201)
  const [row] = await asTableOwner()<{ slug: string }[]>`select slug from project where id = ${made.body.id as string}`
  // `/:ws/reports` is the screen; the project is still a place of its own.
  assert.equal(row!.slug, 'reports-2')
  await assert.rejects(asTableOwner()`update project set slug = 'reports' where id = ${made.body.id as string}`)
})

test('the workload leads with what is pressing: late and due this week before a pile of later work', async () => {
  const { owner, acme, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  for (const n of [1, 2, 3, 4]) await task(ctx.actorId, workspaceId, acme, `Sam later ${n}`, { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Ann late', { due: LATE, assignees: [ann.actorId] })
  const d = await dashboard(token)
  assert.deepEqual(
    d.people.map((p) => p.actor_id),
    [ann.actorId, sam.actorId, ctx.actorId],
  )
})

/*
 * Handing work out from Reports.
 * The screen sends the task's own `PATCH`, so the server decides it
 * as it decides any assignment; the list says ahead whether it will.
 */
test('handing work out: the list says who may give each task and to whom, and the write is the task’s own', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const ownerTask = await task(ctx.actorId, workspaceId, acme, 'The owner’s')
  const samToken = await bearerFor(sam.actorId, workspaceId)
  const annToken = await bearerFor(ann.actorId, workspaceId)
  const samsOwn = await send('POST', `/api/projects/${acme}/tasks`, samToken, { title: 'Sam’s own' })
  assert.equal(samsOwn.status, 201)
  const samTask = samsOwn.body.id as string
  // Members edit only their own here, so giving somebody else's is not theirs.
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"edit_others_content":"own_only"}' where id = ${workspaceId}`,
  )

  type Listed = Row & { may_assign?: boolean }
  const queue = async (t: string) =>
    (await get('/api/overview?view=unassigned', t)).body as {
      tasks: Listed[]
      project_people: { project_id: string; actor_ids: string[] }[]
    }
  // The owner may give anybody's; a member their own, not somebody else's.
  const asOwner = await queue(token)
  assert.deepEqual(Object.fromEntries(asOwner.tasks.map((t) => [t.title, t.may_assign])), { 'The owner’s': true, 'Sam’s own': true })
  const asSam = await queue(samToken)
  assert.deepEqual(Object.fromEntries(asSam.tasks.map((t) => [t.title, t.may_assign])), { 'The owner’s': false, 'Sam’s own': true })
  // Who Acme's tasks may go to: its people and the owner — not Website's.
  const acmePeople = asOwner.project_people.find((p) => p.project_id === acme)?.actor_ids ?? []
  assert.deepEqual(new Set(acmePeople), new Set([ctx.actorId, sam.actorId, ann.actorId]))
  assert.equal(
    asOwner.project_people.some((p) => p.project_id === web),
    false,
    'no task of Website on the page',
  )

  // The write is the task's own, and refuses what the list said no to.
  assert.equal((await send('PATCH', `/api/tasks/${ownerTask}`, samToken, { assignee_ids: [sam.actorId] })).status, 403)
  // Nor to somebody who is not on the project.
  const onlyWeb = await addPerson(ctx, workspaceId, 'member', [web])
  assert.equal((await send('PATCH', `/api/tasks/${ownerTask}`, token, { assignee_ids: [onlyWeb.actorId] })).status, 400)
  // A drop the list allowed lands, and the queue and the load both move.
  assert.equal((await send('PATCH', `/api/tasks/${samTask}`, samToken, { assignee_ids: [ann.actorId] })).status, 200)
  assert.deepEqual(
    (await queue(token)).tasks.map((t) => t.title),
    ['The owner’s'],
  )
  const load = (await get('/api/overview?view=load', annToken)).body.load as { actor_id: string; open: number; overdue: number }[]
  assert.deepEqual(
    load.find((l) => l.actor_id === ann.actorId),
    { actor_id: ann.actorId, open: 1, overdue: 0 },
  )
})

test('the assign menu’s load: open and late a person, only what the reader sees, only who has anything', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  await task(ctx.actorId, workspaceId, acme, 'Sam late on Acme', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam on Website', { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam late on Website', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Sam done', { due: LATE, assignees: [sam.actorId], done: true })
  const parent = await task(ctx.actorId, workspaceId, acme, 'Nobody’s parent')
  await task(ctx.actorId, workspaceId, acme, 'A step on Sam', { assignees: [sam.actorId], under: parent })
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  const agent = made.body.agent_id as string
  await task(ctx.actorId, workspaceId, acme, 'For the agent', { assignees: [agent] })

  const loadOf = async (t: string) =>
    new Map(
      ((await get('/api/overview?view=load', t)).body.load as { actor_id: string; open: number; overdue: number }[]).map((l) => [
        l.actor_id,
        { open: l.open, overdue: l.overdue },
      ]),
    )
  const all = await loadOf(token)
  assert.deepEqual(all.get(sam.actorId), { open: 3, overdue: 2 })
  // An agent is somebody to give work to, and its load is said too.
  assert.deepEqual(all.get(agent), { open: 1, overdue: 0 })
  // Nobody with nothing open, and no step counted.
  assert.equal(all.has(ann.actorId), false)
  assert.equal(all.has(ctx.actorId), false)
  // Ann is not on Website: Sam's work there is not in her answer.
  const annToken = await bearerFor(ann.actorId, workspaceId)
  assert.deepEqual((await loadOf(annToken)).get(sam.actorId), { open: 1, overdue: 1 })
  // Somebody who left is nobody's load to read.
  await asTableOwner()`update membership set deleted_at = now() where workspace_id = ${workspaceId} and actor_id = ${sam.actorId}`
  assert.equal((await loadOf(token)).has(sam.actorId), false)
  // And it is Reports' own answer: without the right, refused.
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"owner"}' where id = ${workspaceId}`,
  )
  assert.equal((await get('/api/overview?view=load', annToken)).status, 403)
})
