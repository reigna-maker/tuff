import { Hono } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { asAuthActor, withActor, type Tx } from '../db.js'
import { generateToken, hashToken } from '../auth/crypto.js'
import { allow, allowIn, type AuthContext } from '../auth/context.js'
import { origin } from '../publicUrl.js'
import { publish, subscribe } from '../realtime.js'
import { facedAs } from '../storage.js'
import { NO_SIDE, connectorOf, mayStopAgent, type Side, type WorkFrom } from '../intake.js'
import { agentGone } from '../presence.js'
import { aiBudgetCrossed } from '../notify.js'
import { record } from './activity.js'
import { fromHookOf, type FromHook } from '../hookTasks.js'
import { pageSize, timeCursor } from './limits.js'
import {
  AGENT_MODEL,
  AgentDeliveryMode,
  RUNNER_HELD_KINDS,
  RunnerCliName,
  SPEND_COST_MOST,
  SPEND_TOKENS_MOST,
  zoneOrNull,
} from '@tracker/shared-schema'

type Vars = { ctx: AuthContext }

/**
 * The runner and the run history and Stop
 * of.
 *
 * A small program on an agent's connector's machine signs in with the
 * agent's own token, says hello, takes the runs queued for it (`agent_hears`,
 * migration 343), starts Claude Code or Codex on each, and says what the run
 * did and how it ended, and says goodbye on its way out. The
 * `/api/runner/*` endpoints are that program's and nothing else's: an
 * agent's own token, for an agent reached by runner (`agent.run`) — a person, a person's token or session, and an
 * agent reached any other way are `403`; a run that is not this agent's is
 * `404`.
 *
 * The readers' side is the task's: its runs and their steps are read as the
 * thing they are about, under row-level security, and Stop is whoever may
 * give the agent work there.
 */
export const runner = new Hono<{ Variables: Vars }>()

const forbidden = { error: { code: 'forbidden' } }
const missing = { error: { code: 'not_found' } }

/**
 * How long a claim waits for a run before it answers `204` — 25 seconds, a
 * setting so a test can make it a tenth of one rather than wait on a clock.
 */
export const RUNNER = {
  wait: Number(process.env.RUNNER_CLAIM_WAIT_MS) || 25_000,
  poll: 5_000,
  /* How often a run's steps are said on its room, at most (`told`). */
  roomEvery: Number(process.env.RUNNER_ROOM_EVERY_MS) || 2_500,
}
/** The most steps a run keeps — a hooked session's too (`hooks.ts`). */
export const STEPS_KEPT = 2_000
/**
 * The most claims one agent holds open at once — a runner takes at most
 * eight runs at a time, and holds one claim for each it has room for.
 * Counted in this process, which is the only one answering the API
 * (the worker takes no
 * claims). Without it the token's rate limit let a hundred claims wait at
 * once, each asking the database every few seconds and all woken by one
 * run queued.
 */
export const CLAIMS_OPEN_MOST = 8
const claimsOpen = new Map<string, number>()

/** Cut by characters, never inside one. */
export const cut = (s: string, n: number) => {
  const chars = Array.from(s)
  return chars.length > n ? chars.slice(0, n).join('') : s
}

/**
 * Whether the one asking is the runner of an agent: an agent, through its
 * own token, reached by runner now. Asked of `can()`, fed whether the
 * database says it is reached by runner.
 */
async function isRunner(ctx: AuthContext): Promise<boolean> {
  return allow(ctx, 'agent.run', { runner: await reachedByRunner(ctx) })
}

/**
 * What the database says `can()`'s `runner` is for the one asking: an
 * agent, through its own token, reached by runner now. A read, nothing
 * written — `GET /api/me` asks it too, so its `can` carries `agent.run` for
 * a runner's token, which the Mac app checks a token against before it
 * keeps it.
 */
export async function reachedByRunner(ctx: AuthContext): Promise<boolean> {
  if (!ctx.agent || !ctx.viaMcp || ctx.sessionId) return false
  const [g] = await withActor(ctx.actorId, ctx.workspaceId, (tx) => tx<{ yes: boolean }[]>`select agent_is_runner(${ctx.actorId}) as yes`)
  return g?.yes === true
}

/**
 * When each run's steps were last said on its room, so they are said at
 * most every `RUNNER.roomEvery`: a working agent says steps about once a
 * second, and every client with the room open reads its open runs again
 * on the word. Steps held back are said once when the time is up, so the
 * room is never left on a step older than the last. A change of state —
 * taken, finished, stopped — is said by the row's own trigger, every
 * time, and is not held to this. Counted in this process, the only one
 * answering the API, as `claimsOpen` is; a run finished leaves it.
 */
type RoomWord = { conversation_id: string; agent_id: string; run_id: string }
const roomSaid = new Map<string, { at: number; later?: ReturnType<typeof setTimeout> }>()

/** Whether to say a run's steps on its room now; if not, they are said when the time is up. */
function sayInRoom(word: RoomWord): boolean {
  const now = Date.now()
  const last = roomSaid.get(word.run_id)
  if (!last || now - last.at >= RUNNER.roomEvery) {
    if (last?.later) clearTimeout(last.later)
    roomSaid.set(word.run_id, { at: now })
    return true
  }
  if (!last.later) {
    last.later = setTimeout(
      () => {
        roomSaid.set(word.run_id, { at: Date.now() })
        publish(`conversation:${word.conversation_id}`, 'agent.working', word).catch(() => {})
      },
      last.at + RUNNER.roomEvery - now,
    )
    last.later.unref?.()
  }
  return false
}

/** A run changed — taken, finished, stopped: said by its trigger, so steps held back are not said after it. */
function roomChanged(runId: string) {
  const last = roomSaid.get(runId)
  if (last?.later) clearTimeout(last.later)
  roomSaid.delete(runId)
}

/**
 * A run's state changed, or it said more: the open task hears it, as its
 * own changes. A room hears a change of state from the row's own trigger
 * (`agent_run_said_in_room`, migration 350); `steps` says the steps,
 * which change no row of the run, there too — at most every
 * `RUNNER.roomEvery` (`sayInRoom`).
 */
export async function told(
  tx: Tx,
  run: { id: string; project_id: string | null; object_type: string; object_id: string; agent_id: string },
  { steps = false }: { steps?: boolean } = {},
) {
  if (run.object_type === 'conversation') {
    if (!steps) return roomChanged(run.id)
    const word = { conversation_id: run.object_id, agent_id: run.agent_id, run_id: run.id }
    if (sayInRoom(word)) await publish(`conversation:${run.object_id}`, 'agent.working', word, tx)
    return
  }
  if (run.object_type !== 'task' || !run.project_id) return
  await publish(`project:${run.project_id}`, 'agent.run', { run_id: run.id, task_id: run.object_id, agent_id: run.agent_id }, tx)
}

/* ------------------------------------------------------------ the runner's */

/**
 * What a CLI has on the machine, by name.
 * Names, kinds and where they come from, never their
 * configuration: an entry with anything more is refused, and so is a list
 * past its count, rather than cut.
 */
const Named = z.string().trim().min(1).max(100)
const Said = z.string().trim().min(1).max(60)
const Skill = z.strictObject({ name: Named, source: Said })
const Server = z.strictObject({ name: Named, transport: Said, source: Said, ours: z.boolean() })
const Skills = z.partialRecord(RunnerCliName, z.array(Skill).max(200))
const Servers = z.partialRecord(RunnerCliName, z.array(Server).max(100))
/* The models a CLI offers on the machine, for the Model picker — an id its
   `--model` takes, as an agent's own model is held (`AGENT_MODEL`), and a
   name to show. Refused past its caps, as the lists above are. The name
   is drawn in a picker and the read-only Runtime line for everybody who
   reads the agent, so it is stricter than `Said`: no control character
   and no format one — a bidi override, a zero-width mark — which could
   make one model read as another. `Said` itself stays as it was, since a
   skill's or a server's source, said by older runners, is held to it. */
const ModelName = Said.refine((s) => !/[\p{Cc}\p{Cf}]/u.test(s))
const Model = z.strictObject({ id: z.string().max(100).regex(AGENT_MODEL), name: ModelName })

const Hello = z.object({
  machine: z.string().trim().min(1).max(100),
  version: z.string().trim().min(1).max(40),
  /* Absent from a runner from before them, and kept as they were then. */
  skills: Skills.optional(),
  mcp: Servers.optional(),
  clis: z
    .array(
      z.object({
        name: RunnerCliName,
        version: z.string().max(40).nullable(),
        path: z.string().max(500),
        outdated: z.boolean(),
        /* There and the system will not start it: said as
           installed but not starting, never as missing. Absent from a
           runner from before it. */
        broken: z.boolean().optional(),
        others: z.array(z.string().max(500)).max(10).default([]),
        /* Absent from a runner from before them, and for a CLI that offers no list. */
        models: z.array(Model).max(40).optional(),
        /* The CLI keeps a no-change mode the runner starts a trial in.
           Absent from a runner from before it,
           and for a CLI without one: no Try run. */
        trial: z.boolean().optional(),
      }),
    )
    .max(5),
  running: z.array(z.uuid()).max(20).default([]),
  /* The runs whose CLI takes a message while it works, now — "A message
     while it works". Absent from a runner from before it: none. */
  listening: z.array(z.uuid()).max(20).default([]),
  /* The messages handed to its runs that it gave the CLI since the last hello. */
  took: z.array(z.uuid()).max(50).default([]),
})

/** A message handed to a run under way, as the hello's answer carries it. */
type Handed = { id: string; run_id: string; by_name: string | null; text: string | null; path: string | null }

/**
 * The messages waiting for this agent's runs that take them: handed to a
 * run going and listening, neither given to the CLI yet nor sent back.
 * Read as the agent, under row-level security — a message it cannot read
 * is not handed, and goes back to the queue when the run ends. The text is
 * the message's words, at most 4 000 characters; the runner flattens it
 * and passes it as data.
 */
