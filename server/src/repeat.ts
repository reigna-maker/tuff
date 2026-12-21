import { v7 as uuidv7 } from 'uuid'
import { generateKeyBetween } from 'fractional-indexing'
import { Repeat, addDays, daysBetween, filled, following, nextDue } from '@tracker/shared-schema'
import { asWorker, withActor, type Tx } from './db.js'
import { contextOf, type AuthContext } from './auth/context.js'
import { todayFor } from './day.js'
import { record } from './http/activity.js'
import { LINES, doer, linkMentionedObjects, notify } from './notify.js'
import { keptOf, severalAllowed } from './oneAssignee.js'

/**
 * A task that repeats: the next one made when it is done, and taken back
 * when it is undone.
 *
 * Both run inside the transaction that finished or reopened the task, as
 * whoever did it, under the same policies as everything else they write.
 */

/** Today where this person is — the zone their account keeps (`day.ts`). */
export async function todayOf(tx: Tx, actorId: string): Promise<string> {
  const [r] = await tx<{ on: string }[]>`select ${todayFor(tx, actorId)}::text as on`
  return r!.on
}

/**
 * The rule as it is stored: checked, and whole — its missing parts read off
 * the due date it is saved beside, or today. Null takes it off.
 */
export async function ruleToStore(tx: Tx, ctx: AuthContext, rule: Repeat | null, due: string | null): Promise<Repeat | null> {
  if (!rule) return null
  return filled(rule, due ?? (await todayOf(tx, ctx.actorId)))
}

/** The task as it was before it was finished, and as it is now. */
export type Finished = {
  id: string
  project_id: string
  author_id: string
  number: number
  title: string
  body: unknown
  assignee_ids: string[]
  priority: string | null
  due_on: string | null
  /** The day it starts. */
  starts_on: string | null
  starts_at: string | null
  ends_at: string | null
  repeat: unknown
  /** Whether the next one opens on its date — "Open on its date" — and as whom. */
  repeat_on_date: boolean
  repeat_opens_by: string | null
  /** Where it stood before it was finished. */
  list_before: string | null
  key_before: string
  /** Where it stands now. */
  list_now: string | null
}

/**
 * The next one, made from a task that has just been finished.
 *
 * The plan, as a duplicate is (`duplicate.md`), with the date moved by the
 * rule and the rule handed on: title, description, list, the people still on
 * the project, labels, priority, its parts none of them done, and its
 * watchers. Its author is the author of the one before. Answers its id, or
 * null when the rule cannot be read.
 */
