import { createHash, randomBytes } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { z } from 'zod'
import { v7 as uuidv7 } from 'uuid'
import { generateKeyBetween } from 'fractional-indexing'
import { withActor, withoutActor, type Tx } from '../db.js'
import { allow, allowIn, hookContext, type AuthContext } from '../auth/context.js'
import { open, seal } from '../auth/seal.js'
import { forbidden, missing } from './objects.js'
import { record } from './activity.js'
import { origin } from './access.js'
import { clientOf, spendOn } from './limits.js'
import { told } from './chat.js'
import { listTaker } from './tasks.js'
import { LINES, notify } from '../notify.js'
import { publish } from '../realtime.js'
import { asLanguage, languageOf, type Language } from '../words.js'
import { fromSlack } from '../slackIn.js'
import { oneLine } from '../text.js'
import {
  SIGNS,
  TASK_SOURCES,
  againDoc,
  deliveryOf,
  fingerprintOf,
  hookSaid,
  messageOf,
  readDelivery,
  signedRight,
  taskDoc,
  type Message,
  type Read,
  type TaskSource,
} from '../hookTasks.js'

/*
 * Incoming webhooks into a room, in Slack's shape.
 *
 * Two halves. Signed in, a room's settings make, list, turn over and remove
 * its hooks, for whoever `can()` says may (`hook.manage`), never through a
 * token. Outside, `POST /hooks/rooms/:id/:secret` takes Slack's JSON from
 * anybody holding the address and puts a message in the room under the
 * hook's name, written as whoever made the hook.
 *
 * A hook can make tasks instead: in one list
 * of the room's project, from what Sentry, Vercel, GitHub Actions or any
 * JSON sends `POST /hooks/tasks/:id/:secret`, the same error making one
 * task and counting its repeats there.
 */

type Vars = { ctx: AuthContext }

/** The secret: 32 random bytes. Only its SHA-256 is kept. */
const newSecret = () => randomBytes(32).toString('base64url')
const hashOf = (secret: string) => createHash('sha256').update(secret).digest('hex')
const addressOf = (c: Context, id: string, secret: string, task = false) => `${origin(c)}/hooks/${task ? 'tasks' : 'rooms'}/${id}/${secret}`

/* --------------------------------------------------------- signed in */

export const roomHooks = new Hono<{ Variables: Vars }>()

type Room = { id: string; project_id: string | null; channel: boolean }

/** The room, if this person can see it — and whether they may manage its hooks. */
async function roomFor(ctx: AuthContext, roomId: string): Promise<{ room: Room; may: boolean } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(roomId)) return null
  const [room] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<Room[]>`select id, project_id, channel from conversation where id = ${roomId} and deleted_at is null`,
  )
  if (!room) return null
  return { room, may: room.channel && mayManage(ctx, room.project_id) }
}

/** `hook.manage`, asked of the room's project — or of no project, for a channel outside every one. */
export function mayManage(ctx: AuthContext, projectId: string | null): boolean {
  if (ctx.viaMcp) return false
  return projectId ? allowIn(ctx, 'hook.manage', projectId) : allow(ctx, 'hook.manage', { inProject: false })
}

roomHooks.get('/conversations/:id/hooks', async (c) => {
  const ctx = c.get('ctx')
  const found = await roomFor(ctx, c.req.param('id'))
  if (!found) return c.json(missing, 404)
  if (!found.may) return c.json(forbidden, 403)
  /* No secret, and none could come: the column is not the application's to read. */
  const { hooks, lists } = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const hooks = await tx<Record<string, unknown>[]>`
      /* Who answers for it: whoever made it, or last gave it a new URL. And
         whether it is stopped — its maker's account changed hands, and a new
         URL starts it again. And for a hook
         that makes tasks, its source, its list and whether its tool's
         signing secret is in. */
      select h.id, h.name, h.created_by, a.name as created_by_name, h.created_at, h.turned_at, h.last_used_at,
             h.stopped_at, case when h.list_id is null then 'room' else 'task' end as mode, h.source,
             h.list_id, l.name as list_name, coalesce(l.finishes, false) as list_finishes, h.signed
      from room_hook h join actor a on a.id = h.created_by
      left join task_list l on l.id = h.list_id and l.deleted_at is null
      where h.conversation_id = ${found.room.id} and h.deleted_at is null
      order by h.created_at`
    return { hooks, lists: await listsFor(tx, ctx, found.room.project_id) }
  })
  return c.json({ hooks, lists })
})

