import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { hashToken } from '../src/auth/crypto.js'
import { attempt } from '../src/http/limits.js'
import { keepBoardHeadsFor } from '../src/http/publicBoard.js'
import { origin } from '../src/publicUrl.js'
import { closeRealtime } from '../src/realtime.js'
import { addManager, addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject, severalOn, uuidv7, withActor } from './helpers.js'

/*
 * A project's board anybody can see by its link, read-only, with an
 * optional password.
 */
after(async () => {
  await closeRealtime()
  await closeDb()
})

type Answer = { status: number; body: Record<string, any>; headers: Headers }

async function call(
  method: string,
  path: string,
  token: string | null,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<Answer> {
  const r = await app.request(path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, any>, headers: r.headers }
}
const post = (path: string, token: string, body: unknown = {}) => call('POST', path, token, body)
const put = (path: string, token: string, body: unknown) => call('PUT', path, token, body)
const get = (path: string, token: string) => call('GET', path, token)
/** As a stranger reads it: no session, and a grant's cookie when there is one. */
const look = (path: string, cookie?: string) => call('GET', path, null, undefined, cookie ? { cookie } : {})
/** An address of its own for each test, so one test's tries are not another's. */
const somewhere = () => `203.0.113.${Math.floor(Math.random() * 250) + 1}`
let from = somewhere()
/** The password, as the page sends it, from this test's address. */
const unlock = (link: string, password: string, at = from) =>
  call(
    'POST',
    `/api/public/boards/${link}/unlock`,
    null,
    { password },
    { origin: 'http://localhost:5180', 'x-forwarded-for': `${at}, 10.0.0.1` },
  )
/** What a right password left, as the browser would send it back. */
const cookieOf = (a: Answer) => (a.headers.get('set-cookie') ?? '').split(';')[0]!

const doc = (...content: unknown[]) => ({ type: 'doc', content })
const line = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] })

async function scene() {
  from = `198.51.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250) + 1}`
  const owner = await makeOwner()
  const { ctx, workspaceId, token } = owner
  const project = await makeProject(ctx, workspaceId, 'Website')
  const other = await makeProject(ctx, workspaceId, 'Secret plans')
  await severalOn(project)
  const todo = (await post(`/api/projects/${project}/lists`, token, { name: 'Todo' })).body.id as string
  const doing = (await post(`/api/projects/${project}/lists`, token, { name: 'Doing' })).body.id as string
  const elsewhere = (await post(`/api/projects/${other}/lists`, token, { name: 'Todo' })).body.id as string
  const member = await addPerson(ctx, workspaceId, 'member', [project])
  const manager = await addManager(ctx, workspaceId, [project])
  const outsider = await addPerson(ctx, workspaceId, 'member', [other])
  return {
    ...owner,
    project,
    other,
    todo,
    doing,
    elsewhere,
    member: { ...member, token: await bearerFor(member.actorId, workspaceId) },
    manager: { ...manager, token: await bearerFor(manager.actorId, workspaceId) },
    outsider: { ...outsider, token: await bearerFor(outsider.actorId, workspaceId) },
  }
}

async function share(s: Awaited<ReturnType<typeof scene>>): Promise<string> {
  const on = await put(`/api/projects/${s.project}/public`, s.token, { public: true })
  assert.equal(on.status, 200, JSON.stringify(on.body))
  return on.body.token as string
}

test('off by default; on makes a link read with no session, and off forgets it for good', async () => {
  const s = await scene()
  assert.equal((await get(`/api/projects/${s.project}`, s.token)).body.public_board, null)
  const listed = (await get('/api/projects', s.token)).body.projects as { id: string; public_board: unknown }[]
  assert.equal(listed.find((p) => p.id === s.project)?.public_board, null)

  const link = await share(s)
  assert.match(link, /^[A-Za-z0-9_-]{24}$/)
  // Pressed again, the same link.
  assert.equal((await put(`/api/projects/${s.project}/public`, s.token, { public: true })).body.token, link)
  assert.deepEqual((await get(`/api/projects/${s.project}`, s.token)).body.public_board, { token: link, password: false })

  const read = await look(`/api/public/boards/${link}`)
  assert.equal(read.status, 200, JSON.stringify(read.body))
  assert.equal(read.headers.get('x-robots-tag'), 'noindex')
  assert.equal(read.headers.get('cache-control'), 'private, no-store')
  assert.equal(read.body.name, 'Website')

  // Off: dead, and on again is a new link.
  assert.deepEqual((await put(`/api/projects/${s.project}/public`, s.token, { public: false })).body, { token: null })
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  const again = await share(s)
  assert.notEqual(again, link)
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  // A token nobody made reads as one turned off.
  assert.equal((await look('/api/public/boards/aaaaaaaaaaaaaaaaaaaaaaaa')).status, 404)

  // Each change is a line in the audit log, under Settings.
  const audit = await get('/api/audit?type=settings', s.token)
  const kinds = (audit.body.events as { kind: string }[]).map((e) => e.kind)
  assert.ok(kinds.includes('project.public.on'), JSON.stringify(kinds))
  assert.ok(kinds.includes('project.public.off'))
})

