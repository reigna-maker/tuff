import {
  Repeat,
  RepeatAt,
  SCHEDULE_GAP_MINUTES,
  nextRunAt,
  periodDays,
  wallOf,
  zoneKnown,
  type RepeatAtInput,
} from '@tracker/shared-schema'
import { asWorker, withActor, type Tx } from './db.js'
import { allowIn, contextOf, type AuthContext } from './auth/context.js'
import { zoneOf } from './day.js'
import { LINES, notify } from './notify.js'
import { notTaking, type NotTaken } from './intake.js'
import { publish } from './realtime.js'

/**
 * A time on a task's repeat, which wakes the agents on it by itself.
 *
 * Setting it is the person's, in the request that writes it: the zone
 * filled from their account, the next moment worked out, and every agent
 * on the task asked whether it takes work from them. When the moment
 * comes the worker wakes the agents as that person, through `notify`, the
 * one path every assignment takes — so whom an agent takes work from, the
 * chain, Duo and every cap stand as they do for a press.
 */

/** The time as it is stored: whole, its zone the setter's when not said. */
export async function scheduleToStore(tx: Tx, ctx: AuthContext, input: RepeatAtInput): Promise<RepeatAt> {
  let zone = input.zone
  if (!zone) {
    const [z] = await tx<{ zone: string }[]>`select ${zoneOf(tx, ctx.actorId)} as zone`
    zone = z?.zone && zoneKnown(z.zone) ? z.zone : 'UTC'
  }
  return RepeatAt.parse({ ...input, zone })
}

/** The next moment a whole rule and time name after now, or null when either cannot be read. */
export function nextRunOf(rule: unknown, at: unknown, after = Date.now(), last: string | null = null): Date | null {
  const r = Repeat.safeParse(rule)
  const a = RepeatAt.safeParse(at)
  if (!r.success || !a.success || r.data.from === 'done') return null
  return new Date(nextRunAt(r.data, a.data, after, last))
}

/**
 * The next moment that will really run: the next the rule and time name
 * after now, and never inside the fifteen-minute gap after the task's last
 * wake, which the worker would skip — so the next run a task says is the
 * one that happens. `last` as `nextRunOf`'s.
 */
export function nextRealRun(
  rule: unknown,
  at: unknown,
  ranAt: Date | string | null,
  now = Date.now(),
  last: string | null = null,
): Date | null {
  const gapEnds = ranAt ? new Date(ranAt).getTime() + SCHEDULE_GAP_MINUTES * 60_000 - 1 : 0
  return nextRunOf(rule, at, Math.max(now, gapEnds), last)
}

/** Tasks with a time, at most, for one agent and in one workspace — constants, not settings. */
export const SCHEDULED_PER_AGENT = 20
export const SCHEDULED_PER_WORKSPACE = 200

export type MaySchedule = 'ok' | 'forbidden' | 'by_person' | 'cap_agent' | 'cap_workspace' | { not_taken: NotTaken }

/**
 * Whether the time may be set — or the schedule changed — by this person
 * on a task with these people on it: `task.schedule`, in a session of
 * their own; every agent on it taking work from them; and room under the
 * caps (`task_schedule_room`, migration 377). Editing the task is the
 * endpoint's own question, asked before this. `taskId` is null for a task
 * being made, which is not counted against itself.
 */
export async function maySchedule(
  tx: Tx,
  ctx: AuthContext,
  projectId: string,
  assignees: readonly string[],
  taskId: string | null,
): Promise<MaySchedule> {
  /* Not a person in a session of their own — an agent, a token, a tool:
     refused by name, so an agent through MCP can say what to ask for. */
  if (ctx.agent || ctx.viaMcp || !ctx.sessionId) return 'by_person'
  if (!allowIn(ctx, 'task.schedule', projectId)) return 'forbidden'
  const [n] = await notTaking(tx, ctx, assignees)
  if (n) return { not_taken: n }
  const agents = await agentsAmong(tx, assignees)
  const [room] = await tx<{ room: string }[]>`select task_schedule_room(${taskId}, ${agents}::uuid[]) as room`
  if (room?.room === 'agent') return 'cap_agent'
  if (room?.room !== 'ok') return 'cap_workspace'
  return 'ok'
}

