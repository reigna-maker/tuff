import { Hono } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { asAuthActor, withActor, withoutActor } from '../db.js'
import { allow, allowIn, type AuthContext } from '../auth/context.js'
import { generateToken } from '../auth/crypto.js'
import { issueApiToken } from '../auth/flows.js'
import { publicHttps } from '../outbound.js'
import { seal } from '../auth/seal.js'
import { ROUTINE_URL } from '../webhooks.js'
import { badKey, hostOf, keyChange, keyOf } from './webhooks.js'
import { faced, presetKey, presetOf, put } from '../storage.js'
import { rasterOf } from './files.js'
import { AgentFacePick } from '@tracker/shared-schema'
import { record } from './activity.js'
import { spendOn } from './limits.js'
import { publish } from '../realtime.js'
import { cleanDoing, inRoom, liveStatuses, sayDoing, statusByAgent, stopDoing, stoppedOn } from '../doing.js'
import { connectorOf, mayGive, mayStopAgent, stoppableHere, workFromSaid, type WorkFrom } from '../intake.js'
import { AGENT_CONCURRENCY_MOST, AGENT_INSTRUCTIONS_MOST, AGENT_MODEL, AgentThinking, RunnerCliName } from '@tracker/shared-schema'
import { ON_AIR_SECONDS } from './runner.js'

type Vars = { ctx: AuthContext }

/**
 * Agents in the workspace.
 *
 * Connected by the owner or a member the owner lets, into projects they are
 * on, with no more than their rights there; disconnected by the owner or
 * whoever connected it. Never through a token: an agent does not connect
 * another agent.
 */
export const agents = new Hono<{ Variables: Vars }>()

const forbidden = { error: { code: 'forbidden' } }
const notTheirs = { error: { code: 'not_found', message: 'Choose projects you are on.' } }
/** What an agent holds on a project at most: making tasks and changing them. */
const AGENT_RIGHTS = ['task.create', 'edit.any']
const badRoutine = {
  error: {
    code: 'invalid',
    message: 'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.',
  },
} as const
const routineNeedsToken = { error: { code: 'invalid', message: 'A Claude Code routine needs its token.' } } as const
/** An agent's own token lives a year; disconnecting it is the way to end it sooner. */
const TOKEN_DAYS = 365

