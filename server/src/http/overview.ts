import { REPORT_VIEWS, rightsOfItsMaker, SPEND_COST_MOST, SPEND_TOKENS_MOST, SpendReport } from '@tracker/shared-schema'
import { Hono } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { withActor } from '../db.js'
import { zoneOf } from '../day.js'
import { allow, type AuthContext, allowIn } from '../auth/context.js'
import { aiBudgetCrossed } from '../notify.js'
import { record } from './activity.js'
import { forbidden, mayEdit, missing } from './objects.js'
import { COPIES_A_TOKEN_AN_HOUR, pageSize, spendOn } from './limits.js'

type Vars = { ctx: AuthContext }
export const overview = new Hono<{ Variables: Vars }>()

/**
 * Reports — one page of the open work of everybody, the dashboard, and the
 * lists of tasks a press on it opens.
 *
 * The design's "one overview screen, not four sections of reporting": the
 * dashboard is one answer for the whole page — five numbers, the workload,
 * the weeks, the projects and the next two weeks — read in one request, so
 * the page is drawn from one moment and never in pieces. Every number on it
 * leads to a list here, by `?view=` and `who`, which counts the same rows
 * the number did.
 *
 * Behind `reports.read`, a right of its own: the owner always; anybody
 * else as the owner said about them, or else as they are answered about
 * the Members screen, which Reports followed before it had its own. Never
 * an agent's and never a token made for some projects — all of it in
 * `can()`.
 *
 * The rows are the reader's: the query runs as them under row-level
 * security, so a project they are not on adds nothing to anybody's count.
 * Reports are a sum of what the reader can already open, never a window
 * past it.
 */
export const LENSES = REPORT_VIEWS
type Lens = (typeof LENSES)[number]

/** `<day>_<id>`, a task list's cursor: the last row's due day — `infinity`
    for one with none, the day it was finished on Done — and its id. */
function lensCursor(raw: string): { day: string; id: string } | null {
  const [day, id, ...rest] = raw.split('_')
  if (rest.length || !day || !id) return null
  /* Year 0 is a date to ISO and not to Postgres, which would answer 500. */
  if (day !== 'infinity' && (!z.iso.date().safeParse(day).success || day.startsWith('0000'))) return null
  return z.uuid().safeParse(id).success ? { day, id } : null
}

/** `YYYY-MM-DD` and a number of days after it, by the calendar alone. */
const dayAfter = (day: string, n: number): string => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** How many of a day's deadlines the next two weeks name, for the readout
    over its column; the rest of them are counted. */
const TITLES_A_DAY = 8

