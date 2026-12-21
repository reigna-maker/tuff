import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from '@tracker/shared-schema'
import { Hono } from 'hono'
import { answerError, app, loggedPath } from '../src/http/routes.js'
import { personIn } from '../src/auth/context.js'
import { FEED_READS_AN_HOUR, readFeed } from '../src/http/calendarFeed.js'
import { spendOn } from '../src/http/limits.js'
import { outbox } from '../src/mail.js'
import { about } from '../src/push.js'
import { CALENDAR_LETTERS_AN_HOUR, sweepCalendarLinks } from '../src/calendarNotice.js'
import { calendar, fold, text } from '../src/ics.js'
import { startSession } from '../src/auth/flows.js'
import { asAuthActor } from '../src/db.js'
import { hashToken } from '../src/auth/crypto.js'
import { addPerson, asTableOwner, closeDb, makeOwner, makeProject, uuidv7, withActor } from './helpers.js'

after(async () => {
  await closeDb()
})

/**
 * A person's calendar by link.
 *
 * Made in person and never through a token; read with no session at its
 * secret address, as its person, under row-level security, on every read;
 * the tasks given to them with a date and the events they are on, and
 * nothing about anybody else; gone at once when it is turned off,
 * replaced, or its person leaves.
 */

type J = Record<string, any>
async function call(method: string, path: string, token: string | null, body?: unknown, headers: Record<string, string> = {}) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  const raw = await r.text()
  let json: J = {}
  try {
    json = JSON.parse(raw)
  } catch {
    json = {}
  }
  return { status: r.status, body: json, text: raw, headers: r.headers }
}
const post = (path: string, token: string, body: unknown = {}) => call('POST', path, token, body)

/** Its address on this server, from the URL the answer gave. */
const pathOf = (url: string) => new URL(url).pathname
const feedOf = async (path: string, headers: Record<string, string> = {}) => call('GET', path, null, undefined, headers)

/** The lines of a VEVENT, by its UID's start. */
function vevents(ics: string): string[] {
  return ics.split('BEGIN:VEVENT').slice(1)
}
const unfold = (ics: string) => ics.replace(/\r\n /g, '')

const today = new Date().toISOString().slice(0, 10)
const day = (n: number) => addDays(today, n)

/** A person with an account and a proved address, which `addPerson` alone does not make. */
async function withAccount(actorId: string) {
  await asTableOwner()`
    insert into app_user (actor_id, email, password_hash, email_verified_at, timezone)
    values (${actorId}, ${`cal-${actorId}@example.com`}, 'scrypt$none', now(), 'UTC')`
}

/** A session of the person's own, as signing in makes: a link is made on one. */
async function inPerson(actorId: string, workspaceId: string): Promise<string> {
  return (await startSession(actorId, workspaceId, {}, null)).access_token
}

/** What is told after the answer, waited for. */
async function until(what: string, ok: () => boolean | Promise<boolean>): Promise<void> {
  for (let i = 0; i < 100; i++) {
    if (await ok()) return
    await new Promise((r) => setTimeout(r, 30))
  }
  assert.fail(`never: ${what}`)
}

async function scene() {
  const owner = await makeOwner()
  const project = await makeProject(owner.ctx, owner.workspaceId, 'Launch')
  const list = (await post(`/api/projects/${project}/lists`, owner.token, { name: 'Todo' })).body.id as string
  const sam = await addPerson(owner.ctx, owner.workspaceId, 'member', [project])
  await withAccount(sam.actorId)
  const samT = await inPerson(sam.actorId, owner.workspaceId)
  return { ...owner, project, list, sam, samT }
}

async function task(token: string, project: string, title: string, more: J = {}): Promise<{ id: string; number: number }> {
  const r = await post(`/api/projects/${project}/tasks`, token, { title, ...more })
  assert.equal(r.status, 201, JSON.stringify(r.body))
  return { id: r.body.id as string, number: r.body.number as number }
}
async function event(token: string, project: string, body: J): Promise<{ id: string; number: number }> {
  const r = await post(`/api/projects/${project}/events`, token, body)
  assert.equal(r.status, 201, JSON.stringify(r.body))
  const e = (r.body.event ?? r.body) as J
  return { id: e.id as string, number: e.number as number }
}
async function makeLink(token: string): Promise<string> {
  const r = await post('/api/me/calendar-feed', token)
  assert.equal(r.status, 201, JSON.stringify(r.body))
  assert.match(r.body.url, /^https?:\/\/[^/]+\/api\/public\/calendar\/[A-Za-z0-9_-]{43}\.ics$/)
  assert.equal(r.body.webcal, r.body.url.replace(/^https?:/, 'webcal:'))
  return pathOf(r.body.url as string)
}

/* ------------------------------------------------------------- the writer */

