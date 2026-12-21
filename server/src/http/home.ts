import { Hono } from 'hono'
import { addDays } from '@tracker/shared-schema'
import { withActor } from '../db.js'
import { allow, type AuthContext } from '../auth/context.js'
import { facedAs, faced } from '../storage.js'
import { isId } from '../plane.js'
import { missing } from './objects.js'
import { rangeOf } from './limits.js'
import { eventsOnDays } from './events.js'
import { thumbFor } from './files.js'

type Vars = { ctx: AuthContext }
export const home = new Hono<{ Variables: Vars }>()

/*
 * How much of each tool the home draws.
 * Each part is a handful of rows, never a count over a whole table: the
 * page is read every time the project is opened, on a project of ten
 * thousand tasks and a room of a million messages.
 */
export const HOME = { lists: 8, tasks: 5, messages: 5, files: 6, posts: 3, faces: 6, events: 20 } as const

/** How far back somebody's doing counts as lately, and how many lines are read to find them. */
const LATELY_DAYS = 30
const LATELY_LINES = 200

/**
 * A project's home in one read: its tools' latest, each as the tool itself
 * reads it, under the reader's own row-level security in one transaction.
 *
 * `from` and `to` are the days the small month covers in the reader's own
 * calendar, which only the reader knows; six weeks around today, in UTC,
 * when unsaid. The answer does not depend on whether the home is on: that
 * switch is how the project opens, not who may read what.
 */