function waiting(tx: Tx, ctx: AuthContext) {
  return tx<Handed[]>`
    select h.id, h.run_id, coalesce(m.said_as, c.said_as, a.name) as by_name,
           left((select string_agg(x #>> '{}', '') from jsonb_path_query(coalesce(m.body, c.body), 'strict $.**.text') x), 4000) as text,
           case when m.id is not null then r.path || '/' || m.id else r.path end as path
    from agent_run_message h
    join agent_run r on r.id = h.run_id
    left join message m on m.id = h.message_id
    left join comment c on c.id = h.comment_id
    left join actor a on a.id = coalesce(m.author_id, c.author_id)
    where r.agent_id = ${ctx.actorId} and r.workspace_id = ${ctx.workspaceId}
      and r.state = 'running' and r.listening
      /* Only what was handed to the run going: a next run's messages are
         in its prompt, from the claim. */
      and h.mode = 'now'
      and h.taken_at is null and h.fell_back_at is null and h.removed_at is null
      and (m.id is not null or c.id is not null) and coalesce(m.deleted_at, c.deleted_at) is null
    order by h.handed_at, h.id
    limit 20`
}

/**
 * Every 30 seconds, and every five while a run is going: where it is, what
 * it found, what it is running. Answers the runs somebody asked to stop —
 * pressed Stop on one running, or one it says it runs that was ended here
 * (lost, or its agent's reach changed).
 */
runner.post('/runner/hello', async (c) => {
  const ctx = c.get('ctx')
  if (!(await isRunner(ctx))) return c.json(forbidden, 403)
  const body = Hello.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const b = body.data
  const site = origin(c)
  const { stop, messages, gitWithoutAsking } = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    await tx`
      insert into agent_runner (agent_id, workspace_id, machine, version, clis, skills, mcp, hello_at)
      values (${ctx.actorId}, ${ctx.workspaceId}, ${b.machine}, ${b.version}, ${tx.json(b.clis as never)},
              ${tx.json((b.skills ?? {}) as never)}, ${tx.json((b.mcp ?? {}) as never)}, now())
      on conflict (agent_id) do update
        set machine = excluded.machine, version = excluded.version, clis = excluded.clis, hello_at = now()`
    /* The lists, up to two hundred names each, are written only when they
       changed: a runner says them on every hello, every half minute, and
       they rarely do. Unsaid, what was said before stays. */
    if (b.skills !== undefined || b.mcp !== undefined) {
      const skills = b.skills === undefined ? null : tx.json(b.skills as never)
      const mcp = b.mcp === undefined ? null : tx.json(b.mcp as never)
      await tx`
        update agent_runner
        set skills = coalesce(${skills}::jsonb, skills), mcp = coalesce(${mcp}::jsonb, mcp)
        where agent_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId}
          and (skills is distinct from coalesce(${skills}::jsonb, skills)
               or mcp is distinct from coalesce(${mcp}::jsonb, mcp))`
    }
    /* What it gave the CLI, then which of its runs take a message now:
       only the running ones this runner says it runs — a second runner on
       the same token says its own, and neither turns the other's off — and
       only when that changed. */
    if (b.took.length) await tx`select agent_run_messages_took(${b.took}::uuid[])`
    await tx`
      update agent_run set listening = (id = any(${b.listening}::uuid[]))
      where agent_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId} and state = 'running'
        and id = any(${b.running}::uuid[])
        /* A trial takes no message while it works: one would be spent on a
           run that may answer nothing. */
        and not trial
        and listening is distinct from (id = any(${b.listening}::uuid[]))`
    /* A trial of its own still working where a real run of its own waits —
       one a wake left alone as it was being claimed or finished — gives way
       now, and is in the stop list below. */
    await tx`select agent_run_trials_give_way()`
    const stop = await tx<{ id: string }[]>`
      select id from agent_run
      where agent_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId}
        and ((state = 'running' and stop_asked_at is not null)
             or (id = any(${b.running}::uuid[]) and state <> 'running'))
      order by queued_at`
    /* The agent's switch as it is now: a run that started with it on is held again once it is off. */
    const [me] = await tx<{ on: boolean }[]>`
      select git_without_asking as on from agent where actor_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId} and deleted_at is null`
    return { stop, messages: await waiting(tx, ctx), gitWithoutAsking: me?.on === true }
  })
  return c.json({
    stop: stop.map((r) => r.id),
    git_without_asking: gitWithoutAsking,
    messages: messages.map((m) => ({
      id: m.id,
      run_id: m.run_id,
      by_name: m.by_name ?? '',
      text: m.text ?? '',
      link: m.path ? `${site}${m.path}` : null,
    })),
  })
})

/**
 * On the way out — Ctrl-C, or Stop running here in the Mac app: the runner
 * says it left, so its agent's page reads Not connected and its dot goes
 * grey now, rather than ninety seconds and five minutes after it went
 * quiet. A hello after it is on air again; a goodbye before any hello
 * writes nothing. Its own call does not count as the agent being here
 * (`authenticate`, `here: false`).
 */
runner.post('/runner/bye', async (c) => {
  const ctx = c.get('ctx')
  if (!(await isRunner(ctx))) return c.json(forbidden, 403)
  await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    await tx`update agent_runner set left_at = now()
             where agent_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId}`
    await agentGone(tx, ctx.actorId)
  })
  return c.json({ ok: true })
})

const Claim = z.object({
  machine: z.string().trim().min(1).max(100),
  /* The CLI the runner would start by its own settings, and its version.
     The run is the agent's CLI (`run.agent.cli`); this says only which
     version that is, when they are the same. */
  cli: RunnerCliName.optional(),
  cli_version: z.string().max(40).nullable().default(null),
  /* The CLIs this runner starts a trial in.
     A runner from before trials says none, and is never handed one. */
  trial: z.array(RunnerCliName).max(5).default([]),
})

type Taken = {
  id: string
  reason: 'assigned' | 'mentioned' | 'answered' | 'continue'
  object_type: 'task' | 'conversation' | 'post' | 'file'
  object_id: string
  project_id: string | null
  agent_id: string
  handle: string | null
  title: string | null
  path: string | null
  by_name: string | null
  session_id: string | null
  scheduled_for: string | null
  /* The zone its work is given in. */
  zone: string | null
  agent_cli: string
  agent_model: string | null
  agent_thinking: string | null
  /* What a person's approval opens for this run. */
  allowed: string[]
  /* Whether its switch lets it push, merge and delete branches without
     asking. Never on a trial. */
  git_without_asking: boolean
  /* Messages waiting for this run. */
  messages: { id: string; by_name: string | null; text: string | null; path: string | null; restart: boolean }[]
  /* The incoming webhook that made its task. */
  from_hook?: FromHook | null
  /* A trial, and the token its CLI holds. */
  trial: boolean
  trial_token?: string | null
}

/**
 * The oldest queued run of this agent whose thing has no run of it going,
 * taken in the same statement — `for update skip locked`, so two runners on
 * one token never take the same run. A run queued behind a running one on
 * the same thing waits until that one ends, and none is taken while as
 * many run as the agent's concurrency allows: the takes of one agent are
 * one at a time (an advisory lock), so two claims at once cannot both find
 * room for one. The run is the agent's
 * CLI, as its manager set it.
 */
async function take(ctx: AuthContext, b: z.infer<typeof Claim>): Promise<Taken | null> {
  const r = await takeRun(ctx, b)
  if (!r?.trial) return r
  /*
   * A trial's CLI holds a token of its own that only reads, keeps to the
   * task's project and dies with the run (`agent_run_trial_token`,
   * migration 475). Made on the sign-in connection, as every token is: a
   * definer that writes `api_token` is `tracker_auth`'s alone (308, 311).
   * After the claim's own transaction, which made the run `running` — the
   * function asks that of the run, for the agent asking. No token, no run:
   * it ends here rather than go out with the agent's own.
   */
  const token = generateToken('tok')
  const made = await asAuthActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ ok: boolean }[]>`select agent_run_trial_token(${r.id}, ${hashToken(token)}) as ok`,
  ).catch(() => [])
  if (made[0]?.ok === true) {
    r.trial_token = token
    return r
  }
  await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    await tx`
      update agent_run set state = 'failed', error_code = 'trial_no_token'
      where id = ${r.id} and state = 'running'`
    await told(tx, r)
  })
  return null
}