/**
 * The lists a task hook here may name: the room's project's, that finish
 * no work, with the agent each names — or null, in a room outside every
 * project or for somebody who may not make tasks on it.
 */
async function listsFor(tx: Tx, ctx: AuthContext, projectId: string | null) {
  if (!projectId || !allowIn(ctx, 'task.create', projectId)) return null
  return tx<{ id: string; name: string; agent_name: string | null }[]>`
    select l.id, l.name, a.name as agent_name
    from task_list l left join actor a on a.id = l.agent_id
    where l.project_id = ${projectId} and l.deleted_at is null and not l.finishes
    order by l.sort_key`
}

const HookName = z.string().max(200).transform(oneLine).pipe(z.string().min(1).max(80))
/** A tool's own signing secret, pasted: Sentry's client secret, Vercel's webhook secret, or one for Other. */
const SigningSecret = z
  .string()
  .trim()
  .min(8)
  .max(200)
  .regex(/^[\x21-\x7e]+$/)
/** Other's is somebody's own, not a tool's: long enough not to be guessed. */
const OTHER_SECRET_LEAST = 16

roomHooks.post('/conversations/:id/hooks', async (c) => {
  const ctx = c.get('ctx')
  const found = await roomFor(ctx, c.req.param('id'))
  if (!found) return c.json(missing, 404)
  if (!found.may) return c.json(forbidden, 403)
  const body = z
    .object({
      name: HookName,
      mode: z.enum(['room', 'task']).optional(),
      source: z.enum(TASK_SOURCES).optional(),
      list_id: z.uuid().optional(),
      signing_secret: SigningSecret.optional(),
    })
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid', message: 'Give the webhook a name.' } }, 400)
  const task = body.data.mode === 'task'
  /* A hook that makes tasks makes them as its maker: only in a project's
     channel, only for somebody who may make tasks there, into a list of
     that project. */
  if (task) {
    if (!body.data.source || !body.data.list_id) {
      return c.json({ error: { code: 'invalid', message: 'Choose what sends to it and a list.' } }, 400)
    }
    if (!found.room.project_id) {
      return c.json({ error: { code: 'invalid', message: 'Only a project’s channel can have a webhook that creates tasks.' } }, 400)
    }
    if (!allowIn(ctx, 'task.create', found.room.project_id)) return c.json(forbidden, 403)
  }
  const source: TaskSource | null = task ? body.data.source! : null
  if (source === 'generic' && body.data.signing_secret && body.data.signing_secret.length < OTHER_SECRET_LEAST) {
    return c.json({ error: { code: 'invalid', message: 'Use a signing secret of 16 characters or more.' } }, 400)
  }
  /* GitHub's secret is ours to make, and shown once; Sentry's and Vercel's
     are theirs, pasted now or once the tool has shown them; Other's is
     whoever sends to it's, if they sign at all. */
  const signing = source === 'github' ? newSecret() : source ? (body.data.signing_secret ?? null) : null
  /* Twenty a room — more is somebody looping, not a team — counted by
     `room_hook_make` under a lock on the room. */
  const id = uuidv7()
  const secret = newSecret()
  const made = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ said: 'made' | 'full' | 'list' | 'no' }[]>`
      select room_hook_make(${id}, ${found.room.id}, ${body.data.name}, ${hashOf(secret)},
                            ${task ? body.data.list_id! : null}::uuid, ${source ?? 'slack'},
                            ${signing ? seal('hook', signing) : null}) as said`
    if (r?.said === 'made') {
      await record(tx, ctx, 'hook.create', {
        projectId: found.room.project_id,
        meta: { id, room: found.room.id, name: body.data.name, ...(task ? { source, list: body.data.list_id } : {}) },
      })
    }
    return r?.said ?? 'no'
  })
  if (made === 'full') return c.json({ error: { code: 'conflict', message: 'A room can have 20 webhooks.' } }, 409)
  if (made === 'list') {
    return c.json({ error: { code: 'invalid', message: 'Choose a list of this project that doesn’t finish tasks.' } }, 400)
  }
  if (made !== 'made') return c.json(missing, 404)
  /* The address, once: nothing can show it again. And GitHub's secret,
     once, beside it. */
  return c.json(
    { id, name: body.data.name, url: addressOf(c, id, secret, task), ...(source === 'github' ? { signing_secret: signing } : {}) },
    201,
  )
})

