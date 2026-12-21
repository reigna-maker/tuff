import { Hono, type Context } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import {
  EVENT_DAYS_MOST,
  Repeat,
  addDays,
  canonicalZone,
  daysBetween,
  daysOfEvent,
  eventLinkOk,
  eventYearsOk,
  eventNearToday,
  filled,
  occurrencesIn,
  repeatFits,
  reminderDefault,
  reminderOf,
  reminderOk,
  type EventTimes,
} from '@tracker/shared-schema'
import { BODY_MOST, RichBody, staleBody } from './body.js'
import { applyEdits, EDITS_MOST, EditRefused, WORDS_MOST } from '../mcp/edits.js'
import { withActor, type Tx } from '../db.js'
import { allowIn, type AuthContext } from '../auth/context.js'
import { record } from './activity.js'
import { LINES, doer, notify, shortDay, veilDocrefs, type Kind, type Line } from '../notify.js'
import { forbidden, isInProject, mayEdit, mayTakeBack, missing } from './objects.js'
import { eventDays, pageSize, rangeOf } from './limits.js'
import { assigneesBelong } from './tasks.js'

type Vars = { ctx: AuthContext }
export const events = new Hono<{ Variables: Vars }>()

/**
 * Events — the fifth entity.
 *
 * Made, read, changed and deleted as a task is, by the same rights asked of
 * `can()`: `event.create` (the `task.create` right), `content.edit.own` and
 * `content.edit.any`, and `event.delete`. Read by whoever can see the
 * project, under row-level security in the query (`ev_read`, migration 360).
 * A participant hears when they are put on one, when its time changes and
 * when it is cancelled — nothing else.
 */

const Moment = z.iso.datetime({ offset: true })
const Day = z.iso.date()

const Fields = z.object({
  title: z.string().trim().min(1).max(300),
  all_day: z.boolean(),
  starts_at: Moment.nullish(),
  ends_at: Moment.nullish(),
  starts_on: Day.nullish(),
  ends_on: Day.nullish(),
  time_zone: z.string().max(64).nullish(),
  participant_ids: z.array(z.uuid()).max(100).nullish(),
  link: z.string().max(2000).nullish(),
  repeat: Repeat.nullish(),
  /* Minutes before the start, or null for none; unsaid, the kind's default
     at its making and what it was at a change. */
  reminder_minutes: z.number().int().nullable().optional(),
  body: RichBody.nullish(),
})
const Make = Fields.partial({ all_day: true }).strict()
/*
 * A change also says what it was written on, for whoever writes its notes
 * or its people whole on what they read: `base_updated_at`, the clock that
 * read gave, and a change on an older one is refused as stale rather than
 * written over a person's change since. Its people can be added and taken
 * off on whoever is on it at the write, and its notes changed in place —
 * as a task's.
 */
const Change = Fields.partial()
  .extend({
    participant_ids_add: z.array(z.uuid()).max(100).optional(),
    participant_ids_remove: z.array(z.uuid()).max(100).optional(),
    edits: z
      .array(z.object({ old: z.string().min(1).max(WORDS_MOST), new: z.string().max(WORDS_MOST), all: z.boolean().optional() }).strict())
      .min(1)
      .max(EDITS_MOST)
      .optional(),
    base_updated_at: z.iso.datetime({ offset: true }).optional(),
  })
  .strict()

type Row = {
  id: string
  number: number
  project_id: string
  author_id: string
  title: string
  body: unknown
  all_day: boolean
  starts_at: Date | string | null
  ends_at: Date | string | null
  starts_on: string | null
  ends_on: string | null
  time_zone: string
  first_day: string
  link: string | null
  participant_ids: string[]
  repeat: Repeat | null
  reminder_minutes: number | null
  created_at: Date | string
  updated_at: Date | string
  author_name?: string | null
  project_slug?: string | null
  project_name?: string | null
}

/* Moments as the contract writes them, and days as days. */
const iso = (v: Date | string | null): string | null =>
  v === null ? null : v instanceof Date ? v.toISOString() : new Date(v).toISOString()