test('only whoever runs the project turns it on; a token may turn it off and never on', async () => {
  const s = await scene()
  // On the project, not running it.
  assert.equal((await put(`/api/projects/${s.project}/public`, s.member.token, { public: true })).status, 403)
  // Not on it at all: not there.
  assert.equal((await put(`/api/projects/${s.project}/public`, s.outsider.token, { public: true })).status, 404)
  // Whoever runs it may.
  const on = await put(`/api/projects/${s.project}/public`, s.manager.token, { public: true })
  assert.equal(on.status, 200)
  const link = on.body.token as string

  // The link itself only to a person who may put it on the web; the rest are told it is there.
  assert.deepEqual((await get(`/api/projects/${s.project}`, s.member.token)).body.public_board, { token: null, password: false })
  assert.equal((await get(`/api/projects/${s.project}`, s.manager.token)).body.public_board.token, link)
  assert.equal((await get(`/api/projects/${s.project}`, s.token)).body.public_board.token, link)
  // Nor may a member set its password or take it off.
  assert.equal((await put(`/api/projects/${s.project}/public/password`, s.member.token, { password: 'open sesame' })).status, 403)
  assert.equal((await put(`/api/projects/${s.project}/public`, s.member.token, { public: false })).status, 403)

  // A token, even the owner's own: told it is there, never the link; off, yes; on, no; the password, no.
  const tool = (await post('/api/tokens', s.token, { name: 'Script' })).body.token as string
  assert.deepEqual((await get(`/api/projects/${s.project}`, tool)).body.public_board, { token: null, password: false })
  const listed = (await get('/api/projects', tool)).body.projects as { id: string; public_board: unknown }[]
  assert.deepEqual(listed.find((p) => p.id === s.project)?.public_board, { token: null, password: false })
  // Nor an agent reading the project through MCP.
  const agent = await post('/api/agents', s.token, { name: 'Builder', project_ids: [s.project], reach: 'mcp' })
  assert.equal(agent.status, 201, JSON.stringify(agent.body))
  const mcp = await app.request('/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${agent.body.token}`,
      accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'read_project', arguments: { project_id: s.project } },
    }),
  })
  const read = (await mcp.json()) as { result: { content: { text?: string }[]; isError?: boolean } }
  assert.notEqual(read.result.isError, true, JSON.stringify(read))
  const saidToAgent = read.result.content.map((c) => c.text ?? '').join('\n')
  assert.match(saidToAgent, /public_board/)
  assert.ok(!saidToAgent.includes(link), 'the link is not in what an agent reads')
  assert.equal((await put(`/api/projects/${s.project}/public/password`, tool, { password: 'open sesame' })).status, 403)
  assert.equal((await put(`/api/projects/${s.project}/public`, tool, { public: false })).status, 200)
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  assert.equal((await put(`/api/projects/${s.project}/public`, tool, { public: true })).status, 403)
  assert.equal((await get(`/api/projects/${s.project}`, s.token)).body.public_board, null)
})