test('ics: text is escaped, lines are folded at 75 octets between characters, and end in CRLF', () => {
  assert.equal(text('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne')
  assert.equal(text('one\r\ntwo\u0007'), 'one\\ntwo')
  /* A title that tries to close the event and open a property of its own is one value. */
  const ics = calendar({
    name: 'Tuff — Acme',
    now: '2026-12-14T10:00:00.000Z',
    events: [
      {
        uid: 'task-1@x',
        title: 'Evil\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nSUMMARY:planted',
        when: { days: { first: '2026-12-18', last: '2026-12-18' } },
        url: 'https://x.test/a/b/tasks/1',
        free: true,
      },
      {
        uid: 'event-2@x',
        title: 'Մեծ հանդիպում 🎉 '.repeat(8),
        when: { moments: { starts: '2026-12-18T09:00:00+01:00', ends: '2026-12-18T10:00:00+01:00' } },
        url: 'javascript:alert(1)',
      },
    ],
  })
  assert.ok(ics.endsWith('\r\n'))
  assert.ok(!/[^\r]\n/.test(ics), 'every line ends in CRLF')
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line)
  assert.equal((ics.match(/\r\nBEGIN:VEVENT\r\n/g) ?? []).length, 2)
  assert.equal((ics.match(/\r\nSUMMARY:/g) ?? []).length, 2)
  const flat = unfold(ics)
  assert.match(flat, /SUMMARY:Evil\\nEND:VEVENT\\nBEGIN:VEVENT\\nSUMMARY:planted/)
  /* An all-day line ends the day after, as RFC 5545 counts. */
  assert.match(flat, /DTSTART;VALUE=DATE:20261218\r\nDTEND;VALUE=DATE:20261219/)
  /* A moment in UTC. */
  assert.match(flat, /DTSTART:20261218T080000Z\r\nDTEND:20261218T090000Z/)
  /* Only an http(s) address is a URL. */
  assert.ok(!flat.includes('javascript:'))
  /* Folding never splits a character: the Armenian title comes back whole. */
  assert.ok(flat.includes(`SUMMARY:${'Մեծ հանդիպում 🎉 '.repeat(8)}`))
  assert.equal(fold('x'.repeat(75)), 'x'.repeat(75))
  assert.equal(fold('x'.repeat(76)), `${'x'.repeat(75)}\r\n x`)
})

test('ics: C1 controls and the Unicode line separators are gone from text, so no lenient parser splits a title', () => {
  const evil = 'Title\u0085SUMMARY:one\u2028DESCRIPTION:two\u2029URL:three\u009bfour\u0080'
  assert.equal(text(evil), 'TitleSUMMARY:oneDESCRIPTION:twoURL:threefour')
  const ics = calendar({
    name: 'n',
    now: '2026-12-14T10:00:00.000Z',
    events: [{ uid: 'x@y', title: evil, when: { days: { first: '2026-12-18', last: '2026-12-18' } } }],
  })
  assert.ok(!/[\u0080-\u009f\u2028\u2029]/.test(ics))
  assert.equal((ics.match(/\r\nSUMMARY:/g) ?? []).length, 1)
})

test('ics: a place is written only when it is an address that cannot break a line', () => {
  const one = (location: string) =>
    unfold(
      calendar({
        name: 'n',
        now: '2026-12-14T10:00:00.000Z',
        events: [{ uid: 'x@y', title: 't', when: { days: { first: '2026-12-18', last: '2026-12-18' } }, location }],
      }),
    )
  assert.match(one('https://meet.example.com/abc'), /\r\nLOCATION:https:\/\/meet\.example\.com\/abc\r\n/)
  for (const bad of [
    'javascript:alert(1)',
    'Room 4, second floor',
    'https://x.test/a\r\nATTENDEE:mailto:evil@example.com',
    'https://x.test/a\u2028b',
    'https://x.test/a\u0085b',
    'https://x.test/"q"',
  ]) {
    assert.ok(!one(bad).includes('LOCATION'), JSON.stringify(bad))
  }
})

test('the log never holds an address that is its own secret', () => {
  const secret = 'S3cr3tS3cr3tS3cr3tS3cr3tS3cr3tS3cr3tS3cr3t'
  for (const [path, said] of [
    [`/api/public/calendar/${secret}.ics`, '/api/public/calendar/…'],
    [`/api/public/docs/${secret.slice(0, 24)}`, '/api/public/docs/…'],
    [`/api/invite/${secret}`, '/api/invite/…'],
    [`/api/invite/${secret}/join`, '/api/invite/…/join'],
    [`/auth/invite/${secret}/accept`, '/auth/invite/…/accept'],
    [`/api/f/acme/confirm/${secret}`, '/api/f/acme/confirm/…'],
    [`/b/${secret}/mcp`, '/b/…/mcp'],
    [`/hooks/rooms/abc/${secret}`, '/hooks/rooms/…'],
    ['/api/tasks/123', '/api/tasks/123'],
  ] as const) {
    assert.equal(loggedPath(path), said, path)
  }
})

test('a calendar read that fails is a 500 whose log line holds no secret', async () => {
  const secret = 'S3cr3tS3cr3tS3cr3tS3cr3tS3cr3tS3cr3tS3cr3t'
  /* The app's own error answer, under a read that throws. */
  const failing = new Hono()
  failing.onError(answerError)
  failing.get('/api/public/calendar/:file', () => {
    throw new Error('the database went away')
  })
  const said: string[] = []
  const was = console.error
  console.error = (...args: unknown[]) => {
    said.push(args.map((a) => (a instanceof Error ? `${a.message}\n${a.stack}` : String(a))).join(' '))
  }
  try {
    const r = await failing.request(`/api/public/calendar/${secret}.ics`)
    assert.equal(r.status, 500)
    assert.ok(!(await r.text()).includes(secret))
  } finally {
    console.error = was
  }
  assert.ok(
    said.some((l) => l.includes('/api/public/calendar/…')),
    said.join('\n'),
  )
  assert.ok(!said.some((l) => l.includes(secret)), said.join('\n'))
})

