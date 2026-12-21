import type { PublicBoard, PublicBoardCard, PublicBoardPage, PublicBoardStep } from '@tracker/shared-schema'
import type { List, Task } from '../ui/tasks/model.jsx'
import { keepApart, remember } from './memory.js'

/**
 * The product's Tasks screen, fed by a board shared to the web.
 *
 * The page at `/s/:token` draws the app's own screen (`ui/Tasks.tsx`):
 * its List, Board and Timeline, its View panel, its columns and cards. That
 * screen asks the app's routes as a signed-in person would. There is no
 * person here and no session, so while the page is open `api` asks none of
 * them: each read the screen makes is answered from the board's public
 * reads, in the app's shapes, and everything else — a write, a task's own
 * read, comments, runs — is refused here, without a request.
 *
 * The public reads carry no task's, person's or label's id. The screen
 * keys its rows by them, so they are made here: a task's from its number,
 * a person's and a label's from their names. They never leave the page.
 */

type Row = Omit<PublicBoardCard, 'steps' | 'steps_done'>
/** A person as the screen's pickers and filters know one. */
export type SharedPerson = { actor_id: string; name: string; avatar_url: string | null; role: string }
/** What the page is told: the board as it reads now, or why there is none. */
export type SharedSaid = { at: 'board'; board: PublicBoard } | { at: 'locked' } | { at: 'missing' }

type Shared = {
  token: string
  projectId: string
  /** The last answer about the whole board, and when it landed. */
  last: { at: number; board: PublicBoard } | null
  inAir: Promise<PublicBoard> | null
  /** How many cards each column holds, for a column's page. */
  totals: Map<string, number>
  /** A step's card, by their numbers: a step opens its card's window. */
  parents: Map<number, number>
  tell: (said: SharedSaid) => void
  /** Read a card's window ahead, as the hand nears its row. */
  ahead: ((number: number) => void) | null
}
let shared: Shared | null = null

/** Whether the screen is a shared board's: what it has none of is not offered. */
export const onASharedBoard = (): boolean => shared !== null

/* ------------------------------------------------------------ made-up ids */

/** A task's id on this page, from its number alone: shaped as an id is, and
    saying nothing the number does not. */
export const sharedTaskId = (number: number): string => `00000000-0000-4000-8000-${number.toString(16).padStart(12, '0')}`
/** And back. */
export function sharedNumber(id: string): number | null {
  const m = /^00000000-0000-4000-8000-([0-9a-f]{12})$/.exec(id)
  return m ? Number.parseInt(m[1]!, 16) : null
}
/** The card a number opens: its own, or a step's card. */
export const cardOf = (number: number): number => shared?.parents.get(number) ?? number
/** A person by name, and a label by name, as the screen's filters key them. */
export const sharedPersonId = (name: string): string => `p:${name}`
export const sharedLabelId = (name: string): string => `l:${name}`
/** The names in a filter, back from the ids the screen picked. */
export const nameOf = (id: string): string => id.replace(/^[pl]:/, '')

/** The project's id on this page: made from the token, never sent, so the
    screen's memory and the device's folds are kept per board without the
    link itself being written anywhere. */
export function sharedProjectId(token: string): string {
  let a = 0x811c9dc5
  let b = 0x01000193
  for (const ch of token) {
    a = Math.imul(a ^ ch.charCodeAt(0), 0x01000193) >>> 0
    b = Math.imul(b ^ ch.charCodeAt(0), 0x5bd1e995) >>> 0
  }
  return `shared-${a.toString(16).padStart(8, '0')}${b.toString(16).padStart(8, '0')}`
}

/* --------------------------------------------------------- in the app's shapes */