agents.get('/agents', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'people.read') || ctx.agent) return c.json(forbidden, 403)
  /* Whether the reader may put anybody on a project at all; where, per
     agent, is asked below. */
  const adds = allow(ctx, 'project.member.add')
  /* With what each says it is doing now. */
  const [rows, doing, side] = await withActor(ctx.actorId, ctx.workspaceId, (tx) =>
    Promise.all([
      tx<
        {
          actor_id: string
          name: string
          avatar_key: string | null
          reach: string
          takes_work_from: WorkFrom
          created_by: string
          created_by_name: string
          created_at: Date
          project_ids: string[]
          offered_project_ids: string[]
          active_at: Date | null
          authorization_set: boolean | null
          webhook_shape: string | null
          webhook_url: string | null
          webhook_stopped: boolean | null
          connections: { id: string; client: string; created_at: string; linked_by_name: string }[]
          stopped: boolean
          runner_machine: string | null
          runner_version: string | null
          runner_clis:
            | {
                name: string
                version: string | null
                path: string
                outdated: boolean
                broken?: boolean
                others?: string[]
                models?: { id: string; name: string }[]
              }[]
            | null
          runner_seen: string | null
          runner_on_air: boolean | null
          runner_skills: Record<string, { name: string; source: string }[]> | null
          runner_mcp: Record<string, { name: string; transport: string; source: string; ours: boolean }[]> | null
          chosen: { actor_id: string; name: string }[]
          cli: string
          model: string | null
          thinking: string | null
          concurrency: number
          description: string | null
          instructions: string | null
          read_only: boolean
          git_without_asking: boolean
          memory: { project_id: string; id: string; number: number; name: string }[]
        }[]
      >`
      select g.actor_id, a.name, a.avatar_key, g.reach, g.takes_work_from, g.created_by, b.name as created_by_name, g.created_at,
             /* Whether every token of it only reads. */
             g.read_only,
             /* Whether it pushes, merges and deletes branches without
                asking. */
             g.git_without_asking,
             /* How it runs and what it is for. */
             g.cli, g.model, g.thinking, g.concurrency, g.description,
             /* How it works, as its manager wrote it, read by everybody who
                reads the agent. */
             g.instructions,
             /* Its memory on each of its projects, the documents the reader
                can read — the file's own policy decides, so a project the
                reader is not on lists nothing. */
             coalesce((select json_agg(json_build_object('project_id', m.project_id, 'id', f.id, 'number', f.number, 'name', f.name)
                                       order by m.project_id)
                       from agent_memory m
                       join project_member mp on mp.project_id = m.project_id and mp.actor_id = m.agent_id and mp.deleted_at is null
                       join file f on f.id = agent_memory_here(m.agent_id, m.project_id)
                       where m.workspace_id = g.workspace_id and m.agent_id = g.actor_id), '[]') as memory,
             /* The people it takes work from when it takes it from chosen
                people, besides its connector: those who still count — in
                the workspace and on one of its projects — by name. */
             coalesce((select json_agg(json_build_object('actor_id', w.actor_id, 'name', ca.name) order by ca.name, w.actor_id)
                       from agent_work_giver w
                       join actor ca on ca.id = w.actor_id
                       where w.workspace_id = g.workspace_id and w.agent_id = g.actor_id
                         and agent_picked(w.agent_id, w.workspace_id, w.actor_id)), '[]') as chosen,
             /* Stopped when whoever connected it was put out of the account:
                its tokens revoked, its webhook off; a new token starts it
                again. */
             g.stopped_at is not null as stopped,
             coalesce((select array_agg(pm.project_id order by pm.project_id) from project_member pm
                       where pm.actor_id = g.actor_id and pm.deleted_at is null), '{}') as project_ids,
             /* Where the reader could put it: a live project they are on,
                that its connector is on (any, when the owner connected
                it), and that it is not on yet — what
                POST /projects/:id/members would take. */
             case when ${adds} then coalesce((
               select array_agg(p.id order by p.name) from project p
               where p.workspace_id = ${ctx.workspaceId} and p.deleted_at is null and p.archived_at is null
                 and in_project(p.id)
                 and (exists (select 1 from membership o where o.workspace_id = g.workspace_id
                                and o.actor_id = g.created_by and o.role = 'owner' and o.deleted_at is null)
                      or exists (select 1 from project_member c where c.project_id = p.id
                                   and c.actor_id = g.created_by and c.deleted_at is null))
                 and not exists (select 1 from project_member pm where pm.project_id = p.id
                                   and pm.actor_id = g.actor_id and pm.deleted_at is null)), '{}')
             else '{}'::uuid[] end as offered_project_ids,
             h.active_at,
             /* Whether its webhook holds the receiver's key, and how it is
                sent — to whoever manages it; null to anybody else. */
             k.authorization_set, k.shape as webhook_shape, k.url as webhook_url,
             /* Turned off when whoever connected it was put out of the account:
                its address then is not said, and only its reach set again
                sends anything (agent_reach, migration 317). */
             k.stopped as webhook_stopped,
             /* Tuff's connector signed in as it — to whoever manages it;
                none to anybody else (agent_oauth_connections). */
             (select coalesce(json_agg(json_build_object('id', o.id, 'client', o.client, 'created_at', o.created_at,
                                                         'linked_by_name', o.linked_by_name)), '[]')
              from agent_oauth_connections(g.actor_id) o) as connections,
             /* What its runner said in its last hello.
                On air within ninety seconds of it, unless it said goodbye
                since (POST /api/runner/bye, migration 347). */
             p.machine as runner_machine, p.version as runner_version, p.clis as runner_clis,
             p.skills as runner_skills, p.mcp as runner_mcp,
             /* Last seen when it last said anything — a goodbye too. */
             to_char(greatest(p.hello_at, p.left_at) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as runner_seen,
             (p.hello_at > now() - make_interval(secs => ${ON_AIR_SECONDS})
              and (p.left_at is null or p.left_at < p.hello_at)) as runner_on_air
      from agent g
      join actor a on a.id = g.actor_id
      join actor b on b.id = g.created_by
      left join agents_last_here() h on h.actor_id = g.actor_id
      left join lateral (select * from agent_webhook_said(g.actor_id)) k
        on g.reach = 'webhook'
      left join agent_runner p on p.agent_id = g.actor_id and g.reach = 'runner'
      where g.workspace_id = ${ctx.workspaceId} and g.deleted_at is null
      order by a.name`,
      statusByAgent(tx),
      connectorOf(tx, ctx),
    ]),
  )
  return c.json({
    agents: rows.map((r) => {
      /* Its face, name, token and reach are its connector's alone
         (`agent.manage`); taking it away is the owner's too (`agent.remove`). */
      const manage = allow(ctx, 'agent.manage', { connectedIt: r.created_by === ctx.actorId })
      const remove = allow(ctx, 'agent.remove', { connectedIt: r.created_by === ctx.actorId })
      const {
        authorization_set,
        webhook_shape,
        webhook_url,
        webhook_stopped,
        connections,
        runner_machine,
        runner_version,
        runner_clis,
        runner_seen,
        runner_on_air,
        runner_skills,
        runner_mcp,
        chosen,
        takes_work_from,
        ...rest
      } = r
      return {
        ...faced(rest),
        /* The glaze its premade face was given, or null for the face's own
           (and for a picture or letters) — said in `avatar_url` too. */
        avatar_tint: presetOf(r.avatar_key)?.tint ?? null,
        /* Reached by runner: what its last hello said, or null before one.
           Where its CLIs live on the machine, to whoever manages it. */
        ...(r.reach === 'runner'
          ? {
              runner:
                runner_machine !== null && runner_version !== null && runner_seen !== null
                  ? {
                      on_air: runner_on_air === true,
                      machine: runner_machine,
                      version: runner_version,
                      last_seen: runner_seen,
                      clis: (runner_clis ?? []).map((x) => ({
                        name: x.name,
                        version: x.version ?? null,
                        outdated: x.outdated === true,
                        /* There and not starting — its page says so, with the fix. */
                        ...(x.broken === true ? { broken: true } : {}),
                        /* The models it offers there, to everybody who
                           reads the list: the Model line names the
                           agent's model by them, read only too. */
                        ...(x.models?.length ? { models: x.models } : {}),
                        ...(manage ? { path: x.path, others: x.others ?? [] } : {}),
                      })),
                      /* What its CLIs have on the machine, by name — to
                         whoever manages it, as the paths are. */
                      ...(manage ? { skills: runner_skills ?? {}, mcp: runner_mcp ?? {} } : {}),
                    }
                  : null,
            }
          : {}),
        ...(manage && authorization_set !== null ? { authorization_set } : {}),
        ...(manage && webhook_shape !== null ? { webhook_shape } : {}),
        /* Where it is sent, so its page can change it — migration 268. */
        ...(manage && webhook_url !== null ? { webhook_url } : {}),
        ...(manage && webhook_stopped ? { webhook_stopped: true } : {}),
        /* What was signed in as it, to whoever may end it. */
        ...(remove
          ? {
              connections: connections.map((o) => ({
                id: o.id,
                client: o.client,
                created_at: new Date(o.created_at).toISOString(),
                linked_by_name: o.linked_by_name,
              })),
            }
          : {}),
        created_at: r.created_at.toISOString(),
        active_at: r.active_at ? r.active_at.toISOString() : null,
        can_disconnect: remove,
        can_manage: manage,
        /* Its switch to push, merge and delete branches without asking:
           whoever connected it or the owner, in person; on only for an
           agent reached by runner. */
        can_git_without_asking:
          r.reach === 'runner' && allow(ctx, 'agent.git_without_asking', { connectedIt: r.created_by === ctx.actorId }),
        can_git_without_asking_off: allow(ctx, 'agent.git_without_asking.off', { connectedIt: r.created_by === ctx.actorId }),
        /* Chosen people said as Only me to a decoder that knows two values,
           with the people beside it. */
        takes_work_from: workFromSaid(takes_work_from),
        ...(takes_work_from === 'people' ? { chosen_people: chosen } : {}),
        /* Whether the reader may give it work.
           Never asked by an agent: this list is not an agent's to read. */
        may_give_work: mayGive(ctx, r, side),
        status: doing.get(r.actor_id) ?? null,
      }
    }),
  })
})

