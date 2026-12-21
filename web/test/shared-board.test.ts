import { test } from 'node:test'
import assert from 'node:assert/strict'

/*
 * A board shared to the web, drawn by the app's own Tasks screen.
 * The screen's reads answered
 * from the public ones, in the app's shapes, with ids made on the page from
 * numbers and names; everything else refused without a request.
 */
const {
  cardOf,
  nameOf,
  offSharedBoard,
  onSharedBoard,
  sharedLabelId,
  sharedNumber,
  sharedPersonId,
  sharedProjectId,
  sharedRead,
  sharedTaskId,
  SharedRefused,
} = await import('../src/data/sharedBoard.js')

const TOKEN = 'abcdefghijklmnopqrstuvwx'
const LIST = '0190a000-0000-7000-8000-0000000000aa'
const row = (number: number, extra: Record<string, unknown> = {}) => ({
  number,
  title: `Card ${number}`,
  list_id: LIST,
  sort_key: `a${number}`,
  due_on: null,
  starts_on: null,
  completed_at: null,
  priority: 'high',
  created_at: '2026-12-01T10:00:00.000Z',
  decided_at: '2026-12-02T10:00:00.000Z',
  labels: [{ name: 'Bug', color: 'red' }],
  assignees: [{ name: 'Anna', avatar_url: null }],
  ...extra,
})
const BOARD = {
  name: 'Website',
  key: 'WEB',
  week: { starts: 1, weekend: [6, 7] },
  lists: [{ id: LIST, name: 'Todo', icon: null, color: null, finishes: false, narrow: false, total: 2, next_cursor: 'a1|1' }],
  tasks: [{ ...row(1), steps: 1, steps_done: 0 }],
  steps: [{ ...row(5), parent: 1 }],
  people: [{ name: 'Anna', avatar_url: null }],
  labels: [{ name: 'Bug', color: 'red' }],
  brand: null,
}
const PAGE = { tasks: [{ ...row(2), steps: 0, steps_done: 0 }], steps: [], next_cursor: null }

/** The requests the page made, answered as the server would. */
const asked: string[] = []
;(globalThis as { fetch: unknown }).fetch = async (url: string) => {
  asked.push(url)
  const body = url.includes('?list=') ? PAGE : BOARD
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
}

test('ids are made on the page from numbers and names, and read back', () => {
  const id = sharedTaskId(41)
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
  assert.equal(sharedNumber(id), 41)
  assert.equal(sharedNumber('0190a000-0000-7000-8000-000000000001'), null)
  assert.equal(nameOf(sharedPersonId('Anna Smith')), 'Anna Smith')
  assert.equal(nameOf(sharedLabelId('Bug')), 'Bug')
  // The project's id is the token's hash, not the token.
  const p = sharedProjectId(TOKEN)
  assert.ok(!p.includes(TOKEN))
  assert.equal(p, sharedProjectId(TOKEN))
  assert.notEqual(p, sharedProjectId('bbcdefghijklmnopqrstuvwx'))
})

test("the screen's reads are answered from the board, in the app's shapes", async () => {
  const told: string[] = []
  const p = sharedProjectId(TOKEN)
  onSharedBoard(TOKEN, p, (said) => told.push(said.at))
  try {
    const first = (await sharedRead(`/projects/${p}/tasks?by=list&pictures=1`, 'GET')) as {
      tasks: { id: string; number: number; parent_id: string | null; assignee_ids: string[]; labels: { id: string }[] }[]
      lists: { id: string; total: number; next_cursor: string | null }[]
    }
    assert.deepEqual(
      first.tasks.map((t) => [t.number, t.parent_id]),
      [
        [1, null],
        [5, sharedTaskId(1)],
      ],
    )
    assert.deepEqual(first.tasks[0]!.assignee_ids, [sharedPersonId('Anna')])
    assert.deepEqual(
      first.tasks[0]!.labels.map((l) => l.id),
      [sharedLabelId('Bug')],
    )
    assert.deepEqual(first.lists, [{ id: LIST, total: 2, next_cursor: 'a1|1' }])
    assert.deepEqual(told, ['board'])
    // A step opens its card's window.
    assert.equal(cardOf(5), 1)
    assert.equal(cardOf(1), 1)

    // The lists, the people and the labels from the same answer: no second request.
    const lists = (await sharedRead(`/projects/${p}/lists`, 'GET')) as { lists: { id: string; icon: string; narrow?: boolean }[] }
    assert.equal(lists.lists[0]!.icon, 'open')
    const members = (await sharedRead(`/projects/${p}/members`, 'GET')) as { members: { actor_id: string; name: string }[] }
    assert.deepEqual(members.members[0], { actor_id: sharedPersonId('Anna'), name: 'Anna', avatar_url: null, role: 'member' })
    assert.equal(asked.length, 1)

    // A column's next page, by its cursor, with its total.
    const page = (await sharedRead(`/projects/${p}/tasks?list=${LIST}&pictures=1&cursor=a1%7C1`, 'GET')) as {
      tasks: { number: number }[]
      total: number
      next_cursor: string | null
    }
    assert.deepEqual(
      page.tasks.map((t) => t.number),
      [2],
    )
    assert.equal(page.total, 2)
    assert.match(asked.at(-1)!, /\?list=.*&cursor=a1%7C1&limit=50$/)

    // The whole board, each column read to its end two hundred at a time.
    const whole = (await sharedRead(`/projects/${p}/tasks?pictures=1`, 'GET')) as { tasks: { number: number }[]; next_cursor: null }
    assert.deepEqual(whole.tasks.map((t) => t.number).sort(), [1, 2, 5])
    assert.equal(whole.next_cursor, null)
    assert.match(asked.at(-1)!, /limit=200$/)

    // Anything else is refused without a request: writes, a task's own read, runs.
    const before = asked.length
    for (const [path, method] of [
      [`/tasks/${sharedTaskId(1)}`, 'PATCH'],
      [`/projects/${p}/tasks`, 'POST'],
      [`/tasks/${sharedTaskId(1)}`, 'GET'],
      [`/tasks/${sharedTaskId(1)}/comments`, 'GET'],
      [`/projects/${p}/runs?state=open`, 'GET'],
      [`/projects/${p}/tasks?from=2026-12-01&to=2026-12-07`, 'GET'],
      ['/people', 'GET'],
    ] as const) {
      await assert.rejects(sharedRead(path, method), (e: unknown) => e instanceof SharedRefused && e.status === 404, `${method} ${path}`)
    }
    assert.equal(asked.length, before)
  } finally {
    offSharedBoard()
  }
})