/** A hook this person can see, with its room, for turning over or removing. */
async function hookFor(ctx: AuthContext, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const [h] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<
      {
        id: string
        name: string
        conversation_id: string
        project_id: string | null
        channel: boolean
        source: string
        list_id: string | null
      }[]
    >`
      select h.id, h.name, h.conversation_id, c.project_id, c.channel, h.source, h.list_id
      from room_hook h join conversation c on c.id = h.conversation_id
      where h.id = ${id} and h.deleted_at is null and c.deleted_at is null`,
  )
  return h ?? null
}

/** A turn whose signing secret the database refused: the whole of it rolled back. */
class NotTurned extends Error {}

roomHooks.post('/hooks/:id/turn', async (c) => {
  const ctx = c.get('ctx')
  const h = await hookFor(ctx, c.req.param('id'))
  if (!h) return c.json(missing, 404)
  if (!mayManage(ctx, h.project_id)) return c.json(forbidden, 403)
  /* A task hook is its maker's from now on, and makes tasks as them. */
  const task = h.list_id !== null
  if (task && !(h.project_id && allowIn(ctx, 'task.create', h.project_id))) return c.json(forbidden, 403)
  const secret = newSecret()
  /* GitHub's signing secret is ours, and goes with the old address. */
  const signing = h.source === 'github' ? newSecret() : null
  /* All of it or none: an address turned whose new signing secret was not
     kept would take nothing GitHub sends from then on. */
  const ok = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`select room_hook_turn(${h.id}, ${hashOf(secret)}) as ok`
    if (!r?.ok) return false
    if (signing) {
      const [s] = await tx<{ ok: boolean }[]>`select room_hook_sign(${h.id}, ${seal('hook', signing)}) as ok`
      if (!s?.ok) throw new NotTurned()
    }
    await record(tx, ctx, 'hook.turn', { projectId: h.project_id, meta: { id: h.id, room: h.conversation_id } })
    return true
  }).catch((e) => {
    if (e instanceof NotTurned) return false
    throw e
  })
  if (!ok) return c.json(missing, 404)
  return c.json({ id: h.id, name: h.name, url: addressOf(c, h.id, secret, task), ...(signing ? { signing_secret: signing } : {}) })
})

/* Sentry's or Vercel's own signing secret, pasted once the tool shows it,
   or a new one in its place; or one for Other, which signs from then on.
   Kept sealed, never shown again.
   Whoever sets it answers for the hook from then on, as a new URL makes
   them (`room_hook_sign`). */
roomHooks.put('/hooks/:id/signing-secret', async (c) => {
  const ctx = c.get('ctx')
  const h = await hookFor(ctx, c.req.param('id'))
  if (!h) return c.json(missing, 404)
  if (!mayManage(ctx, h.project_id)) return c.json(forbidden, 403)
  if (h.source !== 'sentry' && h.source !== 'vercel' && h.source !== 'generic') {
    return c.json({ error: { code: 'invalid', message: 'This webhook doesn’t take a signing secret.' } }, 400)
  }
  if (!(h.project_id && allowIn(ctx, 'task.create', h.project_id))) return c.json(forbidden, 403)
  const body = z.object({ secret: SigningSecret }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid', message: 'Paste the secret the tool shows you.' } }, 400)
  if (h.source === 'generic' && body.data.secret.length < OTHER_SECRET_LEAST) {
    return c.json({ error: { code: 'invalid', message: 'Use a signing secret of 16 characters or more.' } }, 400)
  }
  const ok = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx<{ ok: boolean }[]>`select room_hook_sign(${h.id}, ${seal('hook', body.data.secret)}) as ok`
    if (r?.ok) await record(tx, ctx, 'hook.sign', { projectId: h.project_id, meta: { id: h.id, room: h.conversation_id } })
    return r?.ok === true
  })
  if (!ok) return c.json(missing, 404)
  return c.json({ ok: true })
})

