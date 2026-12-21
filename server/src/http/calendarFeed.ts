import { createHash, randomBytes } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { v7 as uuidv7 } from 'uuid'
import { addDays, occurrencesIn, type EventTimes, type Repeat } from '@tracker/shared-schema'
import { asAuthActor, withActor, withoutActor, type Tx } from '../db.js'
import { allow, personIn, type AuthContext } from '../auth/context.js'
import { hashToken } from '../auth/crypto.js'
import { calendar, type IcsEvent } from '../ics.js'
import { CALENDAR_LINK_UNREAD_DAYS, tellCalendarLink } from '../calendarNotice.js'
import { origin } from '../publicUrl.js'
import { clientOf, metaOf, spendOn } from './limits.js'
import { machineOf } from './machine.js'

/**
 * A person's calendar by link.
 *
 * Two halves. `calendarFeed`, under the session, is the person's own: what
 * their link is, a new one, and turning it off — in person only. And
 * `calendarFeedPublic`, with no session, is the link itself: the secret is
 * found by its hash, the person's context is built as a request of theirs
 * would be, `can()` is asked, and their tasks and events are read as them,
 * under row-level security, on every read.
 */
type Vars = { ctx: AuthContext }
export const calendarFeed = new Hono<{ Variables: Vars }>()
export const calendarFeedPublic = new Hono()

/** The secret: 32 random bytes, base64url — 43 characters. */
const SECRET = /^[A-Za-z0-9_-]{43}$/

/** From eight weeks back to a year ahead of the day it is read. */
export const FEED_DAYS_BACK = 56
export const FEED_DAYS_AHEAD = 366
/** At most this many tasks, and this many times of events, the nearest kept. */
export const FEED_TASKS_MOST = 1000
export const FEED_TIMES_MOST = 2000
/* The rows read to find them: events that do not repeat, and rules that
   do, each worked out to at most a daily event's times over the window. */
const EVENT_ROWS_MOST = 1000
const RULES_MOST = 200
const TIMES_A_RULE = FEED_DAYS_BACK + FEED_DAYS_AHEAD + 4
/* And no more than this worked out in one read, across the rules. */
const TIMES_WORKED_MOST = 8000

/** Reads of one link an hour; reads from one machine a minute, found or not. */
export const FEED_READS_AN_HOUR = 120
export const FEED_READS_A_MINUTE_A_MACHINE = 300

/* ------------------------------------------------------------- your own */

const NOT_HERE = {
  error: { code: 'forbidden', message: 'You can only manage your calendar link from Tuff itself, signed in.' },
} as const

/**
 * Whether this request may touch the person's link: a person, in a
 * session of their own — never a token, an agent, GitHub, an import or a
 * hook acting as somebody. `can()` decides it (`calendar.feed`); the
 * channels are named again here, as `tokens.ts` names them, so a kind of
 * credential added later that `can()` is not told about fails closed.
 */
function mayHere(ctx: AuthContext): boolean {
  if (ctx.viaMcp || ctx.viaGithub || ctx.viaImport || ctx.viaHook || ctx.tokenId || ctx.board || ctx.feedbackPage) return false
  return allow(ctx, 'calendar.feed')
}

calendarFeed.get('/me/calendar-feed', async (c) => {
  const ctx = c.get('ctx')
  if (!mayHere(ctx)) return c.json(NOT_HERE, 403)
  const [row] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ created_at: Date; last_read_at: Date | null }[]>`
      select created_at, last_read_at from calendar_feed
      where workspace_id = ${ctx.workspaceId} and actor_id = ${ctx.actorId}
        /* Unread for ninety days it is dead, whether or not the sweep has taken it yet. */
        and coalesce(last_read_at, created_at) > now() - make_interval(days => ${CALENDAR_LINK_UNREAD_DAYS})`,
  )
  return c.json({
    feed: row ? { created_at: row.created_at.toISOString(), last_read_at: row.last_read_at?.toISOString() ?? null } : null,
  })
})