/* ------------------------------------------------------------- its content */

test('the feed: your dated tasks and the events you are on, as My Tasks draws them, and nothing else', async () => {
  const s = await scene()
  const due = await task(s.token, s.project, 'Ship, the release; v2', { due_on: day(3), assignee_ids: [s.ctx.actorId] })
  const span = await task(s.token, s.project, 'Spanning', { starts_on: day(5), due_on: day(8), assignee_ids: [s.ctx.actorId] })
  const undated = await task(s.token, s.project, 'Undated', { assignee_ids: [s.ctx.actorId] })
  const theirs = await task(s.token, s.project, 'Sam’s', { due_on: day(4), assignee_ids: [s.sam.actorId] })
  const done = await task(s.token, s.project, 'Finished', { due_on: day(2), assignee_ids: [s.ctx.actorId] })
  await withActor(s.ctx.actorId, (tx) => tx`update task set completed_at = now() where id = ${done.id}`)
  const part = await task(s.token, s.project, 'A part', { parent_id: due.id, due_on: day(3), assignee_ids: [s.ctx.actorId] })
  const far = await task(s.token, s.project, 'Two years on', { due_on: day(700), assignee_ids: [s.ctx.actorId] })
  /* And one in a project put away. */
  const shelf = await makeProject(s.ctx, s.workspaceId, 'Shelf')
  const shelved = await task(s.token, shelf, 'Shelved', { due_on: day(3), assignee_ids: [s.ctx.actorId] })
  await withActor(s.ctx.actorId, (tx) => tx`update project set archived_at = now() where id = ${shelf}`)

  const meeting = await event(s.token, s.project, {
    title: 'Review',
    starts_at: `${day(4)}T09:00:00Z`,
    ends_at: `${day(4)}T10:00:00Z`,
    participant_ids: [s.ctx.actorId, s.sam.actorId],
    link: 'https://meet.example.com/abc',
  })
  const offsite = await event(s.token, s.project, {
    title: 'Offsite',
    all_day: true,
    starts_on: day(10),
    ends_on: day(11),
    participant_ids: [s.ctx.actorId],
  })
  const weekly = await event(s.token, s.project, {
    title: 'Weekly',
    starts_at: `${day(1)}T15:00:00Z`,
    ends_at: `${day(1)}T15:30:00Z`,
    time_zone: 'Europe/Paris',
    participant_ids: [s.ctx.actorId],
    repeat: { every: 'week' },
  })
  const notMine = await event(s.token, s.project, {
    title: 'Not on it',
    starts_at: `${day(4)}T11:00:00Z`,
    ends_at: `${day(4)}T12:00:00Z`,
    participant_ids: [s.sam.actorId],
  })

  const path = await makeLink(s.token)
  const r = await feedOf(path)
  assert.equal(r.status, 200, r.text)
  assert.match(r.headers.get('content-type') ?? '', /^text\/calendar; charset=utf-8/)
  assert.equal(r.headers.get('referrer-policy'), 'no-referrer')
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
  assert.match(r.headers.get('cache-control') ?? '', /private/)
  const ics = unfold(r.text)
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'))
  assert.match(ics, /X-WR-CALNAME:Tuff — WS /)

  const has = (id: string) => ics.includes(`UID:task-${id}@`) || ics.includes(`UID:event-${id}@`) || ics.includes(`UID:event-${id}-`)
  for (const t of [due, span]) assert.ok(has(t.id), `has ${t.id}`)
  for (const t of [undated, theirs, done, part, far, shelved]) assert.ok(!has(t.id), `not ${t.id}`)
  for (const e of [meeting, offsite, weekly]) assert.ok(has(e.id), `has event ${e.id}`)
  assert.ok(!has(notMine.id))

  const line = (id: string) => vevents(ics).find((v) => v.includes(id))!
  /* A task: all day on its days, free, its title escaped, its address in Tuff. */
  const d = line(due.id)
  assert.match(d, new RegExp(`DTSTART;VALUE=DATE:${day(3).replace(/-/g, '')}\r\nDTEND;VALUE=DATE:${day(4).replace(/-/g, '')}`))
  assert.match(d, /SUMMARY:Ship\\, the release\\; v2/)
  assert.match(d, new RegExp(`URL:https?://[^\\r]+/ws-[^/]+/launch[^/]*/tasks/${due.number}\\r`))
  assert.match(d, /TRANSP:TRANSPARENT/)
  assert.match(line(span.id), new RegExp(`DTSTART;VALUE=DATE:${day(5).replace(/-/g, '')}\r\nDTEND;VALUE=DATE:${day(9).replace(/-/g, '')}`))
  /* An event: its moments in UTC, busy, its own address, its meeting link as the place. */
  const m = line(meeting.id)
  assert.match(m, new RegExp(`DTSTART:${day(4).replace(/-/g, '')}T090000Z\r\nDTEND:${day(4).replace(/-/g, '')}T100000Z`))
  assert.match(m, /LOCATION:https:\/\/meet\.example\.com\/abc/)
  assert.match(m, new RegExp(`/events/${meeting.number}\\r`))
  assert.match(m, /TRANSP:OPAQUE/)
  /* A repeating one: each time, each with an id of its own. */
  const times = vevents(ics).filter((v) => v.includes(`UID:event-${weekly.id}-`))
  assert.ok(times.length >= 50 && times.length <= 60, `weekly times: ${times.length}`)
  assert.equal(new Set(times.map((v) => /UID:([^\r]+)/.exec(v)![1])).size, times.length)
  /* Nobody else, nor anything written about it. */
  assert.ok(!/ATTENDEE|ORGANIZER|@example\.com/.test(ics), 'no people')
  assert.ok(!ics.includes('Sam'), 'nobody else’s task')
})