roomHooks.delete('/hooks/:id', async (c) => {
  const ctx = c.get('ctx')
  const h = await hookFor(ctx, c.req.param('id'))
  if (!h) return c.json(missing, 404)
  if (!mayManage(ctx, h.project_id)) return c.json(forbidden, 403)
  await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    await tx`update room_hook set deleted_at = now() where id = ${h.id} and deleted_at is null`
    await record(tx, ctx, 'hook.remove', { projectId: h.project_id, meta: { id: h.id, room: h.conversation_id } })
  })
  return c.json({ ok: true })
})

/* ----------------------------------------------------------- outside */

export const incomingHooks = new Hono()

/* Slack's answers are plain words, and so are these. */
const say = (c: Context, status: 200 | 400 | 401 | 404 | 429, words: string) => {
  c.header('cache-control', 'no-store')
  return c.text(words, status)
}

/** Per hook, per room, per address asking: Slack's one a second, with short bursts. */
export const HOOK_PER_MINUTE = 60
export const ROOM_PER_MINUTE = 120
export const WORKSPACE_PER_MINUTE = 300
/* Generous: Zapier, GitHub Actions and the like post for many companies
   from a few addresses. It only slows guessing; the three above do the
   real work. */
export const SOURCE_PER_MINUTE = 3000

incomingHooks.post('/hooks/rooms/:id/:secret', async (c) => {
  /* Counted before anything is looked up: guessing at addresses is slow
     as well as hopeless. */
  if (!(await spendOn(`hookin:src:${clientOf(c)}`, SOURCE_PER_MINUTE, 60))) {
    c.header('retry-after', '60')
    return say(c, 429, 'rate_limited')
  }
  const id = c.req.param('id')
  const secret = c.req.param('secret')
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[A-Za-z0-9_-]{20,100}$/.test(secret)) return say(c, 404, 'no_service')

  /* The body first, as Slack reads it: JSON, or a form with `payload`. */
  const type = c.req.header('content-type') ?? ''
  let payload: unknown
  try {
    if (type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data')) {
      const form = await c.req.parseBody()
      const raw = form.payload
      if (typeof raw !== 'string') return say(c, 400, 'invalid_payload')
      payload = JSON.parse(raw)
    } else {
      payload = JSON.parse(await c.req.text())
    }
  } catch {
    return say(c, 400, 'invalid_payload')
  }

  /* Then the hook, found only by its hash: an unknown id and a wrong
     secret are the same answer. */
  const [hook] = await withoutActor(
    (tx) => tx<{ workspace_id: string; conversation_id: string; created_by: string; name: string }[]>`
      select * from room_hook_take(${id}, ${hashOf(secret)})`,
  )
  if (!hook) return say(c, 404, 'no_service')
  if (
    !(await spendOn(`hookin:hook:${id}`, HOOK_PER_MINUTE, 60)) ||
    !(await spendOn(`hookin:room:${hook.conversation_id}`, ROOM_PER_MINUTE, 60)) ||
    !(await spendOn(`hookin:ws:${hook.workspace_id}`, WORKSPACE_PER_MINUTE, 60))
  ) {
    c.header('retry-after', '60')
    return say(c, 429, 'rate_limited')
  }

  const made = fromSlack(payload)
  if ('refused' in made) return say(c, 400, made.refused)

  /*
   * Written as whoever made the hook, under their own policies: somebody
   * taken off the project or out of the channel leaves a hook that posts
   * nothing. Under the hook's name, with no face, marked as the hook's —
   * nobody edits it as their own, and nobody is told: no mention node is
   * ever made, so `notify` has nothing to say and is not asked.
   */
  const messageId = uuidv7()
  const written = await withActor(hook.created_by, hook.workspace_id, async (tx) => {
    const [room] = await tx<{ ok: boolean }[]>`select can_see_conversation(${hook.conversation_id}) as ok`
    if (!room?.ok) return false
    await tx`
      insert into message (id, workspace_id, conversation_id, author_id, body, origin, said_as, hook_id)
      values (${messageId}, ${hook.workspace_id}, ${hook.conversation_id}, ${hook.created_by},
              ${tx.json(made.doc as never)}, 'system'::origin_kind, ${hook.name}, ${id})`
    return true
  })
  if (!written) return say(c, 404, 'channel_not_found')
  /* Last used: only a post it took. */
  await withoutActor((tx) => tx`select room_hook_used(${id})`).catch(() => {})
  await told(hook.created_by, hook.workspace_id, hook.conversation_id, messageId, null, null).catch(() => {})
  return say(c, 200, 'ok')
})