/** A security event for the audit log, in the same transaction as the change. */
const logged = (tx: Tx, ctx: AuthContext, c: Context, kind: 'calendar_feed_on' | 'calendar_feed_off', meta: Record<string, unknown>) => {
  const m = metaOf(c)
  return tx`
    insert into security_event (id, workspace_id, actor_id, kind, ip, user_agent, meta)
    values (${uuidv7()}, ${ctx.workspaceId}, ${ctx.actorId}, ${kind}, ${m.ip}, ${m.userAgent}, ${tx.json(meta as never)})`
}

/**
 * A new link, replacing the one there was. The secret is in this answer
 * and nowhere else: only its hash is kept, so it is shown once.
 */
calendarFeed.post('/me/calendar-feed', async (c) => {
  const ctx = c.get('ctx')
  if (!mayHere(ctx)) return c.json(NOT_HERE, 403)
  const secret = randomBytes(32).toString('base64url')
  /* On the sign-in role's connection, as an API token is made (migration
     308): the application role cannot make a credential. */
  const at = await asAuthActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<
      { made_at: Date; replaced: boolean }[]
    >`select * from calendar_feed_make(${hashToken(secret)}, ${ctx.sessionId ?? null}::uuid)`
    await logged(tx, ctx, c, 'calendar_feed_on', { replaced: r!.replaced })
    return r!.made_at
  })
  /* Told on the person's devices and by letter, as a new sign-in is: a
     link that reads their work is news if it was not them. Not waited
     for: the answer carries the secret, and holds on nothing else. */
  void tellCalendarLink(ctx.actorId, [ctx.workspaceId], 'made').catch((e: unknown) => console.error('calendar link: not told', e))
  const url = feedUrl(origin(c), secret)
  return c.json({ url, webcal: url.replace(/^https?:/, 'webcal:'), created_at: at.toISOString() }, 201)
})

/** Turned off: the row goes, and the old address answers 404 at once. */
calendarFeed.delete('/me/calendar-feed', async (c) => {
  const ctx = c.get('ctx')
  if (!mayHere(ctx)) return c.json(NOT_HERE, 403)
  await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const gone = await tx`
      delete from calendar_feed where workspace_id = ${ctx.workspaceId} and actor_id = ${ctx.actorId}
      returning actor_id`
    if (gone.length > 0) await logged(tx, ctx, c, 'calendar_feed_off', {})
  })
  return c.json({ ok: true })
})

export const feedUrl = (site: string, secret: string): string => `${site}/api/public/calendar/${secret}.ics`

/* ------------------------------------------------------------- the link */

const nowhere = (c: Context) => {
  c.header('cache-control', 'no-store')
  return c.body(null, 404)
}

