/**
 * ClickUp's API, read with somebody's personal API token.
 *
 * The token goes to `api.clickup.com` and nothing else, in `Authorization`
 * as ClickUp's personal tokens are sent (no `Bearer`). No redirect is
 * followed with it: a `3xx` from the API is a refusal.
 *
 * What was read from ClickUp's reference (developer.clickup.com, API v2),
 * not checked against a real account: a workspace is a `team`; spaces,
 * then folders with their lists inside, then the folderless lists, each
 * list with its `task_count`; a list's statuses on `GET /list/:id`, each
 * with a `type` of open, custom, done or closed; a list's tasks a hundred
 * a `page` from 0 with `last_page`, sub-tasks among them (`subtasks=true`)
 * with `parent` and `top_level_parent`; people as objects with `id`,
 * `username` and `email`; times in milliseconds as strings; a task's
 * attachments only on `GET /task/:id`, each with a `url` on
 * `t<workspace>.p.clickup-attachments.com`; comments twenty-five newest
 * first, paged by the last one's `date` and `id`, and the threaded replies
 * under one at `GET /comment/:id/reply`; a hundred requests a minute a
 * token on the smaller plans, `429` past it with `X-RateLimit-Reset`.
 */
import { createHash } from 'node:crypto'
import { Later, MAX_FILE, Refused } from './importing.js'

const API = 'https://api.clickup.com/api/v2'

/** Waits in place, shortened by the tests. */
export const pace = { sleep: (ms: number) => new Promise<void>((r) => setTimeout(r, ms)) }

/* ------------------------------------------------------------- shapes */

/** A personal token: `pk_`, the person's number, an underscore, letters and digits. */
export const TOKEN = /^pk_[0-9]{1,20}_[A-Za-z0-9]{16,100}$/

/* ClickUp's ids, as they go into a path: a workspace, space, folder,
   list or comment is a number; a task is letters and digits. */
const NUMERIC = /^[0-9]{1,24}$/
const TASK = /^[a-z0-9]{1,24}$/i
export const isNumericId = (v: unknown): v is string => typeof v === 'string' && NUMERIC.test(v)
export const isTaskId = (v: unknown): v is string => typeof v === 'string' && TASK.test(v)
/* A number ClickUp sends as one, or as a string of digits. */
const numeric = (v: unknown): string | null =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? String(v) : isNumericId(v) ? v : null
const pathId = (v: string, task = false) => {
  if (!(task ? TASK : NUMERIC).test(v)) throw new Refused(400, 'Not a ClickUp id.')
  return v
}

export type Person = { id: string; email: string | null; name: string | null }
const str = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null)

/** Somebody ClickUp names, held to plain strings of bounded length. */
export function personOf(u: unknown): Person | null {
  if (!u || typeof u !== 'object') return null
  const x = u as { id?: unknown; username?: unknown; email?: unknown }
  const id = numeric(x.id)
  if (!id) return null
  return { id, email: str(x.email, 254), name: str(x.username, 200) }
}

/** A moment ClickUp gives in milliseconds, as an ISO string; null if it is not one. */
export function msOf(v: unknown): string | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^-?[0-9]{1,16}$/.test(v) ? Number(v) : NaN
  if (!Number.isFinite(n)) return null
  const d = new Date(n)
  return Number.isNaN(d.getTime()) || d.getUTCFullYear() < 1970 || d.getUTCFullYear() > 2200 ? null : d.toISOString()
}

/* ------------------------------------------------------------- asking */

const MAX_JSON = 24 * 1024 * 1024

async function readCapped(r: Response, max: number): Promise<Uint8Array | null> {
  if (!r.body) return new Uint8Array()
  const chunks: Uint8Array[] = []
  let size = 0
  const reader = r.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) {
      await reader.cancel().catch(() => {})
      return null
    }
    chunks.push(value)
  }
  const out = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.byteLength
  }
  return out
}