test('the board shows the cards and nothing around them: no Triage, no template, no comment, nothing of another project', async () => {
  const s = await scene()
  const label = (await post(`/api/projects/${s.project}/labels`, s.token, { name: 'Release' })).body.id as string
  const made = await post(`/api/projects/${s.project}/tasks`, s.token, {
    title: 'Redo the pricing page',
    body: doc(line('The new prices, for the client.')),
    list_id: s.doing,
    labels: [label],
    assignee_ids: [s.member.actorId, s.manager.actorId],
    due_on: '2026-12-24',
  })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const task = { id: made.body.id as string, number: made.body.number as number }
  const step = await post(`/api/tasks/${task.id}/steps`, s.token, { title: 'Draft the copy' })
  await post(`/api/tasks/${task.id}/steps`, s.token, { title: 'Check the numbers' })
  assert.equal((await call('PATCH', `/api/steps/${step.body.id}`, s.token, { done: true })).status, 200)
  await post(`/api/tasks/${task.id}/comments`, s.token, { body: doc(line('Between us: the client is late paying.')) })
  // A template of it, and a task deleted: neither is a card.
  assert.equal((await post(`/api/tasks/${task.id}/template`, s.token)).status, 201)
  const gone = await post(`/api/projects/${s.project}/tasks`, s.token, { title: 'Dropped idea', list_id: s.todo })
  assert.equal((await call('DELETE', `/api/tasks/${gone.body.id}`, s.token)).status, 200)
  // Triage, with a task in it.
  const triage = await put(`/api/projects/${s.project}/triage`, s.token, { on: true })
  assert.equal(triage.status, 200, JSON.stringify(triage.body))
  const waiting = await post(`/api/projects/${s.project}/tasks`, s.token, { title: 'Raw request', list_id: triage.body.list_id })
  // Another project's work, beside it.
  await post(`/api/projects/${s.other}/tasks`, s.token, { title: 'The acquisition', list_id: s.elsewhere })

  const link = await share(s)
  const board = await look(`/api/public/boards/${link}`)
  assert.equal(board.status, 200)
  const said = JSON.stringify(board.body)
  assert.deepEqual(
    (board.body.lists as { name: string }[]).map((l) => l.name),
    ['Todo', 'Doing'],
    'every list but Triage',
  )
  const cards = board.body.tasks as Record<string, any>[]
  assert.deepEqual(
    cards.map((c) => c.title),
    ['Redo the pricing page'],
  )
  const card = cards[0]!
  assert.equal(card.number, task.number)
  assert.equal(card.list_id, s.doing)
  assert.equal(card.due_on, '2026-12-24')
  assert.deepEqual(
    card.labels.map((l: { name: string }) => l.name),
    ['Release'],
  )
  assert.equal(card.assignees.length, 2)
  assert.ok(card.assignees.every((p: Record<string, unknown>) => typeof p.name === 'string' && 'avatar_url' in p && !('email' in p)))
  // No id of anybody's or anything's: people and labels by name, and the
  // colour the app draws an unchosen label in, worked out here.
  assert.ok(card.assignees.every((p: Record<string, unknown>) => !('id' in p)))
  assert.deepEqual(Object.keys(card.labels[0]).sort(), ['color', 'name'])
  assert.match(card.labels[0].color, /^(red|orange|yellow|green|teal|blue|indigo|purple|pink|grey)$/)
  for (const id of [label, task.id, s.member.actorId, s.manager.actorId, s.ctx.actorId]) {
    assert.ok(!said.includes(id), `the board says the id ${id}`)
  }
  assert.deepEqual([card.steps, card.steps_done], [2, 1])
  assert.equal((board.body.lists as { name: string; total: number }[]).find((l) => l.name === 'Doing')?.total, 1)
  for (const kept of [
    'client is late',
    'Raw request',
    'Dropped idea',
    'The acquisition',
    'Secret plans',
    '@example.com',
    'votes',
    'author',
  ]) {
    assert.ok(!said.includes(kept), `the board says ${kept}`)
  }
  // Nothing about the workspace: its plan wears no brand.
  assert.equal(board.body.brand, null)
  assert.ok(!said.includes('WS '))

  // A card's window: its words for strangers, its steps — and no comment.
  const open = await look(`/api/public/boards/${link}/tasks/${task.number}`)
  assert.equal(open.status, 200, JSON.stringify(open.body))
  for (const id of [label, task.id, s.member.actorId, s.manager.actorId]) {
    assert.ok(!JSON.stringify(open.body).includes(id), `the window says the id ${id}`)
  }
  assert.deepEqual(open.body.task.labels, card.labels)
  assert.equal(open.body.task.title, 'Redo the pricing page')
  assert.equal(open.body.task.list_name, 'Doing')
  assert.match(JSON.stringify(open.body.task.body), /The new prices, for the client/)
  assert.deepEqual(open.body.task.steps, [
    { title: 'Draft the copy', done: true },
    { title: 'Check the numbers', done: false },
  ])
  assert.ok(!JSON.stringify(open.body).includes('client is late'))
  assert.ok(!('comments' in open.body) && !('comments' in open.body.task))
  // Not a task in Triage, not a step, not a template, not a number out of range.
  assert.equal((await look(`/api/public/boards/${link}/tasks/${waiting.body.number}`)).status, 404)
  const steps = (await get(`/api/tasks/${task.id}`, s.token)).body.steps as { number?: number }[] | undefined
  for (const n of (steps ?? []).map((x) => x.number).filter((n): n is number => typeof n === 'number')) {
    assert.equal((await look(`/api/public/boards/${link}/tasks/${n}`)).status, 404)
  }
  assert.equal((await look(`/api/public/boards/${link}/tasks/999999`)).status, 404)
  assert.equal((await look(`/api/public/boards/${link}/tasks/abc`)).status, 404)
})