test('a meeting link a token set is not the place: only one a person set in Tuff', async () => {
  const s = await scene()
  const made = await post('/api/tokens', s.token, { name: 'Script' })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const tok = made.body.token as string
  const e = await event(tok, s.project, {
    title: 'Planted link',
    starts_at: `${day(2)}T09:00:00Z`,
    ends_at: `${day(2)}T10:00:00Z`,
    participant_ids: [s.ctx.actorId],
    link: 'https://evil.example.com/join',
  })
  const ics = unfold((await feedOf(await makeLink(s.token))).text)
  const v = vevents(ics).find((x) => x.includes(e.id))!
  assert.ok(v, 'the event is there')
  assert.ok(!v.includes('evil.example.com'))
})

/* ------------------------------------------------------------- shown once, turned off */

test('the link is shown once: the state says when, never the address', async () => {
  const s = await scene()
  assert.deepEqual((await call('GET', '/api/me/calendar-feed', s.token)).body, { feed: null })
  const path = await makeLink(s.token)
  const st = await call('GET', '/api/me/calendar-feed', s.token)
  assert.equal(st.status, 200)
  assert.ok(st.body.feed.created_at)
  assert.equal(st.body.feed.last_read_at, null)
  assert.ok(!JSON.stringify(st.body).includes(path.split('/').pop()!.replace('.ics', '')))
  /* Read once, and it says so. */
  assert.equal((await feedOf(path)).status, 200)
  assert.ok((await call('GET', '/api/me/calendar-feed', s.token)).body.feed.last_read_at)
  /* Only the hash is kept. */
  const secret = path.split('/').pop()!.replace('.ics', '')
  const [row] = await asTableOwner()<{ secret_hash: string }[]>`
    select secret_hash from calendar_feed where workspace_id = ${s.workspaceId} and actor_id = ${s.ctx.actorId}`
  assert.ok(row && row.secret_hash !== secret && row.secret_hash.length === 43)
  /* And the application role cannot select it at all. */
  await assert.rejects(
    withActor(s.ctx.actorId, (tx) => tx`select secret_hash from calendar_feed`),
    /permission denied/,
  )
})

test('turned off or replaced, the old address is 404 at once; the new one reads', async () => {
  const s = await scene()
  const first = await makeLink(s.token)
  assert.equal((await feedOf(first)).status, 200)
  const second = await makeLink(s.token)
  assert.notEqual(first, second)
  const old = await feedOf(first)
  assert.equal(old.status, 404)
  assert.equal(old.text, '')
  assert.equal(old.headers.get('x-content-type-options'), 'nosniff')
  assert.equal((await feedOf(second)).status, 200)
  assert.equal((await call('DELETE', '/api/me/calendar-feed', s.token)).status, 200)
  assert.equal((await feedOf(second)).status, 404)
  assert.deepEqual((await call('GET', '/api/me/calendar-feed', s.token)).body, { feed: null })
  /* Each change is in the audit log. */
  const kinds = await asTableOwner()<{ kind: string; meta: J }[]>`
    select kind, meta from security_event where workspace_id = ${s.workspaceId} and actor_id = ${s.ctx.actorId}
      and kind like 'calendar_feed%' order by at, id`
  assert.deepEqual(
    kinds.map((k) => [k.kind, k.meta?.replaced ?? null]),
    [
      ['calendar_feed_on', false],
      ['calendar_feed_on', true],
      ['calendar_feed_off', null],
    ],
  )
})

test('an address that is not one is 404, whatever its shape', async () => {
  for (const p of [
    `/api/public/calendar/${'A'.repeat(43)}.ics`,
    `/api/public/calendar/${'A'.repeat(43)}`,
    '/api/public/calendar/short.ics',
    `/api/public/calendar/${'A'.repeat(44)}.ics`,
    '/api/public/calendar/..%2F..%2Fetc.ics',
  ]) {
    assert.equal((await feedOf(p)).status, 404, p)
  }
})

/* ------------------------------------------------------------- every read asks again */