function asTask(r: Row, parent: number | null): Task {
  const who = r.assignees.map((p) => sharedPersonId(p.name))
  return {
    id: sharedTaskId(r.number),
    number: r.number,
    title: r.title,
    list_id: r.list_id,
    assignee_ids: who,
    assignee_id: who[0] ?? null,
    due_on: r.due_on,
    starts_on: r.starts_on,
    priority: r.priority,
    labels: r.labels.map((l) => ({ id: sharedLabelId(l.name), name: l.name, color: l.color })),
    starts_at: null,
    ends_at: null,
    sort_key: r.sort_key,
    completed_at: r.completed_at,
    decided_at: r.decided_at,
    created_at: r.created_at,
    updated_at: r.decided_at,
    parent_id: parent === null ? null : sharedTaskId(parent),
  }
}

/** Cards and their steps, as the screen's rows. */
export function sharedTasks(cards: PublicBoardCard[], steps: PublicBoardStep[]): Task[] {
  if (shared) for (const s of steps) shared.parents.set(s.number, s.parent)
  return [...cards.map((c) => asTask(c, null)), ...steps.map((s) => asTask(s, s.parent))]
}

export const sharedLists = (board: PublicBoard): List[] =>
  board.lists.map((l) => ({
    id: l.id,
    name: l.name,
    progress: null,
    finishes: l.finishes,
    icon: l.icon ?? 'open',
    color: l.color,
    narrow: l.narrow,
  }))

export const sharedPeople = (board: PublicBoard): SharedPerson[] =>
  board.people.map((p) => ({ actor_id: sharedPersonId(p.name), name: p.name, avatar_url: p.avatar_url, role: 'member' }))

export const sharedLabels = (board: PublicBoard) => board.labels.map((l) => ({ id: sharedLabelId(l.name), name: l.name, color: l.color }))

/* ---------------------------------------------------------------- the reads */

/** A refusal or a lost connection, said to `api`, which says it as its own. */
export class SharedRefused extends Error {
  constructor(
    readonly status: number,
    readonly offline = false,
  ) {
    super(offline ? 'offline' : `${status}`)
  }
}

async function get<T>(path: string): Promise<T> {
  const s = shared
  if (!s) throw new SharedRefused(404)
  let res: Response
  try {
    res = await fetch(`/api/public/boards/${encodeURIComponent(s.token)}${path}`, { headers: { 'x-api-version': '1' } })
  } catch {
    throw new SharedRefused(0, true)
  }
  /* The password asked again, or the board taken off: the page says so. */
  if (res.status === 401 && shared === s) s.tell({ at: 'locked' })
  if (res.status === 404 && path === '' && shared === s) s.tell({ at: 'missing' })
  if (!res.ok) throw new SharedRefused(res.status)
  return (await res.json()) as T
}

/**
 * The whole board's answer: the one that landed in the last two seconds,
 * the one in the air, or a new one — so the screen's reads of its tasks,
 * its lists and its people at one moment are one request.
 */
export function sharedHead(fresh = 2000): Promise<PublicBoard> {
  const s = shared
  if (!s) return Promise.reject(new SharedRefused(404))
  if (s.last && Date.now() - s.last.at < fresh) return Promise.resolve(s.last.board)
  if (s.inAir) return s.inAir
  const going = get<PublicBoard>('')
    .then((board) => {
      if (shared !== s) return board
      s.last = { at: Date.now(), board }
      for (const l of board.lists) s.totals.set(l.id, l.total)
      s.tell({ at: 'board', board })
      return board
    })
    .finally(() => {
      if (s.inAir === going) s.inAir = null
    })
  s.inAir = going
  return going
}

async function page(list: string, cursor: string, limit: number): Promise<PublicBoardPage> {
  const q = new URLSearchParams({ list, cursor, limit: String(Math.min(Math.max(limit, 1), 200)) })
  return get<PublicBoardPage>(`?${q}`)
}

/**
 * Every card and step, each column read to its end two hundred at a time —
 * what a filter, an order or a grouping other than by list needs. The
 * screen asks for it only then (`useTaskData`'s `byList`): the Board, the
 * Timeline and the List by list read each column's head and page on as
 * somebody scrolls. One walk at a time: a second ask while one is under
 * way is answered by it.
 */
let walking: Promise<Task[]> | null = null
function whole(): Promise<Task[]> {
  if (walking) return walking
  const going = walk().finally(() => {
    if (walking === going) walking = null
  })
  walking = going
  return going
}