/* How long ClickUp asks to be left, in milliseconds: `Retry-After` in
   seconds, or `X-RateLimit-Reset` as a moment — in seconds as its
   reference implies, or milliseconds if it is that large. */
function waitOf(r: Response): number {
  const after = Number(r.headers.get('retry-after'))
  if (Number.isFinite(after) && after > 0) return after * 1000
  const reset = Number(r.headers.get('x-ratelimit-reset'))
  if (Number.isFinite(reset) && reset > 0) {
    const at = reset > 1e12 ? reset : reset * 1000
    return Math.max(at - Date.now(), 1000)
  }
  return 60_000
}

/*
 * When each token may ask again, after an answer that said the minute was
 * nearly spent: kept in this process by a digest of the token, never the
 * token itself. The wait is taken before the next request rather than
 * after the answer: a body is read under the request's thirty-second
 * timeout, and a minute's sleep between the headers and the body made
 * every read after it fail.
 */
const resting = new Map<string, number>()
const restKey = (token: string) => createHash('sha256').update(token).digest('hex').slice(0, 32)

/* Waits for the minute to turn before asking. A person waiting on a list
   waits a few seconds, and is told when it would be longer. */
async function rest(token: string, inPlace: boolean): Promise<void> {
  const key = restKey(token)
  const until = resting.get(key)
  if (!until) return
  const ms = until - Date.now()
  if (ms <= 0) {
    resting.delete(key)
    return
  }
  if (!inPlace && ms > 15_000) throw new Later(Math.max(Math.ceil(ms / 1000), 60))
  await pace.sleep(Math.min(ms, 61_000))
  resting.delete(key)
}

/**
 * One request to ClickUp's API with the token, and its answer.
 *
 * A short "too many" is waited out here, as a person would; a long one is
 * handed back (`Later`). Low on the minute's hundred, the answer in hand is
 * kept and the *next* request waits for the window to turn, rather than
 * spend the last of it.
 */
async function ask(token: string, path: string, inPlace = true): Promise<Response> {
  for (let tries = 0; ; tries++) {
    await rest(token, inPlace)
    const r = await fetch(`${API}${path}`, {
      headers: { authorization: token, accept: 'application/json', 'user-agent': 'Compound' },
      redirect: 'manual',
      signal: AbortSignal.timeout(30_000),
    })
    if (r.status === 429) {
      const ms = waitOf(r)
      await r.body?.cancel().catch(() => {})
      if (!inPlace || tries >= 4 || ms > 61_000) throw new Later(Math.max(Math.ceil(ms / 1000), 60))
      await pace.sleep(ms)
      continue
    }
    const left = r.headers.get('x-ratelimit-remaining')
    if (left !== null && Number(left) < 5) resting.set(restKey(token), Date.now() + Math.min(waitOf(r), 61_000))
    return r
  }
}

async function clickup<T>(token: string, path: string, inPlace = true): Promise<T> {
  const r = await ask(token, path, inPlace)
  if (r.status === 401) throw new Refused(401, 'ClickUp didn’t accept that token.')
  /* A redirect from the API is not followed, with the token or without. */
  if (r.status >= 300 && r.status < 400) {
    await r.body?.cancel().catch(() => {})
    throw new Refused(502, `ClickUp answered ${r.status}`)
  }
  if (!r.ok) {
    await r.body?.cancel().catch(() => {})
    throw new Refused(r.status, `ClickUp answered ${r.status}`)
  }
  const bytes = await readCapped(r, MAX_JSON)
  if (!bytes) throw new Refused(502, 'ClickUp’s answer was too large.')
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as T
  } catch {
    throw new Refused(502, 'ClickUp’s answer was not JSON.')
  }
}

/** An array ClickUp names under `field`, or a refusal: an unknown shape is not "nothing". */
function listIn(got: unknown, field: string): Record<string, unknown>[] {
  const list = got && typeof got === 'object' ? (got as Record<string, unknown>)[field] : undefined
  if (!Array.isArray(list)) throw new Refused(502, 'ClickUp’s answer was not in the shape expected.')
  return list.filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object')
}