test('a column reads past its first page by cursor', async () => {
  const s = await scene()
  for (let i = 0; i < 53; i++) {
    const r = await post(`/api/projects/${s.project}/tasks`, s.token, { title: `Card ${i}`, list_id: s.todo })
    assert.equal(r.status, 201)
  }
  const link = await share(s)
  const board = await look(`/api/public/boards/${link}`)
  const todo = (board.body.lists as { id: string; total: number; next_cursor: string | null }[]).find((l) => l.id === s.todo)!
  assert.equal(todo.total, 53)
  assert.equal((board.body.tasks as unknown[]).length, 50)
  assert.ok(todo.next_cursor)
  // After the card at the cut by its number, not its id.
  const atCut = (board.body.tasks as { number: number }[]).filter((t) => t.number).at(-1)!.number
  assert.match(todo.next_cursor!, new RegExp(`\\|${atCut}$`))
  assert.equal((await look(`/api/public/boards/${link}?list=${s.todo}&cursor=x|${uuidv7()}`)).status, 400)
  const more = await look(`/api/public/boards/${link}?list=${s.todo}&cursor=${encodeURIComponent(todo.next_cursor!)}`)
  assert.equal(more.status, 200, JSON.stringify(more.body))
  assert.equal((more.body.tasks as unknown[]).length, 3)
  assert.equal(more.body.next_cursor, null)
  const seen = new Set([...(board.body.tasks as { number: number }[]), ...(more.body.tasks as { number: number }[])].map((t) => t.number))
  assert.equal(seen.size, 53, 'no card twice, none skipped')
  // Another project's list by the same link reads nothing.
  assert.deepEqual((await look(`/api/public/boards/${link}?list=${s.elsewhere}`)).body.tasks, [])
})