/* ------------------------------------------------ outside: tasks */

/** New tasks a hook makes in an hour — a repeat is not one (`hook-tasks.md`, "Sizes and rates"). */
export const HOOK_TASKS_PER_HOUR = 60

type TaskHook = {
  workspace_id: string
  conversation_id: string
  project_id: string
  list_id: string
  list_ok: boolean
  created_by: string
  name: string
  source: TaskSource
  signing_enc: string | null
}

incomingHooks.post('/hooks/tasks/:id/:secret', async (c) => {
  if (!(await spendOn(`hookin:src:${clientOf(c)}`, SOURCE_PER_MINUTE, 60))) {
    c.header('retry-after', '60')
    return say(c, 429, 'rate_limited')
  }
  const id = c.req.param('id')
  const secret = c.req.param('secret')
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[A-Za-z0-9_-]{20,100}$/.test(secret)) return say(c, 404, 'no_service')

  /* The hook, found only by its hash, and only while its maker may still
     manage the room's hooks and make tasks on its project — before a byte
     of the body is read. */
  const [hook] = await withoutActor((tx) => tx<TaskHook[]>`select * from room_hook_take_task(${id}, ${hashOf(secret)})`)
  if (!hook) return say(c, 404, 'no_service')
  if (!hook.list_ok) return say(c, 404, 'list_not_found')

  /* Whether it must be signed, may be, or is a source this server does
     not know — refused, never let through. A hook that must be signed and
     has no secret yet is refused before its body is read or hashed; a
     secret that cannot be opened is no secret. */
  const rule = Object.hasOwn(SIGNS, hook.source) ? SIGNS[hook.source] : null
  if (!rule) return say(c, 404, 'no_service')
  const key = hook.signing_enc ? open('hook', hook.signing_enc) : null
  if ((rule === 'must' || hook.signing_enc) && !key) return say(c, 401, 'no_signing_secret')

  /* The bytes as they arrived — what a signature is over — within the
     megabyte `routes.ts` holds the request to; and its tool's signature
     over them, before a byte is parsed. */
  const raw = new Uint8Array(await c.req.arrayBuffer())
  const header = (name: string) => c.req.header(name)
  if (key && !signedRight(hook.source, raw, header, key)) return say(c, 401, 'invalid_signature')
  if (
    !(await spendOn(`hookin:hook:${id}`, HOOK_PER_MINUTE, 60)) ||
    !(await spendOn(`hookin:room:${hook.conversation_id}`, ROOM_PER_MINUTE, 60)) ||
    !(await spendOn(`hookin:ws:${hook.workspace_id}`, WORKSPACE_PER_MINUTE, 60))
  ) {
    c.header('retry-after', '60')
    return say(c, 429, 'rate_limited')
  }

  let payload: unknown
  try {
    payload = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw))
  } catch {
    return say(c, 400, 'invalid_payload')
  }

  /* Written as whoever made the hook, with their rights read now. */
  const ctx = await hookContext(hook.created_by, hook.workspace_id, id)
  if (!ctx || !allowIn(ctx, 'task.create', hook.project_id)) return say(c, 404, 'no_service')
  /* The maker's language, the delivery read, and whether it repeats a task
     still open — which needs no description, so nothing of it is read. */
  const { l, read, repeats } = await withActor(hook.created_by, hook.workspace_id, async (tx) => {
    const l = asLanguage(await languageOf(tx, hook.created_by))
    const read = readDelivery(hook.source, payload, header, l)
    return { l, read, repeats: read.kind === 'task' && (await openTaskOf(tx, ctx, id, fingerprintOf(hook.source, read.key))) !== null }
  })
  if (read.kind === 'ignored') return say(c, 200, 'ignored')
  if (read.kind === 'ping') return say(c, 200, 'ok')
  if (read.kind === 'refused') return say(c, 400, read.said)
  /* Other's text is Markdown, read by a worker — before the transaction,
     so no connection is held while it waits for one. It never fails:
     what cannot be read in time is kept as plain words. */
  const take = (said: Message | null) =>
    withActor(hook.created_by, hook.workspace_id, (tx) => takeTask(tx, ctx, id, hashOf(secret), hook, read, l, said)).catch((e) => {
      /* Nothing kept, the delivery's mark included: sent again once the
         hour or the list allows, it is taken. */
      if (e instanceof Held) return e.said
      throw e
    })
  const unread = () => messageOf(hook.source, read.message, `hook:${id}`)
  let said = await take(repeats ? null : await unread())
  /* Its task finished or went while it was looked at: a task after all. */
  if (said === 'unread') said = await take(await unread())
  if (said === 'stopped' || said === 'unread') return say(c, 404, 'no_service')
  if (said === 'rate') {
    c.header('retry-after', '3600')
    return say(c, 429, 'rate_limited')
  }
  if (said === 'gone') return say(c, 404, 'list_not_found')
  if (said === 'duplicate') return say(c, 200, 'duplicate')
  await withoutActor((tx) => tx`select room_hook_used(${id})`).catch(() => {})
  return say(c, 200, 'ok')
})