const Connect = z.discriminatedUnion('reach', [
  z.object({
    name: z.string().trim().min(1).max(60),
    project_ids: z.array(z.uuid()).min(1).max(50),
    reach: z.literal('webhook'),
    read_only: z.boolean().optional(),
    url: z.url().max(2000),
    /* How it is sent: Tuff's signed JSON, or a Claude Code routine's
       trigger. */
    shape: z.enum(['tuff', 'claude_routine']).default('tuff'),
    /* The receiver's own key, read by `keyOf`. */
    authorization: z.unknown().optional(),
  }),
  /* Through MCP alone: it comes for its tasks with its token, from where it
     works. Nothing to give but the projects. */
  z.object({
    name: z.string().trim().min(1).max(60),
    project_ids: z.array(z.uuid()).min(1).max(50),
    reach: z.literal('mcp'),
    read_only: z.boolean().optional(),
  }),
  /* By a runner on its connector's machine, with its token.
     Nothing to give but the projects either. */
  z.object({
    name: z.string().trim().min(1).max(60),
    project_ids: z.array(z.uuid()).min(1).max(50),
    reach: z.literal('runner'),
    read_only: z.boolean().optional(),
  }),
])

/**
 * Connecting one. Answers, once, the token it reads and writes with through
 * MCP and the secret its webhook is signed with; after this only their
 * hashes are kept, as for a person's token and a webhook's secret.
 */
agents.post('/agents', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  if (!allow(ctx, 'agent.connect')) {
    return c.json({ error: { code: 'forbidden', message: 'Only the owner, or somebody the owner allows, can connect an agent.' } }, 403)
  }
  const raw = await c.req.json().catch(() => ({}))
  const body = Connect.safeParse(raw)
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const url = body.data.reach === 'webhook' ? body.data.url : null
  const shape = body.data.reach === 'webhook' ? body.data.shape : null
  const keyed = body.data.reach === 'webhook' ? keyOf(raw) : undefined
  if (keyed === 'invalid') return c.json(badKey, 400)
  if (shape === 'claude_routine') {
    /* Anthropic's address and nothing else, and its token: a routine is
       fired with both or not at all. Its host is fixed by the pattern, so
       it is not looked up here; `outward` still checks it at the socket. */
    if (!url || !ROUTINE_URL.test(url)) return c.json(badRoutine, 400)
    if (!keyed) return c.json(routineNeedsToken, 400)
  } else if (url !== null && !(await publicHttps(url))) {
    return c.json({ error: { code: 'invalid', message: 'An agent’s webhook needs a public https URL.' } }, 400)
  }
  const projects = [...new Set(body.data.project_ids)]
  const id = uuidv7()
  const secret = url === null ? null : generateToken('whs')
  const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`
      select agent_connect(${id}, ${body.data.name}, ${projects}::uuid[], ${body.data.reach}, ${AGENT_RIGHTS}::text[],
                           ${url}, ${secret}) as ok`
    if (!r?.ok) return false
    /* Read only from the start, when the window said so — in this
       transaction, so an agent is never left with full access when this
       step fails. It only narrows;
       giving full access back is the sign-in role's alone. */
    if (body.data.read_only === true) {
      const [ro] = await tx<{ ok: boolean }[]>`select agent_born_read_only(${id}) as ok`
      if (!ro?.ok) throw new Error('agent_born_read_only refused the agent it was connecting')
    }
    if (shape === 'claude_routine') await tx`select agent_webhook_shape(${id}, ${shape})`
    if (keyed) await tx`select * from agent_webhook_authorization(${id}, ${seal('webhook', keyed)})`
    /* Whether it holds the receiver's key, never the key. */
    await record(tx, ctx, 'agent.connect', {
      meta: {
        agent_id: id,
        name: body.data.name,
        ...(shape === 'claude_routine' ? { shape } : {}),
        ...(keyed ? { authorization: 'set' } : {}),
      },
    })
    return true
  })
  /* The same answer for a project somebody is not on as for one that is not
     there: which projects exist is not this endpoint's to tell. */
  if (!made) return c.json(notTheirs, 404)
  /* No list on its token: what an agent reaches is its places, which its
     page changes after this. A list here
     would now bound it to the projects it was born with — migration 191.
     Not read-only of its own: the agent's word, set above in the same
     transaction that made it, already holds it, and a token marked so
     would stay read-only when whoever connected the agent gives it full
     access on its page. */
  const token = await issueApiToken(id, ctx.workspaceId, body.data.name, [], TOKEN_DAYS, ctx.checkedAt ?? null)
  return c.json({ agent_id: id, token, ...(secret ? { secret } : {}) }, 201)
})

agents.delete('/agents/:id', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  /* Asked of `can()` first, and again on the row by `agent_disconnect`.
     Not this one's to end is said as not there, as it always was. */
  if ((await mayManage(ctx, id, 'agent.remove')) !== 'yes') return c.json({ error: { code: 'not_found' } }, 404)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`select agent_disconnect(${id}) as ok`
    if (!r?.ok) return false
    await record(tx, ctx, 'agent.disconnect', { meta: { agent_id: id } })
    return true
  })
  return done ? c.json({ ok: true }) : c.json({ error: { code: 'not_found' } }, 404)
})

/**
 * Renaming one — and its other settings:
 * whom it takes work from, the people it
 * takes it from, and how it runs. Whoever
 * manages it, in a session of their own; each definer asks the same again
 * on the row.
 */