/** The refusal of a time sent by an agent, a token or a tool. */
export const BY_PERSON = {
  error: { code: 'schedule_by_person', message: 'A schedule’s time is set by a person, in Compound.' },
}

/** The refusals a cap answers with. */
const CAP_AGENT = { error: { code: 'schedule_cap', message: 'An agent can run at most 20 tasks at a time.' } }
const CAP_WORKSPACE = { error: { code: 'schedule_cap', message: 'A workspace can have at most 200 tasks that run at a time.' } }
export const capAnswer = (which: 'cap_agent' | 'cap_workspace') => (which === 'cap_agent' ? CAP_AGENT : CAP_WORKSPACE)

/**
 * Of the people a sync would put on a task, the agents new to it left out
 * when the task has a time: putting an agent on a scheduled task is a
 * change of its schedule, which is a person's in a session, never
 * GitHub's — so GitHub's change goes through without them rather than not
 * at all.
 */
export async function withoutNewAgentsIfTimed(tx: Tx, taskId: string, ids: string[]): Promise<string[]> {
  const [t] = await tx<{ timed: boolean; assignee_ids: string[] }[]>`
    select repeat_at is not null as timed, assignee_ids from task where id = ${taskId}`
  if (!t?.timed) return ids
  const fresh = new Set(
    await agentsAmong(
      tx,
      ids.filter((x) => !t.assignee_ids.includes(x)),
    ),
  )
  return ids.filter((x) => !fresh.has(x))
}

/** The agents among some actors, still connected. */
export async function agentsAmong(tx: Tx, ids: readonly string[]): Promise<string[]> {
  if (!ids.length) return []
  const rows = await tx<{ actor_id: string }[]>`
    select actor_id from agent where actor_id = any(${[...ids]}::uuid[]) and deleted_at is null`
  return rows.map((r) => r.actor_id)
}

/**
 * Wakes the agents on a task, as whoever `ctx` is: a note `assigned`, kind
 * `scheduled`, through `notify`, with the moment it was for, when its run
 * stops waiting and whether it was Run now said to the database for the
 * runs and deliveries it queues (`agent_hears`, migration 376). Answers how
 * many agents it addressed; `notify` and the rows decide who is told.
 */
export async function wakeAgents(
  tx: Tx,
  ctx: AuthContext,
  task: { id: string; assignee_ids: string[] },
  when: { for: Date; until: Date | null; now: boolean },
): Promise<number> {
  const agents = await agentsAmong(tx, task.assignee_ids)
  if (!agents.length) return 0
  await tx`select set_config('app.wake_scheduled', ${JSON.stringify({
    task: task.id,
    for: when.for.toISOString(),
    until: when.until?.toISOString() ?? null,
    now: when.now,
  })}, true)`
  await notify(tx, ctx, {
    objectType: 'task',
    objectId: task.id,
    assignees: agents,
    watchers: false,
    kind: 'scheduled',
    whatFor: { assigned: (l) => LINES(l).scheduledRun },
  })
  await tx`select set_config('app.wake_scheduled', '', true)`
  return agents.length
}

/**
 * When a run woken by Run now stops waiting: as a scheduled one's, but never
 * sooner than fifteen minutes or its wait, whichever is longer — the next
 * time may be moments away — and on a schedule that is paused with no wait,
 * a day rather than never.
 */
export function runNowUntil(at: unknown, now: Date, next: Date | null): Date {
  const a = RepeatAt.safeParse(at)
  const wait = a.success && a.data.wait ? a.data.wait * 60_000 : 0
  const floor = now.getTime() + Math.max(SCHEDULE_GAP_MINUTES * 60_000, wait)
  const until = waitUntil(at, now, next)?.getTime() ?? now.getTime() + 24 * 60 * 60_000
  return new Date(Math.max(until, floor))
}

/** When a run woken now stops waiting: its wait, or the next run, whichever is first. */
export function waitUntil(at: unknown, from: Date, next: Date | null): Date | null {
  const a = RepeatAt.safeParse(at)
  const wait = a.success && a.data.wait ? new Date(from.getTime() + a.data.wait * 60_000) : null
  if (wait && next) return wait < next ? wait : next
  return wait ?? next
}