/** The open task this hook made for a fingerprint, if there is one. */
async function openTaskOf(tx: Tx, ctx: AuthContext, hookId: string, fp: string) {
  const [had] = await tx<{ task_id: string; comment_id: string | null; seen: number; project_id: string }[]>`
    select h.task_id, h.comment_id, h.seen, t.project_id
    from hook_task h join task t on t.id = h.task_id
    where h.workspace_id = ${ctx.workspaceId} and h.hook_id = ${hookId} and h.fingerprint = ${fp}
      and t.deleted_at is null and t.completed_at is null
    order by h.made_at desc
    limit 1`
  return had ?? null
}

/** A delivery nothing was made of, thrown so its transaction keeps nothing. */
class Held extends Error {
  constructor(readonly said: 'rate' | 'gone' | 'stopped' | 'unread') {
    super(said)
  }
}

/**
 * The task for a delivery.
 * An open task this hook made for the same fingerprint
 * counts the repeat, in one comment kept up to date; otherwise a new task
 * at the head of the hook's list, given to the list's agent by the one
 * path a task made with nobody on it takes. A delivery this hook took in
 * the last three days is taken once (`hook_delivery_new`) — and only once
 * it made or counted something: a delivery held by the hour's allowance or
 * a list gone throws `Held`, and the transaction, its mark with it, is
 * rolled back, so the tool's retry is taken rather than answered
 * `duplicate` (the second review of).
 *
 * All of it in the maker's one transaction, and nothing in it takes a
 * second connection from the pool: the lock below is held to the end, and
 * twenty arrivals of one new error each holding a connection while the
 * first waited for another stalled every request until the statement
 * timeout (the review of).
 */