test('the board reads as the app draws it: handle, week, priority, dates, steps as rows, and its people and labels by name', async () => {
  const s = await scene()
  const release = (await post(`/api/projects/${s.project}/labels`, s.token, { name: 'Release' })).body.id as string
  const unused = (await post(`/api/projects/${s.project}/labels`, s.token, { name: 'Unused idea' })).body.id as string
  const made = await post(`/api/projects/${s.project}/tasks`, s.token, {
    title: 'Redo the pricing page',
    list_id: s.doing,
    labels: [release],
    assignee_ids: [s.member.actorId],
    starts_on: '2026-12-20',
    due_on: '2026-12-24',
    priority: 'high',
  })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  // A step given to somebody on no card, and a task in Triage given to the manager.
  const step = await post(`/api/tasks/${made.body.id}/steps`, s.token, { title: 'Draft the copy', assignee_ids: [s.ctx.actorId] })
  assert.equal(step.status, 201, JSON.stringify(step.body))
  const triage = await put(`/api/projects/${s.project}/triage`, s.token, { on: true })
  await post(`/api/projects/${s.project}/tasks`, s.token, {
    title: 'Raw request',
    list_id: triage.body.list_id,
    assignee_ids: [s.manager.actorId],
    labels: [unused],
  })
  // Another project's people and labels, beside it.
  await post(`/api/projects/${s.other}/tasks`, s.token, {
    title: 'The acquisition',
    list_id: s.elsewhere,
    assignee_ids: [s.outsider.actorId],
  })

  const link = await share(s)
  const board = await look(`/api/public/boards/${link}`)
  assert.equal(board.status, 200, JSON.stringify(board.body))
  const project = (await get(`/api/projects/${s.project}`, s.token)).body
  assert.equal(board.body.key, project.key)
  assert.deepEqual(board.body.week, { starts: 1, weekend: [6, 7] })
  assert.ok((board.body.lists as { narrow: unknown }[]).every((l) => typeof l.narrow === 'boolean'))
  const card = (board.body.tasks as Record<string, any>[])[0]!
  assert.equal(card.priority, 'high')
  assert.equal(card.starts_on, '2026-12-20')
  assert.equal(typeof card.sort_key, 'string')
  assert.ok(Date.parse(card.created_at) > 0 && Date.parse(card.decided_at) > 0)
  // Its step as a row of its own, under its card's number.
  const steps = board.body.steps as Record<string, any>[]
  assert.equal(steps.length, 1)
  assert.equal(steps[0]!.title, 'Draft the copy')
  assert.equal(steps[0]!.parent, card.number)
  assert.equal(steps[0]!.list_id, s.doing)
  assert.notEqual(steps[0]!.number, card.number)
  assert.deepEqual(Object.keys(steps[0]!.assignees[0]).sort(), ['avatar_url', 'name'])
  // Everybody on a card or a step, and every label on one — by name, and
  // nobody and nothing else: not Triage's, not another project's.
  const names = (board.body.people as { name: string }[]).map((p) => p.name).sort()
  const named = async (id: string) => (await asTableOwner()<{ name: string }[]>`select name from actor where id = ${id}`)[0]?.name
  assert.deepEqual(names, [await named(s.member.actorId), await named(s.ctx.actorId)].sort())
  assert.ok((board.body.people as Record<string, unknown>[]).every((p) => !('id' in p) && 'avatar_url' in p))
  assert.deepEqual(board.body.labels, card.labels)
  const said = JSON.stringify(board.body)
  for (const id of [release, unused, made.body.id, step.body.id, s.member.actorId, s.manager.actorId, s.outsider.actorId, s.ctx.actorId]) {
    assert.ok(!said.includes(id), `the board says the id ${id}`)
  }
  for (const kept of ['Unused idea', 'Raw request', 'The acquisition', 'author', 'votes'])
    assert.ok(!said.includes(kept), `the board says ${kept}`)

  // A column's page, with its cards' steps, and a limit up to two hundred.
  const page = await look(`/api/public/boards/${link}?list=${s.doing}&limit=200`)
  assert.equal(page.status, 200, JSON.stringify(page.body))
  assert.deepEqual(
    (page.body.tasks as { number: number }[]).map((t) => t.number),
    [card.number],
  )
  assert.deepEqual(
    (page.body.steps as { parent: number }[]).map((t) => t.parent),
    [card.number],
  )
  assert.equal(page.body.next_cursor, null)
  for (const bad of ['0', '201', 'x', '-1']) {
    assert.equal((await look(`/api/public/boards/${link}?list=${s.doing}&limit=${bad}`)).status, 400, bad)
  }
  // A limit is a column's: the board's head takes none.
  assert.equal((await look(`/api/public/boards/${link}?limit=10`)).status, 400)
})