function takeRun(ctx: AuthContext, b: z.infer<typeof Claim>): Promise<Taken | null> {
  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtextextended(${`agent_claim:${ctx.actorId}`}, 0))`
    const [r] = await tx<Taken[]>`
      with me as (
        select g.cli, g.model, g.thinking, g.concurrency, g.git_without_asking from agent g
        where g.actor_id = ${ctx.actorId} and g.workspace_id = ${ctx.workspaceId} and g.deleted_at is null
      ),
      picked as (
        select q.id from agent_run q
        where q.agent_id = ${ctx.actorId} and q.workspace_id = ${ctx.workspaceId} and q.state = 'queued'
          /* A scheduled run past its wait is not taken, even before the
             worker ends it as missed. */
          and (q.expires_at is null or q.expires_at > now())
          /* Nor one on a project whose AI budget for the month is spent:
             it waits, and says why (held), until the month turns or the
             budget is raised. */
          and (q.project_id is null or not ai_budget_spent(q.project_id))
          /* A trial only to a runner that starts one in this CLI's
             no-change mode; any other leaves it to be skipped. */
          and (not q.trial or (select cli from me) = any(${b.trial}::text[]))
          and not exists (
            select 1 from agent_run x
            where x.agent_id = q.agent_id and x.object_id = q.object_id and x.state = 'running')
          and (select count(*) from agent_run x where x.agent_id = q.agent_id and x.state = 'running')
              < (select concurrency from me)
        order by q.queued_at, q.id
        limit 1
        for update of q skip locked
      ),
      taken as (
        update agent_run r
        set state = 'running', started_at = now(), machine = ${b.machine}, cli = (select cli from me),
            cli_version = case when (select cli from me) = ${b.cli ?? null}::text then ${b.cli_version}::text
                               else (select left(e->>'version', 40) from agent_runner p, jsonb_array_elements(p.clis) e
                                     where p.agent_id = r.agent_id and e->>'name' = (select cli from me) limit 1) end
        from picked
        where r.id = picked.id and r.state = 'queued'
        returning r.*
      )
      select t.id, t.reason, t.object_type::text as object_type, t.object_id, t.project_id, t.agent_id,
             t.handle, t.title, t.path, a.name as by_name, t.trial,
             ${tx.unsafe(at('t.scheduled_for'))} as scheduled_for,
             /* A scheduled run starts afresh: a weekly job read through every
                week before it would cost more each time and see less. */
             (select p.session_id from agent_run p
              where t.scheduled_for is null
                /* A trial starts afresh, and no run resumes a trial's. */
                and not t.trial and not p.trial
                and p.agent_id = t.agent_id and p.object_id = t.object_id and p.id <> t.id
                and p.state in ('done', 'failed', 'stopped') and p.session_id is not null
                /* A session resumes only in the CLI that made it. */
                and p.cli = (select cli from me)
              order by p.finished_at desc nulls last
              limit 1) as session_id,
             (select cli from me) as agent_cli, (select model from me) as agent_model, (select thinking from me) as agent_thinking,
             /* Its own row's switch, read as the run is taken — never
                another agent's. */
             coalesce((select git_without_asking from me), false) as git_without_asking,
             /* Where its work is from, for the clock its prompt says:
                a scheduled run's own zone, or
                the account's of whoever woke it, read as a colleague's
                card reads it (between joined members). */
             case when (t.scheduled_for is not null or t.trial) and t.object_type::text = 'task'
                  then (select k.repeat_at->>'zone' from task k where k.id = t.object_id)
                  else (select cc.timezone from colleague_card(t.by_id) cc) end as zone
      from taken t left join actor a on a.id = t.by_id`
    if (!r) return null
    /* A trial: no approval is spent on it, no message carried into it and
       no note of the agent's marked read — it changes nothing, its own
       record aside. Its token is made once this is committed (`take`). */
    if (r.trial) {
      r.allowed = []
      r.git_without_asking = false
      r.messages = []
      r.from_hook = r.object_type === 'task' ? await fromHookOf(tx, ctx.workspaceId, r.object_id) : null
      await told(tx, r)
      return r
    }
    /* What this run may do that the runner holds shut: the kinds a person
       approved on its task, each approval used by this run and no other,
       and those a standing approval holds in its project — read from the
       answered approvals alone, in the statement's own transaction, so two
       runs never take one press (`approvals_for_run`, migration 374). */
    const [held] = await tx<{ kinds: string[] | null }[]>`
      select approvals_for_run(${r.id}, ${[...RUNNER_HELD_KINDS]}::text[]) as kinds`
    r.allowed = (held?.kinds ?? []).filter((k) => (RUNNER_HELD_KINDS as readonly string[]).includes(k))
    /* The messages written while its last run on this worked, waiting for
       this one: people's words, which the runner puts in the prompt as data.
       Read as the agent, so one it cannot
       read is not carried; at most ten, oldest first. */
    r.messages = await tx<Taken['messages']>`
      select h.id, coalesce(m.said_as, c.said_as, a.name) as by_name,
             left((select string_agg(x #>> '{}', '') from jsonb_path_query(coalesce(m.body, c.body), 'strict $.**.text') x), 4000) as text,
             case when m.id is not null then ${r.path ?? ''}::text || '/' || m.id else ${r.path ?? ''}::text end as path,
             h.mode = 'restart' as restart
      from agent_run_message h
      left join message m on m.id = h.message_id
      left join comment c on c.id = h.comment_id
      left join actor a on a.id = coalesce(m.author_id, c.author_id)
      where h.run_id = ${r.id} and h.workspace_id = ${ctx.workspaceId} and h.mode in ('next', 'restart')
        and h.taken_at is null and h.removed_at is null and h.fell_back_at is null
        /* Still one it takes work from: a writer it stopped taking work
           from since is not carried into its prompt. */
        and agent_takes_from(${ctx.actorId}, h.by_id)
        and (m.id is not null or c.id is not null) and coalesce(m.deleted_at, c.deleted_at) is null
      order by h.handed_at, h.id
      limit 10`
    /* A task an incoming webhook made says so, and whom it is made for:
       its prompt reads it as a report, not that person's request. */
    r.from_hook = r.object_type === 'task' ? await fromHookOf(tx, ctx.workspaceId, r.object_id) : null
    /* Its notes about the thing are read: the runner reads the thread when
       it starts, and a mention after this is a new wake rather than the
       same one still unread (`already_named`). */
    await tx`
      update notification set read_at = now(), kept_unread = false
      where actor_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId}
        and object_type = ${r.object_type}::object_kind and object_id = ${r.object_id} and read_at is null`
    await told(tx, r)
    return r
  })
}

/**
 * Its own instructions, the project's first document for agents and its
 * skills, and its memory there, for the thing a run is about — read when the run is taken, by the
 * agent itself (`my_agent_brief`, migration 391). Each document with its
 * whole link; the runner keeps a link only on the server's own origin.
 */
async function briefOf(ctx: AuthContext, kind: string, objectId: string, site: string, trial = false) {
  type Doc = { id: string; name: string; about?: string | null; path: string }
  const [b] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) =>
      tx<
        {
          brief: {
            instructions: string | null
            for_agents: Doc | null
            agent_skills: Doc[]
            memory?: Doc | null
            may_remember?: boolean
          } | null
        }[]
      >`
        select my_agent_brief(${kind}, ${objectId}) as brief`,
  )
  const brief = b?.brief
  if (!brief) return { instructions: null, for_agents: null, agent_skills: [], memory: null, may_remember: false }
  return {
    instructions: brief.instructions,
    for_agents: brief.for_agents ? { id: brief.for_agents.id, name: brief.for_agents.name, link: `${site}${brief.for_agents.path}` } : null,
    agent_skills: brief.agent_skills.map((k) => ({ id: k.id, name: k.name, about: k.about ?? null, link: `${site}${k.path}` })),
    /* Its memory on the project, and whether it may add to it.
       Not through a token made read-only,
       which the agent's own flag does not say. */
    memory: brief.memory ? { id: brief.memory.id, name: brief.memory.name, link: `${site}${brief.memory.path}` } : null,
    may_remember: brief.may_remember === true && ctx.readOnly !== true && !trial,
  }
}

/**
 * A long poll: up to `RUNNER.wait`, answered the moment a run is queued for
 * this agent (`runner:<agent>` on the socket's channel, said by the trigger
 * that queued it) and asked again every few seconds besides, so a word
 * missed costs seconds, not the wait. `204` when nothing came; `429` with
 * `Retry-After` for a claim past the eight an agent may hold open.
 */
runner.post('/runner/claim', async (c) => {
  const ctx = c.get('ctx')
  if (!(await isRunner(ctx))) return c.json(forbidden, 403)
  const body = Claim.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  /* Eight open at once an agent; the ninth is told when to come back. */
  const open = claimsOpen.get(ctx.actorId) ?? 0
  if (open >= CLAIMS_OPEN_MOST) {
    return c.json(
      { error: { code: 'rate_limited', message: 'This agent’s runner is already waiting for work. Try again in a moment.' } },
      429,
      {
        'retry-after': String(Math.ceil(RUNNER.poll / 1000)),
      },
    )
  }
  claimsOpen.set(ctx.actorId, open + 1)
  /* And no more claims open than its concurrency leaves room for beside
     the runs it is running: held here,
     not left to the runner. Counted after this claim is, so two at once
     see each other. */
  const [room] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ concurrency: number; running: number }[]>`
      select g.concurrency,
             (select count(*) from agent_run r where r.agent_id = g.actor_id and r.state = 'running')::int as running
      from agent g where g.actor_id = ${ctx.actorId} and g.workspace_id = ${ctx.workspaceId} and g.deleted_at is null`,
  ).catch(() => [])
  if (!room || open + 1 + room.running > room.concurrency) {
    const left = (claimsOpen.get(ctx.actorId) ?? 1) - 1
    if (left > 0) claimsOpen.set(ctx.actorId, left)
    else claimsOpen.delete(ctx.actorId)
    return c.json(
      { error: { code: 'rate_limited', message: 'This agent is running as many tasks as it takes at once. Try again in a moment.' } },
      429,
      { 'retry-after': String(Math.ceil(RUNNER.poll / 1000)) },
    )
  }
  const site = origin(c)
  const signal = c.req.raw.signal
  const deadline = Date.now() + RUNNER.wait
  let poked = false
  let poke: () => void = () => {}
  let off: () => void = () => {}
  try {
    off = await subscribe(`runner:${ctx.actorId}`, () => {
      poked = true
      poke()
    })
    for (;;) {
      poked = false
      const r = await take(ctx, body.data)
      if (r) {
        const path = r.path ?? ''
        return c.json({
          run: {
            id: r.id,
            reason: r.reason,
            object_type: r.object_type,
            object_id: r.object_id,
            handle: r.handle,
            title: r.title ?? (r.object_type === 'conversation' ? 'Direct message' : ''),
            by_name: r.by_name ?? '',
            link: `${site}${path}`,
            path,
            session_id: r.session_id,
            scheduled_for: r.scheduled_for,
            /* The zone its work is given in, or null for UTC. */
            zone: zoneOrNull(r.zone),
            /* How to run it, as its manager set it: values the runner
               maps itself, never a flag. */
            agent: { cli: r.agent_cli, model: r.agent_model, thinking: r.agent_thinking },
            allowed: r.allowed,
            /* Its switch to push, merge and delete branches without
               asking: the runner starts the run as one allowed all three. */
            git_without_asking: r.git_without_asking === true && !r.trial,
            /* The incoming webhook that made its task, or null. */
            from_hook: r.from_hook ?? null,
            /* A trial, and the token its CLI holds instead of the agent's.
               On a trial alone. */
            ...(r.trial ? { trial: true, trial_token: r.trial_token } : {}),
            /* Messages waiting for it. */
            messages: r.messages.map((m) => ({
              id: m.id,
              by_name: m.by_name ?? '',
              text: m.text ?? '',
              link: m.path ? `${site}${m.path}` : null,
              restart: m.restart,
            })),
            /* What it is told to read. */
            ...(await briefOf(ctx, r.object_type, r.object_id, site, r.trial)),
          },
        })
      }
      const left = deadline - Date.now()
      if (left <= 0 || signal?.aborted) return c.body(null, 204)
      if (poked) continue
      await new Promise<void>((resolve) => {
        const t = setTimeout(done, Math.min(left, RUNNER.poll))
        function done() {
          clearTimeout(t)
          signal?.removeEventListener('abort', done)
          poke = () => {}
          resolve()
        }
        poke = done
        signal?.addEventListener('abort', done, { once: true })
      })
    }
  } finally {
    off()
    const left = (claimsOpen.get(ctx.actorId) ?? 1) - 1
    if (left > 0) claimsOpen.set(ctx.actorId, left)
    else claimsOpen.delete(ctx.actorId)
  }
})

/**
 * A step as a runner sends it, and a hooked session the same.
 */
export const StepIn = z.object({
  seq: z.int().min(0).max(2_147_483_647),
  kind: z.enum(['thought', 'tool', 'text', 'error']),
  /* Refused well past what is kept, so a megabyte is never cut by
     characters: four times the title's 200, four times the detail's
     4 096. */
  title: z.string().max(800),
  detail: z.string().max(16_384).nullish(),
  at: z.iso.datetime({ offset: true }).optional(),
  /* What a tool step did, when the runner can tell.
     Refused well past what is kept, as the title is; a path is kept
     only when it is relative and short enough to be whole. */
  tool: z.string().max(400).nullish(),
  act: z.enum(['command', 'edit', 'read']).nullish(),
  path: z.string().max(1_200).nullish(),
})
const Steps = z.object({ steps: z.array(StepIn).min(1).max(50) })

/** A step as it is kept: title and detail cut, the tool's name trimmed and cut, the path relative or nothing. */
export function keptStep(s: z.infer<typeof StepIn>) {
  return {
    seq: s.seq,
    kind: s.kind,
    title: cut(s.title, 200),
    detail: s.detail ? cut(s.detail, 4096) : null,
    at: s.at ? new Date(s.at).toISOString() : null,
    tool: s.tool?.trim() ? cut(s.tool.trim(), 100) : null,
    act: s.act ?? null,
    path: relativePath(s.path),
  }
}

/**
 * A step's file, as a reader may be shown it: relative to the run's working
 * folder, with forward slashes, whole — or nothing. Absolute, home-relative,
 * on a drive, climbing out with `..`, carrying a control character, or past
 * 300 characters (cut, it would name another file): dropped, the step kept.
 * Where a file is on the machine is the machine's.
 */
export function relativePath(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null
  const p = raw
    .trim()
    .replace(/\\/g, '/')
    .replace(/^(\.\/)+/, '')
  if (!p || p.length > 300) return null
  if (/^[/~]/.test(p) || /^[A-Za-z]:/.test(p) || /(^|\/)\.\.(\/|$)/.test(p)) return null
  if (/[\u0000-\u001f\u007f-\u009f]/.test(p)) return null
  return p
}

/** A run of this agent, as its runner asks about it: `404` for any other. */
async function ownRun(tx: Tx, ctx: AuthContext, id: string) {
  if (!z.uuid().safeParse(id).success) return null
  const [r] = await tx<
    {
      id: string
      state: string
      stop_asked: boolean
      project_id: string | null
      object_type: string
      object_id: string
      agent_id: string
      cli: string | null
      trial: boolean
    }[]
  >`
    select id, state, stop_asked_at is not null as stop_asked, project_id, object_type::text as object_type,
           object_id, agent_id, cli, trial
    from agent_run where id = ${id} and agent_id = ${ctx.actorId} and workspace_id = ${ctx.workspaceId}
      /* A run its hooks said is the server's to open and close, never a
         runner's. */
      and via = 'runner'
    for update`
  return r ?? null
}

/**
 * What a run did since the last call, in order, at most fifty — accepted for
 * a run of this agent that is running (`409` otherwise). A `seq` it already
 * has is ignored, so a call sent again adds nothing. Titles are cut to 200
 * characters and details to 4 096 — refused past 800 and 16 384; a step is
 * dated no earlier than its run was taken and no later than now, so none
 * is backdated past the thirty days' clear-out; a run keeps its last 2 000
 * steps.
 */
runner.post('/runner/runs/:id/steps', async (c) => {
  const ctx = c.get('ctx')
  if (!(await isRunner(ctx))) return c.json(forbidden, 403)
  const body = Steps.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const steps = body.data.steps.map(keptStep)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const run = await ownRun(tx, ctx, c.req.param('id'))
    if (!run) return 'missing' as const
    if (run.state !== 'running') return 'finished' as const
    await tx`
      insert into agent_run_step (run_id, workspace_id, seq, kind, title, detail, at, tool, act, path)
      select ${run.id}, ${ctx.workspaceId}, x.seq, x.kind, x.title, x.detail,
             greatest(r.started_at, least(coalesce(x.at, now()), now())), x.tool, x.act, x.path
      from jsonb_to_recordset(${tx.json(steps as never)})
        as x(seq int, kind text, title text, detail text, at timestamptz, tool text, act text, path text)
      join agent_run r on r.id = ${run.id}
      on conflict (run_id, seq) do nothing`
    await tx`
      delete from agent_run_step
      where run_id = ${run.id} and seq < (
        select s.seq from agent_run_step s where s.run_id = ${run.id} order by s.seq desc offset ${STEPS_KEPT - 1} limit 1)`
    await told(tx, run, { steps: true })
    return { stop: run.stop_asked }
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'finished') return c.json({ error: { code: 'conflict', message: 'This run is not running.' } }, 409)
  return c.json({ ok: true, stop: done.stop })
})

const Count = z.int().min(0).max(Number.MAX_SAFE_INTEGER)
const Finish = z.object({
  outcome: z.enum(['done', 'failed', 'stopped']),
  session_id: z.string().trim().min(1).max(200).nullish(),
  error_code: z.string().trim().min(1).max(60).nullish(),
  model: z.string().trim().min(1).max(80).nullish(),
  tokens: z.object({ input: Count, output: Count, cache_read: Count.nullish(), cache_write: Count.nullish() }).nullish(),
  cost_usd: z.number().min(0).lt(100_000_000).nullish(),
  /* Messages handed to the run that it gave the CLI and no hello has said yet. */
  took: z.array(z.uuid()).max(50).optional(),
  /* A trial's last words: what it would have done.
     Refused well past what is kept, so it is never cut character by
     character from a megabyte; kept only for a trial. */
  answer: z.string().max(32_768).nullish(),
})

/** The most of a trial's answer kept: 8 000 characters. */
export const ANSWER_KEPT = 8_000

/*
 * What a trial's answer may not carry: control characters but line breaks
 * and tabs; every invisible format character (`\p{Cf}`: zero-width ones,
 * direction marks and overrides, the soft hyphen, the byte-order mark);
 * the tag characters, which spell hidden words; and the variation
 * selectors. An emoji stays, drawn without its selector; the zero-width
 * joiner stays always (`keptJoiner`), so a joined emoji is not split —
 * harmless with everything else around it gone.
 */
const HIDDEN = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u2028\u2029\p{Cf}\u{e0000}-\u{e007f}\ufe00-\ufe0f\u{e0100}-\u{e01ef}]/gu
const keptJoiner = (c: string) => (c === '\u200d' ? c : '')

export function keptAnswer(s: string | null | undefined): string | null {
  if (typeof s !== 'string') return null
  const clean = s.replace(/\r\n?/g, '\n').replace(HIDDEN, keptJoiner).trim()
  return clean ? [...clean].slice(0, ANSWER_KEPT).join('').trim() : null
}

/**
 * A run's spend line on its task — keyed by the run, so it is said again
 * rather than added again — as its own client would have sent it, under
 * the right that writes it (`spend.record`); an agent taken off the
 * project since is written none. A runner's finish writes it once; a
 * hooked run's, each time its hook says what a turn spent, with the run's
 * sums so far.
 */
export async function spendLine(
  tx: Tx,
  ctx: AuthContext,
  run: { id: string; object_type: string; project_id: string | null; object_id: string; cli: string | null },
  said: {
    model: string | null
    tokens: { input: number; output: number; cache_read?: number | null | undefined; cache_write?: number | null | undefined } | null
    cost: number | null
  },
) {
  const all = said.tokens ? said.tokens.input + said.tokens.output + (said.tokens.cache_read ?? 0) + (said.tokens.cache_write ?? 0) : 0
  /* No more than one line may say, as a client's report: what the run
     says beyond it is still on the run, not in the spend. */
  const tokens = Math.min(all, SPEND_TOKENS_MOST)
  const lineCost = said.cost == null ? null : Math.min(said.cost, SPEND_COST_MOST)
  if (run.object_type !== 'task' || !run.project_id || (tokens <= 0 && (lineCost ?? 0) <= 0)) return
  if (!allowIn(ctx, 'spend.record', run.project_id)) return
  const client = CLIENT[(run.cli ?? 'claude') as RunnerCliName] ?? CLIENT.claude
  await tx
    .savepoint(
      (sp) => sp`
      insert into task_spend (id, workspace_id, project_id, task_id, actor_id, client, model, tokens, cost_usd, run_id)
      select ${uuidv7()}, ${ctx.workspaceId}, t.project_id, t.id, ${ctx.actorId}, ${client}, ${said.model},
             ${tokens}, ${lineCost}, ${run.id}
      from task t where t.id = ${run.object_id} and t.deleted_at is null
      on conflict (run_id) where run_id is not null and deleted_at is null
      do update set tokens = excluded.tokens, cost_usd = excluded.cost_usd, model = excluded.model`,
    )
    /* A line refused does not fail the run's finish, and is said in the
       log rather than lost: the run, and the database's reason. */
    .catch((e: unknown) => {
      const why = e instanceof Error ? ((e as { code?: string }).code ?? '') + ' ' + e.message : String(e)
      console.error(`[spend] the line of run ${run.id} was refused: ${why.slice(0, 300)}`)
    })
  /* And whether it crossed the project's AI budget. */
  const projectId = run.project_id
  await tx.savepoint((sp) => aiBudgetCrossed(sp, ctx, projectId)).catch(() => {})
}

/** What a spend line calls the CLI. */
const CLIENT: Record<RunnerCliName, string> = {
  claude: 'Claude Code',
  codex: 'Codex',
  agy: 'Antigravity',
  gemini: 'Gemini CLI',
  grok: 'Grok Build',
  cursor: 'Cursor',
  opencode: 'OpenCode',
}

/**
 * How a run ended — once: a finished run is `409`. Tokens and cost also
 * become a spend line on its task, keyed by the
 * run — its own `run_id` — so "AI spend" and the agent's week count each run
 * once. Not by the CLI's session: a run that resumes the last one keeps its
 * session id and reports only its own spend, so a line by session was
 * overwritten by every run after it, and a task's spend was its last run's.
 * Nor by a `session` of `run:<id>`, as it was: that is the column a
 * client's report is keyed by, and an agent reporting under its run's
 * session replaced the line its runner measured (migration 402). A run's
 * line has no session, so no report can land on it.
 */
runner.post('/runner/runs/:id/finish', async (c) => {
  const ctx = c.get('ctx')
  if (!(await isRunner(ctx))) return c.json(forbidden, 403)
  const body = Finish.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const b = body.data
  const cost = b.cost_usd == null ? null : Math.round(b.cost_usd * 1e6) / 1e6
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const run = await ownRun(tx, ctx, c.req.param('id'))
    if (!run) return 'missing' as const
    if (run.state !== 'running') return 'finished' as const
    /* What the CLI had, said before the run ends: what it never had goes
       back to the queue as the state changes (`agent_run_messages_fall_back`). */
    if (b.took?.length) await tx`select agent_run_messages_took(${b.took}::uuid[])`
    /* What a trial would have done: its last message, kept on a trial alone,
       in the same write — a finished run is not changed after. */
    const answer = run.trial ? keptAnswer(b.answer) : null
    await tx`
      update agent_run set
        state = ${b.outcome}, finished_at = now(), answer = ${answer},
        session_id = ${b.session_id ?? null}, error_code = ${b.error_code ?? null}, model = ${b.model ?? null},
        tokens_input = ${b.tokens?.input ?? null}, tokens_output = ${b.tokens?.output ?? null},
        tokens_cache_read = ${b.tokens?.cache_read ?? null}, tokens_cache_write = ${b.tokens?.cache_write ?? null},
        cost_usd = ${cost}
      where id = ${run.id}`
    await spendLine(tx, ctx, run, { model: b.model ?? null, tokens: b.tokens ?? null, cost })
    await told(tx, run)
    return 'ok' as const
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'finished') return c.json({ error: { code: 'conflict', message: 'This run has finished.' } }, 409)
  return c.json({ ok: true })
})

/* ------------------------------------------------------------ the readers' */

type Row = {
  id: string
  agent_id: string
  agent_name: string
  agent_avatar: string | null
  object_type: string
  object_id: string
  project_id: string | null
  handle: string | null
  title: string | null
  reason: string
  /** `runner`, or `hooks` for a run its agent's CLI hooks said — migration 451. */
  via: string
  /** `passed` or `unblocked`, when the note that queued it said more than `reason` — migration 440. */
  why: string | null
  by_name: string | null
  scheduled_for: string | null
  run_now: boolean
  state: string
  queued_at: string
  started_at: string | null
  finished_at: string | null
  machine: string | null
  cli: string | null
  cli_version: string | null
  session_id: string | null
  model: string | null
  tokens_input: string | null
  tokens_output: string | null
  tokens_cache_read: string | null
  tokens_cache_write: string | null
  cost_usd: number | null
  error_code: string | null
  stopped_by_name: string | null
  stop_asked: boolean
  /* Queued and not taken, and why: `budget`. */
  held: string | null
  place: number | null
  takes_work_from: WorkFrom | null
  created_by: string | null
  step: { seq: number; kind: string; title: string; at: string } | null
  steps_count: number
  /** In a room: the message that woke it, and the thread it is in. */
  woke: { id: string; parent_id: string | null } | null
  /** In a room: the last message handed to it while it works and not answered yet. */
  handed: { message_id: string; thread_id: string | null; taken: boolean } | null
  /** Its CLI takes a message now. */
  listening: boolean
  /** A pause it ended, while the pause stands: who and when — migration 455. */
  paused: { by_name: string | null; at: string } | null
  /** A trial, and what it would have done — migration 475. */
  trial: boolean
  answer: string | null
}

/** A moment as the cursors write it, to the microsecond. */
const at = (col: string) => `to_char(${col} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`

/** The runs, read as the reader under row-level security, newest first. */
type Which =
  | { task: string }
  | { agent: string; workspace: string }
  | { run: string }
  | { conversation: string; workspace: string; open: boolean }
function runRows(tx: Tx, which: Which, cursor: { at: string; id: string | null } | null, limit: number) {
  const where =
    'task' in which
      ? tx`r.object_id = ${which.task} and r.object_type = 'task'`
      : 'agent' in which
        ? tx`r.agent_id = ${which.agent} and r.workspace_id = ${which.workspace}`
        : 'conversation' in which
          ? tx`r.object_id = ${which.conversation} and r.object_type = 'conversation' and r.workspace_id = ${which.workspace}
               ${which.open ? tx`and r.state in ('queued', 'running')` : tx``}`
          : tx`r.id = ${which.run}`
  return tx<Row[]>`
    select r.id, r.agent_id, ga.name as agent_name, ga.avatar_key as agent_avatar,
           r.object_type::text as object_type, r.object_id, r.project_id, r.handle, r.title, r.reason, r.via, r.why,
           b.name as by_name, r.state,
           ${tx.unsafe(at('r.scheduled_for'))} as scheduled_for, r.run_now,
           ${tx.unsafe(at('r.queued_at'))} as queued_at, ${tx.unsafe(at('r.started_at'))} as started_at,
           ${tx.unsafe(at('r.finished_at'))} as finished_at,
           r.machine, r.cli, r.cli_version, r.session_id, r.model, r.trial, r.answer,
           r.tokens_input::text, r.tokens_output::text, r.tokens_cache_read::text, r.tokens_cache_write::text,
           r.cost_usd::float8 as cost_usd, r.error_code, sb.name as stopped_by_name,
           r.stop_asked_at is not null as stop_asked,
           r.state = 'running' and r.listening as listening,
           case when r.state = 'queued' and r.project_id is not null and ai_budget_spent(r.project_id)
                then 'budget' end as held,
           g.takes_work_from, g.created_by,
           /* Waiting behind as many runs as its agent may run at once: its
              place in line — a count over the agent's queue, never what is
              in it (agent_run_place, migration 383). */
           case when r.state = 'queued' then agent_run_place(r.id) end as place,
           (select json_build_object('seq', s.seq, 'kind', s.kind, 'title', s.title, 'at', ${tx.unsafe(at('s.at'))})
            from agent_run_step s where s.run_id = r.id order by s.seq desc limit 1) as step,
           /* Counted once for the run rather than its policy asked again
              for every step — 0.8 ms a step for a room's run
              (agent_run_steps_count, migration 452). */
           coalesce(agent_run_steps_count(r.id), 0) as steps_count,
           /* A pause it ended, while it stands.
              Read as the task is (apa_read, migration 455). */
           (select json_build_object('by_name', pb.name, 'at', ${tx.unsafe(at('p.paused_at'))})
            from agent_pause p left join actor pb on pb.id = p.paused_by
            where p.run_id = r.id and p.workspace_id = r.workspace_id) as paused,
           /* In a room, the message that woke it — as the wake of a
              webhook's finds it (agent_was_woken, migration 270): the
              latest naming the agent when it was queued, or any line of the
              other's in a conversation of two — so a screen says it in the
              thread its answer will go to. */
           case when r.object_type = 'conversation' then (
             select json_build_object('id', m.id, 'parent_id', m.parent_id)
             from message m join conversation c on c.id = m.conversation_id
             where m.conversation_id = r.object_id and m.workspace_id = r.workspace_id
               and m.deleted_at is null and m.author_id <> r.agent_id
               /* The window's ends as values of their own. Written as
                  sums, they bounded nothing: adding an interval is not
                  leakproof, so under the room's row-level security the
                  index took the room alone and the window was a filter
                  over every message in it — 500 ms in the load table's
                  room of a million, for a run whose waking message did
                  not name it. */
               and m.created_at <= (select r.queued_at + interval '5 seconds')
               and m.created_at >= (select r.queued_at - interval '10 minutes')
               and (m.body::text like '%' || r.agent_id::text || '%'
                    or (not c.channel and c.project_id is null
                        and (select count(*) from conversation_member cm
                             where cm.conversation_id = c.id and cm.deleted_at is null and cm.joined_at is not null) = 2))
             order by m.created_at desc
             limit 1) end as woke,
           /* In a room, while it runs: the last message handed to it
              there that it has not answered yet — one of its own after it
              in the room is the answer — so the screen says it has it,
              in the thread that message is in. */
           case when r.object_type = 'conversation' and r.state = 'running' then (
             select json_build_object('message_id', h.message_id, 'thread_id', m.parent_id, 'taken', h.taken_at is not null)
             from agent_run_message h join message m on m.id = h.message_id
             where h.run_id = r.id and h.fell_back_at is null and m.deleted_at is null
               and not exists (
                 select 1 from message a
                 where a.conversation_id = r.object_id and a.author_id = r.agent_id
                   and a.created_at > h.handed_at and a.deleted_at is null)
             order by h.handed_at desc
             limit 1) end as handed
    from agent_run r
    join actor ga on ga.id = r.agent_id
    left join agent g on g.actor_id = r.agent_id and g.deleted_at is null
    left join actor b on b.id = r.by_id
    left join actor sb on sb.id = r.stopped_by
    where ${where}
      ${
        cursor
          ? cursor.id
            ? tx`and (r.queued_at, r.id) < (${cursor.at}::text::timestamptz, ${cursor.id}::uuid)`
            : tx`and r.queued_at <= ${cursor.at}::text::timestamptz`
          : tx``
      }
    order by r.queued_at desc, r.id desc
    limit ${limit}`
}

/**
 * Whether the reader may stop this agent's runs here: `agent.stop` — whoever
 * may give it work (its connector's side, or anybody on its projects for an
 * agent that takes work from them), a person in a session of their own and
 * never an agent or a token — and may write on the thing, as a mention
 * would. A room the reader sees is one they may write in.
 */
function mayStop(ctx: AuthContext, r: Row, mine: Side, action: 'agent.stop' | 'agent.pause' = 'agent.stop'): boolean {
  return (
    r.takes_work_from !== null &&
    r.created_by !== null &&
    mayStopAgent(ctx, { actor_id: r.agent_id, takes_work_from: r.takes_work_from, created_by: r.created_by }, mine, action) &&
    (r.project_id === null || allowIn(ctx, 'content.create', r.project_id))
  )
}

/** A session id as the runner sends one: a UUID, nothing a shell would read as more. */
const SESSION = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** A row as the contract says it, with whether the reader may stop it. */
function shaped(ctx: AuthContext, r: Row, mine: Side) {
  const n = (v: string | null) => (v === null ? 0 : Number(v))
  const live = r.state === 'queued' || r.state === 'running'
  /* A paused run is stopped, and its Stop is still the reader's to press:
     it ends the pause and leaves the agent stopped there (run-pause.md). */
  const gives = ((live && !r.stop_asked) || r.paused !== null) && mayStop(ctx, r, mine)
  const {
    agent_avatar: _a,
    takes_work_from: _t,
    created_by: _c,
    tokens_input,
    tokens_output,
    tokens_cache_read,
    tokens_cache_write,
    woke,
    handed,
    ...rest
  } = facedAs(r as unknown as Record<string, unknown>, 'agent_avatar', 'agent_avatar_url') as unknown as Row & {
    agent_avatar_url: string | null
  }
  return {
    ...rest,
    /* A hooked run's `self` goes out as `assigned`: the apps already out
       decode three words here and would refuse the whole answer for a
       fourth. `via` says what it is. */
    reason: rest.reason === 'self' || rest.reason === 'continue' ? 'assigned' : rest.reason,
    /* The run Continue queued says so where a string may say more: `why`
        — its `reason` above is `assigned`, a
       word the apps know. */
    why: rest.reason === 'continue' ? 'continue' : rest.why,
    /* The CLI's session, for continuing it on the machine that ran it.
       The runner sends only UUIDs; anything else a finish was
       given is not handed to a screen that builds a command from it. */
    session_id: rest.session_id !== null && SESSION.test(rest.session_id) ? rest.session_id.toLowerCase() : null,
    tokens:
      tokens_input === null && tokens_output === null
        ? null
        : {
            input: n(tokens_input),
            output: n(tokens_output),
            cache_read: n(tokens_cache_read),
            cache_write: n(tokens_cache_write),
          },
    can_stop: gives,
    ...(r.object_type === 'conversation'
      ? { thread_id: woke?.parent_id ?? null, message_id: woke?.id ?? null, handed: handed ?? null }
      : {}),
  }
}

/** A task's first runs, for its own read — `GET /api/tasks/:id` carries them. */
export async function runsOfTask(tx: Tx, ctx: AuthContext, taskId: string, limit = 5) {
  const rows = await runRows(tx, { task: taskId }, null, limit)
  if (!rows.length) return []
  const mine = await connectorOf(tx, ctx)
  return rows.map((r) => shaped(ctx, r, mine))
}

/** A page, cut where it ends: `<moment>_<id>`. */
function paged(ctx: AuthContext, rows: Row[], limit: number, mine: Side) {
  const last = rows[rows.length - 1]
  return { runs: rows.map((r) => shaped(ctx, r, mine)), next_cursor: rows.length === limit && last ? `${last.queued_at}_${last.id}` : null }
}

/** A task's runs, newest first, as the task: one the reader cannot see is `404`. */
runner.get('/tasks/:id/runs', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const raw = c.req.query('cursor')
  const cursor = raw === undefined ? null : timeCursor(raw)
  if (raw !== undefined && !cursor) return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 20, 100)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [t] = await tx`select 1 from task where id = ${id} and deleted_at is null`
    if (!t) return null
    const rows = await runRows(tx, { task: id }, cursor, limit)
    return paged(ctx, rows, limit, rows.length ? await connectorOf(tx, ctx) : NO_SIDE)
  })
  if (!read) return c.json(missing, 404)
  return c.json(read)
})

/**
 * A room's runs, newest first, as the room: one the reader cannot open is
 * `404`. `?state=open` for the ones queued or running — what the room
 * draws under its line.
 */
runner.get('/conversations/:id/runs', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const state = c.req.query('state')
  if (state !== undefined && state !== 'open') return c.json({ error: { code: 'invalid' } }, 400)
  const raw = c.req.query('cursor')
  const cursor = raw === undefined ? null : timeCursor(raw)
  if (raw !== undefined && !cursor) return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 20, 100)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [seen] = await tx<{ ok: boolean }[]>`select can_see_conversation(${id}) as ok`
    if (!seen?.ok) return null
    const rows = await runRows(tx, { conversation: id, workspace: ctx.workspaceId, open: state === 'open' }, cursor, limit)
    return paged(ctx, rows, limit, rows.length ? await connectorOf(tx, ctx) : NO_SIDE)
  })
  if (!read) return c.json(missing, 404)
  return c.json(read)
})

/**
 * A project's runs under way on its tasks, newest first, as the project:
 * one the reader cannot see is `404`.
 * What the board and the list draw under a task an agent is
 * working on, read once for the screen and joined to its rows in memory,
 * so a row costs no query. Short rather than a `RunRow`: the agent, the
 * state, the step it is on and since when — the screen opens the task for
 * the rest. Each run is read under row-level security as its task is, and
 * the open ones are found through `agent_run_going_in_project`
 * (migration 351).
 */
runner.get('/projects/:id/runs', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  /* Only the open ones for now: the finished are the task's to list. */
  if (c.req.query('state') !== 'open') return c.json({ error: { code: 'invalid' } }, 400)
  const raw = c.req.query('cursor')
  const cursor = raw === undefined ? null : timeCursor(raw)
  if (raw !== undefined && !cursor) return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 100, 100)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [p] = await tx`select 1 from project where id = ${id} and workspace_id = ${ctx.workspaceId} and deleted_at is null`
    if (!p) return null
    /* The runs under way and the tasks an agent is paused on — the board
       and the list say Paused under them — in
       one order, a run by when it was queued and a pause by when it was
       pressed, so one cursor pages both and a page holds `limit` of them
       together. A pause is read as its task is (`apa_read`). */
    const rows = await tx<
      {
        run_id: string
        task_id: string
        agent_id: string
        agent_name: string
        state: 'queued' | 'running' | 'paused'
        step_title: string | null
        started_at: string | null
        k: string
      }[]
    >`
      with u as (
        select r.id, r.object_id as task_id, r.agent_id, r.state::text as state, r.queued_at as k, r.started_at
        from agent_run r
        where r.project_id = ${id} and r.workspace_id = ${ctx.workspaceId}
          and r.state in ('queued', 'running') and r.object_type = 'task'
        union all
        select p.run_id, p.object_id, p.agent_id, 'paused', p.paused_at, null::timestamptz
        from agent_pause p
        where p.project_id = ${id} and p.workspace_id = ${ctx.workspaceId}
      )
      select u.id as run_id, u.task_id, u.agent_id, ga.name as agent_name, u.state,
             case when u.state <> 'paused' then
               (select s.title from agent_run_step s where s.run_id = u.id order by s.seq desc limit 1) end as step_title,
             ${tx.unsafe(at('u.started_at'))} as started_at, ${tx.unsafe(at('u.k'))} as k
      from u
      join actor ga on ga.id = u.agent_id
      ${
        cursor
          ? cursor.id
            ? tx`where (u.k, u.id) < (${cursor.at}::text::timestamptz, ${cursor.id}::uuid)`
            : tx`where u.k <= ${cursor.at}::text::timestamptz`
          : tx``
      }
      order by u.k desc, u.id desc
      limit ${limit}`
    const last = rows[rows.length - 1]
    const runs = rows
      .filter((r) => r.state !== 'paused')
      .map(({ k, ...r }) => ({ ...r, state: r.state as 'queued' | 'running', queued_at: k }))
    const paused = rows
      .filter((r) => r.state === 'paused')
      .map((r) => ({ task_id: r.task_id, agent_id: r.agent_id, agent_name: r.agent_name, run_id: r.run_id, at: r.k }))
    return { runs, paused, next_cursor: rows.length === limit && last ? `${last.k}_${last.run_id}` : null }
  })
  if (!read) return c.json(missing, 404)
  return c.json(read)
})

/** An agent's runs across what the reader can see — its page, with `agent.work.read`. */
runner.get('/agents/:id/runs', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'people.read') || ctx.agent) return c.json(forbidden, 403)
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const raw = c.req.query('cursor')
  const cursor = raw === undefined ? null : timeCursor(raw)
  if (raw !== undefined && !cursor) return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 20, 100)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [g] = await tx<{ created_by: string }[]>`
      select created_by from agent where actor_id = ${id} and workspace_id = ${ctx.workspaceId} and deleted_at is null`
    if (!g) return 'missing' as const
    if (!allow(ctx, 'agent.work.read', { connectedIt: g.created_by === ctx.actorId })) return 'forbidden' as const
    const rows = await runRows(tx, { agent: id, workspace: ctx.workspaceId }, cursor, limit)
    return paged(ctx, rows, limit, rows.length ? await connectorOf(tx, ctx) : NO_SIDE)
  })
  if (read === 'missing') return c.json(missing, 404)
  if (read === 'forbidden') return c.json(forbidden, 403)
  return c.json(read)
})

/**
 * One run with its steps, in order — after `?after=<seq>` for the ones
 * since. As its thing. `?steps=0` is the run alone, with `steps: []` so the
 * answer keeps its shape: what a screen reads to learn how a run ended,
 * rather than up to 2 000 steps of 4 KB it does not draw.
 */
runner.get('/runs/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const after = c.req.query('after')
  const from = after === undefined ? -1 : Number(after)
  if (!Number.isInteger(from) || from < -1) return c.json({ error: { code: 'invalid' } }, 400)
  const withSteps = c.req.query('steps')
  if (withSteps !== undefined && withSteps !== '0' && withSteps !== '1') return c.json({ error: { code: 'invalid' } }, 400)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await runRows(tx, { run: id }, null, 1)
    if (!r) return null
    if (withSteps === '0') return { run: shaped(ctx, r, await connectorOf(tx, ctx)), steps: [] }
    const steps = await tx`
      select seq, kind, title, detail, ${tx.unsafe(at('at'))} as at, tool, act, path
      from agent_run_step where run_id = ${id} and seq > ${from}
      order by seq
      limit ${STEPS_KEPT}`
    return { run: shaped(ctx, r, await connectorOf(tx, ctx)), steps }
  })
  if (!read) return c.json(missing, 404)
  return c.json(read)
})

/**
 * Stop — whoever may give the agent work on its thing, in person
 * (`can('agent.stop')`, and may write there), which takes in its connector. A queued run is ended
 * as stopped; a running one is marked, its runner hears it in the next
 * hello and ends the process. A hooked run is the status line's Stop: the
 * agent's stop on the task is written and the run ends at once, its hook
 * hearing it in the answer to its next step. Logged as `agent.run_stopped`, and the run
 * says who. `agent_run_stop` asks again on the rows.
 */
runner.post('/runs/:id/stop', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await runRows(tx, { run: id }, null, 1)
    if (!r) return 'missing' as const
    if (!mayStop(ctx, r, await connectorOf(tx, ctx))) return 'forbidden' as const
    /* Stop on a paused run: the pause goes and the agent is left stopped
       there, as Stop leaves it. The database
       asks again on the row (`agent_pause_end`). */
    if (r.paused) {
      const [e] = await tx<{ ended: boolean | null }[]>`select agent_pause_end(${id}) as ended`
      if (e?.ended == null) return 'forbidden' as const
      if (e.ended) {
        await record(tx, ctx, 'agent.run_stopped', {
          projectId: r.project_id,
          objectType: r.object_type,
          objectId: r.object_id,
          meta: { run_id: id, agent_id: r.agent_id, name: r.agent_name, was: 'paused' },
          feedOnly: true,
        })
        await told(tx, r)
      }
      return { state: r.state }
    }
    if (r.state !== 'queued' && r.state !== 'running') return 'finished' as const
    if (r.stop_asked) return { state: r.state }
    const [s] = await tx<{ state: string; changed: boolean }[]>`select * from agent_run_stop(${id})`
    if (!s) return 'forbidden' as const
    if (s.changed) {
      await record(tx, ctx, 'agent.run_stopped', {
        projectId: r.project_id,
        objectType: r.object_type,
        objectId: r.object_id,
        meta: { run_id: id, agent_id: r.agent_id, name: r.agent_name, was: r.state },
        feedOnly: true,
      })
      await told(tx, r)
      /* A hooked run's Stop is the status line's too: the agent's line
         there went with it (agent_stop_work). */
      if (r.via === 'hooks' && r.project_id)
        await publish(`project:${r.project_id}`, 'agent.status', { agent_id: r.agent_id, task_id: r.object_id }, tx)
    }
    return { state: s.state }
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'forbidden') return c.json(forbidden, 403)
  if (done === 'finished') return c.json({ error: { code: 'conflict', message: 'This run has finished.' } }, 409)
  return c.json({ ok: true, state: done.state })
})

/* ------------------------------------------------------- pause, continue */

/**
 * The agents paused on a task, newest first, read as the reader: who
 * paused which, the run it ended, and whether the reader may press
 * Continue — `agent.pause`, asked as Stop is, and may write there.
 */
export async function pausesOn(tx: Tx, ctx: AuthContext, taskId: string) {
  const rows = await tx<
    {
      agent_id: string
      agent_name: string
      run_id: string
      by_name: string | null
      at: string
      project_id: string | null
      takes_work_from: WorkFrom | null
      created_by: string | null
    }[]
  >`
    select p.agent_id, ga.name as agent_name, p.run_id, pb.name as by_name, ${tx.unsafe(at('p.paused_at'))} as at,
           p.project_id, g.takes_work_from, g.created_by
    from agent_pause p
    join actor ga on ga.id = p.agent_id
    left join actor pb on pb.id = p.paused_by
    left join agent g on g.actor_id = p.agent_id and g.deleted_at is null
    where p.object_id = ${taskId} and p.workspace_id = ${ctx.workspaceId}
    order by p.paused_at desc`
  if (!rows.length) return []
  const side = await connectorOf(tx, ctx)
  return rows.map(({ project_id, takes_work_from, created_by, ...r }) => ({
    ...r,
    can_continue:
      takes_work_from !== null &&
      created_by !== null &&
      mayStopAgent(ctx, { actor_id: r.agent_id, takes_work_from, created_by }, side, 'agent.pause') &&
      (project_id === null || allowIn(ctx, 'content.create', project_id)),
  }))
}

/** What Pause and Continue answer: the task's runs and pauses, as its read carries them. */
async function heldAnswer(tx: Tx, ctx: AuthContext, taskId: string) {
  return { ok: true as const, runs: await runsOfTask(tx, ctx, taskId), pauses: await pausesOn(tx, ctx, taskId) }
}

/**
 * Pause. Whoever may stop the run, in person
 * (`can('agent.pause')`, asked as `agent.stop`, and may write there): a
 * token, an agent or a tool is `403` and nothing is written. Only a
 * runner's run on a task while it runs and is not being stopped; `409`
 * otherwise. The run is marked stopped as Stop marks it — its runner ends
 * it at its next hello and sends its session — and the pause is written
 * beside it in the same statement (`agent_run_pause`, which asks again on
 * the row). Logged `agent.run_paused`.
 */
runner.post('/runs/:id/pause', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await runRows(tx, { run: id }, null, 1)
    if (!r) return 'missing' as const
    if (!mayStop(ctx, r, await connectorOf(tx, ctx), 'agent.pause')) return 'forbidden' as const
    if (r.via !== 'runner' || r.object_type !== 'task' || r.state !== 'running' || r.stop_asked) return 'conflict' as const
    /* A trial is stopped, never paused: Continue would queue a real run in
       its place, and its pause would hold every real one — trial-run.md. */
    if (r.trial) return 'trial' as const
    const [s] = await tx<{ out: string | null }[]>`select agent_run_pause(${id}) as out`
    if (!s?.out) return 'forbidden' as const
    if (s.out === 'trial') return 'trial' as const
    if (s.out !== 'paused') return 'conflict' as const
    await record(tx, ctx, 'agent.run_paused', {
      projectId: r.project_id,
      objectType: r.object_type,
      objectId: r.object_id,
      meta: { run_id: id, agent_id: r.agent_id, name: r.agent_name },
      feedOnly: true,
    })
    await told(tx, r)
    return heldAnswer(tx, ctx, r.object_id)
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'forbidden') return c.json(forbidden, 403)
  if (done === 'conflict')
    return c.json({ error: { code: 'conflict', message: 'Only a run working through a runner on a task can be paused.' } }, 409)
  if (done === 'trial') return c.json({ error: { code: 'conflict', message: 'A trial run can’t be paused. Stop it instead.' } }, 409)
  return c.json(done)
})

/**
 * Continue. `:id` is the paused run. Asked as
 * Pause is. The pause goes and a run of the same agent on the same task is
 * queued by the reader (`reason` `continue`, said to the apps as
 * `assigned` with `why: continue`), carrying the messages that waited; its
 * runner resumes the paused run's session, as any next run on the same
 * thing does. `409` with no pause, and `409` in words of its own for an
 * agent that can no longer take it there — turned off, off the project,
 * no longer reached by runner, a free workspace; `429` past the queue's
 * caps, the pause still standing.
 * Logged `agent.run_continued`.
 */
runner.post('/runs/:id/continue', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await runRows(tx, { run: id }, null, 1)
    if (!r) return 'missing' as const
    if (!mayStop(ctx, r, await connectorOf(tx, ctx), 'agent.pause')) return 'forbidden' as const
    /* Never from a trial: it would go on as a real run (trial-run.md). */
    if (!r.paused || r.trial) return 'conflict' as const
    const [s] = await tx<{ outcome: string; queued: string | null }[]>`select * from agent_run_continue(${id})`
    if (!s) return 'forbidden' as const
    if (s.outcome === 'capped') return 'capped' as const
    if (s.outcome === 'gone') return 'gone' as const
    if (s.outcome !== 'queued' || !s.queued) return 'conflict' as const
    await record(tx, ctx, 'agent.run_continued', {
      projectId: r.project_id,
      objectType: r.object_type,
      objectId: r.object_id,
      meta: { run_id: s.queued, paused_run_id: id, agent_id: r.agent_id, name: r.agent_name },
      feedOnly: true,
    })
    await told(tx, { ...r, id: s.queued })
    return heldAnswer(tx, ctx, r.object_id)
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'forbidden') return c.json(forbidden, 403)
  if (done === 'conflict') return c.json({ error: { code: 'conflict', message: 'This run is not paused.' } }, 409)
  /* Turned off, taken off the project, no longer reached by runner, or a
     workspace on the free plan: the agent cannot take the task now. */
  if (done === 'gone') return c.json({ error: { code: 'conflict', message: 'This agent can’t work on this task now.' } }, 409)
  if (done === 'capped')
    return c.json(
      { error: { code: 'rate_limited', message: 'This agent has too much work waiting. Try again later; it stays paused.' } },
      429,
    )
  return c.json(done)
})

/** On air within 90 seconds of its last hello, unless it said goodbye after it. */
export const ON_AIR_SECONDS = 90

/* ------------------------------------------------ writing to it at work */

/**
 * How a message or comment written while an agent works reaches it:
 * `now` into the run going,
 * `next` for the run after it, `restart` stopping this one for a new one
 * that carries it. Absent is `now` where the run's CLI listens and the
 * queue otherwise, as before.
 */
export const AgentDelivery = AgentDeliveryMode
export type Delivery = z.infer<typeof AgentDelivery>

type Going = { id: string; agent_id: string; project_id: string | null; takes_work_from: WorkFrom | null; created_by: string | null }

/**
 * The runs going on a thing, not being stopped, as the reader sees them —
 * a runner's alone. A hooked run has no
 * runner to hand a message to or to start again: its agent hears a comment
 * as any mention, and Stop is how it is stopped.
 */
function goingOn(tx: Tx, ctx: AuthContext, objectId: string) {
  return tx<Going[]>`
    select r.id, r.agent_id, r.project_id, g.takes_work_from, g.created_by
    from agent_run r
    left join agent g on g.actor_id = r.agent_id and g.deleted_at is null
    where r.object_id = ${objectId} and r.workspace_id = ${ctx.workspaceId}
      and r.state = 'running' and r.stop_asked_at is null and r.via = 'runner'`
}

/**
 * Whether this request may restart a run going on the thing: a person in a
 * session of their own who may stop at least one of them there —
 * `can('agent.restart')`, asked as Stop asks it, and may write there. The
 * database asks again on the row (`agent_run_stop`, from `agent_hears`).
 */
export async function mayRestartOn(tx: Tx, ctx: AuthContext, objectId: string): Promise<boolean> {
  if (ctx.agent || ctx.viaMcp || ctx.viaGithub || ctx.viaImport || ctx.readOnly) return false
  const runs = await goingOn(tx, ctx, objectId)
  if (!runs.length) return false
  const side = await connectorOf(tx, ctx)
  return runs.some(
    (r) =>
      r.takes_work_from !== null &&
      r.created_by !== null &&
      mayStopAgent(ctx, { actor_id: r.agent_id, takes_work_from: r.takes_work_from, created_by: r.created_by }, side, 'agent.restart') &&
      (r.project_id === null || allowIn(ctx, 'content.create', r.project_id)),
  )
}

/**
 * The agents paused on a task — those every comment on it addresses while
 * the pause stands, as a message for the run Continue queues.
 * Every gate a mention meets stands.
 */
export async function pausedOn(tx: Tx, ctx: AuthContext, objectId: string): Promise<string[]> {
  const rows = await tx<{ agent_id: string }[]>`
    select agent_id from agent_pause where object_id = ${objectId} and workspace_id = ${ctx.workspaceId}`
  return rows.map((r) => r.agent_id)
}

/** The agents at work on a thing — those a comment written with a choice addresses. */
export async function workingOn(tx: Tx, ctx: AuthContext, objectId: string): Promise<string[]> {
  return [...new Set((await goingOn(tx, ctx, objectId)).map((r) => r.agent_id))]
}

/**
 * Said around a write's notes: what is being written and how it is sent,
 * for `agent_hears` (migration 430). Unsaid after, so no other note in the
 * same transaction reads them; a write that fails ends its transaction,
 * and them with it.
 */
export async function sayingTo<T>(
  tx: Tx,
  said: { message?: string; comment?: string; delivery: Delivery | null },
  f: () => Promise<T>,
): Promise<T> {
  await tx`select set_config('app.said_message', ${said.message ?? ''}, true),
                  set_config('app.said_comment', ${said.comment ?? ''}, true),
                  set_config('app.said_delivery', ${said.delivery ?? ''}, true)`
  /* Unsaid only on the way out of a write that went: after an error the
     transaction is over, and a second statement would hide the first error. */
  const out = await f()
  await tx`select set_config('app.said_message', '', true), set_config('app.said_comment', '', true),
                  set_config('app.said_delivery', '', true)`
  return out
}

/**
 * After a restart's notes: the runs this request marked to stop — logged
 * and said as a Stop is, with `restart: true`.
 */
export async function restarted(tx: Tx, ctx: AuthContext, objectId: string): Promise<void> {
  const rows = await tx<
    { id: string; project_id: string | null; object_type: string; object_id: string; agent_id: string; name: string }[]
  >`
    select r.id, r.project_id, r.object_type::text as object_type, r.object_id, r.agent_id, a.name
    from agent_run r join actor a on a.id = r.agent_id
    where r.object_id = ${objectId} and r.workspace_id = ${ctx.workspaceId} and r.state = 'running'
      and r.stopped_by = ${ctx.actorId} and r.stop_asked_at = now()`
  for (const r of rows) {
    await record(tx, ctx, 'agent.run_stopped', {
      projectId: r.project_id,
      objectType: r.object_type,
      objectId: r.object_id,
      meta: { run_id: r.id, agent_id: r.agent_id, name: r.name, was: 'running', restart: true },
      feedOnly: true,
    })
    await told(tx, r)
  }
}

type AgentMessageRow = {
  id: string
  run_id: string
  agent_id: string
  agent_name: string
  message_id: string | null
  comment_id: string | null
  thread_id: string | null
  by_id: string | null
  by_name: string | null
  mode: 'now' | 'next' | 'restart'
  state: 'waiting' | 'handed' | 'taken' | 'removed' | 'returned' | 'dropped'
  excerpt: string | null
  handed_at: string
  taken_at: string | null
}

/**
 * The messages written to agents at work on a thing, newest first, read as
 * the reader under row-level security: the rows as their run is seen, and
 * each message or comment as it is.
 */
async function agentMessages(tx: Tx, ctx: AuthContext, objectId: string, cursor: { at: string; id: string | null } | null, limit: number) {
  const rows = await tx<AgentMessageRow[]>`
    select h.id, h.run_id, r.agent_id, ga.name as agent_name, h.message_id, h.comment_id, m.parent_id as thread_id,
           h.by_id, coalesce(m.said_as, c.said_as, b.name) as by_name, h.mode,
           case when h.taken_at is not null then 'taken'
                when h.removed_at is not null then 'removed'
                when h.fell_back_at is not null then 'returned'
                when r.state = 'queued' or pa.carried then 'waiting'
                when r.state = 'running' then 'handed'
                else 'dropped' end as state,
           case when h.taken_at is null and h.removed_at is null and h.fell_back_at is null
                     and (r.state = 'queued' or pa.carried)
                then left((select string_agg(x #>> '{}', '') from jsonb_path_query(coalesce(m.body, c.body), 'strict $.**.text') x), 200) end as excerpt,
           ${tx.unsafe(at('h.handed_at'))} as handed_at, ${tx.unsafe(at('h.taken_at'))} as taken_at
    from agent_run_message h
    join agent_run r on r.id = h.run_id
    join actor ga on ga.id = r.agent_id
    /* A run a pause ended keeps what was written to it for the run Continue
       queues: those wait, as on a queued one —
       the first ten for the next run, oldest first, as Continue carries
       them; any past those is said to be dropped, as it will be. */
    left join lateral (
      select (select count(*) from agent_run_message y
              where y.run_id = h.run_id and y.mode = 'next'
                and y.taken_at is null and y.removed_at is null and y.fell_back_at is null
                and (y.handed_at, y.id) < (h.handed_at, h.id)) < 10 and h.mode = 'next' as carried
      from agent_pause p where p.run_id = r.id and p.workspace_id = r.workspace_id
    ) pa on true
    left join actor b on b.id = h.by_id
    left join message m on m.id = h.message_id
    left join comment c on c.id = h.comment_id
    where r.object_id = ${objectId} and r.workspace_id = ${ctx.workspaceId} and h.workspace_id = ${ctx.workspaceId}
      and (m.id is not null or c.id is not null) and coalesce(m.deleted_at, c.deleted_at) is null
      ${
        cursor
          ? cursor.id
            ? tx`and (h.handed_at, h.id) < (${cursor.at}::text::timestamptz, ${cursor.id}::uuid)`
            : tx`and h.handed_at <= ${cursor.at}::text::timestamptz`
          : tx``
      }
    order by h.handed_at desc, h.id desc
    limit ${limit}`
  const removes = allow(ctx, 'agent.queue')
  const last = rows[rows.length - 1]
  return {
    messages: rows.map((r) => ({ ...r, can_remove: removes && r.state === 'waiting' && r.by_id === ctx.actorId })),
    next_cursor: rows.length === limit && last ? `${last.handed_at}_${last.id}` : null,
  }
}

/** A task's, as the task: one the reader cannot see is `404`. */
runner.get('/tasks/:id/agent-messages', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const raw = c.req.query('cursor')
  const cursor = raw === undefined ? null : timeCursor(raw)
  if (raw !== undefined && !cursor) return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 50, 100)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [t] = await tx`select 1 from task where id = ${id} and deleted_at is null`
    if (!t) return null
    return agentMessages(tx, ctx, id, cursor, limit)
  })
  if (!read) return c.json(missing, 404)
  return c.json(read)
})

/** A room's, as the room: one the reader cannot open is `404`. */
runner.get('/conversations/:id/agent-messages', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  const raw = c.req.query('cursor')
  const cursor = raw === undefined ? null : timeCursor(raw)
  if (raw !== undefined && !cursor) return c.json({ error: { code: 'invalid' } }, 400)
  const limit = pageSize(c.req.query('limit'), 50, 100)
  const read = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [seen] = await tx<{ ok: boolean }[]>`select can_see_conversation(${id}) as ok`
    if (!seen?.ok) return null
    return agentMessages(tx, ctx, id, cursor, limit)
  })
  if (!read) return c.json(missing, 404)
  return c.json(read)
})

/**
 * Out of the queue — its writer's, while its run waits (`agent.queue`; the
 * database asks whose and whether it still waits: `404` otherwise). The
 * message stays in the thread; the last one out of a run queued only for
 * messages ends that run.
 */
runner.delete('/agent-messages/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json(missing, 404)
  if (!allow(ctx, 'agent.queue')) return c.json(forbidden, 403)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ r: string | null }[]>`select agent_message_remove(${id}) as r`
    if (r?.r !== 'stopped') return r?.r ?? null
    /* The last one out ended a run queued only for messages: logged as a
       Stop of a queued run is, saying it was Remove (migration 431). */
    const [run] = await tx<
      { id: string; project_id: string | null; object_type: string; object_id: string; agent_id: string; name: string }[]
    >`
      select r.id, r.project_id, r.object_type::text as object_type, r.object_id, r.agent_id, a.name
      from agent_run_message h join agent_run r on r.id = h.run_id join actor a on a.id = r.agent_id
      where h.id = ${id} and h.workspace_id = ${ctx.workspaceId}`
    if (run) {
      await record(tx, ctx, 'agent.run_stopped', {
        projectId: run.project_id,
        objectType: run.object_type,
        objectId: run.object_id,
        meta: { run_id: run.id, agent_id: run.agent_id, name: run.name, was: 'queued', removed: true },
        feedOnly: true,
      })
      await told(tx, run)
    }
    return 'removed'
  })
  if (done !== 'removed') return c.json(missing, 404)
  return c.json({ ok: true })
})