agents.patch('/agents/:id', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  const may = await mayManage(ctx, id)
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  const raw = await c.req.json().catch(() => null)
  /* Its webhook's key: a string sets or replaces
     it, null takes it off, absent leaves it. */
  const keyed = keyOf(raw)
  if (keyed === 'invalid') return c.json(badKey, 400)
  const said = (k: string) => raw !== null && typeof raw === 'object' && k in raw
  const named = said('name')
  /* Whom it takes work from. */
  const from = said('takes_work_from') ? WorkFromSaid.safeParse((raw as Record<string, unknown>).takes_work_from) : undefined
  if (from && !from.success) return c.json({ error: { code: 'invalid', message: 'Choose who can give it work.' } }, 400)
  /* The people it takes work from, and how it runs. */
  const settings = Settings.safeParse(raw ?? {})
  if (!settings.success) {
    const field = String(settings.error.issues[0]?.path[0] ?? '')
    return c.json({ error: { code: 'invalid', message: SETTING_REFUSED[field] ?? 'Give it a name.' } }, 400)
  }
  const s = settings.data
  const runtime = (['cli', 'model', 'thinking', 'concurrency', 'description'] as const).filter((k) => s[k] !== undefined)
  /* How it works. */
  const instructed = s.instructions !== undefined
  if (!named && keyed === undefined && from === undefined && s.people === undefined && runtime.length === 0 && !instructed) {
    return c.json({ error: { code: 'invalid', message: 'Give it a name.' } }, 400)
  }
  const body = z.object({ name: z.string().trim().min(1).max(60).optional() }).safeParse(raw)
  if (!body.success || (named && body.data.name === undefined)) {
    return c.json({ error: { code: 'invalid', message: 'Give it a name.' } }, 400)
  }
  const name = body.data.name
  const takes = from?.data
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    if (keyed !== undefined) {
      const [hook] = await tx<{ shape: string }[]>`select shape from agent_webhook_said(${id})`
      if (!hook) return 'no_webhook' as const
      if (keyed === null && hook.shape === 'claude_routine') return 'routine' as const
      const [h] = await tx<{ id: string; url: string; had: boolean }[]>`
        select * from agent_webhook_authorization(${id}, ${keyed === null ? null : seal('webhook', keyed)})`
      if (!h) return 'no_webhook' as const
      const change = keyChange(h.had, keyed)
      /* In the audit log as a webhook changed, by its host, saying what
         happened to the key and never what it is. */
      if (change) await record(tx, ctx, 'webhook.update', { meta: { id: h.id, host: hostOf(h.url), agent_id: id, authorization: change } })
    }
    if (name !== undefined) {
      const [was] = await tx<{ name: string }[]>`select name from actor where id = ${id}`
      const [r] = await tx<{ ok: boolean }[]>`select agent_rename(${id}, ${name}) as ok`
      if (!r?.ok) return false
      if (was && was.name !== name) {
        await record(tx, ctx, 'agent.rename', { meta: { agent_id: id, was: was.name, renamed: name } })
      }
    }
    if (instructed) {
      const [was] = await tx<{ name: string; instructions: string | null }[]>`
        select a.name, g.instructions from agent g join actor a on a.id = g.actor_id where g.actor_id = ${id}`
      const [r] = await tx<{ ok: boolean }[]>`select agent_instruct(${id}, ${s.instructions ?? null}) as ok`
      if (!was || !r?.ok) return false
      /* That they changed, never the words: they are its manager's prose. */
      if ((was.instructions ?? null) !== (s.instructions ?? null)) {
        await record(tx, ctx, 'agent.settings', { meta: { agent_id: id, name: was.name, changed: ['instructions'] } })
      }
    }
    if (takes === undefined && s.people === undefined && runtime.length === 0) return true
    const [was] = await tx<
      {
        takes_work_from: WorkFrom
        name: string
        cli: string
        model: string | null
        thinking: string | null
        concurrency: number
        description: string | null
        people: number
      }[]
    >`
      select g.takes_work_from, a.name, g.cli, g.model, g.thinking, g.concurrency, g.description,
             (select count(*) from agent_work_giver w where w.workspace_id = g.workspace_id and w.agent_id = g.actor_id)::int as people
      from agent g join actor a on a.id = g.actor_id where g.actor_id = ${id}`
    if (!was) return false
    /* The list first, so a switch to Chosen people never stands for a
       moment on the list before it. */
    let people = was.people
    const counted = async () => {
      const [n] = await tx<{ n: number }[]>`
        select count(*)::int as n from agent_work_giver w
        where w.workspace_id = ${ctx.workspaceId} and w.agent_id = ${id} and agent_picked(w.agent_id, w.workspace_id, w.actor_id)`
      return n?.n ?? 0
    }
    /* A list said beside another answer is not written: Only me and
       Everyone keep no list. */
    const listed = s.people !== undefined && (takes === undefined || takes === 'people')
    if (listed) {
      const [r] = await tx<{ ok: boolean }[]>`select agent_work_givers(${id}, ${[...new Set(s.people)]}::uuid[]) as ok`
      if (!r?.ok) return false
      people = await counted()
    }
    /* `people` alone is Chosen people; Chosen people with nobody but its
       connector is Only me — one meaning, one spelling — and any other
       answer keeps no list. */
    let now: WorkFrom = takes ?? was.takes_work_from
    if (takes === undefined && listed && people > 0) now = 'people'
    if (now === 'people' && !listed && takes !== undefined) people = await counted()
    if (now === 'people' && people === 0) now = 'connector'
    /* Antigravity on its connector's own subscription: switched to it with
       nothing said of whom it takes work from — a list of people none of
       whom can be chosen (none counted after the write) is nothing said —
       Everyone on its projects
       becomes Only me — Google's terms do not allow one subscription shared
       between people. A
       default, not a permission: Everyone chosen again after is taken. */
    if (takes === undefined && (!listed || people === 0) && s.cli === 'agy' && was.cli !== 'agy' && now === 'project') now = 'connector'
    if (now !== was.takes_work_from) {
      const [r] = await tx<{ ok: boolean }[]>`select agent_takes_work(${id}, ${now}) as ok`
      if (!r?.ok) return false
    }
    /* Whatever else is saved keeps no list — asked of the rows as they
       stand after the write, not of the count before it. */
    if (now !== 'people' && (was.people > 0 || listed)) {
      const [r] = await tx<{ ok: boolean }[]>`select agent_work_givers(${id}, '{}'::uuid[]) as ok`
      if (!r?.ok) return false
      people = 0
    }
    /* Assignments it already holds stay as they are; from now on only
       this decides who gives it more. */
    if (now !== was.takes_work_from || (now === 'people' && people !== was.people) || (now === 'people' && listed)) {
      await record(tx, ctx, 'agent.work_from', {
        meta: {
          agent_id: id,
          name: was.name,
          was: was.takes_work_from,
          takes_work_from: now,
          ...(now === 'people' ? { people } : {}),
        },
      })
    }
    if (runtime.length) {
      const next = {
        cli: s.cli ?? was.cli,
        model: s.model === undefined ? was.model : s.model,
        thinking: s.thinking === undefined ? was.thinking : s.thinking,
        concurrency: s.concurrency ?? was.concurrency,
        description: s.description === undefined ? was.description : s.description,
      }
      const [r] = await tx<{ ok: boolean }[]>`
        select agent_runtime(${id}, ${next.cli}, ${next.model}, ${next.thinking}, ${next.concurrency}, ${next.description}) as ok`
      if (!r?.ok) return false
      /* Which settings changed, and to what — never the description's words,
         which are its manager's prose. */
      const changed = runtime.filter((k) => next[k] !== was[k])
      if (changed.length) {
        await record(tx, ctx, 'agent.settings', {
          meta: {
            agent_id: id,
            name: was.name,
            changed,
            ...Object.fromEntries(changed.filter((k) => k !== 'description').map((k) => [k, next[k]])),
          },
        })
      }
    }
    return true
  })
  if (done === 'no_webhook') return c.json({ error: { code: 'invalid', message: 'This agent has no webhook.' } }, 400)
  if (done === 'routine') return c.json(routineNeedsToken, 400)
  return done ? c.json({ ok: true }) : c.json({ error: { code: 'not_found' } }, 404)
})