const COLUMNS = (tx: Tx) => tx`
  e.id, e.number, e.project_id, e.author_id, e.title, e.all_day, e.starts_at, e.ends_at,
  e.starts_on::text as starts_on, e.ends_on::text as ends_on, e.time_zone, e.first_day::text as first_day,
  e.link, e.participant_ids, e.repeat, e.reminder_minutes, e.created_at, e.updated_at`

/** What the reader may do to it, asked of `can()` — the screen hides the rest. */
function rights(ctx: AuthContext, r: Pick<Row, 'author_id' | 'project_id'>) {
  return {
    may_edit: mayEdit(ctx, r.author_id, r.project_id),
    may_delete: allowIn(ctx, 'event.delete', r.project_id, { isAuthor: r.author_id === ctx.actorId }),
  }
}

function timesOf(r: Row): EventTimes {
  return {
    all_day: r.all_day,
    starts_at: iso(r.starts_at),
    ends_at: iso(r.ends_at),
    starts_on: r.starts_on,
    ends_on: r.ends_on,
    time_zone: r.time_zone,
    repeat: r.repeat,
  }
}

function listed(ctx: AuthContext, r: Row, from?: string, to?: string) {
  const t = timesOf(r)
  return {
    id: r.id,
    number: r.number,
    project_id: r.project_id,
    author_id: r.author_id,
    title: r.title,
    all_day: r.all_day,
    starts_at: t.starts_at ?? null,
    ends_at: t.ends_at ?? null,
    starts_on: r.starts_on,
    ends_on: r.ends_on,
    time_zone: r.time_zone,
    link: r.link,
    participant_ids: r.participant_ids,
    repeat: r.repeat,
    reminder_minutes: reminderOf(r.all_day, r.reminder_minutes),
    occurrences: from && to ? occurrencesIn(t, from, to) : [],
    ...rights(ctx, r),
    ...(r.project_slug !== undefined ? { project_slug: r.project_slug, project_name: r.project_name ?? null } : {}),
  }
}

function whole(ctx: AuthContext, r: Row) {
  const { occurrences: _o, ...l } = listed(ctx, r)
  return {
    ...l,
    body: (r.body as Record<string, unknown> | null) ?? null,
    author_name: r.author_name ?? null,
    created_at: iso(r.created_at)!,
    updated_at: iso(r.updated_at)!,
  }
}

/* --------------------------------------------------------------- the times */

type Times = {
  all_day: boolean
  starts_at: string | null
  ends_at: string | null
  starts_on: string | null
  ends_on: string | null
  time_zone: string
}
type Refusal = { refused: string }

/**
 * The times a request leaves the event with, whole, or why not: the end
 * not before the start, a real zone, dates for an all-day one and moments
 * for one that is not, and no longer than a year. What a change does not
 * say is what it was; turning all day on or off without the new pair is a
 * question, and refused rather than guessed.
 */
function timesFrom(sent: z.infer<typeof Change>, was: Times | null, zone: string): Times | Refusal {
  const whole = timesWhole(sent, was, zone)
  if (isRefusal(whole)) return whole
  /* Between 1970 and 2199, its days in its own zone — the security review
     of 2 December 2026; `event_years` (migration 364) is the floor. */
  if (!eventYearsOk(whole)) return { refused: 'Choose dates within 25 years of today.' }
  /* And within twenty-five years of today either way, when its times are
     set or changed — the author's: fifty years is every meeting anybody
     plans. An event already further back keeps its other fields editable. */
  const changed =
    was === null ||
    whole.all_day !== was.all_day ||
    whole.starts_at !== was.starts_at ||
    whole.ends_at !== was.ends_at ||
    whole.starts_on !== was.starts_on ||
    whole.ends_on !== was.ends_on
  if (changed && !eventNearToday(whole, new Date().toISOString().slice(0, 10))) return { refused: 'Choose dates within 25 years of today.' }
  return whole
}

