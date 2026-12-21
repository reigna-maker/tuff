import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { z } from 'zod'
import { withActor, withoutActor, type Tx } from '../db.js'
import { allowIn, type AuthContext } from '../auth/context.js'
import { hashPassword, hashToken, verifyPassword } from '../auth/crypto.js'
import { keyFor } from '../auth/keys.js'
import { brandOfBoard } from '../brand.js'
import { faceLink, linkFor } from '../storage.js'
import { origin } from '../publicUrl.js'
import { forStrangers } from '../yjson.js'
import { record } from './activity.js'
import { attempt, clientOf, spendOn } from './limits.js'
import { fromOurPage } from './machine.js'
import { forbidden, isInProject, missing } from './objects.js'

/**
 * A project's board on the web, read-only, with an optional password.
 *
 * Two halves. `boardSharing`, under the session, turns it on and off and
 * sets its password, for whoever runs the project (`project.share`,
 * `project.unshare` in `can()`). `publicBoards`, under `/api/public` with
 * no session, reads it: the token is the whole of the right, found only
 * through the definer functions of migration 508, each bounded to the one
 * project the token opens.
 */

type Vars = { ctx: AuthContext }
export const boardSharing = new Hono<{ Variables: Vars }>()
export const publicBoards = new Hono()

const TOKEN = /^[A-Za-z0-9_-]{24}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** A column's page: as the app's board reads one (`columns-load.md`). */
const PAGE = 50
/** The most a column's page may ask for, when the page reads a whole column. */
const MOST = 200
/** The cards whose steps one read of `public_board_steps` takes: it cuts at two hundred and one. */
const STEPS_OF = 200
/** Eight characters at least: it is all that stands between the board and anybody holding its link. */
const PASSWORD = z.string().min(8).max(200)

/* ------------------------------------------------------------- the grant */

/** The cookie a right password leaves, sent to that one link's reads alone. */
const GRANT = 'tuff_board'
const GRANT_DAYS = 7
const GRANT_KEY = keyFor('board-grant')

/* Over the stored hash: a new password — the same words again included,
   which is a new salt — or none at all ends every grant at once, and
   nothing is kept per grant to forget. */
const signed = (token: string, until: number, hash: string) =>
  createHmac('sha256', GRANT_KEY).update(`board-grant.${token}.${until}.${hash}`).digest('base64url')

function grantFor(token: string, hash: string): string {
  const until = Math.floor(Date.now() / 1000) + GRANT_DAYS * 86_400
  return `${until}.${signed(token, until, hash)}`
}

/** Whether the request carries a grant for this link under its present password. */
function granted(c: Context, token: string, hash: string): boolean {
  const raw = c.req.header('cookie') ?? ''
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k !== GRANT) continue
    const [untilSaid, sig] = v.join('=').split('.')
    const until = Number(untilSaid)
    if (!sig || !Number.isSafeInteger(until) || until * 1000 <= Date.now()) continue
    const want = Buffer.from(signed(token, until, hash))
    const got = Buffer.from(sig)
    if (want.length === got.length && timingSafeEqual(want, got)) return true
  }
  return false
}

/* ------------------------------------------------------------- shapes */

/* No ids: a stranger is shown names, never what the workspace keys them by. */
type Person = { name: string; avatar_key: string | null }
/* A label's id reaches this server and goes no further: it is what the
   app works a colour out from when nobody chose one, and the colour is
   what is handed on. */
type Label = { id: string; name: string; color: string | null }
type CardRow = {
  number: number
  title: string
  list_id: string
  sort_key: string
  due_on: string | null
  starts_on: string | null
  completed_at: Date | string | null
  priority: string | null
  created_at: Date | string
  decided_at: Date | string
  labels: Label[]
  assignees: Person[]
  steps: number
  steps_done: number
}
/* A step as a row of its own, under its card's number — migration 511. */
type StepRow = Omit<CardRow, 'steps' | 'steps_done'> & { parent: number }