home.get('/projects/:id/home', async (c) => {
  const ctx = c.get('ctx')
  const projectId = c.req.param('id')
  if (!isId(projectId)) return c.json(missing, 404)
  const today = new Date().toISOString().slice(0, 10)
  const asked = c.req.query('from') !== undefined || c.req.query('to') !== undefined
  const days = asked
    ? rangeOf(c.req.query('from'), c.req.query('to'), undefined)
    : { from: addDays(today, -7), to: addDays(today, 41), at: null }
  if (!days) return c.json({ error: { code: 'invalid' } }, 400)
  /* Who did what lately is what the feed says, so only to its readers. */
  const readsFeed = allow(ctx, 'activity.read')

  const answer = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    /* Not there, deleted, or not the reader's to see: not found. */
    const [p] = await tx<{ tools: string[]; calendar: boolean }[]>`
      select tools::text[] as tools, calendar from project where id = ${projectId} and deleted_at is null`
    if (!p) return null
    const has = (t: string) => p.tools.includes(t)

    /* The people who did something here lately, the latest first: the
       project's newest lines, off `activity_by_project`, and nothing about
       a room — a private room's goings-on are its members'. */
    const faces = readsFeed
      ? await tx<{ id: string; name: string; avatar_key: string | null }[]>`
          select a.id, a.name, a.avatar_key
          from (
            select e.actor_id, max(e.at) as at
            from (
              select actor_id, at from activity_event
              where project_id = ${projectId} and workspace_id = ${ctx.workspaceId}
                and at > now() - make_interval(days => ${LATELY_DAYS})
                and object_type is distinct from 'conversation'
              order by at desc
              limit ${LATELY_LINES}
            ) e
            group by e.actor_id
            order by max(e.at) desc
            limit ${HOME.faces}
          ) x
          join actor a on a.id = x.actor_id
          order by x.at desc`
      : []

    /* Tasks: its lists in their order with how many open tasks each
       holds, top-level as the list draws them, and the next open ones, the soonest due first and
       then the newest of the undated. Top-level only, as the list draws. */
    const tasks = has('tasks')
      ? {
          lists: await tx<{ id: string; name: string; icon: string | null; color: string | null; finishes: boolean; tasks: number }[]>`
            select l.id, l.name, l.icon, l.color, l.finishes,
                   (select count(*)::int from task t
                     where t.list_id = l.id and t.deleted_at is null
                       and t.completed_at is null and t.parent_id is null) as tasks
            from task_list l
            where l.project_id = ${projectId} and l.deleted_at is null
              /* Where work waits: a list that finishes its tasks would count none open. */
              and not l.finishes
            order by l.sort_key
            limit ${HOME.lists}`,
          next: await tx<
            { id: string; number: number | null; title: string; list_id: string | null; due_on: string | null; assignee_ids: string[] }[]
          >`
            select t.id, t.number, t.title, t.list_id, t.due_on::text as due_on, coalesce(t.assignee_ids, '{}') as assignee_ids
            from task t
            where t.project_id = ${projectId} and t.deleted_at is null
              and t.completed_at is null and t.parent_id is null
            order by t.due_on asc nulls last, t.created_at desc, t.id desc
            limit ${HOME.tasks}`,
        }
      : null

    /* Chat: the project's own room — the first made, the one it was made
       with — as the reader may see it, and its newest lines as the room
       draws them: a reply only when it was also said in the room, nothing
       deleted. Off `message_by_conversation`; the room is never counted. */
    let messages: { room: { id: string; name: string | null } | null; messages: Record<string, unknown>[] } | null = null
    if (has('messages')) {
      const [room] = await tx<{ id: string; name: string | null }[]>`
        select id, name from conversation
        where project_id = ${projectId} and deleted_at is null
        order by created_at, id
        limit 1`
      const said = room
        ? await tx<Record<string, unknown>[]>`
            select m.id,
                   case when m.said_as is null then m.author_id end as author_id,
                   coalesce(m.said_as, a.name) as author_name,
                   case when m.said_as is null then a.avatar_key end as author_avatar,
                   excerpt_of(m.body) as excerpt,
                   to_char(m.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as created_at
            from (
              select * from message
              where conversation_id = ${room.id} and deleted_at is null
                and (parent_id is null or also_in_room)
              order by created_at desc, id desc
              limit ${HOME.messages}
            ) m
            join actor a on a.id = m.author_id
            order by m.created_at desc, m.id desc`
        : []
      messages = { room: room ?? null, messages: said.map((m) => facedAs(m, 'author_avatar', 'author_avatar_url')) }
    }

    /* The Calendar: the days with open tasks due, where it has tasks, and
       the events on the month's days — the Calendar's own read. */
    const calendar = p.calendar
      ? {
          due: has('tasks')
            ? await tx<{ day: string; tasks: number }[]>`
                select t.due_on::text as day, count(*)::int as tasks from task t
                where t.project_id = ${projectId} and t.deleted_at is null and t.completed_at is null
                  and t.parent_id is null
                  and t.due_on between ${days.from}::date and ${days.to}::date
                group by t.due_on
                order by t.due_on`
            : [],
          events: await eventsOnDays(tx, ctx, projectId, days, HOME.events),
        }
      : null

    /* Files: the top level as its list starts it, folders first, then the
       pinned and the latest changed. The file's own policy decides what of
       it this reader may see — a private document is not here. */
    const files = has('files')
      ? await tx<Record<string, unknown>[]>`
          select f.id, f.number, f.name,
                 case when f.url is not null then 'link'
                      when f.storage_key is not null then 'upload'
                      when f.body is null then 'folder'
                      else 'document' end as kind,
                 f.content_type, f.mark_icon, f.mark_tint,
                 f.storage_key, f.display_key, f.size_bytes,
                 to_char(f.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as updated_at
          from file f
          where f.project_id = ${projectId} and f.deleted_at is null and f.folder_id is null
          order by (f.body is null and f.url is null and f.storage_key is null) desc,
                   f.pinned_at desc nulls last, f.updated_at desc, f.id desc
          limit ${HOME.files}`
      : null

    /* Announcements: the newest published, never a draft — its author's
       included, as the tool's list keeps them apart. */
    const posts = has('posts')
      ? await tx<Record<string, unknown>[]>`
          select p.id, p.number, p.title, excerpt_of(p.body) as excerpt,
                 p.author_id, a.name as author_name, a.avatar_key as author_avatar,
                 to_char(p.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as created_at
          from (
            select * from post
            where project_id = ${projectId} and deleted_at is null and audience = 'project'
            order by created_at desc, id desc
            limit ${HOME.posts}
          ) p
          join actor a on a.id = p.author_id
          order by p.created_at desc, p.id desc`
      : null

    return { faces, tasks, messages, calendar, files, posts }
  })
  if (!answer) return c.json(missing, 404)
  return c.json({
    from: days.from,
    to: days.to,
    faces: answer.faces.map((f) => faced(f)),
    tasks: answer.tasks,
    messages: answer.messages,
    calendar: answer.calendar,
    /* A picture is drawn as itself on the card, as the Files tab draws it:
       its copy for showing, signed for this reader. The keys do not leave. */
    files:
      answer.files?.map(({ storage_key, display_key, size_bytes, ...f }) => ({
        ...f,
        thumb_url: thumbFor({ storage_key, display_key, content_type: f.content_type, size_bytes }, ctx.actorId),
      })) ?? null,
    posts: answer.posts?.map((p) => facedAs(p, 'author_avatar', 'author_avatar_url')) ?? null,
  })
})