function timesWhole(sent: z.infer<typeof Change>, was: Times | null, zone: string): Times | Refusal {
  const allDay = sent.all_day ?? was?.all_day ?? false
  /* Kept as the platform spells it, whatever case it was sent in. */
  const time_zone = canonicalZone(sent.time_zone ?? was?.time_zone ?? zone)
  if (!time_zone) return { refused: 'Not a time zone.' }
  const flipped = was !== null && allDay !== was.all_day
  if (allDay) {
    const starts_on = sent.starts_on ?? (flipped ? null : (was?.starts_on ?? null))
    /* A new first day alone is a day's event; otherwise the last day it had. */
    const ends_on = sent.ends_on ?? (flipped || sent.starts_on ? starts_on : (was?.ends_on ?? starts_on))
    if (!starts_on || !ends_on) return { refused: 'An all-day event needs its first day.' }
    if (sent.starts_at || sent.ends_at) return { refused: 'An all-day event has days, not times.' }
    if (ends_on < starts_on) return { refused: 'The end is before the start.' }
    if (daysBetween(starts_on, ends_on) >= EVENT_DAYS_MOST) return { refused: 'An event lasts a year at most.' }
    return { all_day: true, starts_on, ends_on, starts_at: null, ends_at: null, time_zone }
  }
  const starts_at = sent.starts_at ?? (flipped ? null : (was?.starts_at ?? null))
  const ends_at = sent.ends_at ?? (flipped ? null : (was?.ends_at ?? null))
  if (!starts_at || !ends_at) return { refused: 'An event needs its start and its end.' }
  if (sent.starts_on || sent.ends_on) return { refused: 'An event with times has no days of its own.' }
  const a = new Date(starts_at)
  const b = new Date(ends_at)
  if (b.getTime() < a.getTime()) return { refused: 'The end is before the start.' }
  const days = daysOfEvent({ all_day: false, starts_at: a.toISOString(), ends_at: b.toISOString(), time_zone })
  if (!days || daysBetween(days.first, days.last) >= EVENT_DAYS_MOST) return { refused: 'An event lasts a year at most.' }
  return { all_day: false, starts_at: a.toISOString(), ends_at: b.toISOString(), starts_on: null, ends_on: null, time_zone }
}

/** The rule whole, read off its first day, as a task's is off its due date. */
function ruleFor(rule: Repeat | null | undefined, t: Times): Repeat | null | Refusal {
  if (!rule) return null
  if (rule.from === 'done') return { refused: 'An event is never done: it repeats from its first day.' }
  const first = daysOfEvent(t)?.first
  return first ? filled(rule, first) : null
}

/* One time it happens ends before the next begins: a daily event lasts less
   than a day, a weekly one less than a week — the security review of 2
   December 2026, as Google Calendar refuses it. */
const NO_OVERLAP = 'A repeating event has to end before it starts again.'
const overlaps = (t: Times, rule: Repeat | null): boolean => rule !== null && !repeatFits(t, rule)

/**
 * A whole rule carried with its first day: the weekdays it names moved by
 * the days it moved, and a day of the month or of the year that was its
 * first day's now the new one's. Anything else it said stays.
 */
function carried(rule: Repeat, from: string, to: string): Repeat {
  const by = daysBetween(from, to)
  if (by === 0) return rule
  if (rule.every === 'week' && rule.weekdays) {
    return { ...rule, weekdays: [...new Set(rule.weekdays.map((w) => ((((w - 1 + by) % 7) + 7) % 7) + 1))].sort((a, b) => a - b) }
  }
  const [, fm, fd] = from.split('-').map(Number)
  const [, tm, td] = to.split('-').map(Number)
  if (rule.every === 'month' && rule.day === fd) return { ...rule, day: td! }
  if (rule.every === 'year' && rule.day === fd && rule.month === fm) return { ...rule, day: td!, month: tm! }
  return rule
}

/** Two rules the same, whatever order their keys were kept in — `jsonb` keeps its own. */
function sameRule(a: Repeat | null, b: Repeat | null): boolean {
  const said = (r: Repeat | null) =>
    r === null ? 'null' : JSON.stringify(Object.fromEntries(Object.entries(r).sort(([x], [y]) => (x < y ? -1 : 1))))
  return said(a) === said(b)
}

/**
 * Where a link was set from, as `event.link_origin` keeps it: a token, GitHub
 * or an import by name — none of them a person's press, and none of them
 * a *Join* on a push — or the web.
 */
const setFrom = (ctx: AuthContext): 'mcp' | 'github' | 'import' | 'web' =>
  ctx.viaMcp ? 'mcp' : ctx.viaGithub ? 'github' : ctx.viaImport ? 'import' : 'web'

