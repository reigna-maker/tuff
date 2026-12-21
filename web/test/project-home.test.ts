import { test } from 'node:test'
import assert from 'node:assert/strict'

/*
 * A project's home: its address, where a
 * project opened on no tab settles, and the days its one read asks about.
 */
;(globalThis as { location?: unknown }).location = new URL('https://usetuff.test/')
const { format, known, parse } = await import('../src/data/route.js')
const { homeDays, homePath, settledTab } = await import('../src/data/home.js')

const P = '0190a000-0000-7000-8000-000000000001'
known({ workspace: 'acme', projects: [{ id: P, slug: 'site' }] })

test('the home is an address under the project, read and written back', () => {
  const r = parse('/acme/site/home')
  assert.deepEqual(r, { view: 'projects', projectId: P, tool: 'home' })
  assert.equal(format(r), '/acme/site/home')
})

const five = ['tasks', 'messages', 'calendar', 'files', 'posts']

test('no tab settles on the home when it is on, and on the first tool when it is not', () => {
  assert.equal(settledTab(undefined, { tools: five, home: true, canSettings: true }), 'home')
  assert.equal(settledTab(undefined, { tools: five, home: false, canSettings: true }), 'tasks')
  /* A project that put Chat first opens on Chat with its home off. */
  assert.equal(settledTab(null, { tools: ['messages', 'tasks'], home: false, canSettings: true }), 'messages')
})

test('/home with the home off is the first tool; a tool asked for is that tool either way', () => {
  assert.equal(settledTab('home', { tools: five, home: false, canSettings: true }), 'tasks')
  assert.equal(settledTab('home', { tools: five, home: true, canSettings: true }), 'home')
  assert.equal(settledTab('files', { tools: five, home: true, canSettings: true }), 'files')
  assert.equal(settledTab('activity', { tools: five, home: true, canSettings: false }), 'activity')
  /* An event's address is the Calendar's. */
  assert.equal(settledTab('events', { tools: five, home: true, canSettings: true }), 'calendar')
})

test('a tab the project lacks, or Settings without the right, settles as no tab does', () => {
  assert.equal(settledTab('posts', { tools: ['tasks', 'files'], home: true, canSettings: true }), 'home')
  assert.equal(settledTab('posts', { tools: ['tasks', 'files'], home: false, canSettings: true }), 'tasks')
  assert.equal(settledTab('settings', { tools: five, home: true, canSettings: false }), 'home')
  assert.equal(settledTab('nonsense', { tools: five, home: false, canSettings: true }), 'tasks')
})

test('the days asked cover the month on the screen, a week either side, and the next thirty', () => {
  assert.deepEqual(homeDays('2026-12-18'), { from: '2026-11-24', to: '2027-01-17' })
  /* Late in a short month, thirty days ahead reaches past the grid. */
  assert.deepEqual(homeDays('2027-02-27'), { from: '2027-01-25', to: '2027-03-29' })
  const { from, to } = homeDays('2026-12-18')
  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000
  assert.ok(days <= 100, 'inside what the server takes in one read')
  assert.equal(homePath(P, '2026-12-18'), `/projects/${P}/home?from=2026-11-24&to=2027-01-17`)
})