/** Whether a task was woken too lately to be woken again. */
export const tooSoon = (ranAt: Date | string | null, now = Date.now()) =>
  ranAt !== null && now - new Date(ranAt).getTime() < SCHEDULE_GAP_MINUTES * 60_000

type Due = {
  id: string
  workspace_id: string
  project_id: string
  repeat: unknown
  repeat_at: unknown
  repeat_by: string | null
  run_at: Date
  ran_at: Date | null
  lease: Date
  /** The time a retry is for, and how many it has had (migration 378). */
  retry_for: Date | null
  tries: number
}

/** For the tests: a wake that fails as a database not answering would. Never set by the product. */
export const SCHEDULE_FAULTS: { wake: ((taskId: string) => boolean) | null } = { wake: null }

/** A failed wake is tried again after 1, 2, 4 … minutes, at most this many, and at most this many times. */
const RETRY_MOST_MINUTES = 30
export const RETRIES_MOST = 8

/**
 * The latest time the rule names at or before now, walking on from the one
 * the task was due at — what a late pass runs, if it is still inside its
 * wait — and the one after it. For a rule of every one period the walk
 * starts no further back than the task's wait, or one period and a few
 * days, so a task brought back after a year of hours is a few steps, not
 * nine thousand; a time found only from there is a real one of the rule's,
 * or none. A rule with an interval walks from the time it was due at, so
 * its phase holds, at most 2 000 steps.
 */
export function latestMissed(rule: unknown, at: unknown, runAt: Date, now: number): { at: Date; following: Date | null } | null {
  const a = RepeatAt.safeParse(at)
  const r = Repeat.safeParse(rule)
  if (!a.success || !r.success) return null
  const span = a.data.wait ? a.data.wait * 60_000 : (periodDays(r.data) + 4) * 86_400_000
  let t = runAt
  let real = true
  let last: string | null = wallOf(t.getTime(), a.data.zone).date
  /* Only a rule of every one period may start the walk from anywhere: one
     of every two weeks or three months counts its interval from a real
     date of its own, so it walks from the one it was due at — within the
     bound below — or it would find a Monday of the week it skips. */
  if ((r.data.interval ?? 1) === 1 && runAt.getTime() < now - span) {
    t = new Date(now - span)
    real = false
    last = null
  }
  for (let i = 0; i < 2000; i++) {
    const n = nextRunOf(rule, at, t.getTime(), last)
    if (!n || n.getTime() > now) return real ? { at: t, following: n } : null
    t = n
    real = true
    last = wallOf(t.getTime(), a.data.zone).date
  }
  return null
}

/**
 * The tasks whose time has come, each run once — the worker's, every
 * thirty seconds. The pass takes each task under a ten-minute lease, wakes
 * its agents as whoever set the time in one transaction with the mark of
 * the wake (`task_schedule_take`, which refuses a lease no longer the
 * task's and a wake inside the fifteen-minute gap), and then writes the
 * next moment, while the lease is still the task's — so a time changed
 * meanwhile keeps its own.
 *
 * Times missed while nothing ran are not made up: the latest of them runs,
 * once, if it is still inside its wait, and the task goes on from now. A
 * setter who has left the workspace or can no longer read the task wakes
 * nobody, and the schedule waits for somebody to set it again. A failure
 * on the way — the database not answering — is tried again after 1, 2,
 * 4 … minutes (at most 30), at most eight times and only inside its wait,
 * then left for the next time.
 */