const linkFrom = (link: string | null | undefined): string | null | Refusal => {
  if (link === undefined || link === null || link.trim() === '') return null
  return eventLinkOk(link.trim()) ? link.trim() : { refused: 'A link starts with http:// or https://.' }
}

/* Who may be on an event: people, never an agent — an event is a meeting,
   and an agent named on one is woken by nothing and attends nothing. */
async function agentsAmong(tx: Tx, ids: readonly string[]): Promise<boolean> {
  if (!ids.length) return false
  const [r] = await tx<{ any: boolean }[]>`
    select exists (select 1 from agent g where g.actor_id = any(${ids as string[]}::uuid[])) as any`
  return r?.any === true
}
const NO_AGENTS = 'An agent can’t be on an event.'

const NO_SUCH_REMINDER = 'Not a reminder this event can have.'

/**
 * The reminder a change leaves the event with: what was sent, or what it
 * was — and, when *All day* was turned on or off with none sent, *None* and
 * *1 day before* kept and anything else the new kind's default, since *30
 * minutes before* means nothing to a day.
 */
function reminderAfter(sent: number | null | undefined, was: Pick<Row, 'all_day' | 'reminder_minutes'>, allDay: boolean): number | null {
  if (sent !== undefined) return sent
  const had = reminderOf(was.all_day, was.reminder_minutes)
  if (allDay === was.all_day || had === null || had === 1440) return had
  return reminderDefault(allDay)
}

const isRefusal = (x: unknown): x is Refusal => typeof x === 'object' && x !== null && 'refused' in x
const invalid = (c: Context, message: string) => c.json({ error: { code: 'invalid', message } }, 400)

/** The zone a new event is in when none is sent: its maker's account's, or UTC. */
async function zoneOf(tx: Tx, ctx: AuthContext): Promise<string> {
  const [p] = await tx<{ timezone: string | null }[]>`select timezone from notify_prefs(${ctx.actorId})`
  return canonicalZone(p?.timezone) ?? 'UTC'
}

/* A refusal the rows make — an unknown zone, someone not on the project —
   said as the server would have said it, not as a 500. */
function rowRefused(e: unknown): string | null {
  const code = (e as { code?: string }).code
  if (code === '22023') return 'Not a time zone.'
  /* A constraint of the row's own — its times, its length, its link — is
     not somebody missing from the project, which only `event_people` says. */
  if (code === '23514')
    return (e as { constraint_name?: string }).constraint_name
      ? 'This event can’t be saved as it is.'
      : 'Somebody you chose isn’t on this project.'
  return null
}

/* ------------------------------------------------------------ telling people */

/** The first day as a line says it: `3 Dec`, `3 déc.`. */
const firstDayOf = (t: Times) => daysOfEvent(t)?.first ?? null

async function tell(tx: Tx, ctx: AuthContext, id: string, ids: readonly string[], kind: Kind, what: Line, replaces = false): Promise<void> {
  const to = [...new Set(ids)].filter((x) => x !== ctx.actorId)
  if (!to.length) return
  await notify(tx, ctx, { objectType: 'event', objectId: id, also: { ids: to, reason: 'added' }, watchers: false, kind, what, replaces })
}

/* ------------------------------------------------------------------- reads */