const faces = (people: Person[]) => people.map((p) => ({ name: p.name, avatar_url: p.avatar_key ? faceLink(p.avatar_key) : null }))
/* The app's ten, in its order — `web/src/ui/kit/marks.tsx`, `LIST_TINTS`. */
const TINTS = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'indigo', 'purple', 'pink', 'grey'] as const
/* The colour the app draws a label in: the one chosen, or the one its id
   works out, as `LabelChip` does. */
const tinted = (labels: Label[]) =>
  labels.map((l) => {
    let hash = 0
    for (const ch of l.id) hash = (hash * 31 + ch.charCodeAt(0)) % 100_000
    return { name: l.name, color: l.color ?? TINTS[hash % 10]! }
  })
/* The eight glyphs a project's id lands on — `web/src/ui/icons.tsx`, `MARKS`. */
const MARKS = ['globe', 'rocket', 'briefcase', 'code', 'palette', 'chart', 'target', 'bolt'] as const
/**
 * The project's mark as the sidebar draws it — `ProjectMark`, `project-mark.md`:
 * its picture as a signed link, made as a public page's brand picture is;
 * and the glyph and the tint it chose, or the ones its id works out, worked
 * out here so a stranger is never handed the id.
 */
function markOf(projectId: string, about: { mark_icon: string | null; mark_tint: number | null; icon_key: string | null } | undefined) {
  let hash = 0
  for (const ch of projectId) hash = (hash * 31 + ch.charCodeAt(0)) % 100_000
  return {
    icon: about?.mark_icon ?? MARKS[hash % MARKS.length]!,
    tint: about?.mark_tint ?? hash % 10,
    url: about?.icon_key ? linkFor(about.icon_key) : null,
  }
}
const when = (at: Date | string | null) => (at instanceof Date ? at.toISOString() : at)
const at = (d: Date | string) => (d instanceof Date ? d.toISOString() : d)

/* What a row draws, a card's or a step's: no id, no author, no votes. Its
   place in its column (`sort_key`, the cursor's half already), its
   priority and its two dates are what the app's List orders and groups
   by. */
const row = (t: Omit<CardRow, 'steps' | 'steps_done'>) => ({
  number: t.number,
  title: t.title,
  list_id: t.list_id,
  sort_key: t.sort_key,
  due_on: t.due_on,
  starts_on: t.starts_on,
  completed_at: when(t.completed_at),
  priority: t.priority,
  created_at: at(t.created_at),
  decided_at: at(t.decided_at),
  labels: tinted(t.labels),
  assignees: faces(t.assignees),
})
const card = (t: CardRow) => ({ ...row(t), steps: t.steps, steps_done: t.steps_done })
const step = (t: StepRow) => ({ ...row(t), parent: t.parent })

/* ------------------------------------------------------- in the product */

/**
 * On or off. On keeps a token that is already there, so a second press
 * hands back the same link; off deletes the row — the token and the
 * password with it — so the old link is dead for good.
 */
boardSharing.put('/projects/:id/public', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const body = z.object({ public: z.boolean() }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  if (!UUID.test(id)) return c.json(missing, 404)
  const on = body.data.public
  /* On is a person's press, never a token's or an agent's; off is anybody's
     who runs the project, a token included. `can()` says which. */
  const may = allowIn(ctx, on ? 'project.share' : 'project.unshare', id)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    if (!(await isInProject(tx, id))) return 'missing' as const
    if (!may) return 'forbidden' as const
    const [project] = await tx<{ archived: boolean; tasks: boolean }[]>`
      select archived_at is not null as archived, 'tasks'::tool_kind = any(tools) as tasks
      from project where id = ${id} and deleted_at is null`
    if (!project) return 'missing' as const
    if (on) {
      /* A link that would answer "isn't shared" from its first moment is
         not made: an archived project, or one without its Tasks. */
      if (project.archived) return 'archived' as const
      if (!project.tasks) return 'no_tasks' as const
      const token = randomBytes(18).toString('base64url')
      /* Two presses at once make one row: the second finds the first's. */
      const [made] = await tx<{ token: string }[]>`
        insert into public_board (project_id, workspace_id, token)
        values (${id}, ${ctx.workspaceId}, ${token})
        on conflict (project_id) do nothing
        returning token`
      if (!made) {
        const [had] = await tx<{ token: string }[]>`select token from public_board where project_id = ${id}`
        return { token: had?.token ?? null }
      }
      await record(tx, ctx, 'project.public.on', { projectId: id, objectType: 'project', objectId: id })
      return { token: made.token }
    }
    const gone = await tx`delete from public_board where project_id = ${id} returning project_id`
    if (gone.length) await record(tx, ctx, 'project.public.off', { projectId: id, objectType: 'project', objectId: id })
    return { token: null }
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'forbidden') return c.json(forbidden, 403)
  if (done === 'archived') return c.json({ error: { code: 'archived', message: 'Unarchive this project before sharing its board.' } }, 409)
  if (done === 'no_tasks') return c.json({ error: { code: 'no_tasks', message: 'Turn on Tasks before sharing the board.' } }, 409)
  return c.json(done)
})