async function takeTask(
  tx: Tx,
  ctx: AuthContext,
  hookId: string,
  hash: string,
  hook: TaskHook,
  read: Extract<Read, { kind: 'task' }>,
  l: Language,
  said: Message | null,
): Promise<'made' | 'counted' | 'duplicate'> {
  /* The hook asked again, now: removed, stopped, its maker's rights gone,
     its secret, its list, its project or the person it answers for changed
     while its text was read — it makes nothing (the review of). */
  const [still] = await tx<{ created_by: string; signing_enc: string | null; list_id: string; project_id: string }[]>`
    select created_by, signing_enc, list_id, project_id from room_hook_take_task(${hookId}, ${hash})`
  if (
    !still ||
    still.created_by !== hook.created_by ||
    still.signing_enc !== hook.signing_enc ||
    still.list_id !== hook.list_id ||
    still.project_id !== hook.project_id
  )
    throw new Held('stopped')
  if (read.once) {
    const [fresh] = await tx<{ ok: boolean }[]>`
      select hook_delivery_new(${hookId}, ${deliveryOf(hook.source, read.once)}) as ok`
    if (!fresh?.ok) return 'duplicate'
  }
  const fp = fingerprintOf(hook.source, read.key)
  /* Two arrivals of one new error at once make one task: the second waits
     here, then finds the first's row. */
  await tx`select pg_advisory_xact_lock(hashtextextended(${`hook-task:${hookId}:${fp}`}, 0))`
  const had = await openTaskOf(tx, ctx, hookId, fp)
  if (had) {
    const now = new Date()
    const seen = had.seen + 1
    const doc = againDoc(seen, now, read.url, l)
    let commentId = had.comment_id
    if (commentId) {
      const kept = await tx`
        update comment set body = ${tx.json(doc as never)}, updated_at = now()
        where id = ${commentId} and author_id = ${ctx.actorId} and deleted_at is null
        returning id`
      if (!kept.length) commentId = null
      /* Rewritten in place: told to the project's screens, not the feed. */ else
        await publish(
          `project:${had.project_id}`,
          'task.comment.edit',
          { object_type: 'task', object_id: had.task_id, actor_id: ctx.actorId, tab: null },
          tx,
        )
    }
    if (!commentId) {
      commentId = uuidv7()
      await tx`
        insert into comment (id, workspace_id, project_id, object_type, object_id, author_id, body, origin, said_as)
        values (${commentId}, ${ctx.workspaceId}, ${had.project_id}, 'task', ${had.task_id}, ${ctx.actorId},
                ${tx.json(doc as never)}, 'system'::origin_kind, ${hook.name})`
      await record(tx, ctx, 'task.comment', { projectId: had.project_id, objectType: 'task', objectId: had.task_id })
    }
    await tx`
      update hook_task set seen = ${seen}, last_seen_at = ${now}, comment_id = ${commentId}
      where workspace_id = ${ctx.workspaceId} and task_id = ${had.task_id}`
    return 'counted'
  }

  /* A task to make, and its description not read: read it, and come back. */
  if (!said) throw new Held('unread')
  /* The list, read as the maker: it may have gone since the hook was found. */
  const [list] = await tx<{ id: string }[]>`
    select id from task_list
    where id = ${hook.list_id} and project_id = ${hook.project_id} and deleted_at is null and not finishes`
  if (!list) throw new Held('gone')
  /* The hour's new tasks, spent once a task will be made — in this
     transaction, as everything here is. */
  const [spent] = await tx<{ ok: boolean }[]>`
    select rate_spend(${`hookin:task:${hookId}`}, ${HOOK_TASKS_PER_HOUR}, 3600) as ok`
  if (spent?.ok === false) throw new Held('rate')
  const [edge] = await tx<{ sort_key: string }[]>`
    select sort_key from task
    where project_id = ${hook.project_id} and deleted_at is null and parent_id is null and list_id = ${list.id}
    order by sort_key asc limit 1`
  /* Into a list an agent takes, given to that agent, as the maker's own
     standing choice. */
  const taker = await listTaker(tx, ctx, hook.project_id, list.id)
  const taskId = uuidv7()
  await tx`
    insert into task (id, workspace_id, project_id, author_id, list_id, title, body, sort_key, assignee_ids)
    values (${taskId}, ${ctx.workspaceId}, ${hook.project_id}, ${ctx.actorId}, ${list.id}, ${read.title},
            ${tx.json(taskDoc(hook.source, hook.name, read, l, said) as never)},
            ${generateKeyBetween(null, edge?.sort_key ?? null)}, ${taker ? [taker] : []}::uuid[])`
  await tx`
    insert into hook_task (workspace_id, task_id, hook_id, fingerprint, name, source)
    values (${ctx.workspaceId}, ${taskId}, ${hookId}, ${fp}, ${hook.name}, ${hook.source})`
  if (taker) {
    /* Given by the hook, and said so — in the inbox, a push, my_mentions —
       rather than by the person it answers to, who pressed nothing. */
    const by = hookSaid(hook.name, hook.source)
    await notify(tx, ctx, {
      objectType: 'task',
      objectId: taskId,
      assignees: [taker],
      watchers: false,
      whatFor: { assigned: (lang) => LINES(lang).hookGaveYou(by) },
    })
  }
  await record(tx, ctx, 'task.create', {
    projectId: hook.project_id,
    objectType: 'task',
    objectId: taskId,
    meta: { hook: hook.name, hook_id: hookId, ...(taker ? { given_ids: [taker] } : {}) },
  })
  return 'made'
}