overview.get('/overview', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'reports.read')) return c.json(forbidden, 403)

  const view = (c.req.query('view') ?? 'dashboard') as Lens
  const who = c.req.query('who')
  /* The day a day's list is of: `view=day&on=YYYY-MM-DD`, and only there. */
  const on = c.req.query('on')
  const rawCursor = c.req.query('cursor')
  const cursor = rawCursor === undefined ? null : lensCursor(rawCursor)
  /* A list narrowed by words in its title or handle, and to one project —
     the queue's search and its project menu (`reports.md`, "Finding one in
     the queue"). Never the dashboard's: its numbers are the whole. */
  const q = c.req.query('q')?.trim() || undefined
  const project = c.req.query('project')
  const listsOnly = view === 'dashboard' || view === 'load'
  if ((q !== undefined && (listsOnly || q.length > 200)) || (project !== undefined && (listsOnly || !z.uuid().safeParse(project).success)))
    return c.json({ error: { code: 'invalid' } }, 400)
  if (
    !LENSES.includes(view) ||
    (who !== undefined &&
      (view === 'dashboard' || view === 'load' || view === 'unassigned' || (who !== 'nobody' && !z.uuid().safeParse(who).success))) ||
    (rawCursor !== undefined && (view === 'dashboard' || view === 'load' || !cursor)) ||
    (view === 'day') !== (on !== undefined) ||
    (on !== undefined && (!z.iso.date().safeParse(on).success || on.startsWith('0000')))
  )
    return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 100, 500)

  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    /* The reader's day, and the last day of their week: Monday first, as
       every calendar that crosses projects draws it (`week.md`). Read once,
       so every number below is counted against the same day. */
    const [clock] = await tx<{ today: string; week_ends: string; zone: string }[]>`
      select d.today::text as today, (d.today + (7 - extract(isodow from d.today)::int))::text as week_ends, z.zone
      from (select ${zoneOf(tx, ctx.actorId)} as zone) z,
           lateral (select (now() at time zone z.zone)::date as today) d`
    const { today, week_ends: weekEnds, zone } = clock!

    /* Open work: not finished, not in the bin, in a project that is not put
       away or in the bin, and not the sample, which is nobody's work. And a
       task, not a step: a step is part of the task it sits under and counts
       there, as a project's progress counts it (`progress.md`) — counted
       again it would make one late task three, and a step nobody took under
       a task somebody owns would read as work nobody has. */
    const active = tx`p.archived_at is null and p.deleted_at is null and not p.sample`
    /* The same four parts everywhere a load is split. */
    const parts = tx`
      count(*) filter (where t.due_on < ${today}::date)::int as overdue,
      count(*) filter (where t.due_on between ${today}::date and ${weekEnds}::date)::int as this_week,
      count(*) filter (where t.due_on > ${weekEnds}::date)::int as later,
      count(*) filter (where t.due_on is null)::int as undated`

    /*
     * How much is on each person, for the menu that gives a task to
     * somebody. Open tasks
     * and how many of them are late, counted as the workload counts them
     * and only from what the reader sees; only people still in the
     * workspace, and only who has anything: the menu reads a missing name
     * as nothing open. One small read, asked once and kept.
     */
    if (view === 'load') {
      const load = await tx<{ actor_id: string; open: number; overdue: number }[]>`
        select a.id as actor_id, count(*)::int as open,
               count(*) filter (where t.due_on < ${today}::date)::int as overdue
        from task t join project p on p.id = t.project_id and ${active}
        cross join lateral unnest(t.assignee_ids) a(id)
        where t.workspace_id = ${ctx.workspaceId} and t.deleted_at is null and t.parent_id is null
          and t.completed_at is null
          and exists (select 1 from membership m
                      where m.workspace_id = ${ctx.workspaceId} and m.actor_id = a.id and m.deleted_at is null)
        group by a.id`
      return c.json({ view, load })
    }

    if (view === 'dashboard') {
      /* The start of the oldest of the eight weeks, as an instant: local
         midnight where the reader is. */
      const since = tx`(${dayAfter(today, -55)}::date::timestamp at time zone ${zone})`
      const last = dayAfter(today, 13)
      /*
       * One statement, one pass over the rows. Six questions sent side by
       * side read the workspace's tasks six times under row-level security,
       * and on the load table that was most of the page's time. Here the
       * tasks are read once, into `base` — every task, open or finished,
       * for the projects and the weeks — and `open` is the part of it the
       * rest asks about. Each answer comes back as one JSON column.
       */
      const [row] = await tx<
        {
          numbers: {
            open: number
            overdue: number
            oldest: number | null
            this_week: number
            this_week_unassigned: number
            unassigned: number
            unassigned_dated: number
            u_overdue: number
            u_this_week: number
            u_later: number
          }
          people: {
            actor_id: string
            name: string
            agent: boolean
            open: number
            overdue: number
            this_week: number
            later: number
            undated: number
          }[]
          weeks: { k: number; done: number; added: number }[]
          started_on: string | null
          projects: { id: string; name: string; key: string; total: number; done: number; late: number }[]
          deadlines: { id: string; number: number; title: string; project_id: string; day: string; n: number }[]
        }[]
      >`
        with base as materialized (
          select t.id, t.number, t.title, t.project_id, p.name as project_name, p.key as project_key,
                 t.due_on, t.completed_at, t.created_at, t.assignee_ids
          from task t join project p on p.id = t.project_id and ${active}
          where t.workspace_id = ${ctx.workspaceId} and t.deleted_at is null and t.parent_id is null
        ),
        open as materialized (select * from base where completed_at is null),
        /*
         * Everybody in the workspace, whether or not anything is on them —
         * who is free is half of what a manager opens this for — and an
         * agent only when it holds open work. Read whole, as GET /people
         * is: one row a member, not a list that grows. A task on two people
         * counts for both.
         */
        mine as (
          select a.id, count(*)::int as open, ${parts}
          from open t cross join lateral unnest(t.assignee_ids) a(id)
          group by 1
        ),
        /* The next two weeks, a day at a time: how many are due, and the
           first eight of them by project and number, for the readout. */
        soon as (
          select t.id, t.number, t.title, t.project_id, t.project_name, t.due_on,
                 count(*) over (partition by t.due_on)::int as n
          from open t
          where t.due_on between ${today}::date and ${last}::date
        )
        select
          (select json_build_object(
             'open', count(*)::int,
             'overdue', count(*) filter (where t.due_on < ${today}::date)::int,
             'oldest', (${today}::date - min(t.due_on) filter (where t.due_on < ${today}::date))::int,
             'this_week', count(*) filter (where t.due_on between ${today}::date and ${weekEnds}::date)::int,
             'this_week_unassigned',
               count(*) filter (where t.assignee_ids = '{}' and t.due_on between ${today}::date and ${weekEnds}::date)::int,
             'unassigned', count(*) filter (where t.assignee_ids = '{}')::int,
             'unassigned_dated', count(*) filter (where t.assignee_ids = '{}' and t.due_on is not null)::int,
             'u_overdue', count(*) filter (where t.assignee_ids = '{}' and t.due_on < ${today}::date)::int,
             'u_this_week',
               count(*) filter (where t.assignee_ids = '{}' and t.due_on between ${today}::date and ${weekEnds}::date)::int,
             'u_later', count(*) filter (where t.assignee_ids = '{}' and t.due_on > ${weekEnds}::date)::int)
           from open t) as numbers,
          /* The most pressing work first — late and due this week, what
             somebody handing work out has to move — then the most work; by
             name among equals, so a refresh moves a row only when its
             numbers did. */
          (select coalesce(json_agg(x order by x.overdue + x.this_week desc, x.open desc, x.overdue desc, lower(x.name), x.actor_id), '[]')
           from (
             select m.actor_id, a.name,
                    exists (select 1 from agent g where g.actor_id = m.actor_id and g.deleted_at is null) as agent,
                    coalesce(mine.open, 0) as open, coalesce(mine.overdue, 0) as overdue,
                    coalesce(mine.this_week, 0) as this_week, coalesce(mine.later, 0) as later,
                    coalesce(mine.undated, 0) as undated
             from membership m
             join actor a on a.id = m.actor_id
             left join mine on mine.id = m.actor_id
             where m.workspace_id = ${ctx.workspaceId} and m.deleted_at is null and m.joined_at is not null
               and not page_actor(m.actor_id)
               /* Not a client, whom the owner marked as somebody the team
                  works for: Reports reads the team. Their tasks still
                  count in the numbers above.
                  Never the owner, who may have been handed the workspace
                  while marked one. */
               and (not m.client or m.role = 'owner')
               and (mine.open is not null
                    or not exists (select 1 from agent g where g.actor_id = m.actor_id and g.deleted_at is null))
           ) x) as people,
          /*
           * Done and added, by the seven days ending today and the seven
           * before those, eight times back. Weeks that end today rather than
           * on a Sunday, so the last one is the same seven days the Done
           * number counts, and no week is a part of one. A task made and then
           * put in the bin is not counted as added; one finished and then
           * reopened is not counted as done.
           */
          (select coalesce(json_agg(w), '[]') from (
             select k, sum(done)::int as done, sum(added)::int as added from (
               select (${today}::date - (t.completed_at at time zone ${zone})::date) / 7 as k, 1 as done, 0 as added
               from base t where t.completed_at >= ${since}
               union all
               select (${today}::date - (t.created_at at time zone ${zone})::date) / 7, 0, 1
               from base t where t.created_at >= ${since}
             ) x
             where k between 0 and 7
             group by k
           ) w) as weeks,
          /* The day the first of these tasks was made, in the reader's zone:
             the weeks start there when it is inside the eight, so a new
             workspace is not drawn as weeks of nothing. */
          (select (min(t.created_at) at time zone ${zone})::date::text from base t) as started_on,
          /* Every active project with a task in it: how many there are, how
             many are finished, how many are late. The most late first, then
             the most still open. */
          (select coalesce(json_agg(x order by x.late desc, x.total - x.done desc, lower(x.name), x.id), '[]') from (
             select t.project_id as id, t.project_name as name, t.project_key as key, count(*)::int as total,
                    count(*) filter (where t.completed_at is not null)::int as done,
                    count(*) filter (where t.completed_at is null and t.due_on < ${today}::date)::int as late
             from base t
             group by t.project_id, t.project_name, t.project_key
           ) x) as projects,
          (select coalesce(json_agg(x order by x.day, x.rn), '[]') from (
             select id, number, title, project_id, due_on::text as day, n,
                    row_number() over (partition by due_on order by lower(project_name), project_id, number) as rn
             from soon
           ) x where x.rn <= ${TITLES_A_DAY}) as deadlines`
      const { numbers: n, people, weeks, started_on: startedOn, projects: projectRows, deadlines } = row!
      const projects = projectRows
      const byWeek = new Map(weeks.map((w) => [w.k, w]))
      const days = Array.from({ length: 14 }, (_, i) => {
        const day = dayAfter(today, i)
        const on = deadlines.filter((d) => d.day === day)
        return {
          day,
          count: on[0]?.n ?? 0,
          tasks: on.map(({ id, number, title, project_id }) => ({ id, number, title, project_id })),
        }
      })
      return c.json({
        view,
        dashboard: {
          today,
          week_ends: weekEnds,
          numbers: {
            open: n.open,
            overdue: n.overdue,
            oldest_overdue_days: n.oldest,
            this_week: n.this_week,
            this_week_unassigned: n.this_week_unassigned,
            unassigned: n.unassigned,
            unassigned_dated: n.unassigned_dated,
            done: byWeek.get(0)?.done ?? 0,
            done_before: byWeek.get(1)?.done ?? 0,
          },
          people,
          unassigned: {
            open: n.unassigned,
            overdue: n.u_overdue,
            this_week: n.u_this_week,
            later: n.u_later,
            undated: n.unassigned - n.unassigned_dated,
          },
          weeks: Array.from({ length: 8 }, (_, i) => {
            const k = 7 - i
            return {
              from: dayAfter(today, -7 * k - 6),
              to: dayAfter(today, -7 * k),
              done: byWeek.get(k)?.done ?? 0,
              added: byWeek.get(k)?.added ?? 0,
            }
          }),
          started_on: startedOn,
          projects,
          days,
        },
      })
    }

    /*
     * The lists, a page at a time. Each counts the rows its number on the
     * dashboard counted: by due day and then by id, the undated last, as
     * `infinity`; Done by the day it was finished, the newest first.
     */
    const done = view === 'done'
    const doneDay = tx`(t.completed_at at time zone ${zone})::date`
    const key = done ? doneDay : tx`coalesce(t.due_on, 'infinity'::date)`
    const which =
      view === 'overdue'
        ? tx`and t.due_on < ${today}::date`
        : view === 'week'
          ? tx`and t.due_on between ${today}::date and ${weekEnds}::date`
          : view === 'later'
            ? tx`and t.due_on > ${weekEnds}::date`
            : view === 'undated'
              ? tx`and t.due_on is null`
              : view === 'upcoming'
                ? tx`and t.due_on >= ${today}::date`
                : view === 'day'
                  ? tx`and t.due_on = ${on!}::date`
                  : view === 'unassigned'
                    ? /* As `task_unassigned_in` is written, so it is used. */
                      tx`and t.assignee_ids = '{}'`
                    : tx``
    const whose = who === 'nobody' ? tx`and t.assignee_ids = '{}'` : who ? tx`and t.assignee_ids @> array[${who}]::uuid[]` : tx``
    /* `%` and `_` are words here, not wildcards: a title with "50%" in it
       is found by "50%" and not by everything. */
    const like = q ? `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%` : null
    const words = like ? tx`and (t.title ilike ${like} or (p.key || '-' || t.number) ilike ${like})` : tx``
    const inProject = project ? tx`and t.project_id = ${project}::uuid` : tx``
    const rows = await tx<
      {
        id: string
        number: number
        title: string
        due_on: string | null
        done_on: string | null
        project_id: string
        project_name: string
        project_key: string
        assignee_ids: string[]
        icon: string | null
        color: string | null
        day: string
        author_id: string
      }[]
    >`
      select t.id, t.number, t.title, t.due_on, ${done ? tx`${doneDay}::text` : tx`null::text`} as done_on, t.project_id,
             p.name as project_name, p.key as project_key, t.assignee_ids, t.author_id,
             l.icon, l.color, ${key}::text as day
      from task t join project p on p.id = t.project_id and ${active}
      left join task_list l on l.id = t.list_id
      where t.workspace_id = ${ctx.workspaceId} and t.deleted_at is null and t.parent_id is null
        ${done ? tx`and t.completed_at >= (${dayAfter(today, -6)}::date::timestamp at time zone ${zone})` : tx`and t.completed_at is null`}
        ${which} ${whose} ${words} ${inProject}
      ${
        cursor
          ? done
            ? tx`and (${key}, t.id) < (${cursor.day}::date, ${cursor.id}::uuid)`
            : tx`and (${key}, t.id) > (${cursor.day}::date, ${cursor.id}::uuid)`
          : tx``
      }
      order by ${key} ${done ? tx`desc` : tx``}, t.id ${done ? tx`desc` : tx``}
      limit ${limit + 1}`
    const page = rows.slice(0, limit)
    const end = page[page.length - 1]
    /*
     * Who each project on the page may give its tasks to, as `PATCH
     * /tasks/:id` asks of an assignee (`assigneesBelong`): its people who
     * joined, and the owner, who is on every project — so Reports lights
     * only the rows a task can be dropped on. Bounded by the page: a
     * hundred tasks are a hundred projects at most.
     */
    const ids = [...new Set(page.map((t) => t.project_id))]
    const projectPeople = ids.length
      ? await tx<{ project_id: string; actor_ids: string[] }[]>`
          select x.project_id, array_agg(distinct x.actor_id) as actor_ids
          from (
            select pm.project_id, pm.actor_id from project_member pm
            where pm.project_id = any(${ids}::uuid[]) and pm.deleted_at is null
            union all
            select p.id, m.actor_id from unnest(${ids}::uuid[]) p(id)
            join membership m on m.workspace_id = ${ctx.workspaceId} and m.role = 'owner' and m.deleted_at is null
          ) x
          join membership m on m.workspace_id = ${ctx.workspaceId} and m.actor_id = x.actor_id
            and m.deleted_at is null and m.joined_at is not null
          where not page_actor(x.actor_id)
          group by x.project_id`
      : []
    return c.json({
      view,
      /* Whether the reader may give each to somebody: editing it, asked
         of `can()` as the write itself asks it. */
      tasks: page.map(({ day: _day, done_on, author_id, ...t }) => ({
        ...t,
        ...(done ? { done_on } : {}),
        may_assign: mayEdit(ctx, author_id, t.project_id),
      })),
      project_people: projectPeople,
      next_cursor: rows.length > limit && end ? `${end.day}_${end.id}` : null,
    })
  })
})