/**
 * The password: set, changed, or removed with `null`. Hashed before the
 * transaction, as an account's is; every grant made under the old one
 * stops answering, since each is signed over the hash.
 */
boardSharing.put('/projects/:id/public/password', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const body = z.object({ password: PASSWORD.nullable() }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid', message: 'Use a password of 8 to 200 characters.' } }, 400)
  if (!UUID.test(id)) return c.json(missing, 404)
  const may = allowIn(ctx, 'project.share', id)
  const visible = await withActor(ctx.actorId, ctx.workspaceId, (tx) => isInProject(tx, id))
  if (!visible) return c.json(missing, 404)
  if (!may) return c.json(forbidden, 403)
  const hash = body.data.password === null ? null : await hashPassword(body.data.password)
  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<{ password_at: Date | null }[]>`
      select password_at from public_board where project_id = ${id}`
    if (!row) return 'not_shared' as const
    if (!hash && !row.password_at) return { password: false }
    await tx`
      update public_board set password_hash = ${hash}, password_at = ${hash ? tx`now()` : null}
      where project_id = ${id}`
    /* What happened to it, never what it is. */
    await record(tx, ctx, 'project.public.password', {
      projectId: id,
      objectType: 'project',
      objectId: id,
      meta: { password: hash ? (row.password_at ? 'changed' : 'set') : 'removed' },
    })
    return { password: Boolean(hash) }
  })
  if (done === 'not_shared') return c.json({ error: { code: 'not_shared', message: 'Share the board to the web first.' } }, 409)
  return c.json(done)
})

/** What the projects' reads say about a project's board, by the reader. */
export function boardSaid(
  ctx: AuthContext,
  projectId: string,
  row: { public_token?: string | null; public_password_at?: unknown },
): { token: string | null; password: boolean } | null {
  if (!row.public_token) return null
  return {
    /* The link itself only to whoever may put it on the web — a person,
       in person. A token, an agent or MCP reads that it is there and not
       the link, which would open the board to whatever it is handed to. */
    token: allowIn(ctx, 'project.share', projectId) ? row.public_token : null,
    password: Boolean(row.public_password_at),
  }
}

/* --------------------------------------------------------- the public's */

const unshared = { error: { code: 'not_found', message: 'This board isn’t shared.' } } as const
const locked = { error: { code: 'password_required', message: 'Enter the password to see this board.' } } as const

type Head = { project_id: string; workspace_id: string; name: string; password_hash: string | null }
const headOf = async (tx: Tx, token: string): Promise<Head | null> =>
  (await tx<Head[]>`select * from public_board_head(${token})`)[0] ?? null

const busy = { error: { code: 'rate_limited', message: 'Too many requests. Try again in a minute.' } } as const