calendarFeedPublic.get('/calendar/:file', async (c) => {
  c.header('referrer-policy', 'no-referrer')
  c.header('x-robots-tag', 'noindex')
  /* Calendar text is read as calendar text, on every answer this gives. */
  c.header('x-content-type-options', 'nosniff')
  /* One machine's reads, found or not, before anything is looked up:
     what this bounds is the database's work, not a guess at 256 bits. */
  if (!(await spendOn(`cal-ip:${machineOf(clientOf(c))}`, FEED_READS_A_MINUTE_A_MACHINE, 60))) return busy(c, 60)
  const m = /^([A-Za-z0-9_-]+)\.ics$/.exec(c.req.param('file'))
  const secret = m?.[1]
  if (!secret || !SECRET.test(secret)) return nowhere(c)

  /* Whose it is — nothing for a link turned off, replaced, never made, or
     whose person has left or was put out (`calendar_feed_find`). */
  const [found] = await withoutActor(
    (tx) => tx<{ feed_workspace: string; feed_actor: string }[]>`select * from calendar_feed_find(${hashToken(secret)})`,
  )
  if (!found) return nowhere(c)
  /* The person as a request of theirs is built: nobody when they are not
     in the workspace — and then whether they may have a link at all. */
  const ctx = await personIn(found.feed_actor, found.feed_workspace)
  if (!ctx || !allow(ctx, 'calendar.feed')) return nowhere(c)
  if (!(await spendOn(`cal-feed:${ctx.workspaceId}:${ctx.actorId}`, FEED_READS_AN_HOUR, 3600))) return busy(c, 3600)

  const site = origin(c)
  const read = await readFeed(ctx, site, new Date())
  /* Over what it says rather than over the answer: every answer carries
     the moment it was written, and a calendar asking again for the same
     work is told nothing changed. */
  const etag = `"${createHash('sha256').update(read.said).digest('base64url').slice(0, 32)}"`
  c.header('etag', etag)
  /* The calendar app's own, never a shared cache's: a link turned off
     has to stop at once. */
  c.header('cache-control', 'private, max-age=0, must-revalidate')
  if ((c.req.header('if-none-match') ?? '').split(',').some((t) => t.trim().replace(/^W\//, '') === etag)) return c.body(null, 304)
  c.header('content-type', 'text/calendar; charset=utf-8')
  c.header('content-disposition', 'inline; filename="tuff.ics"')
  return c.body(read.ics)
})

function busy(c: Context, seconds: number) {
  c.header('retry-after', String(seconds))
  c.header('cache-control', 'no-store')
  return c.body(null, 429)
}

/* ------------------------------------------------------------- the reading */

type TaskRow = {
  id: string
  number: number
  title: string
  starts_on: string | null
  due_on: string | null
  updated_at: Date
  project_slug: string
  project_name: string
}

type EventRow = {
  id: string
  number: number
  title: string
  all_day: boolean
  starts_at: Date | null
  ends_at: Date | null
  starts_on: string | null
  ends_on: string | null
  time_zone: string
  repeat: Repeat | null
  link: string | null
  updated_at: Date
  project_slug: string
  project_name: string
}

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null)

/** Days from `a` to `b`, two ISO days. */
const between = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000)

/** How far a span of days is from today: none while it is on. */
const farness = (today: string, first: string, last: string): number =>
  last < today ? between(last, today) : first > today ? between(today, first) : 0

/**
 * What the link answers, read as its person: the tasks given to them with
 * a date, and the events they are on, from `FEED_DAYS_BACK` before `now` to
 * `FEED_DAYS_AHEAD` after it. Every row is read under the person's own
 * row-level security, in the workspace's bound — a project they were taken
 * off is not there, whatever the link was made with.
 */
export async function readFeed(
  ctx: AuthContext,
  site: string,
  now: Date,
  /* Shortened by a test, which cannot make a thousand tasks to see the cut. */
  most: { tasks: number; times: number } = { tasks: FEED_TASKS_MOST, times: FEED_TIMES_MOST },
): Promise<{ ics: string; said: string }> {
  const today = now.toISOString().slice(0, 10)
  const lo = addDays(today, -FEED_DAYS_BACK)
  const hi = addDays(today, FEED_DAYS_AHEAD)
  const me = ctx.actorId
  const ws = ctx.workspaceId

  const { space, tasks, events, rules } = await withActor(me, ws, async (tx) => {
    const [space] = await tx<{ name: string; slug: string }[]>`select name, slug::text as slug from workspace where id = ${ws}`
    /* My Tasks' calendar, the Assigned tab (`workspaces.ts`, `/my/tasks`):
       a task on its days, not a part, not finished, not in a project put
       away or the sample — the nearest to today first. */
    const tasks = await tx<TaskRow[]>`
      select t.id, t.number, t.title, t.starts_on::text as starts_on, t.due_on::text as due_on, t.updated_at,
             p.slug::text as project_slug, p.name as project_name
      from task t
      join project p on p.id = t.project_id and p.archived_at is null and p.deleted_at is null and not p.sample
      where t.workspace_id = ${ws} and t.deleted_at is null and t.completed_at is null and t.parent_id is null
        and t.assignee_ids @> array[${me}]::uuid[]
        and coalesce(t.starts_on, t.due_on) <= ${hi}::date
        and coalesce(t.due_on, t.starts_on) >= ${lo}::date
      order by greatest(coalesce(t.starts_on, t.due_on) - ${today}::date, ${today}::date - coalesce(t.due_on, t.starts_on), 0), t.id
      limit ${most.tasks}`
    /* The events you are on (`events.ts`, `/my/events`), a day either side
       of the window: an event's days are read in its own zone. */
    const select = tx`
      select e.id, e.number, e.title, e.all_day, e.starts_at, e.ends_at,
             e.starts_on::text as starts_on, e.ends_on::text as ends_on, e.time_zone, e.repeat,
             -- Only a link a person set in Tuff: one a token, GitHub or an
             -- import set is never anybody's Join (events.md).
             case when e.link_origin = 'web' then e.link end as link,
             e.updated_at, p.slug::text as project_slug, p.name as project_name
      from event e
      join project p on p.id = e.project_id and p.archived_at is null and p.deleted_at is null
      where e.workspace_id = ${ws} and e.deleted_at is null
        and e.participant_ids @> array[${me}]::uuid[]
        and e.first_day <= ${addDays(hi, 1)}::date`
    const events = await tx<EventRow[]>`
      ${select} and e.repeat is null and e.last_day >= ${addDays(lo, -1)}::date
      order by greatest(e.first_day - ${today}::date, ${today}::date - e.last_day, 0), e.id
      limit ${EVENT_ROWS_MOST}`
    /* Rules begun most lately first: a rule from years ago that still
       runs is read as well, until there are too many of them. */
    const rules = await tx<EventRow[]>`
      ${select} and e.repeat is not null
      order by e.first_day desc, e.id
      limit ${RULES_MOST}`
    return { space, tasks, events, rules }
  })

  const where = `${site}/${space?.slug ?? ''}`
  const host = (() => {
    try {
      return new URL(site).host || 'tuff'
    } catch {
      return 'tuff'
    }
  })()

  const lines: (IcsEvent & { far: number })[] = []
  for (const t of tasks) {
    const first = (t.starts_on ?? t.due_on)!
    const last = (t.due_on ?? t.starts_on)!
    const url = `${where}/${t.project_slug}/tasks/${t.number}`
    lines.push({
      uid: `task-${t.id}@${host}`,
      title: t.title,
      when: { days: { first, last: last < first ? first : last } },
      url,
      description: `${t.project_name}\n${url}`,
      free: true,
      updated: iso(t.updated_at),
      far: farness(today, first, last),
    })
  }

  /* Each time of an event, worked out by the function Tuff's own calendar
     draws with — never a rule translated for somebody else to expand. */
  const times: (IcsEvent & { far: number })[] = []
  let worked = 0
  for (const e of [...events, ...rules]) {
    const t: EventTimes = {
      all_day: e.all_day,
      starts_at: iso(e.starts_at),
      ends_at: iso(e.ends_at),
      starts_on: e.starts_on,
      ends_on: e.ends_on,
      time_zone: e.time_zone,
      repeat: e.repeat,
    }
    const room = e.repeat ? Math.min(TIMES_A_RULE, TIMES_WORKED_MOST - worked) : 1
    if (room <= 0) break
    const found = occurrencesIn(t, lo, hi, room)
    worked += found.length
    const url = `${where}/${e.project_slug}/events/${e.number}`
    for (const o of found) {
      const days = o.starts_on && o.ends_on ? { first: o.starts_on, last: o.ends_on } : null
      const moments = o.starts_at && o.ends_at ? { starts: o.starts_at, ends: o.ends_at } : null
      if (!days && !moments) continue
      const key = days ? days.first.replace(/-/g, '') : moments!.starts.replace(/[-:]|\.\d{3}/g, '')
      const first = days ? days.first : moments!.starts.slice(0, 10)
      const last = days ? days.last : moments!.ends.slice(0, 10)
      times.push({
        uid: e.repeat ? `event-${e.id}-${key}@${host}` : `event-${e.id}@${host}`,
        title: e.title,
        when: days ? { days } : { moments: moments! },
        url,
        location: e.link,
        description: `${e.project_name}\n${url}`,
        updated: iso(e.updated_at),
        far: farness(today, first, last),
      })
    }
  }
  const near = <T extends { far: number; uid: string }>(xs: T[], most: number) =>
    xs.sort((a, b) => a.far - b.far || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0)).slice(0, most)
  const kept = [...near(lines, most.tasks), ...near(times, most.times)].map(({ far: _far, ...e }) => e)

  const name = space?.name ? `Tuff — ${space.name}` : 'Tuff'
  return {
    ics: calendar({ name, now: now.toISOString(), events: kept }),
    said: JSON.stringify([name, kept]),
  }
}