/* ------------------------------------------------------------ reading */

export type Workspace = { id: string; name: string; members: Person[] }

/** The ClickUp workspaces the token can see, with their people. */
export async function workspacesOf(token: string, inPlace = true): Promise<Workspace[]> {
  return listIn(await clickup<unknown>(token, '/team', inPlace), 'teams')
    .slice(0, 20)
    .map((t) => {
      const id = numeric(t.id)
      if (!id) return null
      const members = (Array.isArray(t.members) ? t.members : [])
        .slice(0, 5000)
        .map((m) => personOf(m && typeof m === 'object' ? (m as { user?: unknown }).user : null))
        .filter((p): p is Person => p !== null)
      return { id, name: str(t.name, 200) ?? 'ClickUp', members }
    })
    .filter((w): w is Workspace => w !== null)
}

/** The people of every workspace the token can see, by their ClickUp id. */
export async function peopleOf(token: string, inPlace = true): Promise<Map<string, Person>> {
  const out = new Map<string, Person>()
  for (const w of await workspacesOf(token, inPlace)) for (const p of w.members) out.set(p.id, p)
  return out
}

/** A list as the screen shows it: under its workspace, space and folder. */
export type List = { id: string; key: string; name: string; issues: number; workspace: string; space: string; folder: string | null }

const listOf = (l: Record<string, unknown>, where: { workspace: string; space: string; folder: string | null }): List | null => {
  const id = numeric(l.id)
  if (!id || l.archived === true) return null
  const count = typeof l.task_count === 'number' ? l.task_count : Number(l.task_count)
  return {
    id,
    key: '',
    name: str(l.name, 200) ?? 'Untitled list',
    issues: Number.isFinite(count) && count >= 0 ? Math.min(Math.floor(count), 10_000_000) : 0,
    ...where,
  }
}

/**
 * Every list the token can see, under its space and folder. Two requests a
 * space, forty spaces at most: a listing is asked while a person waits, at
 * a hundred requests a minute.
 */
export async function listsOf(token: string, inPlace = false): Promise<List[]> {
  const out: List[] = []
  let spaces = 0
  for (const w of await workspacesOf(token, inPlace)) {
    for (const s of listIn(await clickup<unknown>(token, `/team/${pathId(w.id)}/space?archived=false`, inPlace), 'spaces')) {
      const sid = numeric(s.id)
      if (!sid || s.archived === true) continue
      if (++spaces > 40) return out
      const space = str(s.name, 200) ?? 'Space'
      for (const f of listIn(await clickup<unknown>(token, `/space/${pathId(sid)}/folder?archived=false`, inPlace), 'folders')) {
        if (f.archived === true || f.hidden === true) continue
        const folder = str(f.name, 200) ?? 'Folder'
        for (const l of (Array.isArray(f.lists) ? f.lists : []).slice(0, 400)) {
          const list = l && typeof l === 'object' ? listOf(l as Record<string, unknown>, { workspace: w.name, space, folder }) : null
          if (list) out.push(list)
        }
      }
      for (const l of listIn(await clickup<unknown>(token, `/space/${pathId(sid)}/list?archived=false`, inPlace), 'lists').slice(0, 400)) {
        const list = listOf(l, { workspace: w.name, space, folder: null })
        if (list) out.push(list)
      }
    }
  }
  return out.slice(0, 2000)
}

/**
 * The chosen lists, each asked of ClickUp by its id — one request a list,
 * fifty at most, after one that says the token holds. Asked again at the
 * start rather than taken from the request: what is brought is what the
 * token can see, named as ClickUp names it. Listing every space again here
 * cost eighty requests a minute after Find lists and Next had spent theirs.
 * A list the token may not see is left out. Its folder, or its space when it
 * is in none, is named as `listsOf` names it.
 */