publicBoards.use('/boards/*', async (c, next) => {
  /* Read by whoever has the link, never kept by a shared cache: turned
     off, it has to stop at once. */
  c.header('cache-control', 'private, no-store')
  c.header('x-robots-tag', 'noindex')
  /* A wall that reads it every minute is one reader; this is far past
     that and short of a flood. */
  if (!(await spendOn(`ipboard:${clientOf(c)}`, 600, 60))) return c.json(busy, 429)
  /* And one link, from however many addresses: a board posted somewhere
     busy is read by a crowd, which the head's answer kept below serves
     for next to nothing; a flood from many places is stopped here. By the
     link's hash, which is no secret in the counters' table. */
  const link = /\/boards\/([A-Za-z0-9_-]{24})(?:\/|$)/.exec(c.req.path)?.[1]
  if (link && !(await spendOn(`board:${hashToken(link).slice(0, 22)}`, PER_LINK, 60))) return c.json(busy, 429)
  await next()
})

/** Reads of one link a minute, from everywhere together. */
const PER_LINK = 3000

/*
 * The head's answer — a board's columns, first pages, people and labels —
 * kept for half a minute, by link and by the password it was read under.
 *
 * It is the one read a crowd makes all at once, and the costliest: it
 * counts every column and walks the whole board for its names. The link's
 * row is still read on every request before anything kept is served, so
 * turning sharing off, archiving the project or binning it stops the
 * board at once; a new password is a new key, so nothing read under the
 * old one is served to a grant for the new. What is kept is at most half
 * a minute behind, and the page reads itself every minute.
 */
type Kept = { until: number; body: unknown }
const kept = new Map<string, Kept>()
let keepFor = 30_000
/** The most links' answers kept at once: the oldest goes first. */
const KEPT_MOST = 500

/** For the tests: how long a head's answer is kept, `0` for not at all. */
export function keepBoardHeadsFor(ms: number): void {
  keepFor = ms
  kept.clear()
}

function keep(key: string, body: unknown): void {
  if (!keepFor) return
  kept.delete(key)
  kept.set(key, { until: Date.now() + keepFor, body })
  while (kept.size > KEPT_MOST) kept.delete(kept.keys().next().value!)
}

function keptFor(key: string): unknown {
  const k = kept.get(key)
  if (!k) return undefined
  if (k.until <= Date.now()) {
    kept.delete(key)
    return undefined
  }
  return k.body
}

/** A link's kept answers, forgotten — when it reads as not shared. */
function forget(token: string): void {
  for (const key of kept.keys()) if (key.startsWith(`${token}:`)) kept.delete(key)
}

/**
 * The board: its name, its short name and its week, its columns, the first
 * page of each with those cards' steps, everybody on a card and every
 * label on one, and the workspace's brand where its plan wears one. With
 * `?list=` and `cursor`, one column's next page and its cards' steps —
 * `limit` of them, fifty unless asked for up to two hundred, which is how
 * the page reads a whole column when a filter needs every card.
 */