test("the board wears its project's mark — chosen, worked out, or its picture as a signed link — and a card's window its priority", async () => {
  const s = await scene()
  const made = await post(`/api/projects/${s.project}/tasks`, s.token, { title: 'Ship it', list_id: s.todo, priority: 'urgent' })
  const link = await share(s)
  const owner = asTableOwner()
  // Nothing chosen: the glyph and tint the id works out, and no picture.
  const first = await look(`/api/public/boards/${link}`)
  assert.equal(first.status, 200, JSON.stringify(first.body))
  const mark = first.body.mark as { icon: string; tint: number; url: string | null }
  assert.ok(['globe', 'rocket', 'briefcase', 'code', 'palette', 'chart', 'target', 'bolt'].includes(mark.icon), mark.icon)
  assert.ok(Number.isInteger(mark.tint) && mark.tint >= 0 && mark.tint <= 9)
  assert.equal(mark.url, null)
  // Chosen, and a picture: the picture by a signed link, and no key or id beside it.
  const key = `${s.workspaceId}/mark-${Date.now()}.png`
  await owner`update project set mark_icon = 'rocket', mark_tint = 3, icon_key = ${key} where id = ${s.project}`
  keepBoardHeadsFor(0)
  try {
    const again = await look(`/api/public/boards/${link}`)
    assert.equal(again.body.mark.icon, 'rocket')
    assert.equal(again.body.mark.tint, 3)
    assert.match(again.body.mark.url, /[?&]token=/)
    assert.deepEqual(Object.keys(again.body.mark).sort(), ['icon', 'tint', 'url'])
    const said = JSON.stringify(again.body)
    assert.ok(!said.includes('icon_key') && !said.includes(s.project), 'the board says its key or its id')
  } finally {
    keepBoardHeadsFor(30_000)
  }
  const open = await look(`/api/public/boards/${link}/tasks/${made.body.number}`)
  assert.equal(open.status, 200, JSON.stringify(open.body))
  assert.equal(open.body.task.priority, 'urgent')
})

test('every card on the first pages has its steps, past the two hundred one read of them takes', async () => {
  const s = await scene()
  /* Five columns of fifty: the last column's cards come after the first two hundred. */
  const lists: string[] = []
  for (let i = 0; i < 5; i++)
    lists.push((await post(`/api/projects/${s.project}/lists`, s.token, { name: `Column ${i}` })).body.id as string)
  for (const list of lists) {
    for (let i = 0; i < 50; i += 25) {
      const made = await Promise.all(
        Array.from({ length: 25 }, (_, j) => post(`/api/projects/${s.project}/tasks`, s.token, { title: `Card ${i + j}`, list_id: list })),
      )
      assert.ok(made.every((r) => r.status === 201))
    }
  }
  const last = (await get(`/api/projects/${s.project}/tasks?list=${lists[4]}`, s.token)).body.tasks as { id: string; number: number }[]
  const card = last.at(-1)!
  assert.equal((await post(`/api/tasks/${card.id}/steps`, s.token, { title: 'Late step' })).status, 201)
  const link = await share(s)
  const board = await look(`/api/public/boards/${link}`)
  assert.equal(board.status, 200, JSON.stringify(board.body))
  const tasks = board.body.tasks as { number: number }[]
  assert.equal(tasks.length, 250)
  assert.ok(tasks.findIndex((t) => t.number === card.number) >= 201, 'the card is past the first two hundred and one')
  assert.deepEqual(
    (board.body.steps as { parent: number; title: string }[]).map((t) => [t.parent, t.title]),
    [[card.number, 'Late step']],
  )
})

test('the head’s answer kept for a crowd still stops at once when the link is turned off or locked', async () => {
  const s = await scene()
  await post(`/api/projects/${s.project}/tasks`, s.token, { title: 'Shown', list_id: s.todo })
  const link = await share(s)
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200)
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200)
  // A password on a board read a moment ago: asked for, not served from what was kept.
  assert.equal((await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })).status, 200)
  assert.equal((await look(`/api/public/boards/${link}`)).status, 401)
  assert.equal((await put(`/api/projects/${s.project}/public/password`, s.token, { password: null })).status, 200)
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200)
  // Archived, and off: not shared, at once.
  const owner = asTableOwner()
  await owner`update project set archived_at = now() where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  await owner`update project set archived_at = null where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200)
  await put(`/api/projects/${s.project}/public`, s.token, { public: false })
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
})