export async function makeNext(tx: Tx, ctx: AuthContext, t: Finished, opened?: { on: string }): Promise<string | null> {
  const parsed = Repeat.safeParse(t.repeat)
  if (!parsed.success) return null
  const rule = parsed.data
  const today = await todayOf(tx, ctx.actorId)
  /* Opened by its date, it is due on the date that came; made by a finish,
     on the rule's next date from the old one, never in the past. */
  const due = opened ? opened.on : nextDue(rule, t.due_on, today)
  /* And the one after it opens on the rule's next date from this one, not
     walked: a day the worker missed is made when it is back. */
  const onDate = t.repeat_on_date && rule.from !== 'done'
  const opensOn = onDate ? following(rule, due) : null
  const shift = (at: string | null) => {
    if (!at || !t.due_on) return null
    return new Date(new Date(at).getTime() + daysBetween(t.due_on, due) * 86_400_000).toISOString()
  }
  /* The start moves by the same number of days as the due date, counted
     from the day the rule counted from — today, for a task with no due
     date. */
  const startsOn = t.starts_on ? addDays(t.starts_on, daysBetween(t.due_on ?? today, due)) : null

  /* The list it was in before it was finished, unless that one finishes
     too; then the first open one. */
  const lists = await tx<{ id: string; finishes: boolean; intake: boolean }[]>`
    select id, finishes, intake from task_list
    where project_id = ${t.project_id} and deleted_at is null order by sort_key`
  const was = lists.find((l) => l.id === t.list_before)
  const into =
    (was && !was.finishes ? was : undefined) ??
    lists.find((l) => !l.finishes && !l.intake) ??
    lists.find((l) => !l.intake) ??
    lists[0] ??
    null

  /* In the slot the finished one left, when it left its list; under it,
     when it was finished where it stands; at the top of a list it was not
     in. */
  let key: string
  if (into && into.id === t.list_before && t.list_now !== t.list_before) {
    const [taken] = await tx<{ id: string }[]>`
      select id from task where project_id = ${t.project_id} and deleted_at is null and parent_id is null
        and list_id = ${into.id} and sort_key = ${t.key_before} limit 1`
    if (!taken) key = t.key_before
    else {
      const [below] = await tx<{ sort_key: string }[]>`
        select sort_key from task where project_id = ${t.project_id} and deleted_at is null and parent_id is null
          and list_id = ${into.id} and sort_key > ${t.key_before} order by sort_key limit 1`
      key = generateKeyBetween(t.key_before, below?.sort_key ?? null)
    }
  } else if (into && into.id === t.list_now) {
    const [below] = await tx<{ sort_key: string }[]>`
      select sort_key from task where project_id = ${t.project_id} and deleted_at is null and parent_id is null
        and list_id = ${into.id} and sort_key > ${t.key_before} order by sort_key limit 1`
    key = generateKeyBetween(t.key_before, below?.sort_key ?? null)
  } else {
    const [edge] = await tx<{ sort_key: string }[]>`
      select sort_key from task where project_id = ${t.project_id} and deleted_at is null and parent_id is null
        and list_id is not distinct from ${into?.id ?? null} order by sort_key limit 1`
    key = generateKeyBetween(null, edge?.sort_key ?? null)
  }

  const parts = await tx<
    { id: string; title: string; body: unknown; assignee_ids: string[]; priority: string | null; due_on: string | null }[]
  >`
    select id, title, body, assignee_ids, priority, due_on::text as due_on from task
    where parent_id = ${t.id} and deleted_at is null order by sort_key`

  /* Whoever is still on the project: somebody who has left is not given a
     task they could not open. */
  const everyone = [...new Set([...t.assignee_ids, ...parts.flatMap((p) => p.assignee_ids)])]
  const onProject = async (ids: string[]) => {
    if (!ids.length) return new Set<string>()
    const rows = await tx<{ actor_id: string }[]>`
      select m.actor_id from membership m
      where m.workspace_id = ${ctx.workspaceId} and m.actor_id = any(${ids}::uuid[])
        and m.deleted_at is null and m.joined_at is not null
        and (m.role = 'owner' or exists (
          select 1 from project_member pm
          where pm.project_id = ${t.project_id} and pm.actor_id = m.actor_id and pm.deleted_at is null))`
    return new Set(rows.map((r) => r.actor_id))
  }
  const stays = await onProject(everyone)
  /* And the first of them only, unless the project says several: the one
     finished may be from before the switch went off. */
  const several = await severalAllowed(tx, t.project_id)
  const keep = (ids: string[]) =>
    keptOf(
      ids.filter((a) => stays.has(a)),
      several,
    )

  const id = uuidv7()
  const listId = into?.id ?? null
  const write = async (
    newId: string,
    parent: string | null,
    sortKey: string,
    w: { title: string; body: unknown; assignee_ids: string[]; priority: string | null; due_on: string | null },
    extra: {
      starts_on?: string | null
      starts_at?: string | null
      ends_at?: string | null
      repeat?: Repeat | null
      on_date?: boolean
      opens_on?: string | null
      opens_by?: string | null
    },
  ) => {
    await tx`
      insert into task (id, workspace_id, project_id, author_id, parent_id, list_id,
                        title, body, assignee_ids, due_on, starts_on, priority, starts_at, ends_at, sort_key, repeat,
                        repeat_on_date, repeat_opens_by, repeat_opens_on)
      values (${newId}, ${ctx.workspaceId}, ${t.project_id}, ${ctx.actorId}, ${parent}, ${listId},
              ${w.title}, ${w.body ? tx.json(w.body as never) : null},
              ${keep(w.assignee_ids)}::uuid[], ${w.due_on}, ${extra.starts_on ?? null}, ${w.priority}::task_priority,
              ${extra.starts_at ?? null}, ${extra.ends_at ?? null}, ${sortKey},
              ${extra.repeat ? tx.json(extra.repeat as never) : null},
              ${extra.on_date ?? false}, ${extra.opens_by ?? null}, ${extra.opens_on ?? null})`
    if (w.body) await linkMentionedObjects(tx, ctx, { type: 'task', id: newId }, w.body)
  }
  /* The next keeps whoever was on the one finished, an agent that takes
     work from its connector alone included: the series was given to it
     before. The row's trigger lets exactly those through, read from this
     task (migration 341); whether the agent is woken is `notify`'s, below. */
  await tx`select set_config('app.series_of', ${t.id}, true)`
  await write(
    id,
    null,
    key,
    { ...t, due_on: due },
    {
      starts_on: startsOn,
      starts_at: shift(t.starts_at),
      ends_at: shift(t.ends_at),
      repeat: rule,
      on_date: onDate,
      opens_on: opensOn,
      opens_by: onDate ? t.repeat_opens_by : null,
    },
  )
  let at: string | null = null
  const made = new Map<string, string>([[t.id, id]])
  for (const p of parts) {
    at = generateKeyBetween(at, null)
    const partId = uuidv7()
    made.set(p.id, partId)
    /* A step's own date moves with its task's. */
    const partDue =
      p.due_on && t.due_on
        ? new Date(Date.parse(`${p.due_on}T00:00:00Z`) + daysBetween(t.due_on, due) * 86_400_000).toISOString().slice(0, 10)
        : p.due_on
    await write(partId, id, at, { ...p, due_on: partDue }, {})
  }
  await tx`select set_config('app.series_of', '', true)`
  /* Written as the finisher, as the policies ask, and then the series'
     author put back on: finishing somebody's weekly task does not make the
     rest of it the finisher's own. */
  if (t.author_id !== ctx.actorId) {
    await tx`update task set author_id = ${t.author_id} where id = ${id} or parent_id = ${id}`
  }

  const labels = await tx<{ task_id: string; label_id: string }[]>`
    select tl.task_id, tl.label_id from task_label tl join label l on l.id = tl.label_id
    where tl.task_id = any(${[...made.keys()]}::uuid[]) and l.deleted_at is null`
  if (labels.length) {
    await tx`
      insert into task_label ${tx(
        labels.map((l) => ({ id: uuidv7(), workspace_id: ctx.workspaceId, task_id: made.get(l.task_id)!, label_id: l.label_id })),
        'id',
        'workspace_id',
        'task_id',
        'label_id',
      )}
      on conflict (task_id, label_id) do nothing`
  }

  /* Who watched it watches the next one — through the definer, because a
     subscription is its owner's row. */
  const watching = await tx<{ actor_id: string }[]>`
    select * from subscribers(${ctx.workspaceId}, 'task'::object_kind, ${t.id})`
  const watchers = await onProject(watching.map((w) => w.actor_id))
  for (const a of watchers) {
    await tx`select follow_for(${ctx.workspaceId}, 'task'::object_kind, ${id}, ${a})`
  }

  /* An agent on it is given the next one as a person's assignment wakes it
     — `agent.assigned` by webhook, the note `my_mentions` reads — through
     the one path every assignment takes, so an agent can be a weekly job.
     Only the agents: people hear of
     the next one from its date's reminder, not from a note every Friday.
     The hand-off is whoever finished it: a person's is 0; an agent that
     finished its own is not woken by it (nobody is told of their own act,
     and an agent that finished and was woken at once would run through a
     daily series in a minute); one agent finishing another's is counted as
     any hand-off between agents. An agent that takes work from its
     connector alone is woken only by its connector's own finish. */
  /* Opened by its date, nobody is woken: a wake by the clock is a time on
     the repeat's, with the rights it asks (`agent-schedule.md`). */
  const agentsOn = opened ? [] : keep(t.assignee_ids)
  if (agentsOn.length) {
    const agents = await tx<{ actor_id: string }[]>`
      select actor_id from agent where actor_id = any(${agentsOn}::uuid[]) and deleted_at is null`
    if (agents.length) {
      const who = await doer(tx, ctx.actorId)
      await notify(tx, ctx, {
        objectType: 'task',
        objectId: id,
        assignees: agents.map((a) => a.actor_id),
        watchers: false,
        whatFor: { assigned: (l) => LINES(l).gaveYou(who(l)) },
      })
    }
  }

  /* The rule goes on with the next one; the finished one keeps the way
     back. One the date made from was not finished, so there is nothing to
     undo and no way back to keep. */
  await tx`update task set repeat = null, repeat_next_id = ${opened ? null : id} where id = ${t.id}`
  await record(tx, ctx, 'task.repeat', {
    projectId: t.project_id,
    objectType: 'task',
    objectId: id,
    meta: { from_task_id: t.id, from_number: t.number, due_on: due, ...(opened ? { on_date: true } : {}) },
  })
  return id
}