publicBoards.get('/boards/:token', async (c) => {
  const token = c.req.param('token')
  if (!TOKEN.test(token)) return c.json(unshared, 404)
  const list = c.req.query('list')
  const cursor = c.req.query('cursor')
  const asked = c.req.query('limit')
  let after: { key: string; number: number } | null = null
  if (list !== undefined && !UUID.test(list)) return c.json({ error: { code: 'invalid' } }, 400)
  if (cursor) {
    const cut = cursor.lastIndexOf('|')
    if (list === undefined || cut < 1 || !/^\d{1,9}$/.test(cursor.slice(cut + 1))) return c.json({ error: { code: 'invalid' } }, 400)
    after = { key: cursor.slice(0, cut), number: Number(cursor.slice(cut + 1)) }
  }
  if (asked !== undefined && (list === undefined || !/^\d{1,3}$/.test(asked) || Number(asked) < 1 || Number(asked) > MOST)) {
    return c.json({ error: { code: 'invalid' } }, 400)
  }
  const page = asked === undefined ? PAGE : Number(asked)
  const read = await withoutActor(async (tx) => {
    const head = await headOf(tx, token)
    if (!head) return 'unshared' as const
    if (head.password_hash && !granted(c, token, head.password_hash)) return 'locked' as const
    const key = `${token}:${head.password_hash ?? ''}`
    if (list === undefined) {
      const had = keptFor(key)
      if (had !== undefined) return { kept: had }
    }
    /* The steps of the cards an answer draws, and of no other — two
       hundred cards a read, as the definer takes them. */
    const stepsOf = async (cards: CardRow[]) => {
      const all: StepRow[] = []
      for (let i = 0; i < cards.length; i += STEPS_OF) {
        const numbers = cards.slice(i, i + STEPS_OF).map((t) => t.number)
        all.push(...(await tx<StepRow[]>`select * from public_board_steps(${token}, ${numbers}::int[])`))
      }
      return all
    }
    /* One more than the page, to know whether there is a next one. */
    if (list !== undefined) {
      const rows = await tx<CardRow[]>`
        select * from public_board_tasks(${token}, ${list}::uuid, ${after?.key ?? null}, ${after?.number ?? null}::int, ${page + 1})`
      return { page: rows, steps: await stepsOf(rows.slice(0, page)) }
    }
    const lists = await tx<
      { id: string; name: string; icon: string | null; color: string | null; finishes: boolean; narrow: boolean; total: number }[]
    >`select * from public_board_lists(${token})`
    const rows = await tx<CardRow[]>`select * from public_board_tasks(${token}, null, null, null, ${PAGE + 1})`
    const byList = new Map<string, CardRow[]>()
    for (const r of rows) byList.set(r.list_id, [...(byList.get(r.list_id) ?? []), r])
    const first = lists.flatMap((l) => (byList.get(l.id) ?? []).slice(0, PAGE))
    const steps = await stepsOf(first)
    const [about] = await tx<
      { key: string; week_starts: number; weekend: number[]; mark_icon: string | null; mark_tint: number | null; icon_key: string | null }[]
    >`select * from public_board_about(${token})`
    /* Everybody and every label on the board, from one walk of it. */
    const names = await tx<(Person & Label & { kind: 'person' | 'label'; ord: number })[]>`
      select * from public_board_names(${token})`
    const people = names.filter((n) => n.kind === 'person').sort((a, b) => a.ord - b.ord)
    const labels = names.filter((n) => n.kind === 'label').sort((a, b) => a.ord - b.ord)
    const brand = await brandOfBoard(tx, token)
    return { key, head, lists, byList, first, steps, about, people, labels, brand }
  })
  if (read === 'unshared') {
    forget(token)
    return c.json(unshared, 404)
  }
  if (read === 'locked') return c.json(locked, 401)
  if ('kept' in read) return c.json(read.kept as Record<string, unknown>)
  const nextOf = (rows: CardRow[], size: number) => {
    const last = rows[size - 1]
    /* The card's number, not its id: the definer finds the id at the cut. */
    return rows.length > size && last ? `${last.sort_key}|${last.number}` : null
  }
  if ('page' in read) {
    return c.json({ tasks: read.page.slice(0, page).map(card), steps: read.steps.map(step), next_cursor: nextOf(read.page, page) })
  }
  const answer = {
    name: read.head.name,
    key: read.about?.key ?? '',
    week: { starts: read.about?.week_starts ?? 1, weekend: read.about?.weekend ?? [6, 7] },
    mark: markOf(read.head.project_id, read.about),
    lists: read.lists.map((l) => ({
      id: l.id,
      name: l.name,
      icon: l.icon,
      color: l.color,
      finishes: l.finishes,
      narrow: l.narrow,
      total: l.total,
      next_cursor: nextOf(read.byList.get(l.id) ?? [], PAGE),
    })),
    tasks: read.first.map(card),
    steps: read.steps.map(step),
    people: faces(read.people),
    labels: tinted(read.labels),
    brand: read.brand,
  }
  keep(read.key, answer)
  return c.json(answer)
})

/**
 * The password, for this browser. Counted before it is checked and given
 * back when right (`attempt`): ten wrong from one address and fifty from
 * everywhere on one link in a quarter of an hour, two hundred on one link
 * in a day, and past any of them nothing is checked. And whatever the
 * answer, thirty tries a minute from one address, never given back: each
 * is a scrypt on the pool signing in uses. Right, a grant for this link
 * alone, as an httpOnly cookie — `Secure` wherever this server is reached
 * over https, so your own server on plain http can still be unlocked.
 */