/* -------------------------------------------------------------- the hours */

overview.post('/time', async (c) => {
  const ctx = c.get('ctx')
  const body = z
    .object({
      project_id: z.uuid(),
      object_type: z.enum(['post', 'task', 'file', 'project']).nullish(),
      object_id: z.uuid().nullish(),
      minutes: z
        .int()
        .positive()
        .max(24 * 60),
      spent_on: z.iso.date(),
      note: z.string().max(1000).nullish(),
      /** Whoever runs the project may log time for somebody else. */
      actor_id: z.uuid().nullish(),
    })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)

  const forSomebodyElse = Boolean(body.data.actor_id && body.data.actor_id !== ctx.actorId)
  const action = forSomebodyElse ? 'time.any' : 'time.own'
  if (!allowIn(ctx, action, body.data.project_id)) return c.json(forbidden, 403)

  const id = uuidv7()
  const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [ok] = await tx<{ ok: boolean }[]>`select in_project(${body.data.project_id}) as ok`
    if (!ok?.ok) return false
    /* What it was spent on is this project's, and whoever it is logged for
       is on it — ids from anywhere were taken as they came. */
    if (body.data.object_type && body.data.object_type !== 'project' && body.data.object_id) {
      const table = body.data.object_type === 'task' ? tx`task` : body.data.object_type === 'post' ? tx`post` : tx`file`
      const [on] = await tx`
        select 1 from ${table} where id = ${body.data.object_id}
          and project_id = ${body.data.project_id} and deleted_at is null`
      if (!on) return false
    }
    if (forSomebodyElse) {
      const [them] = await tx`
        select 1 from project_member
        where project_id = ${body.data.project_id} and actor_id = ${body.data.actor_id!} and deleted_at is null`
      if (!them) return false
    }
    await tx`
      insert into time_entry
        (id, workspace_id, project_id, object_type, object_id, actor_id, minutes, spent_on, note)
      values (${id}, ${ctx.workspaceId}, ${body.data.project_id},
              ${body.data.object_type ?? null}::object_kind, ${body.data.object_id ?? null},
              ${body.data.actor_id ?? ctx.actorId}, ${body.data.minutes},
              ${body.data.spent_on}, ${body.data.note ?? null})`
    /* On what, so the feed's line names the task and opens it. */
    await record(tx, ctx, 'time.log', {
      projectId: body.data.project_id,
      ...(body.data.object_type && body.data.object_id ? { objectType: body.data.object_type, objectId: body.data.object_id } : {}),
      meta: { minutes: body.data.minutes },
    })
    return true
  })
  return made ? c.json({ id }, 201) : c.json(missing, 404)
})