async function walk(): Promise<Task[]> {
  const board = await sharedHead()
  const rows = sharedTasks(board.tasks, board.steps)
  for (const l of board.lists) {
    let cursor = l.next_cursor
    while (cursor) {
      const p = await page(l.id, cursor, 200)
      rows.push(...sharedTasks(p.tasks, p.steps))
      cursor = p.next_cursor
    }
  }
  return rows
}

/**
 * What the screen asked, answered from the board — or refused, without a
 * request, for anything a stranger does not have.
 */
export async function sharedRead(path: string, method: string): Promise<unknown> {
  const s = shared
  if (!s) throw new SharedRefused(404)
  const [bare = '', query = ''] = path.split('?')
  const q = new URLSearchParams(query)
  if (method === 'GET') {
    const p = `/projects/${s.projectId}`
    if (bare === `${p}/tasks`) {
      /* Every column's head — `columns-load.md`'s read by list. */
      if (q.get('by') === 'list') {
        const board = await sharedHead()
        return {
          tasks: sharedTasks(board.tasks, board.steps),
          lists: board.lists.map((l) => ({ id: l.id, total: l.total, next_cursor: l.next_cursor })),
        }
      }
      /* One column's next page. */
      const list = q.get('list')
      const cursor = q.get('cursor')
      if (list && cursor) {
        const got = await page(list, cursor, Number(q.get('limit')) || 50)
        return { tasks: sharedTasks(got.tasks, got.steps), next_cursor: got.next_cursor, total: s.totals.get(list) ?? 0 }
      }
      /* The calendar's days are not a shared board's. */
      if (q.has('from') || q.has('dated') || list) throw new SharedRefused(404)
      /* The whole of it, in one answer. */
      return { tasks: await whole(), next_cursor: null }
    }
    if (bare === `${p}/lists`) return { lists: sharedLists(await sharedHead()) }
    if (bare === `${p}/members`) return { members: sharedPeople(await sharedHead()) }
    if (bare === `${p}/labels`) return { labels: sharedLabels(await sharedHead()) }
    if (bare === `${p}/cycles`) return { cycles: [] }
    if (bare === `${p}/blocks`) return { pairs: [], next_cursor: null }
    /* A task's own read is the hand nearing its row: its card's window is
       read ahead instead, and the task's screen is never this page's. */
    const task = /^\/tasks\/([0-9a-f-]{36})$/.exec(bare)
    const number = task ? sharedNumber(task[1]!) : null
    if (number !== null) s.ahead?.(cardOf(number))
  }
  throw new SharedRefused(404)
}

/* ------------------------------------------------------------- the page's */

/** While the page is open: its reads, kept apart from the app's memory and
    off the disk (`data/memory.ts`). */
export function onSharedBoard(token: string, projectId: string, tell: (said: SharedSaid) => void): void {
  shared = { token, projectId, last: null, inAir: null, totals: new Map(), parents: new Map(), tell, ahead: null }
  keepApart(`shared:${projectId}`)
}
export function offSharedBoard(): void {
  shared = null
  walking = null
  keepApart(null)
}
/** Where a card's window is read ahead. */
export function sharedAhead(fn: ((number: number) => void) | null): void {
  if (shared) shared.ahead = fn
}

/**
 * The first answer laid into the screen's memory before the screen is
 * drawn, so its first frame is the board and not a frame that fills.
 */
export function primeShared(board: PublicBoard): void {
  const s = shared
  if (!s) return
  const p = s.projectId
  remember(`tasks:${p}`, sharedTasks(board.tasks, board.steps))
  remember(`lists:${p}`, sharedLists(board))
  remember(`members:${p}`, sharedPeople(board))
  remember(`cycles:${p}`, [])
  const stands: Record<string, { total: number; read: number; cursor: string | null }> = {}
  for (const l of board.lists) {
    stands[l.id] = { total: l.total, read: board.tasks.filter((t) => t.list_id === l.id).length, cursor: l.next_cursor }
  }
  remember(`stands:${p}`, stands)
}