export async function listsChosen(token: string, ids: string[]): Promise<List[]> {
  const workspaces = await workspacesOf(token, false)
  const spaces = new Map<string, string>()
  const out: List[] = []
  for (const id of ids.slice(0, 50)) {
    let l: Record<string, unknown>
    try {
      l = await clickup<Record<string, unknown>>(token, `/list/${pathId(id)}`, false)
    } catch (e) {
      if (e instanceof Refused && (e.status === 401 || e.status === 403 || e.status === 404)) continue
      throw e
    }
    if (!l || typeof l !== 'object' || numeric(l.id) !== id) continue
    const f = l.folder && typeof l.folder === 'object' ? (l.folder as Record<string, unknown>) : null
    const sp = l.space && typeof l.space === 'object' ? (l.space as Record<string, unknown>) : null
    const sid = numeric(sp?.id)
    let space = str(sp?.name, 200)
    if (!space && sid) {
      if (!spaces.has(sid)) {
        const got = await clickup<Record<string, unknown>>(token, `/space/${pathId(sid)}`, false).catch(() => null)
        spaces.set(sid, str(got?.name, 200) ?? 'Space')
      }
      space = spaces.get(sid)!
    }
    /* A list outside any folder sits in one ClickUp hides. */
    const folder = f && f.hidden !== true ? str(f.name, 200) : null
    const list = listOf(l, { workspace: workspaces.length === 1 ? workspaces[0]!.name : '', space: space ?? 'Space', folder })
    if (list) out.push(list)
  }
  return out
}

export type Status = { name: string; type: string; order: number }

/** A list's statuses in ClickUp's order — its own, or those it inherits from its folder or space. */
export async function statusesOf(token: string, list: string): Promise<Status[]> {
  const got = await clickup<Record<string, unknown>>(token, `/list/${pathId(list)}`)
  const raw = got && typeof got === 'object' && Array.isArray(got.statuses) ? got.statuses : []
  return raw
    .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
    .map((s, at) => ({
      name: str(s.status, 200) ?? '',
      type: str(s.type, 20) ?? 'custom',
      order: typeof s.orderindex === 'number' ? s.orderindex : Number(s.orderindex) || at,
    }))
    .filter((s) => s.name)
    .slice(0, 99)
}

export type Check = { id: string; name: string; done: boolean }
export type Task = {
  id: string
  customId: string | null
  name: string
  markdown: string
  status: string | null
  statusType: string | null
  /** Its home list: a task added to another list comes once, from there. */
  list: string | null
  workspace: string | null
  parent: string | null
  priority: number
  assignees: (Person | string)[]
  creator: Person | null
  tags: string[]
  checks: Check[]
  created: string | null
  done: string | null
  start: string | null
  due: string | null
  estimate: number | null
  archived: boolean
}