/**
 * Taking the next one back, when the one that made it is reopened or put
 * back: soft-deleted with its parts if it is still open and still there, and
 * its rule — as it is now — returned to the task it came from. A next one
 * finished or deleted meanwhile is left alone, and the reopened task is
 * ordinary work. Answers the id taken back, or null.
 */
export async function takeNextBack(tx: Tx, ctx: AuthContext, taskId: string): Promise<string | null> {
  const [from] = await tx<{ repeat_next_id: string | null }[]>`
    select repeat_next_id from task where id = ${taskId}`
  if (!from?.repeat_next_id) return null
  const [next] = await tx<
    {
      id: string
      project_id: string
      title: string
      repeat: unknown
      repeat_on_date: boolean
      repeat_opens_by: string | null
      due_on: string | null
      completed_at: string | null
      deleted_at: string | null
    }[]
  >`
    select id, project_id, title, repeat, repeat_on_date, repeat_opens_by, due_on::text as due_on, completed_at, deleted_at
    from task
    where id = ${from.repeat_next_id} for update`
  /* One that opens on its date, whose date has come, stays: the date would
     have made it anyway. */
  const dated = next?.repeat_on_date && next.due_on !== null && next.due_on <= (await todayOf(tx, ctx.actorId))
  if (!next || next.deleted_at || next.completed_at || dated) {
    await tx`update task set repeat_next_id = null where id = ${taskId}`
    return null
  }
  await tx`update task set deleted_at = now() where (id = ${next.id} or parent_id = ${next.id}) and deleted_at is null`
  await tx`
    update task set repeat = ${next.repeat ? tx.json(next.repeat as never) : null},
                    repeat_on_date = ${next.repeat_on_date}, repeat_opens_by = ${next.repeat_opens_by},
                    repeat_next_id = null
    where id = ${taskId}`
  await armOpening(tx, ctx, taskId)
  await record(tx, ctx, 'task.delete', {
    projectId: next.project_id,
    objectType: 'task',
    objectId: next.id,
    meta: { title: next.title, withdrawn: true },
  })
  return next.id
}