/** Every page of a range, read by the first day each event is on and then id. */
async function byDays(c: Context<{ Variables: Vars }>, which: { projectId: string } | { mine: true }) {
  const ctx = c.get('ctx')
  const range = rangeOf(c.req.query('from'), c.req.query('to'), c.req.query('cursor'))
  if (!range) return c.json({ error: { code: 'invalid' } }, 400)
  /* Only the days an event may be on: the week of 1 January 1970 from its
     first, a range past 2199 none at all. */
  const span = eventDays(range)
  if (!span) return c.json({ events: [], next_cursor: null })
  const limit = pageSize(c.req.query('limit'), 200, 500)
  /* A day either side of the days asked for, read in the events' own
     zones: whoever reads may be a day ahead or behind them. And a span is
     shorter than a year, so an event that does not repeat and is on these
     days began less than a year before them. */
  const lo = addDays(span.from, -1)
  const hi = addDays(span.to, 1)
  const earliest = addDays(lo, -EVENT_DAYS_MOST)
  const rows = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const where = (repeating: boolean) => tx`
      e.workspace_id = ${ctx.workspaceId} and e.deleted_at is null
      ${'projectId' in which ? tx`and e.project_id = ${which.projectId}` : tx`and e.participant_ids @> array[${ctx.actorId}]::uuid[]`}
      and e.first_day <= ${hi}::date
      ${repeating ? tx`and e.repeat is not null` : tx`and e.repeat is null and e.first_day >= ${earliest}::date and e.last_day >= ${lo}::date`}
      ${range.at ? tx`and (e.first_day, e.id) > (${range.at.day}::date, ${range.at.id}::uuid)` : tx``}`
    const mine = !('projectId' in which)
    const select = (repeating: boolean) => tx`
      (select ${COLUMNS(tx)}
              ${mine ? tx`, p.slug::text as project_slug, p.name as project_name` : tx``}
       from event e
       ${mine ? tx`join project p on p.id = e.project_id and p.archived_at is null and p.deleted_at is null` : tx``}
       where ${where(repeating)}
       order by e.first_day, e.id
       limit ${limit + 1})`
    return tx<Row[]>`
      select * from (${select(false)} union all ${select(true)}) x
      order by first_day, id
      limit ${limit + 1}`
  })
  /* At most `OCCURRENCES_PAGE_MOST` times in one answer, across its rows:
     the page stops at the row that reaches it, and the cursor reads on from
     there — five hundred daily events were thirty thousand times worked out
     in one read (the second security review of 2 December 2026). */
  const out: ReturnType<typeof listed>[] = []
  let drawn = 0
  let last: Row | undefined
  let stopped = false
  for (const r of rows.slice(0, limit)) {
    if (drawn >= OCCURRENCES_PAGE_MOST) {
      stopped = true
      break
    }
    const e = listed(ctx, r, span.from, span.to)
    drawn += e.occurrences.length
    last = r
    /* An event is on these days when one of its times is; a repeating one
       begun before them may have none here. */
    if (e.occurrences.length > 0) out.push(e)
  }
  return c.json({
    events: out,
    next_cursor: (stopped || rows.length > limit) && last ? `${last.first_day}|${last.id}` : null,
  })
}

/** The most times of events one read answers with, across its rows. */
export const OCCURRENCES_PAGE_MOST = 2000

/**
 * A project's events on these days, the first `most` by the day each
 * begins, each with its times among them — the read `byDays` makes, in a
 * transaction the caller already holds, for a project's home.
 * The same conditions, so the home shows
 * no event the Calendar would not.
 */
export async function eventsOnDays(
  tx: Tx,
  ctx: AuthContext,
  projectId: string,
  days: { from: string; to: string },
  most: number,
): Promise<ReturnType<typeof listed>[]> {
  const span = eventDays(days)
  if (!span) return []
  const lo = addDays(span.from, -1)
  const hi = addDays(span.to, 1)
  const earliest = addDays(lo, -EVENT_DAYS_MOST)
  const select = (repeating: boolean) => tx`
    (select ${COLUMNS(tx)} from event e
     where e.workspace_id = ${ctx.workspaceId} and e.deleted_at is null and e.project_id = ${projectId}
       and e.first_day <= ${hi}::date
       ${repeating ? tx`and e.repeat is not null` : tx`and e.repeat is null and e.first_day >= ${earliest}::date and e.last_day >= ${lo}::date`}
     order by e.first_day, e.id
     limit ${most})`
  const rows = await tx<Row[]>`
    select * from (${select(false)} union all ${select(true)}) x
    order by first_day, id
    limit ${most}`
  return rows.map((r) => listed(ctx, r, span.from, span.to)).filter((e) => e.occurrences.length > 0)
}

events.get('/projects/:projectId/events', async (c) => {
  if (c.req.query('from') === undefined && c.req.query('to') === undefined) return c.json({ error: { code: 'invalid' } }, 400)
  return byDays(c, { projectId: c.req.param('projectId') })
})

/* The events you are on, across every project but an archived one —
   My Tasks' calendar. */
events.get('/my/events', async (c) => byDays(c, { mine: true }))