/** A task as ClickUp answers it, held to what it should be; null if it is not one. */
export function taskOf(x: Record<string, unknown>): Task | null {
  if (!isTaskId(x.id)) return null
  const status = x.status && typeof x.status === 'object' ? (x.status as Record<string, unknown>) : null
  const top = isTaskId(x.top_level_parent) && x.top_level_parent !== x.id ? x.top_level_parent : null
  const parent = top ?? (isTaskId(x.parent) && x.parent !== x.id ? x.parent : null)
  const priority = x.priority && typeof x.priority === 'object' ? (x.priority as Record<string, unknown>) : null
  const level = { urgent: 1, high: 2, normal: 3, low: 4 }[String(priority?.priority ?? '').toLowerCase()] ?? Number(priority?.id)
  const listId = x.list && typeof x.list === 'object' ? numeric((x.list as { id?: unknown }).id) : null
  const checks: Check[] = []
  for (const c of (Array.isArray(x.checklists) ? x.checklists : []).slice(0, 20)) {
    const items = c && typeof c === 'object' ? (c as { items?: unknown }).items : null
    for (const i of (Array.isArray(items) ? items : []).slice(0, 200)) {
      if (!i || typeof i !== 'object') continue
      const it = i as { id?: unknown; name?: unknown; resolved?: unknown }
      const id = typeof it.id === 'string' && /^[A-Za-z0-9-]{1,60}$/.test(it.id) ? it.id : null
      const name = str(it.name, 1000)
      if (id && name) checks.push({ id, name, done: it.resolved === true })
    }
  }
  const estimate = typeof x.time_estimate === 'number' ? x.time_estimate : Number(x.time_estimate)
  return {
    id: x.id,
    customId: str(x.custom_id, 40),
    name: str(x.name, 1000) ?? '',
    markdown: (typeof x.markdown_description === 'string'
      ? x.markdown_description
      : typeof x.text_content === 'string'
        ? x.text_content
        : ''
    ).slice(0, 400_000),
    status: str(status?.status, 200),
    statusType: str(status?.type, 20),
    list: listId,
    workspace: numeric(x.team_id),
    parent,
    priority: Number.isInteger(level) && level >= 1 && level <= 4 ? level : 0,
    assignees: (Array.isArray(x.assignees) ? x.assignees : [])
      .map((a) => personOf(a) ?? numeric(a))
      .filter((a): a is Person | string => a !== null)
      .slice(0, 50),
    creator: personOf(x.creator),
    tags: (Array.isArray(x.tags) ? x.tags : [])
      .map((t) => str(t && typeof t === 'object' ? (t as { name?: unknown }).name : null, 200))
      .filter((t): t is string => t !== null)
      .slice(0, 60),
    checks: checks.slice(0, 500),
    created: msOf(x.date_created),
    done: msOf(x.date_done) ?? msOf(x.date_closed),
    start: msOf(x.start_date),
    due: msOf(x.due_date),
    estimate: Number.isFinite(estimate) && estimate > 0 ? estimate : null,
    archived: x.archived === true,
  }
}

/**
 * A page of a list's tasks, sub-tasks and closed ones among them, oldest
 * first. An answer that is not a page, or a page none of which reads as a
 * task, is a refusal: read as the end, it ended an import "done" with
 * nothing brought.
 */
export async function tasksOf(
  token: string,
  list: string,
  page: number,
  opts: { markdown?: boolean; inPlace?: boolean } = {},
): Promise<{ tasks: Task[]; last: boolean }> {
  if (!Number.isInteger(page) || page < 0 || page > 100_000) throw new Refused(400, 'Not a page.')
  const got = await clickup<unknown>(
    token,
    `/list/${pathId(list)}/task?page=${page}&subtasks=true&include_closed=true&archived=false&order_by=created&reverse=true${
      opts.markdown ? '&include_markdown_description=true' : ''
    }`,
    opts.inPlace ?? true,
  )
  const raw = listIn(got, 'tasks')
  const last = (got as { last_page?: unknown }).last_page
  /* `last_page` is what says where the list ends: without it, an empty
     page is the end only when ClickUp gave nothing. */
  if (typeof last !== 'boolean' && raw.length) throw new Refused(502, 'ClickUp’s list was not in the shape expected.')
  const tasks = raw.map(taskOf).filter((t): t is Task => t !== null)
  if (raw.length && !tasks.length) throw new Refused(502, 'ClickUp’s tasks were not in the shape expected.')
  return { tasks, last: last === true || !raw.length }
}

/**
 * Who is on a list's tasks, and how its tasks are numbered, read before its
 * project is made: whether any had several people, how many each person
 * has, and whether every task has a custom id of one prefix — `DEV-42` —
 * so the numbers can be kept. `pages` at most; a list longer than that is
 * numbered here.
 */