/**
 * Which days a read of the hours is about.
 *
 * `from` and `to` are days, both counted, either left out for an open end.
 * A day is `spent_on`, a date with no time and no zone, written from the
 * logger's own calendar, so it is compared as it is. Null for a day that is
 * not one, or a `from` after `to`: a `400`.
 */
function daysAsked(from: string | undefined, to: string | undefined): { from: string | null; to: string | null } | null {
  const day = z.iso.date()
  if (from !== undefined && !day.safeParse(from).success) return null
  if (to !== undefined && !day.safeParse(to).success) return null
  if (from && to && from > to) return null
  return { from: from ?? null, to: to ?? null }
}

/** By project and by person, which are the two questions anybody asks. */
overview.get('/time', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'time.read', { inProject: true })) return c.json(forbidden, 403)
  const projectId = c.req.query('project')
  const days = daysAsked(c.req.query('from'), c.req.query('to'))
  if (!days) return c.json({ error: { code: 'invalid' } }, 400)
  /* Everybody's hours across every project are the Members screen's, and
     where the owner keeps it to themselves a member is answered their own. */
  const onlyMine = !projectId && !allow(ctx, 'members.read')

  const rows = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) =>
      tx`select e.project_id, p.name as project_name, e.actor_id, a.name as actor_name,
              sum(e.minutes)::int as minutes
       from time_entry e
       join project p on p.id = e.project_id
       join actor a on a.id = e.actor_id
       where e.deleted_at is null
         ${projectId ? tx`and e.project_id = ${projectId}` : tx``}
         ${onlyMine ? tx`and e.actor_id = ${ctx.actorId}` : tx``}
         ${days.from ? tx`and e.spent_on >= ${days.from}::date` : tx``}
         ${days.to ? tx`and e.spent_on <= ${days.to}::date` : tx``}
       group by e.project_id, p.name, e.actor_id, a.name
       order by p.name, a.name`,
  )
  return c.json({ time: rows })
})

/** `<day>_<id>`, the time log's cursor: the last entry's day and id. */
function entryCursor(raw: string): { day: string; id: string } | null {
  const [day, id, ...rest] = raw.split('_')
  if (rest.length || !day || !id) return null
  return z.iso.date().safeParse(day).success && z.uuid().safeParse(id).success ? { day, id } : null
}

/**
 * One project's time log.
 *
 * Its entries in a stretch of days, newest day first and then by id, a
 * page at a time; and on the first page the sum by person over the whole
 * stretch and its total, so the page is one read.
 *
 * Whose is today's: `time.read` on the project reads everybody's there, as
 * a task's own read shows every entry on it and `?project=` every
 * person's sum. Not on the project is `404` — that it exists is
 * information.
 */