/** Whom it takes work from, as `PATCH` says it. */
const WorkFromSaid = z.enum(['connector', 'project', 'people'])

/** Empty is none: a field cleared is the CLI's own, or no description. */
const orNone = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v)

/**
 * The people it takes work from and how it runs, as `PATCH` says them.
 * Values among which the server chooses,
 * never a flag, a path or an argument: the CLI a word of the list, the
 * model an id that starts with a letter or a digit, thinking one of four.
 */
const Settings = z.object({
  people: z.array(z.uuid()).max(100).optional(),
  cli: RunnerCliName.optional(),
  model: z.preprocess(orNone, z.string().trim().regex(AGENT_MODEL).nullable()).optional(),
  thinking: z.preprocess(orNone, AgentThinking.nullable()).optional(),
  concurrency: z.int().min(1).max(AGENT_CONCURRENCY_MOST).optional(),
  description: z.preprocess(orNone, z.string().trim().min(1).max(255).nullable()).optional(),
  /* Its instructions: Markdown, up to `AGENT_INSTRUCTIONS_MOST` characters.
     Lines kept; empty is none. */
  instructions: z.preprocess(orNone, z.string().trim().min(1).max(AGENT_INSTRUCTIONS_MOST).nullable()).optional(),
})
/** What a refused setting says, by its field. */
const SETTING_REFUSED: Record<string, string> = {
  people: 'Choose up to 100 people.',
  cli: 'Choose a CLI from the list.',
  model: 'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.',
  thinking: 'Choose how hard it thinks.',
  concurrency: 'Choose from 1 to 8 at once.',
  description: 'Keep the description under 255 characters.',
  instructions: 'Keep the instructions under 4,000 characters.',
}

/** How a reach change is asked: MCP, or a webhook at an address in a shape. */
const Reach = z.discriminatedUnion('reach', [
  z.object({ reach: z.literal('mcp') }),
  z.object({ reach: z.literal('runner') }),
  z.object({
    reach: z.literal('webhook'),
    url: z.url().max(2000),
    shape: z.enum(['tuff', 'claude_routine']).default('tuff'),
    authorization: z.unknown().optional(),
  }),
])
/** Rolls the change back when a routine would be left without its token. */
class NoRoutineToken extends Error {}
/** What the audit line calls a reach: the shape stands for a webhook's. */
const reachName = (reach: string, shape: string | null) => (reach === 'webhook' ? (shape ?? 'tuff') : reach)

/**
 * How it is reached, changed after connecting.
 * MCP, a webhook or a Claude Code routine, and the
 * address. Whoever manages it, from a signed-in session of their own, as
 * connecting is: a token that could point an agent's deliveries somewhere
 * else could send its work anywhere.
 *
 * The address takes the same checks as at connecting. A new address or a
 * new shape takes the stored key off (`agent_reach`, migration 268) before
 * any key given here is set; a routine must end with one. A webhook made
 * here, or moved, is signed with a new secret, answered once, and what was
 * queued for the old receiver is not sent to the new one.
 */
agents.put('/agents/:id/reach', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  const may = await mayManage(ctx, id)
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  const raw = await c.req.json().catch(() => ({}))
  const body = Reach.safeParse(raw)
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const url = body.data.reach === 'webhook' ? body.data.url : null
  const shape = body.data.reach === 'webhook' ? body.data.shape : null
  const keyed = body.data.reach === 'webhook' ? keyOf(raw) : undefined
  if (keyed === 'invalid') return c.json(badKey, 400)
  if (shape === 'claude_routine') {
    if (!url || !ROUTINE_URL.test(url)) return c.json(badRoutine, 400)
  } else if (url !== null && !(await publicHttps(url))) {
    return c.json({ error: { code: 'invalid', message: 'An agent’s webhook needs a public https URL.' } }, 400)
  }
  /* Made whether or not it is needed: kept only by a webhook made here or
     moved to a new address or shape (`agent_reach`, migration 268). */
  const secret = url === null ? null : generateToken('whs')
  try {
    const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
      const [r] = await tx<
        {
          was_reach: string
          was_url: string | null
          was_shape: string | null
          had_key: boolean
          cleared: boolean
          hook_id: string | null
          new_secret: boolean
        }[]
      >`select * from agent_reach(${id}, ${body.data.reach}, ${url}, ${shape}, ${secret})`
      if (!r) return null
      /* What the key is after the change, before anything given here. */
      const kept = r.had_key && !r.cleared && body.data.reach === 'webhook'
      if (keyed !== undefined && r.hook_id) {
        await tx`select * from agent_webhook_authorization(${id}, ${keyed === null ? null : seal('webhook', keyed)})`
      }
      const holds = typeof keyed === 'string' || (kept && keyed !== null)
      if (shape === 'claude_routine' && !holds) throw new NoRoutineToken()
      const was = reachName(r.was_reach, r.was_shape)
      const now = reachName(body.data.reach, shape)
      const moved = was !== now || (url !== null && url !== r.was_url)
      const key =
        r.had_key && (r.cleared || keyed === null)
          ? typeof keyed === 'string'
            ? 'changed'
            : 'removed'
          : typeof keyed === 'string'
            ? kept
              ? 'changed'
              : 'set'
            : null
      /* By its host and what happened to the key, never the address's
         path, which can carry a receiver's secret, nor the key. */
      if (moved || key) {
        const [a] = await tx<{ name: string }[]>`select name from actor where id = ${id}`
        await record(tx, ctx, 'agent.reach', {
          meta: {
            agent_id: id,
            name: a?.name ?? '',
            was,
            reach: now,
            ...(r.was_url && was !== 'mcp' ? { was_host: hostOf(r.was_url) } : {}),
            ...(url ? { host: hostOf(url) } : {}),
            ...(key ? { authorization: key } : {}),
          },
        })
      }
      /* A new secret is said once, for a webhook Tuff signs; a routine
         is not signed, so it has none to show. */
      return { rekeyed: r.new_secret && shape === 'tuff', cleared: r.cleared }
    })
    if (!done) return c.json({ error: { code: 'not_found' } }, 404)
    return c.json({
      ok: true,
      authorization_cleared: done.cleared,
      ...(done.rekeyed && secret ? { secret } : {}),
    })
  } catch (e) {
    if (e instanceof NoRoutineToken) return c.json(routineNeedsToken, 400)
    throw e
  }
})