publicBoards.post('/boards/:token/unlock', async (c) => {
  if (!(c.req.header('content-type') ?? '').startsWith('application/json') || !fromOurPage(c)) {
    return c.json({ error: { code: 'from_page' } }, 403)
  }
  const token = c.req.param('token')
  if (!TOKEN.test(token)) return c.json(unshared, 404)
  const body = z.object({ password: z.string().max(200) }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const tooMany = { error: { code: 'rate_limited', message: 'Too many tries. Try again later.' } }
  if (!(await spendOn(`unlock:board:${clientOf(c)}`, 30, 60))) return c.json(tooMany, 429)
  const head = await withoutActor((tx) => headOf(tx, token))
  if (!head) return c.json(unshared, 404)
  if (!head.password_hash) return c.body(null, 204)
  /* The link by its hash: the counters' table is no place for a token. */
  const link = hashToken(token).slice(0, 22)
  const counted: { right: () => Promise<void> }[] = []
  const giveBack = () => Promise.all(counted.map((a) => a.right()))
  for (const [key, allowance, seconds] of [
    [`fail:board:${link}:${clientOf(c)}`, 10, 900],
    [`fail:board:${link}`, 50, 900],
    [`fail:board:${link}:day`, 200, 86_400],
  ] as const) {
    const a = await attempt(key, allowance, seconds)
    if (!a.ok) {
      /* Refused by a later wall: the earlier ones checked nothing. */
      await giveBack()
      return c.json(tooMany, 429)
    }
    counted.push(a)
  }
  if (!(await verifyPassword(body.data.password, head.password_hash))) {
    return c.json({ error: { code: 'wrong_password', message: 'Wrong password.' } }, 403)
  }
  await giveBack()
  const secure = origin(c).startsWith('https:') ? '; Secure' : ''
  c.header(
    'set-cookie',
    `${GRANT}=${grantFor(token, head.password_hash)}; Path=/api/public/boards/${token}; Max-Age=${GRANT_DAYS * 86_400}; HttpOnly${secure}; SameSite=Lax`,
  )
  return c.body(null, 204)
})

/**
 * A card's window: the card, its description as a stranger reads it, its
 * steps, and a link for each picture the description names that is the
 * project's own.
 */
publicBoards.get('/boards/:token/tasks/:number', async (c) => {
  const token = c.req.param('token')
  const number = c.req.param('number')
  if (!TOKEN.test(token)) return c.json(unshared, 404)
  if (!/^\d{1,9}$/.test(number)) return c.json(missing, 404)
  const read = await withoutActor(async (tx) => {
    const head = await headOf(tx, token)
    if (!head) return 'unshared' as const
    if (head.password_hash && !granted(c, token, head.password_hash)) return 'locked' as const
    const [task] = await tx<
      (Omit<CardRow, 'steps' | 'steps_done' | 'sort_key'> & {
        body: unknown
        list_name: string
        steps: { title: string; done: boolean }[]
      })[]
    >`select * from public_board_task(${token}, ${Number(number)})`
    if (!task) return 'missing' as const
    const files = await tx<{ id: string; storage_key: string; display_key: string | null }[]>`
      select * from public_board_task_files(${token}, ${Number(number)})`
    return { task, files }
  })
  if (read === 'unshared') return c.json(unshared, 404)
  if (read === 'locked') return c.json(locked, 401)
  if (read === 'missing') return c.json(missing, 404)
  const pictures: Record<string, { url: string; display_url: string | null }> = {}
  for (const f of read.files) {
    pictures[f.id] = { url: linkFor(f.storage_key), display_url: f.display_key ? linkFor(f.display_key) : null }
  }
  const t = read.task
  return c.json({
    task: {
      number: t.number,
      title: t.title,
      list_id: t.list_id,
      list_name: t.list_name,
      due_on: t.due_on,
      starts_on: t.starts_on,
      completed_at: when(t.completed_at),
      priority: t.priority,
      labels: tinted(t.labels),
      assignees: faces(t.assignees),
      body: t.body ? forStrangers(t.body) : null,
      steps: t.steps,
    },
    pictures,
  })
})