export async function scan(
  token: string,
  list: string,
  pages: number,
  inPlace = true,
): Promise<{
  several: boolean
  counts: Map<string, number>
  people: Map<string, Person>
  pages: number
  prefix: string | null
  top: number
}> {
  const counts = new Map<string, number>()
  const people = new Map<string, Person>()
  let several = false
  let prefix: string | null | undefined
  let top = 0
  const seen = new Set<string>()
  let previous = ''
  for (let n = 0; n < pages; n++) {
    const got = await tasksOf(token, list, n, { inPlace })
    const ids = got.tasks.map((t) => t.id).join(',')
    if (ids && ids === previous) throw new Refused(502, 'ClickUp gave the same page again.')
    previous = ids
    for (const t of got.tasks) {
      if (t.archived || (t.list && t.list !== list)) continue
      if (t.assignees.length > 1) several = true
      for (const a of t.assignees) {
        const key = typeof a === 'string' ? a : a.id
        counts.set(key, (counts.get(key) ?? 0) + 1)
        if (typeof a !== 'string') people.set(a.id, a)
      }
      const m = t.customId ? /^([A-Za-z][A-Za-z0-9]{0,9})-([1-9][0-9]{0,6})$/.exec(t.customId) : null
      const number = m ? Number(m[2]) : 0
      if (!m || seen.has(`${number}`) || (prefix !== undefined && prefix !== m[1]!.toUpperCase())) prefix = null
      else {
        prefix ??= m[1]!.toUpperCase()
        seen.add(`${number}`)
        top = Math.max(top, number)
      }
    }
    if (got.last) return { several, counts, people, pages: n + 1, prefix: prefix ?? null, top: prefix ? top : 0 }
  }
  return { several, counts, people, pages, prefix: null, top: 0 }
}

/** A task's number from its custom id, when the list keeps one prefix. */
export function numberOf(t: Task, prefix: string | null): number | undefined {
  if (!prefix || !t.customId) return undefined
  const m = /^([A-Za-z][A-Za-z0-9]{0,9})-([1-9][0-9]{0,6})$/.exec(t.customId)
  return m && m[1]!.toUpperCase() === prefix ? Number(m[2]) : undefined
}

export type Comment = { id: string; text: string; date: string; user: Person | null; replies: number }

const commentOf = (c: Record<string, unknown>): Comment | null => {
  const id = numeric(c.id)
  if (!id) return null
  const replies = Number(c.reply_count)
  return {
    id,
    text: typeof c.comment_text === 'string' ? c.comment_text.slice(0, 400_000) : '',
    date: msOf(c.date) ?? new Date().toISOString(),
    user: personOf(c.user),
    replies: Number.isFinite(replies) && replies > 0 ? replies : 0,
  }
}

/* What a task's comments may hold before reading stops: what `talk` keeps
   of them (`importKit.ts`), so the worker never holds two thousand
   comments of four hundred thousand characters to keep two million. */
const COMMENT_CHARS = 2_000_000

/**
 * A refusal that is about one thing, not the token: ClickUp answers `401`
 * for a resource the token may not see ("Team not authorized") as well as
 * for a token it no longer takes. Whether the token still holds is asked of
 * `/team`, which every token may read: a refusal there is the token's, and
 * ends the import.
 */
export async function itsOwn(token: string, e: unknown): Promise<boolean> {
  if (!(e instanceof Refused)) return false
  if (e.status === 403 || e.status === 404) return true
  if (e.status !== 401) return false
  await workspacesOf(token)
  return true
}

/**
 * A task's comments, oldest first, each threaded reply after what it
 * answers; two thousand at most and two million characters, and twenty
 * threads' replies asked. Paged twenty-five at a time by the last one's
 * date and id: a page that does not move on is the end, not a loop. A
 * thread whose replies ClickUp will not give comes without them, said
 * through `partly`.
 */