async function readOne(tx: Tx, id: string): Promise<Row | null> {
  const [r] = await tx<Row[]>`
    select ${COLUMNS(tx)}, e.body, a.name as author_name
    from event e join actor a on a.id = e.author_id
    where e.id = ${id} and e.deleted_at is null`
  return r ?? null
}

events.get('/events/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const row = await withActor(ctx.actorId, ctx.workspaceId, (tx) => readOne(tx, id))
  return row ? c.json({ event: whole(ctx, row) }) : c.json(missing, 404)
})

/* ------------------------------------------------------------------ writes */

events.post('/projects/:projectId/events', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('projectId')
  if (!allowIn(ctx, 'event.create', projectId)) return c.json(forbidden, 403)
  const sent = Make.safeParse(await c.req.json().catch(() => ({})))
  if (!sent.success) return c.json({ error: { code: 'invalid' } }, 400)
  const link = linkFrom(sent.data.link)
  if (isRefusal(link)) return invalid(c, link.refused)
  const people = [...new Set(sent.data.participant_ids ?? [])]

  const id = uuidv7()
  try {
    const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
      if (!(await isInProject(tx, projectId))) return 'missing' as const
      const t = timesFrom(sent.data, null, await zoneOf(tx, ctx))
      if (isRefusal(t)) return t
      const repeat = ruleFor(sent.data.repeat, t)
      if (isRefusal(repeat)) return repeat
      if (overlaps(t, repeat)) return { refused: NO_OVERLAP }
      const reminder = sent.data.reminder_minutes === undefined ? reminderDefault(t.all_day) : sent.data.reminder_minutes
      if (!reminderOk(t.all_day, reminder)) return { refused: NO_SUCH_REMINDER }
      if (await agentsAmong(tx, people)) return { refused: NO_AGENTS }
      if (!(await assigneesBelong(tx, ctx, projectId, people))) return { refused: 'Somebody you chose isn’t on this project.' }
      const body = sent.data.body ? await veilDocrefs(tx, sent.data.body) : null
      const [row] = await tx<{ number: number }[]>`
        insert into event (id, workspace_id, project_id, author_id, title, body, all_day, starts_at, ends_at,
                           starts_on, ends_on, time_zone, link, participant_ids, repeat, reminder_minutes, origin,
                           link_origin)
        values (${id}, ${ctx.workspaceId}, ${projectId}, ${ctx.actorId}, ${sent.data.title},
                ${body ? tx.json(body as never) : null}, ${t.all_day}, ${t.starts_at}, ${t.ends_at},
                ${t.starts_on}, ${t.ends_on}, ${t.time_zone}, ${link}, ${people}::uuid[],
                ${repeat ? tx.json(repeat as never) : null}, ${reminder}, ${ctx.viaMcp ? 'mcp' : 'web'}::origin_kind,
                ${link ? setFrom(ctx) : null}::origin_kind)
        returning number`
      await record(tx, ctx, 'event.create', { projectId, objectType: 'event', objectId: id, meta: { title: sent.data.title } })
      const who = await doer(tx, ctx.actorId)
      await tell(tx, ctx, id, people, 'added', (l) => LINES(l).addedToEvent(who(l)))
      return { number: row!.number }
    })
    if (made === 'missing') return c.json(missing, 404)
    if (isRefusal(made)) return invalid(c, made.refused)
    return c.json({ id, number: made.number }, 201)
  } catch (e) {
    const said = rowRefused(e)
    if (said) return invalid(c, said)
    throw e
  }
})