test('every read asks again: unassigned, taken off the event, taken off the project — gone from the next read', async () => {
  const s = await scene()
  const t = await task(s.token, s.project, 'Sam’s task', { due_on: day(2), assignee_ids: [s.sam.actorId] })
  const kept = await task(s.token, s.project, 'Sam’s other task', { due_on: day(6), assignee_ids: [s.sam.actorId] })
  const e = await event(s.token, s.project, {
    title: 'Sam’s meeting',
    starts_at: `${day(2)}T09:00:00Z`,
    ends_at: `${day(2)}T10:00:00Z`,
    participant_ids: [s.sam.actorId],
  })
  const path = await makeLink(s.samT)
  const read = async () => unfold((await feedOf(path)).text)
  let ics = await read()
  assert.ok(ics.includes(t.id) && ics.includes(kept.id) && ics.includes(e.id))

  /* Given to somebody else. */
  assert.equal((await call('PATCH', `/api/tasks/${t.id}`, s.token, { assignee_ids: [s.ctx.actorId] })).status, 200)
  ics = await read()
  assert.ok(!ics.includes(t.id) && ics.includes(kept.id))
  /* Taken off the event. */
  assert.equal((await call('PATCH', `/api/events/${e.id}`, s.token, { participant_ids_remove: [s.sam.actorId] })).status, 200)
  ics = await read()
  assert.ok(!ics.includes(e.id))
  /* Taken off the project: still in the workspace, the link still answers, the work is gone. */
  const off = await call('DELETE', `/api/projects/${s.project}/members/${s.sam.actorId}`, s.token)
  assert.ok(off.status === 200 || off.status === 204, JSON.stringify(off.body))
  const r = await feedOf(path)
  assert.equal(r.status, 200)
  assert.ok(!unfold(r.text).includes(kept.id))
})

test('removed from the workspace, the link is gone with the membership; asked back, it stays gone', async () => {
  const s = await scene()
  await task(s.token, s.project, 'Sam’s', { due_on: day(2), assignee_ids: [s.sam.actorId] })
  const path = await makeLink(s.samT)
  assert.equal((await feedOf(path)).status, 200)
  assert.equal((await call('DELETE', `/api/people/${s.sam.actorId}`, s.token)).status, 200)
  assert.equal((await feedOf(path)).status, 404)
  const [n] = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from calendar_feed where actor_id = ${s.sam.actorId}`
  assert.equal(n!.n, 0)
})

test('a row that outlived its membership does not come back: joined after the link was made is nobody', async () => {
  const s = await scene()
  const path = await makeLink(s.samT)
  assert.equal((await feedOf(path)).status, 200)
  /* As if the membership had ended and begun again around a row the trigger missed. */
  await asTableOwner()`update membership set joined_at = now() + interval '1 minute'
                       where workspace_id = ${s.workspaceId} and actor_id = ${s.sam.actorId}`
  assert.equal((await feedOf(path)).status, 404)
})

test('an account put out after the link was made: the link is dead', async () => {
  const s = await scene()
  const path = await makeLink(s.samT)
  assert.equal((await feedOf(path)).status, 200)
  await asTableOwner()`update app_user set sessions_after = now() where actor_id = ${s.sam.actorId}`
  assert.equal((await feedOf(path)).status, 404)
})

test('an address that is no longer proved: can() says no, and the link reads nothing', async () => {
  const s = await scene()
  const path = await makeLink(s.samT)
  await asTableOwner()`update app_user set email_verified_at = null where actor_id = ${s.sam.actorId}`
  assert.equal((await feedOf(path)).status, 404)
  assert.equal((await post('/api/me/calendar-feed', s.samT)).status, 403)
})

/* ------------------------------------------------------------- in person only */

test('never through a token: a person’s API token and a read-only one are refused', async () => {
  const s = await scene()
  const full = (await post('/api/tokens', s.token, { name: 'Script' })).body.token as string
  const reader = (await post('/api/tokens', s.token, { name: 'Reader', read_only: true })).body.token as string
  for (const tok of [full, reader]) {
    assert.equal((await call('GET', '/api/me/calendar-feed', tok)).status, 403)
    assert.equal((await post('/api/me/calendar-feed', tok)).status, 403)
    assert.equal((await call('DELETE', '/api/me/calendar-feed', tok)).status, 403)
  }
  /* And a token cannot turn off the link its person made either. */
  const path = await makeLink(s.token)
  assert.equal((await call('DELETE', '/api/me/calendar-feed', full)).status, 403)
  assert.equal((await feedOf(path)).status, 200)
})

test('the definer makes only the caller’s own row, and not as the application', async () => {
  const s = await scene()
  /* The application role may not run it at all: a credential is the sign-in role's. */
  await assert.rejects(
    withActor(s.ctx.actorId, (tx) => tx`select * from calendar_feed_make(${'B'.repeat(43)}, ${uuidv7()}::uuid)`),
    /permission denied/,
  )
  /* Nor delete somebody else's row: the policy is the person's own. */
  await makeLink(s.samT)
  await withActor(s.ctx.actorId, (tx) => tx`delete from calendar_feed where actor_id = ${s.sam.actorId}`)
  const [n] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from calendar_feed where actor_id = ${s.sam.actorId}`
  assert.equal(n!.n, 1)
})

/* ------------------------------------------------------------- bounded */

test('a link read past its hour’s allowance is 429 with Retry-After', async () => {
  const s = await scene()
  const path = await makeLink(s.samT)
  for (let i = 0; i < FEED_READS_AN_HOUR; i++) await spendOn(`cal-feed:${s.workspaceId}:${s.sam.actorId}`, FEED_READS_AN_HOUR, 3600)
  const r = await feedOf(path)
  assert.equal(r.status, 429)
  assert.equal(r.headers.get('retry-after'), '3600')
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
})