/**
 * A new token, the old one ended in the same press.
 * Shown once, as at connecting: after this only its hash is kept. For a
 * token that leaked, or a setup lost; the agent keeps its places, its
 * tasks and its webhook.
 */
agents.post('/agents/:id/token', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  const may = await mayManage(ctx, id)
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  /* On the sign-in connection: ending tokens is `tracker_auth`'s (migration 308). */
  const name = await asAuthActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`select agent_end_tokens(${id}) as ok`
    if (!r?.ok) return null
    const [a] = await tx<{ name: string }[]>`select name from actor where id = ${id}`
    await record(tx, ctx, 'agent.token', { meta: { agent_id: id } })
    return a?.name ?? 'Agent'
  })
  if (name === null) return c.json({ error: { code: 'not_found' } }, 404)
  const token = await issueApiToken(id, ctx.workspaceId, name, [], TOKEN_DAYS, ctx.checkedAt ?? null)
  return c.json({ token }, 201)
})

/**
 * Read only, or full access. Read only:
 * whoever connected it or the owner (`agent.remove`, taking access away);
 * full access: whoever connected it alone (`agent.manage`). From a session
 * of their own, never through a token; `agent_set_read_only` asks the same
 * again on the row. On at once: its tokens are read again on every request.
 */
agents.put('/agents/:id/access', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  const body = z.object({ read_only: z.boolean() }).safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const readOnly = body.data.read_only
  const may = await mayManage(ctx, id, readOnly ? 'agent.remove' : 'agent.manage')
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') {
    return c.json({ error: { code: 'forbidden', message: 'Only whoever connected this agent can give it full access.' } }, 403)
  }
  /* On the sign-in connection: widening what a token may do is
     `tracker_auth`'s, as making one is (migration 308). */
  const done = await asAuthActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [was] = await tx<{ read_only: boolean }[]>`select read_only from agent where actor_id = ${id}`
    const [r] = await tx<{ name: string | null }[]>`select agent_set_read_only(${id}, ${readOnly}) as name`
    if (!r?.name) return false
    if (was && was.read_only !== readOnly) {
      await record(tx, ctx, 'agent.access', { meta: { agent_id: id, name: r.name, read_only: readOnly } })
    }
    return true
  })
  return done ? c.json({ ok: true }) : c.json({ error: { code: 'not_found' } }, 404)
})

/**
 * Its switch to push, merge and delete branches without asking.
 * On: `agent.git_without_asking`, whoever
 * connected it or the owner, in person, an agent reached by runner; off:
 * `agent.git_without_asking.off`, the same people, and open to an unproved
 * address and on a workspace's own domain, as it only narrows. A session
 * only, never a token; `agent_git_without_asking` (migration 504) asks the
 * same again on the row, locked. The row is read, changed and the audit
 * line written in one transaction, so the line says what the change was.
 * Read by its runner as its next run is taken.
 */
agents.put('/agents/:id/git-without-asking', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || ctx.agent || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  const body = z
    .object({ on: z.boolean() })
    .strict()
    .safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid', message: 'Say on: true or false.' } }, 400)
  const on = body.data.on
  if (!z.uuid().safeParse(id).success) return c.json({ error: { code: 'not_found' } }, 404)
  const said = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [g] = await tx<{ created_by: string; reach: string }[]>`
      select created_by, reach from agent
      where actor_id = ${id} and workspace_id = ${ctx.workspaceId} and deleted_at is null`
    if (!g) return 'gone' as const
    if (!allow(ctx, on ? 'agent.git_without_asking' : 'agent.git_without_asking.off', { connectedIt: g.created_by === ctx.actorId }))
      return 'no' as const
    if (on && g.reach !== 'runner') return 'no runner' as const
    const [r] = await tx<{ named: string | null; was: boolean | null }[]>`
      select named, was from agent_git_without_asking(${id}, ${on})`
    if (!r?.named) return 'no' as const
    /* Each change, with who and which way; nothing when it already was. */
    if (r.was !== on) await record(tx, ctx, 'agent.git_without_asking', { meta: { agent_id: id, name: r.named, on } })
    return 'done' as const
  })
  if (said === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (said === 'no runner') return c.json({ error: { code: 'invalid', message: 'Only an agent with a runner can do this.' } }, 400)
  if (said === 'no')
    return c.json({ error: { code: 'forbidden', message: 'Only whoever connected this agent or the owner can change this.' } }, 403)
  return c.json({ ok: true, git_without_asking: on })
})

/**
 * One connection Tuff's connector made as this agent, ended — its tokens
 * and its refresh.
 * The agent's other tokens and connections stay.
 */
agents.delete('/agents/:id/connections/:grant', async (c) => {
  const ctx = c.get('ctx')
  if (ctx.viaMcp || !ctx.sessionId) return c.json(forbidden, 403)
  const id = c.req.param('id')
  const grant = c.req.param('grant')
  const may = await mayManage(ctx, id, 'agent.remove')
  if (may === 'gone' || !z.uuid().safeParse(grant).success) return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  const client = await asAuthActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ client: string | null }[]>`select agent_oauth_end(${id}, ${grant}) as client`
    return r?.client ?? null
  })
  if (client === null) return c.json({ error: { code: 'not_found' } }, 404)
  await withoutActor(
    (tx) => tx`
      insert into security_event (id, workspace_id, actor_id, kind, meta)
      values (${uuidv7()}, ${ctx.workspaceId}, ${ctx.actorId}, 'agent_unlinked',
              ${tx.json({ actor_id: id, agent_id: id, client } as never)})`,
  )
  return c.json({ ok: true })
})

/**
 * Whether the one asking may do this to this agent, decided in `can()`:
 * `agent.manage` — its face, its name, its token, its reach — is whoever
 * connected it; `agent.remove` — disconnecting it, ending a connection made
 * as it — is the owner too. `gone` for an agent not in this workspace.
 */
export async function mayManage(
  ctx: AuthContext,
  id: string,
  action: 'agent.manage' | 'agent.remove' = 'agent.manage',
): Promise<'gone' | 'no' | 'yes'> {
  if (!z.uuid().safeParse(id).success) return 'gone'
  const [g] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ created_by: string }[]>`
    select created_by from agent where actor_id = ${id} and workspace_id = ${ctx.workspaceId} and deleted_at is null`,
  )
  if (!g) return 'gone'
  return allow(ctx, action, { connectedIt: g.created_by === ctx.actorId }) ? 'yes' : 'no'
}