overview.get('/time/entries', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.query('project') ?? ''
  const who = c.req.query('who')
  const rawCursor = c.req.query('cursor')
  const rawLimit = c.req.query('limit')
  const days = daysAsked(c.req.query('from'), c.req.query('to'))
  const cursor = rawCursor === undefined ? null : entryCursor(rawCursor)
  const limit = rawLimit === undefined ? 100 : Number(rawLimit)
  if (
    !z.uuid().safeParse(projectId).success ||
    (who !== undefined && !z.uuid().safeParse(who).success) ||
    !days ||
    (rawCursor !== undefined && !cursor) ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 500
  )
    return c.json({ error: { code: 'invalid' } }, 400)

  const page = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [seen] = await tx<{ ok: boolean }[]>`
      select (p.workspace_id = ${ctx.workspaceId} and p.deleted_at is null and in_project(p.id)) as ok
      from project p where p.id = ${projectId}`
    if (!seen?.ok) return 'missing' as const
    if (!allowIn(ctx, 'time.read', projectId)) return 'forbidden' as const

    /* A fragment each time it is used, never one object in two queries. */
    const inStretch = () => tx`
      e.workspace_id = ${ctx.workspaceId} and e.project_id = ${projectId} and e.deleted_at is null
      ${days.from ? tx`and e.spent_on >= ${days.from}::date` : tx``}
      ${days.to ? tx`and e.spent_on <= ${days.to}::date` : tx``}`

    const rows = await tx<
      {
        id: string
        actor_id: string
        actor_name: string | null
        minutes: number
        spent_on: string
        note: string | null
        task_id: string | null
        task_number: number | null
        task_title: string | null
      }[]
    >`
      select e.id, e.actor_id, a.name as actor_name, e.minutes, e.spent_on::text as spent_on, e.note,
             case when e.object_type = 'task' then e.object_id end as task_id,
             t.number as task_number,
             -- A task in the bin, or one the reader cannot open, is named by nothing.
             case when t.deleted_at is null then t.title end as task_title
      from time_entry e
      join actor a on a.id = e.actor_id
      left join task t on e.object_type = 'task' and t.id = e.object_id
      where ${inStretch()}
        ${who ? tx`and e.actor_id = ${who}` : tx``}
        ${cursor ? tx`and (e.spent_on, e.id) < (${cursor.day}::date, ${cursor.id}::uuid)` : tx``}
      order by e.spent_on desc, e.id desc
      limit ${limit + 1}`
    const more = rows.length > limit
    const entries = more ? rows.slice(0, limit) : rows
    const last = entries[entries.length - 1]
    const next_cursor = more && last ? `${last.spent_on}_${last.id}` : null
    if (cursor) return { entries, next_cursor }

    const people = await tx<{ actor_id: string; actor_name: string | null; minutes: number }[]>`
      select e.actor_id, a.name as actor_name, sum(e.minutes)::int as minutes
      from time_entry e join actor a on a.id = e.actor_id
      where ${inStretch()}
      group by e.actor_id, a.name
      order by minutes desc, a.name, e.actor_id`
    return { entries, next_cursor, people, minutes: people.reduce((n, p) => n + p.minutes, 0) }
  })
  if (page === 'missing') return c.json(missing, 404)
  if (page === 'forbidden') return c.json(forbidden, 403)
  return c.json(page)
})

/**
 * Changing one — how long, which day, its note.
 *
 * It could not be changed, on the argument that a five-minute row edited
 * into eight hours is a claim changed with nothing to show for it. So the
 * change shows: a line in the feed with what it was and what it is now,
 * which is what removing and writing it again left, in one line instead
 * of two.
 *
 * Your own, or anybody's with `time.any` — whoever may remove it.
 */
overview.patch('/time/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const body = z
    .object({
      minutes: z
        .int()
        .positive()
        .max(24 * 60)
        .optional(),
      spent_on: z.iso.date().optional(),
      note: z.string().max(1000).nullish(),
    })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success || !z.uuid().safeParse(id).success) return c.json({ error: { code: 'invalid' } }, 400)
  const note = body.data.note === undefined ? undefined : body.data.note?.trim() || null

  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<
      {
        project_id: string
        actor_id: string
        object_type: string | null
        object_id: string | null
        minutes: number
        spent_on: string
        note: string | null
      }[]
    >`
      select project_id, actor_id, object_type, object_id, minutes, spent_on::text as spent_on, note from time_entry
      where id = ${id} and deleted_at is null for update`
    // Outside the asker's projects is not found, as removing one is.
    if (!row) return false
    if (!allowIn(ctx, row.actor_id === ctx.actorId ? 'time.own' : 'time.any', row.project_id)) return 'forbidden' as const
    const minutes = body.data.minutes ?? row.minutes
    const spentOn = body.data.spent_on ?? row.spent_on
    const said = note === undefined ? row.note : note
    if (minutes === row.minutes && spentOn === row.spent_on && said === row.note) return true
    await tx`
      update time_entry set minutes = ${minutes}, spent_on = ${spentOn}, note = ${said}, updated_at = now()
      where id = ${id}`
    await record(tx, ctx, 'time.edit', {
      projectId: row.project_id,
      ...(row.object_type && row.object_id ? { objectType: row.object_type, objectId: row.object_id } : {}),
      meta: {
        minutes,
        ...(minutes !== row.minutes ? { was_minutes: row.minutes } : {}),
        ...(spentOn !== row.spent_on ? { spent_on: spentOn, was_spent_on: row.spent_on } : {}),
        ...(said !== row.note ? { noted: said !== null } : {}),
      },
    })
    return true
  })
  if (done === 'forbidden') return c.json(forbidden, 403)
  return done ? c.json({ ok: true }) : c.json(missing, 404)
})

/**
 * Taking one back.
 *
 * Removing leaves a line in the feed, as changing one does.
 *
 * Your own, or anybody's with `time.any`: the same division as writing one,
 * about the same claim.
 */
overview.delete('/time/:id', async (c) => {
  const ctx = c.get('ctx')
  /* Never through a token, as no other deletion is: a line of hours taken
     back is somebody's record gone. */
  if (ctx.viaMcp) return c.json(forbidden, 403)
  const id = c.req.param('id')

  const gone = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<
      { project_id: string; actor_id: string; object_type: string | null; object_id: string | null; minutes: number }[]
    >`
      select project_id, actor_id, object_type, object_id, minutes from time_entry
      where id = ${id} and deleted_at is null`
    // Row-level security has already refused anything outside the projects
    // this person is on, so not finding it is the 404 the design asks for
    // rather than a 403 that admits the row exists.
    if (!row) return false
    const mine = row.actor_id === ctx.actorId
    if (!allowIn(ctx, mine ? 'time.own' : 'time.any', row.project_id)) return 'forbidden' as const
    await tx`update time_entry set deleted_at = now(), updated_at = now() where id = ${id}`
    await record(tx, ctx, 'time.remove', {
      projectId: row.project_id,
      ...(row.object_type && row.object_id ? { objectType: row.object_type, objectId: row.object_id } : {}),
      meta: { minutes: row.minutes },
    })
    return true
  })
  if (gone === 'forbidden') return c.json(forbidden, 403)
  return gone ? c.json({ ok: true }) : c.json(missing, 404)
})