export async function commentsOf(token: string, task: string, partly: () => void = () => {}): Promise<Comment[]> {
  const top: Comment[] = []
  let held = 0
  let start: { date: string; id: string } | null = null
  for (let n = 0; n < 80 && top.length < 2000 && held < COMMENT_CHARS; n++) {
    const q: string = start ? `?start=${new Date(start.date).getTime()}&start_id=${start.id}` : ''
    const page: Comment[] = listIn(await clickup<unknown>(token, `/task/${pathId(task, true)}/comment${q}`), 'comments')
      .map(commentOf)
      .filter((c): c is Comment => c !== null)
    const fresh: Comment[] = page.filter((c) => !top.some((t) => t.id === c.id))
    top.push(...fresh)
    for (const c of fresh) held += c.text.length
    if (page.length < 25 || !fresh.length) break
    const last: Comment = page[page.length - 1]!
    start = { date: last.date, id: last.id }
  }
  top.sort((a, b) => a.date.localeCompare(b.date))
  const out: Comment[] = []
  let threads = 0
  for (const c of top) {
    out.push(c)
    if (!c.replies || threads >= 20 || out.length >= 2000 || held >= COMMENT_CHARS) continue
    threads += 1
    let got: unknown
    try {
      got = await clickup<unknown>(token, `/comment/${pathId(c.id)}/reply`)
    } catch (e) {
      if (!(await itsOwn(token, e))) throw e
      partly()
      continue
    }
    const replies = listIn(got, 'comments')
      .map(commentOf)
      .filter((r): r is Comment => r !== null)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 200)
    for (const r of replies) held += r.text.length
    out.push(...replies)
  }
  return out.slice(0, 2000)
}

export type Attachment = { name: string; url: string; size: number | null }

/** A task's attachments, read from the task itself: the list leaves them out. */
export async function attachmentsOf(token: string, task: string): Promise<Attachment[]> {
  const got = await clickup<Record<string, unknown>>(token, `/task/${pathId(task, true)}`)
  return (got && typeof got === 'object' && Array.isArray(got.attachments) ? got.attachments : [])
    .filter((a): a is Record<string, unknown> => Boolean(a) && typeof a === 'object' && a.deleted !== true)
    .map((a) => ({
      name: (str(a.title, 200) ?? 'File').replace(/[[\]()]/g, ''),
      url: typeof a.url === 'string' ? a.url.slice(0, 4000) : '',
      size: typeof a.size === 'number' ? a.size : null,
    }))
    .filter((a) => a.url)
    .slice(0, 50)
}

/**
 * ClickUp's attachment store for one workspace: `t<workspace>.p.clickup-attachments.com`,
 * its path under `/t<workspace>/`, as its reference shows. Not checked
 * against a real account: an address anywhere else — another workspace's
 * store included — is not fetched, and the file is named instead.
 */
export function inStore(url: unknown, workspace: string | null): URL | null {
  if (typeof url !== 'string' || url.length > 4000 || !workspace || !NUMERIC.test(workspace)) return null
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  if (u.protocol !== 'https:' || u.port || u.username || u.password) return null
  if (u.hostname !== `t${workspace}.p.clickup-attachments.com` || !u.pathname.startsWith(`/t${workspace}/`)) return null
  return u
}

export type Got = { bytes: ArrayBuffer; type: string } | 'big' | 'withheld'

/**
 * A file of ClickUp's, fetched without the token — only from the store
 * exactly, https, its default port, no redirect, ten megabytes as it
 * streams.
 */
export async function fromStore(url: unknown, workspace: string | null, size: number | null = null): Promise<Got> {
  const u = inStore(url, workspace)
  if (!u) return 'withheld'
  if (size !== null && size > MAX_FILE) return 'big'
  const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(60_000) }).catch(() => null)
  if (!r || !r.ok) {
    await r?.body?.cancel().catch(() => {})
    return 'withheld'
  }
  const said = Number(r.headers.get('content-length'))
  if (Number.isFinite(said) && said > MAX_FILE) {
    await r.body?.cancel().catch(() => {})
    return 'big'
  }
  const bytes = await readCapped(r, MAX_FILE)
  if (!bytes) return 'big'
  const type = (r.headers.get('content-type') ?? 'application/octet-stream').split(';')[0]!.trim()
  return { bytes: bytes.buffer as ArrayBuffer, type }
}
