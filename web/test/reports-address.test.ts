import { test } from 'node:test'
import assert from 'node:assert/strict'

/*
 * Reports' address: `/:ws/reports`, the dashboard;
 * the list a press opened in `?view=`, and whose — a person, or nobody — in
 * `who` wherever the list can be narrowed.
 */
;(globalThis as { location?: unknown }).location = new URL('https://usetuff.test/')
const { format, known, parse } = await import('../src/data/route.js')

const A = '0190a000-0000-7000-8000-0000000000aa'
const R = '0190a000-0000-7000-8000-0000000000bb'
known({ workspace: 'acme', projects: [{ id: R, slug: 'reports-2' }] })

test('Reports is a screen of its own, the dashboard saying nothing', () => {
  assert.deepEqual(parse('/acme/reports'), { view: 'reports' })
  assert.equal(format({ view: 'reports' }), '/acme/reports')
  // The first version's lens, and an old link to it, are the dashboard.
  assert.deepEqual(parse('/acme/reports?view=people'), { view: 'reports' })
})

test('each list is read and written back, and whose where a list takes one', () => {
  for (const lens of ['open', 'overdue', 'week', 'later', 'undated', 'upcoming', 'unassigned', 'done'] as const) {
    assert.deepEqual(parse(`/acme/reports?view=${lens}`), { view: 'reports', lens })
    assert.equal(format({ view: 'reports', lens }), `/acme/reports?view=${lens}`)
  }
  for (const lens of ['open', 'overdue', 'week', 'later', 'undated', 'upcoming', 'done'] as const) {
    const theirs = parse(`/acme/reports?view=${lens}&who=${A}`)
    assert.deepEqual(theirs, { view: 'reports', lens, who: A })
    assert.equal(format(theirs), `/acme/reports?view=${lens}&who=${A}`)
  }
  // Nobody's, a workload's last row.
  const nobodys = parse('/acme/reports?view=overdue&who=nobody')
  assert.deepEqual(nobodys, { view: 'reports', lens: 'overdue', who: 'nobody' })
  assert.equal(format(nobodys), '/acme/reports?view=overdue&who=nobody')
})

test("a day's list is the day it is of, and everybody's", () => {
  const day = parse('/acme/reports?view=day&on=2026-12-18')
  assert.deepEqual(day, { view: 'reports', lens: 'day', on: '2026-12-18' })
  assert.equal(format(day), '/acme/reports?view=day&on=2026-12-18')
  // Without its day, or with one that is not a day, it is the dashboard.
  assert.deepEqual(parse('/acme/reports?view=day'), { view: 'reports' })
  assert.deepEqual(parse('/acme/reports?view=day&on=friday'), { view: 'reports' })
  // Whose is not carried onto it, and its day onto nothing else.
  assert.deepEqual(parse(`/acme/reports?view=day&on=2026-12-18&who=${A}`), day)
  assert.deepEqual(parse('/acme/reports?view=overdue&on=2026-12-18'), { view: 'reports', lens: 'overdue' })
  assert.equal(format({ view: 'reports', lens: 'overdue', on: '2026-12-18' }), '/acme/reports?view=overdue')
})

test('everything open on nobody is Unassigned: one address for one list', () => {
  assert.deepEqual(parse('/acme/reports?view=open&who=nobody'), { view: 'reports', lens: 'unassigned' })
  assert.equal(format({ view: 'reports', lens: 'open', who: 'nobody' }), '/acme/reports?view=unassigned')
})

test('what means nothing where it lands is not carried', () => {
  assert.deepEqual(parse('/acme/reports?view=progress'), { view: 'reports' })
  assert.deepEqual(parse(`/acme/reports?who=${A}`), { view: 'reports' })
  assert.deepEqual(parse(`/acme/reports?view=unassigned&who=${A}`), { view: 'reports', lens: 'unassigned' })
  assert.deepEqual(parse('/acme/reports?view=unassigned&who=nobody'), { view: 'reports', lens: 'unassigned' })
  assert.deepEqual(parse('/acme/reports?view=overdue&who=somebody'), { view: 'reports', lens: 'overdue' })
  assert.equal(format({ view: 'reports', who: A }), '/acme/reports')
})

test('reports is not taken for a project', () => {
  assert.notEqual(parse('/acme/reports').view, 'projects')
})

test('an old link under /reports/ is the project that was called that, now reports-2', () => {
  for (const rest of ['tasks', 'tasks/41', 'chat', 'files/7', 'tasks?view=board']) {
    const old = parse(`/acme/reports/${rest}`)
    assert.deepEqual(old, parse(`/acme/reports-2/${rest}`), rest)
    assert.equal((old as { projectId?: string }).projectId, R, rest)
  }
  // Reports itself is still Reports, with or without a lens.
  assert.deepEqual(parse('/acme/reports'), { view: 'reports' })
  assert.deepEqual(parse('/acme/reports/'), { view: 'reports' })
})

test('a workload row opened is the dashboard’s, and only the dashboard’s', () => {
  // Handing work out.
  assert.deepEqual(parse(`/acme/reports?person=${A}`), { view: 'reports', person: A })
  assert.equal(format({ view: 'reports', person: A }), `/acme/reports?person=${A}`)
  // Under a list it means nothing, and is not carried.
  assert.deepEqual(parse(`/acme/reports?view=overdue&person=${A}`), { view: 'reports', lens: 'overdue' })
  assert.equal(format({ view: 'reports', lens: 'overdue', person: A }), '/acme/reports?view=overdue')
  // Nor anything that is not an id.
  assert.deepEqual(parse('/acme/reports?person=nobody'), { view: 'reports' })
})