/**
 * The day the next one of a task opens on, written again after its rule,
 * its due date or its switch changed:
 * the rule's next date after the due date, walked on to today
 * when it is behind, so turning it on for a task three weeks late does not
 * open twenty days of copies. Today is the writer's; the worker compares
 * the day with that of whoever turned the switch on. Null when it opens nothing, which the row also
 * says for itself (migration 502).
 */
export async function armOpening(tx: Tx, ctx: AuthContext, taskId: string): Promise<void> {
  const [t] = await tx<{ repeat: unknown; repeat_on_date: boolean; due_on: string | null; opens_on: string | null }[]>`
    select repeat, repeat_on_date, due_on::text as due_on, repeat_opens_on::text as opens_on
    from task where id = ${taskId}`
  if (!t) return
  const rule = Repeat.safeParse(t.repeat)
  const on =
    t.repeat_on_date && t.due_on && rule.success && rule.data.from !== 'done'
      ? nextDue(rule.data, t.due_on, await todayOf(tx, ctx.actorId))
      : null
  if (on !== t.opens_on) await tx`update task set repeat_opens_on = ${on}::date where id = ${taskId}`
}

/** For the tests: an opening that fails as a database not answering would. Never set by the product. */
export const OPENING_FAULTS: { open: ((taskId: string) => boolean) | null } = { open: null }