/* ------------------------------------------------------------- AI spend */

const runSession = {
  error: { code: 'invalid', message: 'A session can’t start with “run:”. Those lines are written by the runner.' },
} as const
const tooMuch = {
  error: { code: 'invalid', message: 'One report can say at most 1,000,000,000 tokens and $10,000.' },
} as const

/**
 * What an AI tool spent on a task, sent by the tool's own client — Tuff
 * cannot see tokens. Kept beside the hours and asked the same right:
 * your own with `spend.record`, granted as `time.own` is.
 *
 * Always the caller's: a spend line is what *your* client did. With a
 * `session`, a report replaces the earlier one from the same person,
 * client and session on the task — a hook sends the running total after
 * every reply, and adding them up would count the first reply twenty times.
 * A runner's line is keyed by its run in a column of its own and has no
 * session, so no report lands on it; a session starting `run:`, which is
 * how those lines were keyed until migration 402, is refused outright.
 *
 * One line says at most `SPEND_TOKENS_MOST` tokens and `SPEND_COST_MOST`
 * dollars: a project's AI budget counts every line, and one made-up number
 * spent it for the month.
 *
 * Not in the feed: a hook reporting after every reply would bury it.
 */
overview.post('/tasks/:id/spend', async (c) => {
  const ctx = c.get('ctx')
  const taskId = c.req.param('id')
  const raw = (await c.req.json().catch(() => ({}))) as unknown
  const session = (raw as { session?: unknown } | null)?.session
  if (typeof session === 'string' && /^run:/i.test(session.trim())) return c.json(runSession, 400)
  const said = raw as { tokens?: unknown; cost_usd?: unknown } | null
  if (
    (typeof said?.tokens === 'number' && said.tokens > SPEND_TOKENS_MOST) ||
    (typeof said?.cost_usd === 'number' && said.cost_usd > SPEND_COST_MOST)
  )
    return c.json(tooMuch, 400)
  const body = SpendReport.safeParse(raw)
  if (!body.success || !z.uuid().safeParse(taskId).success) return c.json({ error: { code: 'invalid' } }, 400)
  const b = body.data

  const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [task] = await tx<{ project_id: string }[]>`
      select project_id from task where id = ${taskId} and deleted_at is null`
    // Not there and not yours to see are one answer — the design's 404.
    if (!task) return 'missing' as const
    if (!allowIn(ctx, 'spend.record', task.project_id)) return 'forbidden' as const
    const cost = b.cost_usd == null ? null : Math.round(b.cost_usd * 1e6) / 1e6
    const [row] = await tx<{ id: string }[]>`
      insert into task_spend (id, workspace_id, project_id, task_id, actor_id, client, model, tokens, cost_usd, session)
      values (${uuidv7()}, ${ctx.workspaceId}, ${task.project_id}, ${taskId}, ${ctx.actorId},
              ${b.client}, ${b.model ?? null}, ${b.tokens}, ${cost}, ${b.session ?? null})
      on conflict (task_id, actor_id, client, session) where session is not null and deleted_at is null
      do update set tokens = excluded.tokens, cost_usd = excluded.cost_usd, model = excluded.model
      returning id`
    /* Whether it crossed the project's AI budget. */
    await aiBudgetCrossed(tx, ctx, task.project_id)
    return row!.id
  })
  if (made === 'missing') return c.json(missing, 404)
  if (made === 'forbidden') return c.json(forbidden, 403)
  return c.json({ id: made }, 201)
})

/** By person and client, in one project or every visible one — the hours' two questions. */
overview.get('/spend', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'time.read', { inProject: true })) return c.json(forbidden, 403)
  const projectId = c.req.query('project')
  if (projectId && !z.uuid().safeParse(projectId).success) return c.json({ error: { code: 'invalid' } }, 400)
  /* Everybody's across every project is the Members screen's, as with hours. */
  const onlyMine = !projectId && !allow(ctx, 'members.read')

  const rows = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) =>
      tx`select s.project_id, p.name as project_name, s.actor_id, a.name as actor_name, s.client,
              sum(s.tokens)::float8 as tokens,
              sum(s.cost_usd)::float8 as cost_usd
       from task_spend s
       join project p on p.id = s.project_id
       join actor a on a.id = s.actor_id
       join task t on t.id = s.task_id and t.deleted_at is null
       where s.deleted_at is null
         ${projectId ? tx`and s.project_id = ${projectId}` : tx``}
         ${onlyMine ? tx`and s.actor_id = ${ctx.actorId}` : tx``}
       group by s.project_id, p.name, s.actor_id, a.name, s.client
       order by p.name, tokens desc`,
  )
  return c.json({ spend: rows })
})

/* ------------------------------------------------------------- AI budget */

/**
 * A project's monthly AI budget and what this month has spent against it,
 * by who spent it and by the tool that reported it.
 * Read by anybody on the project, as its spend is; `budget` null when it
 * has none, which is every project until somebody sets one.
 */