test('pictures are only the description’s own, of the project, and not sent in a room', async () => {
  const s = await scene()
  const made = await post(`/api/projects/${s.project}/tasks`, s.token, { title: 'With a picture', list_id: s.todo })
  const own = uuidv7()
  const theirs = uuidv7()
  const roomFile = uuidv7()
  const unnamed = uuidv7()
  const room = uuidv7()
  await withActor(s.ctx.actorId, async (tx) => {
    await tx`insert into conversation (id, workspace_id, project_id, name) values (${room}, ${s.workspaceId}, ${s.project}, 'main')`
    await tx`insert into file (id, workspace_id, project_id, author_id, name, storage_key, content_type)
             values (${own}, ${s.workspaceId}, ${s.project}, ${s.ctx.actorId}, 'shot.png', ${`k/${own}`}, 'image/png')`
    await tx`insert into file (id, workspace_id, project_id, author_id, name, storage_key, content_type)
             values (${theirs}, ${s.workspaceId}, ${s.other}, ${s.ctx.actorId}, 'secret.png', ${`k/${theirs}`}, 'image/png')`
    await tx`insert into file (id, workspace_id, project_id, conversation_id, author_id, name, storage_key, content_type)
             values (${roomFile}, ${s.workspaceId}, ${s.project}, ${room}, ${s.ctx.actorId}, 'room.png', ${`k/${roomFile}`}, 'image/png')`
    await tx`insert into file (id, workspace_id, project_id, author_id, name, storage_key, content_type)
             values (${unnamed}, ${s.workspaceId}, ${s.project}, ${s.ctx.actorId}, 'other.png', ${`k/${unnamed}`}, 'image/png')`
  })
  /* Written straight into the row, as anybody who knew the ids could have
     written them: the read is what decides. */
  const body = doc(...[own, theirs, roomFile, uuidv7()].map((fileId) => ({ type: 'attachment', attrs: { fileId, name: 'x.png' } })))
  await asTableOwner()`update task set body = ${asTableOwner().json(body as never)} where id = ${made.body.id}`
  const link = await share(s)
  const open = await look(`/api/public/boards/${link}/tasks/${made.body.number}`)
  assert.equal(open.status, 200)
  assert.deepEqual(Object.keys(open.body.pictures), [own])
  assert.match(open.body.pictures[own].url, /^(\/api\/blob\/|https?:\/\/)/)
})

test('a password is asked before anything, wrong ones are counted, and a grant ends when the password changes', async () => {
  const s = await scene()
  await post(`/api/projects/${s.project}/tasks`, s.token, { title: 'The plan', list_id: s.todo })
  // Not while it is off.
  assert.equal((await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })).status, 409)
  const link = await share(s)
  assert.equal((await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'abc' })).status, 400)
  // Eight characters at least.
  assert.equal((await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'seven77' })).status, 400)
  const set = await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })
  assert.deepEqual(set.body, { password: true })
  assert.deepEqual((await get(`/api/projects/${s.project}`, s.token)).body.public_board, { token: link, password: true })

  // Asked, and nothing behind it said.
  const asked = await look(`/api/public/boards/${link}`)
  assert.equal(asked.status, 401)
  assert.equal(asked.body.error.code, 'password_required')
  assert.ok(!JSON.stringify(asked.body).includes('Website') && !JSON.stringify(asked.body).includes('The plan'))
  assert.equal((await look(`/api/public/boards/${link}/tasks/1`)).status, 401)

  // From somewhere else's page: refused before it is read.
  const elsewhere = await call(
    'POST',
    `/api/public/boards/${link}/unlock`,
    null,
    { password: 'open sesame' },
    { origin: 'https://evil.example' },
  )
  assert.equal(elsewhere.status, 403)
  assert.equal((await unlock(link, 'wrong')).status, 403)
  const right = await unlock(link, 'open sesame')
  assert.equal(right.status, 204)
  const setCookie = right.headers.get('set-cookie') ?? ''
  assert.match(setCookie, new RegExp(`Path=/api/public/boards/${link};`))
  assert.match(setCookie, /HttpOnly/)
  // Secure wherever this server is reached over https, and only there.
  const https = origin({ req: { url: 'http://localhost/', header: () => undefined } } as never).startsWith('https:')
  assert.equal(/; Secure/.test(setCookie), https, setCookie)
  const grant = cookieOf(right)
  assert.equal((await look(`/api/public/boards/${link}`, grant)).status, 200)
  // A grant for this link is nothing on another.
  const otherBoard = (await put(`/api/projects/${s.other}/public`, s.token, { public: true })).body.token as string
  await put(`/api/projects/${s.other}/public/password`, s.token, { password: 'open sesame' })
  assert.equal((await look(`/api/public/boards/${otherBoard}`, grant)).status, 401)

  // Changed — even to the same words — every grant ends.
  await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })
  assert.equal((await look(`/api/public/boards/${link}`, grant)).status, 401)
  const again = cookieOf(await unlock(link, 'open sesame'))
  assert.equal((await look(`/api/public/boards/${link}`, again)).status, 200)
  // Removed: open to the link alone; set again, the old grant is still nothing.
  assert.deepEqual((await put(`/api/projects/${s.project}/public/password`, s.token, { password: null })).body, { password: false })
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200)
  await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })
  assert.equal((await look(`/api/public/boards/${link}`, again)).status, 401)
  // And turned off, the grant opens nothing.
  const last = cookieOf(await unlock(link, 'open sesame'))
  await put(`/api/projects/${s.project}/public`, s.token, { public: false })
  assert.equal((await look(`/api/public/boards/${link}`, last)).status, 404)

  // Each change of it is in the audit log — what happened, never the words.
  const audit = await get('/api/audit?type=settings', s.token)
  const lines = (audit.body.events as { kind: string; meta: Record<string, unknown> }[]).filter((e) => e.kind === 'project.public.password')
  assert.deepEqual(new Set(lines.map((e) => e.meta.password)), new Set(['set', 'changed', 'removed']))
  assert.ok(!JSON.stringify(audit.body).includes('open sesame'))
})