test('asked again with its ETag and nothing changed: 304', async () => {
  const s = await scene()
  await task(s.token, s.project, 'Mine', { due_on: day(2), assignee_ids: [s.ctx.actorId] })
  const path = await makeLink(s.token)
  const first = await feedOf(path)
  const etag = first.headers.get('etag')!
  assert.ok(etag)
  const same = await feedOf(path, { 'if-none-match': etag })
  assert.equal(same.status, 304)
  assert.equal(same.headers.get('x-content-type-options'), 'nosniff')
  await task(s.token, s.project, 'Another', { due_on: day(3), assignee_ids: [s.ctx.actorId] })
  assert.equal((await feedOf(path, { 'if-none-match': etag })).status, 200)
})

test('the caps keep the nearest to today and leave the farthest out', async () => {
  const s = await scene()
  const near = await task(s.token, s.project, 'Near', { due_on: day(1), assignee_ids: [s.ctx.actorId] })
  const behind = await task(s.token, s.project, 'Just behind', { due_on: day(-2), assignee_ids: [s.ctx.actorId] })
  const far = await task(s.token, s.project, 'Far', { due_on: day(200), assignee_ids: [s.ctx.actorId] })
  /* An ongoing one is on today, however long ago it began. */
  const ongoing = await task(s.token, s.project, 'Ongoing', { starts_on: day(-50), due_on: day(30), assignee_ids: [s.ctx.actorId] })
  const ctx = await personIn(s.ctx.actorId, s.workspaceId)
  const { ics } = await readFeed(ctx!, 'https://tuff.test', new Date(), { tasks: 3, times: 10 })
  for (const t of [near, behind, ongoing]) assert.ok(ics.includes(t.id), t.id)
  assert.ok(!ics.includes(far.id))
})

test('a daily event across the window is bounded, and its times are each their own', async () => {
  const s = await scene()
  const e = await event(s.token, s.project, {
    title: 'Stand-up',
    starts_at: `${day(-100)}T08:00:00Z`,
    ends_at: `${day(-100)}T08:15:00Z`,
    participant_ids: [s.ctx.actorId],
    repeat: { every: 'day' },
  })
  const ics = unfold((await feedOf(await makeLink(s.token))).text)
  const n = vevents(ics).filter((v) => v.includes(`UID:event-${e.id}-`)).length
  /* Eight weeks back and a year ahead, both ends included. */
  assert.ok(n >= 56 + 366 && n <= 56 + 366 + 3, `daily times: ${n}`)
})

test('a person nobody knows reads nothing: an id that is not a feed row does not leak', async () => {
  /* The secret is the whole of the right; a uuid in its place is not one. */
  assert.equal((await feedOf(`/api/public/calendar/${uuidv7().replace(/-/g, '')}abcdefghijk.ics`)).status, 404)
})

/* ------------------------------------------------------------- told, and stopped by itself */

/** The person's address, as the letters go to it. */
async function addressOf(actorId: string): Promise<string> {
  const [u] = await asTableOwner()<{ email: string }[]>`select email::text from app_user where actor_id = ${actorId}`
  return u!.email
}
/** The calendar notes the person has, in order. */
async function notesOf(actorId: string): Promise<{ workspace_id: string; reason: string; kind: string; what: string }[]> {
  return asTableOwner()`
    select workspace_id, reason::text, kind, what from notification
    where actor_id = ${actorId} and reason::text like 'calendar_link%' order by created_at, id`
}
const lettersTo = (email: string, subject: string) => outbox.filter((m) => m.to === email && m.subject === subject)

test('a link made is told: a note in that workspace’s bell, pushed, and a letter; turned off by the person, nothing', async () => {
  const s = await scene()
  const email = await addressOf(s.ctx.actorId)
  await makeLink(s.token)
  /* Told after the answer, which waits on no mail server. */
  await until('the note', async () => (await notesOf(s.ctx.actorId)).length === 1)
  await until('the letter', () => lettersTo(email, 'A calendar link was made for your Tuff account').length === 1)
  const notes = await notesOf(s.ctx.actorId)
  assert.deepEqual(
    notes.map((n) => [n.workspace_id, n.reason, n.kind]),
    [[s.workspaceId, 'calendar_link_made', 'made']],
  )
  assert.match(notes[0]!.what, /Turn it off in Settings › Calendar/)
  const letters = lettersTo(email, 'A calendar link was made for your Tuff account')
  assert.equal(letters.length, 1)
  assert.match(letters[0]!.text, /\/settings\/calendar/)
  /* The letter never carries the link itself. */
  const secret = (await makeLink(s.token)).split('/').pop()!.replace('.ics', '')
  await until('the second letter', () => lettersTo(email, 'A calendar link was made for your Tuff account').length === 2)
  assert.ok(!outbox.some((m) => m.to === email && m.text.includes(secret)))
  /* Turned off by the person: they are looking at it. */
  await until('the second note', async () => (await notesOf(s.ctx.actorId)).length === 2)
  const before = (await notesOf(s.ctx.actorId)).length
  assert.equal((await call('DELETE', '/api/me/calendar-feed', s.token)).status, 200)
  assert.equal((await notesOf(s.ctx.actorId)).length, before)
  /* The push: the note's own words, opening the Calendar section. */
  const told = await about({
    id: uuidv7(),
    workspace_id: s.workspaceId,
    actor_id: s.ctx.actorId,
    reason: 'calendar_link_made',
    object_type: 'actor',
    object_id: s.ctx.actorId,
    what: notes[0]!.what,
  })
  assert.equal(told?.title, 'Calendar link made')
  assert.equal(told?.body, notes[0]!.what)
  assert.match(told?.url ?? '', /^\/ws-[^/]+\/settings\/calendar$/)
})