overview.get('/projects/:id/ai-budget', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('id')
  if (!z.uuid().safeParse(projectId).success) return c.json(missing, 404)
  const got = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [project] = await tx<{ id: string }[]>`select id from project where id = ${projectId} and deleted_at is null`
    if (!project) return null
    if (!allowIn(ctx, 'time.read', projectId)) return 'forbidden' as const
    const [b] = await tx<{ tokens: string | null; cost_usd: number | null; warned_month: string | null; reached_month: string | null }[]>`
      select tokens::text, cost_usd::float8 as cost_usd, warned_month::text, reached_month::text
      from project_ai_budget where project_id = ${projectId}`
    const [month] = await tx<{ month: string; from: Date }[]>`
      select ai_budget_month()::text as month, ai_budget_month()::timestamp at time zone 'UTC' as from`
    const since = month!.from
    const byActor = await tx<
      { actor_id: string; name: string; agent: boolean; connector_name: string | null; tokens: number; cost_usd: number | null }[]
    >`
      select s.actor_id, a.name, g.actor_id is not null as agent, cb.name as connector_name,
             sum(s.tokens)::float8 as tokens, sum(s.cost_usd)::float8 as cost_usd
      from task_spend s
      join actor a on a.id = s.actor_id
      left join agent g on g.actor_id = s.actor_id
      left join actor cb on cb.id = g.created_by
      where s.project_id = ${projectId} and s.deleted_at is null and s.created_at >= ${since}
      group by s.actor_id, a.name, g.actor_id, cb.name
      order by tokens desc, a.name`
    const byClient = await tx<{ client: string; tokens: number; cost_usd: number | null }[]>`
      select s.client, sum(s.tokens)::float8 as tokens, sum(s.cost_usd)::float8 as cost_usd
      from task_spend s
      where s.project_id = ${projectId} and s.deleted_at is null and s.created_at >= ${since}
      group by s.client
      order by tokens desc, s.client`
    const tokens = byActor.reduce((n, r) => n + r.tokens, 0)
    const cost = byActor.reduce((n, r) => n + (r.cost_usd ?? 0), 0)
    const limit = b ? { tokens: b.tokens === null ? null : Number(b.tokens), cost_usd: b.cost_usd } : null
    const used = limit ? Math.max(limit.tokens ? tokens / limit.tokens : 0, limit.cost_usd ? cost / limit.cost_usd : 0) : null
    return {
      budget: limit,
      month: month!.month.slice(0, 7),
      spent: { tokens, cost_usd: Math.round(cost * 1e6) / 1e6 },
      used,
      reached: used !== null && used >= 1,
      by_actor: byActor,
      by_client: byClient,
      can_change: allowIn(ctx, 'project.budget', projectId),
    }
  })
  if (got === null) return c.json(missing, 404)
  if (got === 'forbidden') return c.json(forbidden, 403)
  return c.json(got)
})

/**
 * Setting it, changing it, or taking it off with both null. Whoever runs
 * the project and the owner (`project.budget`), in person: never a token's,
 * so an agent cannot lift its own ceiling. A runner's queued runs on the
 * project are taken again as soon as the budget is raised past the month's
 * spend — the claim asks every time.
 */
overview.put('/projects/:id/ai-budget', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('id')
  if (!z.uuid().safeParse(projectId).success) return c.json(missing, 404)
  const body = z
    .object({
      tokens: z.int().min(1).max(Number.MAX_SAFE_INTEGER).nullable(),
      cost_usd: z.number().min(0.01).lt(1_000_000_000).nullable(),
    })
    .safeParse(await c.req.json().catch(() => null))
  if (!body.success)
    return c.json({ error: { code: 'invalid', message: 'Give tokens, dollars or both, or null to take the budget off.' } }, 400)
  const b = body.data
  const cost = b.cost_usd === null ? null : Math.round(b.cost_usd * 100) / 100
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [project] = await tx<{ id: string }[]>`select id from project where id = ${projectId} and deleted_at is null`
    if (!project) return 'missing' as const
    if (!allowIn(ctx, 'project.budget', projectId)) return 'forbidden' as const
    const [set] = await tx<{ ok: boolean }[]>`select ai_budget_set(${projectId}, ${b.tokens}, ${cost}) as ok`
    if (!set?.ok) return 'forbidden' as const
    await record(tx, ctx, 'project.ai_budget', {
      objectType: 'project',
      objectId: projectId,
      projectId,
      meta: { tokens: b.tokens, cost_usd: cost },
    })
    return 'ok' as const
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'forbidden') return c.json(forbidden, 403)
  return c.json({ ok: true })
})

/** Taking one back: your own, or anybody's with `time.any` — like an hour. */
overview.delete('/spend/:id', async (c) => {
  const ctx = c.get('ctx')
  /* Never through a token, like an hour's line. */
  if (ctx.viaMcp) return c.json(forbidden, 403)
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)

  const gone = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<{ project_id: string; actor_id: string }[]>`
      select project_id, actor_id from task_spend where id = ${id} and deleted_at is null`
    if (!row) return false
    if (!allowIn(ctx, row.actor_id === ctx.actorId ? 'time.own' : 'time.any', row.project_id)) return 'forbidden' as const
    await tx`update task_spend set deleted_at = now() where id = ${id}`
    return true
  })
  if (gone === 'forbidden') return c.json(forbidden, 403)
  return gone ? c.json({ ok: true }) : c.json(missing, 404)
})

/* ------------------------------------------------------------- templates */

/**
 * A template is a snapshot of a project, not a separate kind of thing.
 *
 * Making one from an existing project is the only version worth having: a
 * template built from nothing is a form, and nobody fills in a form to start.
 * Dates are stored as offsets from the start so they land relative to the new
 * project's start date rather than in the past.
 */