events.patch('/events/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const sent = Change.safeParse(await c.req.json().catch(() => ({})))
  if (!sent.success) return c.json({ error: { code: 'invalid' } }, 400)
  if (sent.data.edits && sent.data.body !== undefined) return invalid(c, 'Send a body or edits, not both.')
  if (sent.data.participant_ids !== undefined && (sent.data.participant_ids_add || sent.data.participant_ids_remove))
    return invalid(c, 'Send the whole set or what to add and take off, not both.')
  const link = sent.data.link === undefined ? undefined : linkFrom(sent.data.link)
  if (isRefusal(link)) return invalid(c, link.refused)
  try {
    const result = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
      const [was] = await tx<(Row & { starts_at: Date | null; ends_at: Date | null; body: unknown; updated_at: Date })[]>`
        select ${COLUMNS(tx)}, e.body from event e where e.id = ${id} and e.deleted_at is null for update`
      if (!was) return 'missing' as const
      if (!mayEdit(ctx, was.author_id, was.project_id)) return 'forbidden' as const
      /* Notes or people written whole on a read the event has moved past.
         Any clock but the one read: a write that waited on this lock is
         stamped with its transaction's start, which can be older. */
      if (
        (sent.data.body !== undefined || sent.data.participant_ids !== undefined) &&
        sent.data.base_updated_at !== undefined &&
        new Date(was.updated_at).getTime() !== Date.parse(sent.data.base_updated_at)
      )
        return 'stale' as const
      /* Its people changed on who is on it now, under this row's lock. */
      if (sent.data.participant_ids_add || sent.data.participant_ids_remove) {
        const off = new Set(sent.data.participant_ids_remove ?? [])
        sent.data.participant_ids = [...was.participant_ids.filter((p) => !off.has(p)), ...(sent.data.participant_ids_add ?? [])]
      }
      /* Its notes' words changed in place, on what this row holds now. */
      if (sent.data.edits) {
        try {
          sent.data.body = applyEdits(was.body, sent.data.edits, BODY_MOST.page).body as never
        } catch (e) {
          if (e instanceof EditRefused) return { not_edited: e.message }
          throw e
        }
      }
      const before: Times = {
        all_day: was.all_day,
        starts_at: iso(was.starts_at),
        ends_at: iso(was.ends_at),
        starts_on: was.starts_on,
        ends_on: was.ends_on,
        time_zone: was.time_zone,
      }
      const t = timesFrom(sent.data, before, was.time_zone)
      if (isRefusal(t)) return t
      /* Its rule moves with it when only its days were sent: a weekly
         event carried from Monday to Tuesday is on Tuesdays now. */
      const repeat =
        sent.data.repeat === undefined
          ? was.repeat
            ? carried(was.repeat, firstDayOf(before)!, firstDayOf(t)!)
            : null
          : ruleFor(sent.data.repeat, t)
      if (isRefusal(repeat)) return repeat
      if (overlaps(t, repeat)) return { refused: NO_OVERLAP }
      const reminder = reminderAfter(sent.data.reminder_minutes, was, t.all_day)
      if (!reminderOk(t.all_day, reminder)) return { refused: NO_SUCH_REMINDER }
      const people = sent.data.participant_ids ? [...new Set(sent.data.participant_ids)] : was.participant_ids
      const added = people.filter((p) => !was.participant_ids.includes(p))
      if (await agentsAmong(tx, added)) return { refused: NO_AGENTS }
      if (!(await assigneesBelong(tx, ctx, was.project_id, added))) return { refused: 'Somebody you chose isn’t on this project.' }
      const body = sent.data.body === undefined ? undefined : sent.data.body ? await veilDocrefs(tx, sent.data.body) : null
      /* A new link is said to everybody on it, and where it was set from is
         kept: one set through a token is not offered as *Join* on a
         reminder's push — the security review of 2 December 2026. */
      const newLink = link === undefined ? was.link : link
      const linked = newLink !== was.link
      await tx`
        update event set
          title = ${sent.data.title ?? was.title},
          ${body === undefined ? tx`` : tx`body = ${body ? tx.json(body as never) : null},`}
          all_day = ${t.all_day}, starts_at = ${t.starts_at}, ends_at = ${t.ends_at},
          starts_on = ${t.starts_on}, ends_on = ${t.ends_on}, time_zone = ${t.time_zone},
          link = ${newLink},
          ${linked ? tx`link_origin = ${newLink ? setFrom(ctx) : null}::origin_kind,` : tx``}
          participant_ids = ${people}::uuid[],
          repeat = ${repeat ? tx.json(repeat as never) : null},
          reminder_minutes = ${reminder}
        where id = ${id}`
      /* Moved: any of its times, its zone or its repeat changed. */
      const moved =
        t.all_day !== before.all_day ||
        t.starts_at !== before.starts_at ||
        t.ends_at !== before.ends_at ||
        t.starts_on !== before.starts_on ||
        t.ends_on !== before.ends_on ||
        t.time_zone !== before.time_zone ||
        !sameRule(repeat, was.repeat)
      await record(tx, ctx, 'event.update', {
        projectId: was.project_id,
        objectType: 'event',
        objectId: id,
        meta: { title: sent.data.title ?? was.title, ...(moved ? { moved: true } : {}), ...(linked ? { link_changed: true } : {}) },
      })
      const who = await doer(tx, ctx.actorId)
      /* Taken off and put back over and over is one note too. */
      await tell(tx, ctx, id, added, 'added', (l) => LINES(l).addedToEvent(who(l)), true)
      /* Who was on it already hears of a move and a new link — each in place
         of the last unread one of its kind, so moving an event over and over
         is one note and not a pile of them. */
      const stayed = people.filter((p) => was.participant_ids.includes(p))
      if (moved) {
        const day = firstDayOf(t)
        await tell(tx, ctx, id, stayed, 'dated', (l) => LINES(l).movedEvent(who(l), day ? shortDay(day, l) : ''), true)
      }
      if (linked) await tell(tx, ctx, id, stayed, 'linked', (l) => LINES(l).linkedEvent(who(l)), true)
      const after = await readOne(tx, id)
      return { ok: true as const, event: after ? whole(ctx, after) : null }
    })
    if (result === 'missing') return c.json(missing, 404)
    if (result === 'forbidden') return c.json(forbidden, 403)
    if (result === 'stale') return c.json(staleBody('event'), 409)
    if ('not_edited' in result) return c.json({ error: { code: 'not_edited', message: result.not_edited } }, 400)
    if (isRefusal(result)) return invalid(c, result.refused)
    return c.json(result)
  } catch (e) {
    const said = rowRefused(e)
    if (said) return invalid(c, said)
    throw e
  }
})