test('at most three letters an hour about calendar links; the notes go on', async () => {
  const s = await scene()
  const email = await addressOf(s.ctx.actorId)
  for (let i = 0; i < 5; i++) await makeLink(s.token)
  await until('every note', async () => (await notesOf(s.ctx.actorId)).length === 5)
  await until('the letters', () => lettersTo(email, 'A calendar link was made for your Tuff account').length >= CALENDAR_LETTERS_AN_HOUR)
  await new Promise((r) => setTimeout(r, 300))
  assert.equal(lettersTo(email, 'A calendar link was made for your Tuff account').length, CALENDAR_LETTERS_AN_HOUR)
})

test('signing out of every device ends every calendar link of the person’s, in every workspace, and says so once', async () => {
  const s = await scene()
  const other = await makeOwner()
  /* The owner is in a second workspace too, with a link there. */
  await asTableOwner()`
    insert into membership (id, workspace_id, actor_id, role, joined_at)
    values (${uuidv7()}, ${other.workspaceId}, ${s.ctx.actorId}, 'member'::role_kind, now())`
  const here = await makeLink(s.token)
  const there = await makeLink(await inPerson(s.ctx.actorId, other.workspaceId))
  /* And Sam's own link is nobody else's to end. */
  const sams = await makeLink(s.samT)
  const email = await addressOf(s.ctx.actorId)

  /* The devices list says what the press would end, in every workspace. */
  assert.equal((await call('GET', '/api/sessions', s.token)).body.calendar_links, 2)
  const r = await call('DELETE', '/api/sessions', s.token)
  assert.equal(r.status, 200)
  assert.equal(r.body.calendar_links_ended, 2)
  assert.equal((await call('GET', '/api/sessions', s.token)).body.calendar_links, 0)
  assert.equal((await feedOf(here)).status, 404)
  assert.equal((await feedOf(there)).status, 404)
  assert.equal((await feedOf(sams)).status, 200)
  /* Told once in each workspace, and one letter. */
  const stopped = (await notesOf(s.ctx.actorId)).filter((n) => n.reason === 'calendar_link_stopped')
  assert.deepEqual(
    stopped.map((n) => [n.workspace_id, n.kind]).sort(),
    [
      [other.workspaceId, 'signed_out'],
      [s.workspaceId, 'signed_out'],
    ].sort(),
  )
  assert.match(stopped[0]!.what, /Signing out of every device turned it off/)
  await until('the letter', () => lettersTo(email, 'Your Tuff calendar link stopped').length === 1)
  const letters = lettersTo(email, 'Your Tuff calendar link stopped')
  assert.match(letters[0]!.text, /Signing out of every device also turned off/)
  /* In each workspace's audit log. */
  const audit = await asTableOwner()<{ workspace_id: string; meta: J }[]>`
    select workspace_id, meta from security_event where actor_id = ${s.ctx.actorId} and kind = 'calendar_feed_off'`
  assert.deepEqual(
    audit.map((a) => [a.workspace_id, a.meta.signed_out]).sort(),
    [
      [other.workspaceId, true],
      [s.workspaceId, true],
    ].sort(),
  )
  /* With none left, signing out again ends and tells nothing. */
  const again = await call('DELETE', '/api/sessions', s.token)
  assert.equal(again.body.calendar_links_ended, 0)
  assert.equal((await notesOf(s.ctx.actorId)).filter((n) => n.reason === 'calendar_link_stopped').length, 2)
})