test('wrong passwords stop being checked after ten from one place', async () => {
  const s = await scene()
  const link = await share(s)
  await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })
  for (let i = 0; i < 10; i++) assert.equal((await unlock(link, `guess ${i}`)).status, 403, `guess ${i}`)
  // Past the ceiling, nothing is checked — the right one included.
  assert.equal((await unlock(link, 'guess 11')).status, 429)
  assert.equal((await unlock(link, 'open sesame')).status, 429)
})

test('two hundred wrong on one link in a day stop it being checked, from anywhere', async () => {
  const s = await scene()
  const link = await share(s)
  await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })
  /* A day's guessing from many places, counted as the server counts it. */
  const key = `fail:board:${hashToken(link).slice(0, 22)}:day`
  for (let i = 0; i < 200; i++) assert.equal((await attempt(key, 200, 86_400)).ok, true, `try ${i}`)
  assert.equal((await unlock(link, 'open sesame', somewhere())).status, 429)
  // And refused there, the walls before it are given back: this address may still try elsewhere.
  const fresh = await share({ ...s, project: s.other })
  await put(`/api/projects/${s.other}/public/password`, s.token, { password: 'open sesame' })
  assert.equal((await unlock(fresh, 'open sesame')).status, 204)
})

test('thirty tries a minute from one address, whatever the answer', async () => {
  const at = somewhere().replace('203.0.113', '192.0.2')
  for (let i = 0; i < 30; i++) assert.equal((await unlock('b'.repeat(24), 'anything at all', at)).status, 404, `try ${i}`)
  assert.equal((await unlock('b'.repeat(24), 'anything at all', at)).status, 429)
  // Another address is not held up by it.
  assert.equal((await unlock('b'.repeat(24), 'anything at all', somewhere())).status, 404)
})

test('the password is never the application’s to read, and never answered', async () => {
  const s = await scene()
  await share(s)
  await put(`/api/projects/${s.project}/public/password`, s.token, { password: 'open sesame' })
  await assert.rejects(() => withActor(s.ctx.actorId, (tx) => tx`select password_hash from public_board`), /permission denied/i)
  for (const path of [`/api/projects/${s.project}`, '/api/projects']) {
    const said = JSON.stringify((await get(path, s.token)).body)
    assert.ok(!said.includes('scrypt'), path)
  }
})

test('a project in the bin, archived, or without its Tasks: the link answers that it is not shared', async () => {
  const s = await scene()
  const link = await share(s)
  const owner = asTableOwner()
  await owner`update project set archived_at = now() where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  // Nor is an archived project's board turned on.
  await owner`update project set archived_at = now() where id = ${s.other}`
  assert.equal((await put(`/api/projects/${s.other}/public`, s.token, { public: true })).status, 409)
  await owner`update project set archived_at = null where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200, 'unarchived, the same link')

  await owner`update project set tools = array['messages']::tool_kind[] where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  await owner`update project set tools = array['tasks', 'messages']::tool_kind[] where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 200)

  await owner`update project set deleted_at = now() where id = ${s.project}`
  assert.equal((await look(`/api/public/boards/${link}`)).status, 404)
  assert.equal((await look(`/api/public/boards/${link}/tasks/1`)).status, 404)
})