/**
 * An agent's face. A person's own picture
 * (`/api/me/avatar`, `docs/specs/avatar.md`) with its limits, set by
 * whoever manages the agent. The row is written by `agent_face`, which
 * asks the same again: the actor table lets a person write only their own.
 */
agents.post('/agents/:id/avatar', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const may = await mayManage(ctx, id)
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  /* The person's allowance, shared with their own picture: the bytes a
     changed picture leaves go an hour later. */
  if (!(await spendOn(`picture:${ctx.actorId}`, 30, 3600))) {
    return c.json({ error: { code: 'rate_limited', message: 'Too many picture uploads. Try again later.' } }, 429)
  }
  const form = await c.req.formData().catch(() => null)
  const picked = form?.get('file')
  if (!(picked instanceof File)) return c.json({ error: { code: 'invalid' } }, 400)
  if (picked.size > 2 * 1024 * 1024) {
    return c.json({ error: { code: 'too_large', message: 'Images can be up to 2 MB.' } }, 413)
  }
  /* By its bytes, never the type the form says (`rasterOf`). */
  const bytes = new Uint8Array(await picked.arrayBuffer())
  const type = rasterOf(bytes)
  if (!type) return c.json({ error: { code: 'invalid', message: 'Use a PNG, JPEG, GIF or WebP image.' } }, 400)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const stored = await put(ctx.workspaceId, bytes, type)
    const [r] = await tx<{ ok: boolean }[]>`select agent_face(${id}, ${stored.key}) as ok`
    return r?.ok === true
  })
  /* Not recorded, as a person's face is not. */
  return done ? c.json({ ok: true }) : c.json({ error: { code: 'not_found' } }, 404)
})

/**
 * One of the premade faces. The same
 * allowance as a picture, and no bytes: the key is `preset:<id>`, or
 * `preset:<id>:<tint>` with one of the twelve glazes, and only the ids and
 * tints the product draws are taken. Whoever may change its face may
 * change its tint — they are one press.
 */
agents.put('/agents/:id/avatar', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const may = await mayManage(ctx, id)
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  if (!(await spendOn(`picture:${ctx.actorId}`, 30, 3600))) {
    return c.json({ error: { code: 'rate_limited', message: 'Too many picture uploads. Try again later.' } }, 429)
  }
  const body = AgentFacePick.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid', message: 'Pick one of the faces.' } }, 400)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`select agent_face(${id}, ${presetKey(body.data.preset, body.data.tint)}) as ok`
    return r?.ok === true
  })
  /* Not recorded, as a picture is not. */
  return done ? c.json({ ok: true }) : c.json({ error: { code: 'not_found' } }, 404)
})

/** Back to its letters. */
agents.delete('/agents/:id/avatar', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const may = await mayManage(ctx, id)
  if (may === 'gone') return c.json({ error: { code: 'not_found' } }, 404)
  if (may === 'no') return c.json(forbidden, 403)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`select agent_face(${id}, null) as ok`
    return r?.ok === true
  })
  return done ? c.json({ ok: true }) : c.json({ error: { code: 'not_found' } }, 404)
})

/**
 * What an agent says it is doing now. The
 * caller's own and nobody else's: only an agent (`agent.status`), and the
 * row's policy holds it to the caller besides. `doing: null` takes it away.
 * The task must be one it can see, as any read of it would be.
 */
const Say = z.object({
  task_id: z.uuid().nullable().optional(),
  /* The room it is said for, and the thread in it: the room
     says "Grok · reading the triage…" under its line while it lasts. */
  conversation_id: z.uuid().nullable().optional(),
  thread_id: z.uuid().nullable().optional(),
  /* Long enough to be cleaned and cut rather than refused: an agent that
     says too much is cut to 120, not turned away mid-work. */
  doing: z.string().max(2000).nullable(),
})
agents.put('/me/status', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'agent.status')) return c.json(forbidden, 403)
  const body = Say.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const doing = body.data.doing === null ? null : cleanDoing(body.data.doing)
  if (doing === '') return c.json({ error: { code: 'invalid', message: 'Say what you are doing, or null to stop.' } }, 400)
  const taskId = body.data.task_id ?? null
  const room = body.data.conversation_id ?? null
  /* A thread is in a room; named alone it is refused, not guessed. */
  if (!room && body.data.thread_id) return c.json({ error: { code: 'invalid', message: 'A thread needs its conversation_id.' } }, 400)
  const thread = room ? (body.data.thread_id ?? null) : null
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    if (doing === null) {
      /* Its hooked runs are not closed here: the status is one row an
         agent, which every terminal on its token shares, and one session
         saying it stopped would end another's run. The session's own hook
         sends its end. */
      const { tell, rooms } = await stopDoing(tx, ctx.actorId)
      for (const p of tell) await publish(`project:${p}`, 'agent.status', { agent_id: ctx.actorId, task_id: null }, tx)
      for (const r of rooms) await publish(`conversation:${r}`, 'agent.working', { conversation_id: r, agent_id: ctx.actorId }, tx)
      return { status: null }
    }
    if (taskId) {
      const [seen] = await tx`select 1 from task where id = ${taskId} and deleted_at is null`
      if (!seen) return null
    }
    /* The room as any read of it would be: one it cannot open is not there.
       And the thread one of its messages, a thread's head. */
    if (room) {
      const [seen] = await tx<{ ok: boolean }[]>`select can_see_conversation(${room}) as ok`
      if (!seen?.ok) return null
      if (thread) {
        const [head] = await tx`
          select 1 from message where id = ${thread} and conversation_id = ${room} and parent_id is null and deleted_at is null`
        if (!head) return null
      }
    }
    /* Said about a thing a person stopped it on: not kept, and the answer
       says so — the word an agent without a runner reads, in the call it
       makes every two minutes while it works. */
    for (const on of [taskId, room]) {
      if (!on) continue
      const stopped = await stoppedOn(tx, ctx.actorId, on)
      if (stopped) return { status: null, stopped }
    }
    const { status, tell, rooms } = await sayDoing(tx, ctx.actorId, ctx.workspaceId, { task: taskId, room, thread }, doing)
    /* The task's id only to the project it is in: a move from A to B tells
       A too, and B's task is nothing A may know exists. */
    for (const p of tell)
      await publish(`project:${p}`, 'agent.status', { agent_id: ctx.actorId, task_id: p === status?.project_id ? taskId : null }, tx)
    /* And a room's only on the room's own topic — never the project's, so a
       chosen room's people alone hear that anything is happening there. */
    for (const r of rooms) await publish(`conversation:${r}`, 'agent.working', { conversation_id: r, agent_id: ctx.actorId }, tx)
    return { status }
  })
  if (!done) return c.json({ error: { code: 'not_found' } }, 404)
  return c.json(done)
})