overview.post('/projects/:id/copy', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'project.create')) return c.json(forbidden, 403)

  const body = z
    .object({ name: z.string().min(1).max(200), starts_on: z.iso.date().optional() })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  /* A token copies a handful an hour: each copy is a whole project made in
     one request, and a loop through `copy_project` would otherwise fill the
     workspace's list of projects long before the per-minute ceiling noticed.
     A person in the app is not counted. */
  if (ctx.viaMcp && !(await spendOn(`copy:${ctx.tokenId ?? ctx.actorId}`, COPIES_A_TOKEN_AN_HOUR, 3600))) {
    c.header('retry-after', '3600')
    return c.json(
      {
        error: { code: 'rate_limited', message: `A connected tool can copy ${COPIES_A_TOKEN_AN_HOUR} projects an hour. Try again later.` },
      },
      429,
    )
  }

  const sourceId = c.req.param('id')
  const newId = uuidv7()

  const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [source] = await tx<
      {
        description: string | null
        tools: string[]
        calendar: boolean
        tool_order: string[] | null
        home: boolean
        several_assignees: boolean
        week_starts: number
        weekend: number[]
      }[]
    >`
      select description, tools, calendar, tool_order, home, several_assignees, week_starts, weekend from project where id = ${sourceId} and deleted_at is null`
    if (!source) return false

    /* Its switch for several people on a task comes with it: it is how the
       work is shaped, not a fact about the tasks. */
    await tx`
      insert into project (id, workspace_id, name, description, tools, calendar, tool_order, home, several_assignees, week_starts, weekend)
      values (${newId}, ${ctx.workspaceId}, ${body.data.name}, ${source.description},
              ${source.tools}::tool_kind[], ${source.calendar}, ${source.tool_order}::text[], ${source.home}, ${source.several_assignees},
              ${source.week_starts}, ${source.weekend}::smallint[])`
    await tx`
      insert into project_member (id, workspace_id, project_id, actor_id, added_by, rights)
      values (${uuidv7()}, ${ctx.workspaceId}, ${newId}, ${ctx.actorId}, ${ctx.actorId}, ${rightsOfItsMaker(ctx.role)})`
    /*
     * The source's labels, not the starting three: a copy brings the plan,
     * and the words its work is filed under are part of it. The trigger has
     * given the new project the defaults; the ones the source does not have
     * go, the ones it has are made.
     */
    await tx`
      update label set deleted_at = now(), updated_at = now()
      where project_id = ${newId} and deleted_at is null
        and name not in (select name from label where project_id = ${sourceId} and deleted_at is null)`
    await tx`
      insert into label (id, workspace_id, project_id, name, color)
      select gen_random_uuid(), ${ctx.workspaceId}, ${newId}, name, color
      from label where project_id = ${sourceId} and deleted_at is null
      on conflict (project_id, name) where deleted_at is null do nothing`
    await tx`
      insert into conversation (id, workspace_id, project_id, name)
      values (${uuidv7()}, ${ctx.workspaceId}, ${newId}, 'main')`

    /* The marks and the colours travel with the lists, and whether one
       starts narrowed: a copy of a board whose Done had a tick and whose
       Canceled sat folded arrived with five plain rings, all open. */
    const lists = await tx<
      {
        id: string
        name: string
        sort_key: string
        finishes: boolean
        icon: string
        color: string | null
        narrow: boolean
        intake: boolean
      }[]
    >`select id, name, sort_key, finishes, icon, color, narrow, intake from task_list
      where project_id = ${sourceId} and deleted_at is null order by sort_key`
    const listMap = new Map<string, string>()
    for (const l of lists) {
      const id = uuidv7()
      listMap.set(l.id, id)
      await tx`
        insert into task_list (id, workspace_id, project_id, author_id, name,
                               sort_key, finishes, icon, color, narrow, intake)
        values (${id}, ${ctx.workspaceId}, ${newId}, ${ctx.actorId}, ${l.name},
                ${l.sort_key}, ${l.finishes}, ${l.icon}, ${l.color}, ${l.narrow}, ${l.intake})`
    }
    /*
     * Where finished work lands in the copy: at the start, not in the list
     * that finishes.
     *
     * A template brings the shape of the work and not the state of it, and
     * the list is the state now — copying a task into the Done list would
     * mark it done on arrival, which is the one thing a template must not
     * do.
     */
    /* And not into Triage: a copy's work was the team's already. */
    const first = lists.find((l) => !l.finishes && !l.intake)
    const unfinished = (from: string | null) => {
      if (!from) return null
      const l = lists.find((x) => x.id === from)
      if (l?.finishes) return first ? (listMap.get(first.id) ?? null) : null
      return listMap.get(from) ?? null
    }

    /*
     * The tasks, in one statement.
     *
     * They were inserted one at a time, a round trip each inside the one
     * transaction, so copying a project of ten thousand tasks held a pooled
     * connection for minutes — and a handful of copies at once held the
     * pool. One `insert … select` does the same work in the database.
     *
     * Offsets, not dates: copying a plan that starts next month should not
     * produce a project whose every task is already late. And a part keeps
     * its parent, which the row-at-a-time copy forgot.
     */
    const start = body.data.starts_on ?? null
    const olds = lists.map((l) => l.id)
    const news = lists.map((l) => unfinished(l.id))
    const [copied] = await tx<{ n: number }[]>`
      with src as (
        select t.id as old_id, gen_random_uuid() as new_id, t.parent_id, t.list_id, t.title,
               t.sort_key, t.due_on
        from task t where t.project_id = ${sourceId} and t.deleted_at is null
      ),
      lists as (
        select * from unnest(${olds}::uuid[], ${news}::uuid[]) as m(old_id, new_id)
      ),
      first_due as (
        select min(due_on) as d from task
        where project_id = ${sourceId} and due_on is not null and deleted_at is null
      ),
      made as (
        insert into task (id, workspace_id, project_id, author_id, parent_id, list_id, title,
                          sort_key, due_on)
        select s.new_id, ${ctx.workspaceId}, ${newId}, ${ctx.actorId}, p.new_id, l.new_id, s.title,
               s.sort_key,
               case when ${start}::date is not null and s.due_on is not null
                    then ${start}::date + (s.due_on - (select d from first_due)) end
        from src s
        left join src p on p.old_id = s.parent_id
        left join lists l on l.old_id = s.list_id
        -- Parents first: the trigger that checks a part's parent sees only
        -- the rows already written, so a part that came before its task
        -- failed the whole copy.
        order by s.parent_id is not null
        returning 1
      )
      select count(*)::int as n from made`

    await record(tx, ctx, 'project.copy', {
      projectId: newId,
      meta: { from: sourceId, tasks: copied?.n ?? 0 },
    })
    return true
  })
  return made ? c.json({ id: newId }, 201) : c.json(missing, 404)
})

/* ------------------------------------------------- recurring check-ins */

/**
 * A recurring check-in is a post that arrives on a schedule.
 *
 * Not a fifth entity and not a separate feature: the schedule is a field, and
 * this endpoint is what a timer calls. Running it twice on the same day must
 * not produce two, so the guard is a query rather than a lock.
 */
overview.post('/checkins/run', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'workspace.billing')) return c.json(forbidden, 403)

  const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const due = await tx<{ id: string; project_id: string; title: string; body: unknown }[]>`
      select id, project_id, title, body from post
      where workspace_id = ${ctx.workspaceId} and schedule is not null
        and deleted_at is null
        /* Never somebody's draft, the asker's own included: copied, it
           would be published by a timer. */
        and audience = 'project'
        and not exists (
          select 1 from post copy
          where copy.workspace_id = post.workspace_id
            and copy.title = post.title
            and copy.schedule is null
            and copy.audience = 'project'
            and copy.created_at::date = current_date
        )`
    for (const p of due) {
      await tx`
        insert into post (id, workspace_id, project_id, author_id, title, body, published_at)
        values (${uuidv7()}, ${ctx.workspaceId}, ${p.project_id}, ${ctx.actorId},
                ${p.title}, ${tx.json(p.body as never)}, now())`
    }
    return due.length
  })
  return c.json({ created: made })
})