type Opening = { id: string; workspace_id: string; project_id: string; opens_by: string; opens_on: string }

/**
 * The next ones whose date has come, each made once — the worker's, every
 * thirty seconds, beside the times of `schedule.ts` — `docs/specs/
 * recurring.md`, "Open on its date".
 *
 * Each is made as whoever turned the switch on, in a transaction of
 * theirs, under their policies: the open one read `for update`, as finishing reads it,
 * and made from only while it still carries the rule, the switch and the
 * day the pass was for. So a finish and the date never make two for one
 * date — whichever comes first takes the rule off, and the other finds
 * nothing. Somebody who has left, or who can no longer read the task,
 * makes nothing, and the day is emptied until somebody turns it on again. A
 * failure on the way is left for the next pass. Answers how many it made.
 */
export async function openOnDates(limit = 50): Promise<number> {
  const due = await asWorker(
    (tx) => tx<Opening[]>`select id, workspace_id, project_id, opens_by, opens_on::text as opens_on from task_openings_due(${limit})`,
  )
  let made = 0
  for (const d of due) {
    try {
      if (OPENING_FAULTS.open?.(d.id)) throw new Error('a fault the tests made')
      const ctx = await contextOf(d.opens_by, d.workspace_id)
      const out = !ctx
        ? 'gone'
        : await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
            const [t] = await tx<
              {
                author_id: string
                number: number
                title: string
                body: unknown
                assignee_ids: string[]
                priority: string | null
                due_on: string | null
                starts_on: string | null
                starts_at: string | null
                ends_at: string | null
                repeat: unknown
                list_id: string | null
                sort_key: string
              }[]
            >`
              select author_id, number, title, body, assignee_ids, priority, due_on::text as due_on, starts_on::text as starts_on,
                     starts_at, ends_at, repeat, list_id, sort_key
              from task
              where id = ${d.id} and deleted_at is null
              for update`
            /* Not to be seen by them any more: nobody to make it as. */
            if (!t) return 'gone' as const
            const [still] = await tx<{ ok: boolean }[]>`
              select true as ok from task
              where id = ${d.id} and completed_at is null and repeat is not null and repeat_on_date
                and repeat_at is null and repeat_opens_on = ${d.opens_on}::date and repeat_opens_by = ${d.opens_by}`
            if (!still) return 'moved' as const
            const id = await makeNext(
              tx,
              ctx,
              {
                id: d.id,
                project_id: d.project_id,
                ...t,
                repeat_on_date: true,
                repeat_opens_by: d.opens_by,
                list_before: t.list_id,
                key_before: t.sort_key,
                list_now: t.list_id,
              },
              { on: d.opens_on },
            )
            /* A rule nobody can read makes nothing, now or next pass. */
            return id ? ('made' as const) : ('gone' as const)
          })
      if (out === 'made') made++
      else if (out === 'gone') await asWorker((tx) => tx`select task_opening_pause(${d.id}, ${d.opens_on}::date)`)
    } catch (e) {
      console.error('worker: a repeating task could not open its next one; tried again next pass', d.id, e)
    }
  }
  return made
}