export async function scheduleDue(limit = 50): Promise<number> {
  const due = await asWorker((tx) => tx<Due[]>`select * from task_schedules_due(${limit})`)
  let woke = 0
  for (const d of due) {
    const now = Date.now()
    /* The time it was for: a retry's own, or the one it was due at. */
    const runAt = new Date(d.retry_for ?? d.run_at)
    let next: Date | null = null
    let missed: { at: Date; following: Date | null } | null = null
    /* The next one after the time this pass is for, counted from its day so
       an interval keeps its phase — and, once it is known whether this pass
       woke the task, never inside the gap after its last wake. */
    let nextAfter = (_ranAt: Date | null): Date | null => null
    try {
      const a = RepeatAt.safeParse(d.repeat_at)
      missed = latestMissed(d.repeat, d.repeat_at, runAt, now)
      const from = missed?.at ?? runAt
      const day = a.success ? wallOf(from.getTime(), a.data.zone).date : null
      nextAfter = (ranAt) => nextRealRun(d.repeat, d.repeat_at, ranAt, Math.max(now, from.getTime()), day)
      next = nextAfter(d.ran_at)
    } catch (e) {
      console.error('worker: a schedule could not be read', d.id, e)
    }
    /* Inside its wait: the time it was for, plus its wait or until the
       time after it, whichever the task says. */
    const until = missed ? waitUntil(d.repeat_at, missed.at, missed.following) : null
    const inTime = missed !== null && (until === null || now < until.getTime())
    let paused = !d.repeat_by
    let again = false
    let wokeAt: Date | null = null
    if (next && inTime && d.repeat_by) {
      try {
        if (SCHEDULE_FAULTS.wake?.(d.id)) throw new Error('a fault the tests made')
        const ctx = await contextOf(d.repeat_by, d.workspace_id)
        /* Out of the workspace: nobody to give the work. */
        if (!ctx) paused = true
        else {
          const n = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
            /* As the setter, under their policies: a task they no longer
               read is one they no longer give anybody work on. */
            const [t] = await tx<{ id: string; assignee_ids: string[] }[]>`
              select id, assignee_ids from task where id = ${d.id} and deleted_at is null`
            if (!t) return null
            const [took] = await tx<{ ok: boolean }[]>`select task_schedule_take(${d.id}, ${d.lease}) as ok`
            if (!took?.ok) return 0
            wokeAt = new Date()
            return wakeAgents(tx, ctx, t, { for: missed!.at, until, now: false })
          })
          if (n === null) paused = true
          else woke += n
          /* Marked as woken now: the next one is outside the gap from here. */
          const marked = wokeAt as Date | null
          if (marked) next = nextAfter(marked)
        }
      } catch (e) {
        console.error('worker: a scheduled wake failed; it is tried again', d.id, e)
        again = true
      }
    }
    /* Tried again later, gently — 1, 2, 4 … minutes, at most thirty, at
       most eight times, and only while the time is inside its wait — with
       the time it is for kept beside it; past that, on to the next. */
    const tries = (d.tries ?? 0) + 1
    const retryAt = now + Math.min(2 ** (tries - 1), RETRY_MOST_MINUTES) * 60_000
    const retry = again && missed !== null && tries <= RETRIES_MOST && (until === null || retryAt < until.getTime())
    await asWorker((tx) =>
      retry
        ? tx`select task_schedule_retry(${d.id}, ${d.lease}, ${new Date(retryAt)}, ${missed!.at}, ${tries})`
        : tx`select task_schedule_next(${d.id}, ${d.lease}, ${paused ? null : next}, false)`,
    ).catch((e) => console.error('worker: a schedule could not be moved on', d.id, e))
    /* The task's screen says the next run: told, as a run is. */
    await publish(`project:${d.project_id}`, 'agent.run', { task_id: d.id }).catch(() => {})
  }
  return woke
}

/**
 * One pass of the worker's: the runs past their wait ended first, so the
 * time that follows them queues its own rather than meeting theirs.
 */
export async function schedulePass(): Promise<{ woke: number; missed: number }> {
  const missed = await missedRuns()
  const woke = await scheduleDue()
  return { woke, missed }
}

/** Scheduled runs past their wait, ended as `missed` and said on their tasks. */
export async function missedRuns(): Promise<number> {
  return asWorker(async (tx) => {
    const rows = await tx<{ id: string; agent_id: string; project_id: string | null; object_type: string; object_id: string }[]>`
      select * from agent_runs_missed()`
    for (const r of rows) {
      if (r.object_type === 'task' && r.project_id)
        await publish(`project:${r.project_id}`, 'agent.run', { run_id: r.id, task_id: r.object_id, agent_id: r.agent_id }, tx)
    }
    return rows.length
  })
}