events.delete('/events/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const result = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<{ author_id: string; project_id: string; title: string; participant_ids: string[] }[]>`
      select author_id, project_id, title, participant_ids from event
      where id = ${id} and deleted_at is null for update`
    if (!row) return 'missing' as const
    /* Your own as your own words, somebody else's with `task.delete`; never
       through a token, never by an agent — `can('event.delete')`. */
    if (!allowIn(ctx, 'event.delete', row.project_id, { isAuthor: row.author_id === ctx.actorId })) return 'forbidden' as const
    /* Told while it stands, so who is told is who can still see it. */
    const who = await doer(tx, ctx.actorId)
    await tell(tx, ctx, id, row.participant_ids, 'cancelled', (l) => LINES(l).cancelledEvent(who(l)))
    await tx`update event set deleted_at = now(), deleted_by = ${ctx.actorId} where id = ${id}`
    await record(tx, ctx, 'event.delete', { projectId: row.project_id, objectType: 'event', objectId: id, meta: { title: row.title } })
    return 'ok' as const
  })
  if (result === 'missing') return c.json(missing, 404)
  if (result === 'forbidden') return c.json(forbidden, 403)
  return c.json({ ok: true })
})

/*
 * Put back — the toast's Undo and ⌘Z. Whoever deleted it, or whoever may
 * delete anybody's; never through a token. Only while its row is there and
 * its project stands; `404` for what the asker cannot see.
 */
events.post('/events/:id/restore', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const result = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<{ deleted_by: string | null; project_id: string; title: string }[]>`
      select e.deleted_by, e.project_id, e.title from event e
      join project p on p.id = e.project_id and p.deleted_at is null
      where e.id = ${id} and e.workspace_id = ${ctx.workspaceId} and e.deleted_at is not null
      for update of e`
    if (!row) return 'missing' as const
    if (!mayTakeBack(ctx, row.deleted_by, row.project_id, 'event.delete')) return 'forbidden' as const
    await tx`update event set deleted_at = null, deleted_by = null where id = ${id}`
    await record(tx, ctx, 'event.restore', { projectId: row.project_id, objectType: 'event', objectId: id, meta: { title: row.title } })
    return 'ok' as const
  })
  if (result === 'missing') return c.json(missing, 404)
  if (result === 'forbidden') return c.json(forbidden, 403)
  return c.json({ ok: true })
})