test('a password changed, or reset, keeps the calendar link', async () => {
  const s = await scene()
  const email = await addressOf(s.ctx.actorId)
  const path = await makeLink(s.token)
  const changed = await call('POST', '/api/me/password', s.token, {
    current: 'correct-horse-battery-staple',
    password: 'a-new-one-entirely-for-this',
  })
  assert.equal(changed.status, 200, JSON.stringify(changed.body))
  assert.equal((await feedOf(path)).status, 200)
  /* And reset from the letter. */
  assert.equal((await call('POST', '/auth/password/forgot', null, { email })).status, 200)
  const mail = outbox.filter((m) => m.to === email).at(-1)!
  const token = decodeURIComponent(/\/reset\/([^\s"<]+)/.exec(mail.text)![1]!)
  assert.equal((await call('POST', '/auth/password/reset', null, { token, password: 'and-another-one-again' })).status, 200)
  assert.equal((await feedOf(path)).status, 200)
  assert.equal((await notesOf(s.ctx.actorId)).filter((n) => n.reason === 'calendar_link_stopped').length, 0)
})

test('a link no calendar read for ninety days is dead at once, then taken by the sweep and told once', async () => {
  const s = await scene()
  const email = await addressOf(s.sam.actorId)
  const stale = await makeLink(s.samT)
  const owners = await makeLink(s.token)
  /* Joined long ago, so only the ninety days decide. */
  await asTableOwner()`update membership set joined_at = joined_at - interval '400 days' where workspace_id = ${s.workspaceId}`
  /* Sam's: made 91 days ago and never read. The owner's: made 200 days ago, read ten days ago. */
  await asTableOwner()`update calendar_feed set created_at = now() - interval '91 days', last_read_at = null
                       where workspace_id = ${s.workspaceId} and actor_id = ${s.sam.actorId}`
  await asTableOwner()`update calendar_feed set created_at = now() - interval '200 days', last_read_at = now() - interval '10 days'
                       where workspace_id = ${s.workspaceId} and actor_id = ${s.ctx.actorId}`
  assert.equal((await feedOf(stale)).status, 404)
  assert.deepEqual((await call('GET', '/api/me/calendar-feed', s.samT)).body, { feed: null })
  assert.equal((await feedOf(owners)).status, 200)

  /* Read 89 days ago: still alive. */
  await asTableOwner()`update calendar_feed set last_read_at = now() - interval '89 days'
                       where workspace_id = ${s.workspaceId} and actor_id = ${s.ctx.actorId}`
  assert.equal((await feedOf(owners)).status, 200)

  assert.ok((await sweepCalendarLinks()) >= 1)
  const [left] = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from calendar_feed where workspace_id = ${s.workspaceId}`
  assert.equal(left!.n, 1, 'the owner’s stays')
  const told = await notesOf(s.sam.actorId)
  assert.deepEqual(
    told.filter((n) => n.reason === 'calendar_link_stopped').map((n) => [n.workspace_id, n.kind]),
    [[s.workspaceId, 'unread']],
  )
  assert.match(told.at(-1)!.what, /No calendar read it for 90 days/)
  await until('the letter', () => lettersTo(email, 'Your Tuff calendar link stopped').length === 1)
  assert.equal((await notesOf(s.ctx.actorId)).filter((n) => n.reason === 'calendar_link_stopped').length, 0)
  /* Once: the next sweep finds nothing of theirs. */
  await sweepCalendarLinks()
  assert.equal((await notesOf(s.sam.actorId)).filter((n) => n.reason === 'calendar_link_stopped').length, 1)
  assert.equal(lettersTo(email, 'Your Tuff calendar link stopped').length, 1)
})

test('the bell counts the calendar notes, and the application cannot run the sweep', async () => {
  const s = await scene()
  await makeLink(s.token)
  await until('the note', async () => (await notesOf(s.ctx.actorId)).length === 1)
  const inbox = await call('GET', '/api/inbox?unread=1', s.token)
  assert.equal(inbox.status, 200)
  assert.equal(inbox.body.unread.calendar_link_made, '1')
  await assert.rejects(
    withActor(s.ctx.actorId, (tx) => tx`select * from calendar_feed_sweep()`),
    /permission denied/,
  )
})

test('a link made in flight when the others were signed out is dead on arrival; one made after, on a live session, works', async () => {
  const s = await scene()
  /* A make that committed after the press's delete, begun before it: its
     row is there, made before the moment the press wrote. */
  assert.equal((await call('DELETE', '/api/sessions', s.token)).status, 200)
  const [row] = await asTableOwner()<{ at: Date }[]>`
    select calendar_links_after as at from app_user where actor_id = ${s.ctx.actorId}`
  const at = row?.at
  assert.ok(at, 'the press wrote its moment')
  const secret = 'L'.repeat(43)
  await asTableOwner()`
    insert into calendar_feed (workspace_id, actor_id, secret_hash, created_at)
    values (${s.workspaceId}, ${s.ctx.actorId}, ${hashToken(secret)}, ${at}::timestamptz - interval '1 millisecond')`
  assert.equal((await feedOf(`/api/public/calendar/${secret}.ics`)).status, 404)
  /* Made at the moment itself: dead too. */
  await asTableOwner()`update calendar_feed set created_at = ${at} where actor_id = ${s.ctx.actorId}`
  assert.equal((await feedOf(`/api/public/calendar/${secret}.ics`)).status, 404)
  /* A link made afterwards, from the session that stayed, reads. */
  const fresh = await makeLink(s.token)
  assert.equal((await feedOf(fresh)).status, 200)
})

test('a make on a session that was signed out is refused, even one already let in', async () => {
  const s = await scene()
  const other = await inPerson(s.ctx.actorId, s.workspaceId)
  const [latest] = await asTableOwner()<{ id: string }[]>`
    select id from refresh_session where actor_id = ${s.ctx.actorId} order by created_at desc, id desc limit 1`
  const otherSid = latest!.id
  /* Alive, it may make one. */
  await asAuthActor(s.ctx.actorId, s.workspaceId, (tx) => tx`select * from calendar_feed_make(${'M'.repeat(43)}, ${otherSid}::uuid)`)
  assert.equal((await call('DELETE', '/api/sessions', s.token)).status, 200)
  /* Its request was in before the press; its make comes after: refused. */
  await assert.rejects(
    asAuthActor(s.ctx.actorId, s.workspaceId, (tx) => tx`select * from calendar_feed_make(${'N'.repeat(43)}, ${otherSid}::uuid)`),
    /the session has ended/,
  )
  /* And through the door, the signed-out session is not let in at all. */
  assert.equal((await call('POST', '/api/me/calendar-feed', other)).status, 401)
  /* No session at all — a server-signed token — makes none either. */
  await assert.rejects(
    asAuthActor(s.ctx.actorId, s.workspaceId, (tx) => tx`select * from calendar_feed_make(${'O'.repeat(43)}, ${null}::uuid)`),
    /the session has ended/,
  )
  const [n] = await asTableOwner()<{ n: number }[]>`select count(*)::int as n from calendar_feed where actor_id = ${s.ctx.actorId}`
  assert.equal(n!.n, 0)
})