/**
 * The live statuses the reader may see, in one short answer — what a screen
 * asks again when its project's socket says one changed, instead of the
 * whole roster.
 */
agents.get('/working', async (c) => {
  const ctx = c.get('ctx')
  if (!allow(ctx, 'people.read')) return c.json(forbidden, 403)
  const working = await withActor(ctx.actorId, ctx.workspaceId, (tx) => liveStatuses(tx))
  return c.json({ working })
})

/**
 * The agents at work in one room — woken there for a message, or saying
 * they are. What the room
 * reads again when its socket says `agent.working`. A room the reader
 * cannot open is not there.
 */
agents.get('/conversations/:id/working', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json({ error: { code: 'not_found' } }, 404)
  const working = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [seen] = await tx<{ ok: boolean }[]>`select can_see_conversation(${id}) as ok`
    if (!seen?.ok) return null
    const here = await inRoom(tx, id)
    if (here.length === 0) return here
    /* Whether the reader may stop each — `agent.stop`, an agent without a
       runner. */
    const [room] = await tx<{ project_id: string | null }[]>`select project_id from conversation where id = ${id}`
    const may = await stoppableHere(
      tx,
      ctx,
      here.map((w) => w.agent_id),
      room?.project_id ?? null,
    )
    return here.map((w) => ({ ...w, can_stop: may.has(w.agent_id) }))
  })
  if (!working) return c.json({ error: { code: 'not_found' } }, 404)
  return c.json({ working })
})

/**
 * Stop, for an agent without a runner.
 * Nothing of Tuff's runs on its machine to end, so Stop
 * is a word it reads where it already reads (the answer to `set_status`,
 * `my_tasks`, the task) and `agent.stopped` sent to its webhook.
 *
 * `agent.stop`: whoever may give it work there, a person in a session of
 * their own — never an agent, never a token — who may write on the thing.
 * `agent_stop_work` asks again on the rows. An agent reached by runner is
 * `409`: its runs have their own Stop, which ends the process.
 */
const StopHere = z.union([z.object({ task_id: z.uuid() }).strict(), z.object({ conversation_id: z.uuid() }).strict()])
agents.post('/agents/:id/stop', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!z.uuid().safeParse(id).success) return c.json({ error: { code: 'not_found' } }, 404)
  /* Never an agent or a token, whatever it names: said before anything is read. */
  if (ctx.agent || ctx.viaMcp) return c.json(forbidden, 403)
  const body = StopHere.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: { code: 'invalid', message: 'Say the task_id or the conversation_id.' } }, 400)
  const type = 'task_id' in body.data ? ('task' as const) : ('conversation' as const)
  const object = 'task_id' in body.data ? body.data.task_id : body.data.conversation_id
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [a] = await tx<{ actor_id: string; name: string; takes_work_from: WorkFrom; created_by: string; reach: string }[]>`
      select g.actor_id, x.name, g.takes_work_from, g.created_by, g.reach
      from agent g join actor x on x.id = g.actor_id
      where g.actor_id = ${id} and g.workspace_id = ${ctx.workspaceId} and g.deleted_at is null`
    if (!a) return 'missing' as const
    /* The thing as the reader sees it: one they cannot is not there. */
    let project: string | null = null
    if (type === 'task') {
      const [t] = await tx<{ project_id: string }[]>`select project_id from task where id = ${object} and deleted_at is null`
      if (!t) return 'missing' as const
      project = t.project_id
    } else {
      const [seen] = await tx<{ ok: boolean }[]>`select can_see_conversation(${object}) as ok`
      if (!seen?.ok) return 'missing' as const
      const [room] = await tx<{ project_id: string | null }[]>`select project_id from conversation where id = ${object}`
      project = room?.project_id ?? null
    }
    /* The agent where a wake would reach it — on the thing's project, or
       in a room outside every project — or it was never at work there and
       is not here to stop (agent_stop_work asks again). */
    const [there] = project
      ? await tx<{ ok: boolean }[]>`
          select exists (select 1 from project_member
                         where project_id = ${project} and actor_id = ${id} and deleted_at is null) as ok`
      : await tx<{ ok: boolean }[]>`
          select exists (select 1 from conversation_member
                         where conversation_id = ${object} and actor_id = ${id}
                           and deleted_at is null and joined_at is not null) as ok`
    if (!there?.ok) return 'missing' as const
    if (!mayStopAgent(ctx, a, await connectorOf(tx, ctx))) return 'forbidden' as const
    if (project !== null && !allowIn(ctx, 'content.create', project)) return 'forbidden' as const
    if (a.reach === 'runner') return 'runner' as const
    const [s] = await tx<{ project_id: string | null; had_status: boolean; sent: boolean; fresh: boolean }[]>`
      select * from agent_stop_work(${id}, ${type}, ${object})`
    if (!s) return 'forbidden' as const
    /* Pressed again while the stop holds: the first press stands, and the
       feed says it once (migration 399). */
    if (s.fresh)
      await record(tx, ctx, 'agent.work_stopped', {
        projectId: project,
        objectType: type,
        objectId: object,
        meta: { agent_id: id, name: a.name },
        feedOnly: true,
      })
    /* Its hooked runs there ended with the press (agent_stop_work): their
       blocks hear it. */
    if (type === 'task' && project) {
      const ended = await tx<{ id: string }[]>`
        select id from agent_run
        where agent_id = ${id} and object_id = ${object} and workspace_id = ${ctx.workspaceId}
          and via = 'hooks' and state = 'stopped' and stopped_by = ${ctx.actorId} and finished_at = now()`
      for (const r of ended) await publish(`project:${project}`, 'agent.run', { run_id: r.id, task_id: object, agent_id: id }, tx)
    }
    /* The screens let its line go: the task's project, or the room's own topic. */
    if (type === 'task' && project) await publish(`project:${project}`, 'agent.status', { agent_id: id, task_id: object }, tx)
    if (type === 'conversation') await publish(`conversation:${object}`, 'agent.working', { conversation_id: object, agent_id: id }, tx)
    return 'ok' as const
  })
  if (done === 'missing') return c.json({ error: { code: 'not_found' } }, 404)
  if (done === 'forbidden') return c.json(forbidden, 403)
  if (done === 'runner')
    return c.json({ error: { code: 'conflict', message: 'This agent is reached by a runner: stop its run instead.' } }, 409)
  return c.json({ ok: true })
})
