import { generateKeyBetween } from 'fractional-indexing'
import { dayMonth } from '../../data/words.js'
import { TASKS as W } from '../../words/tasks.js'
import { type Priority, type Label, PRIORITIES } from '../kit.jsx'
import type { Repeat, RepeatAt } from '@tracker/shared-schema'

/* What a task looks like given to these people, before the server says so:
   the list, and the first of it, which the server works out. */
export const given = (to: string[]) => ({ assignee_ids: to, assignee_id: to[0] ?? null })

export type Task = {
  id: string
  /** What the address calls it in its project. */
  number: number
  title: string
  list_id: string | null
  /** Everybody it is given to, in order; empty for nobody yet.
      Read through `whoOf`. */
  assignee_ids?: string[]
  /** The first of them, as the server works it out. */
  assignee_id: string | null
  /** When it last changed — with its list, what says an agent is at it. */
  updated_at?: string | null
  due_on: string | null
  /** The day it starts, never after `due_on`. */
  starts_on?: string | null
  /** How urgent, or nothing. */
  priority: Priority | null
  /** The words on it. */
  labels?: Label[]
  starts_at: string | null
  ends_at: string | null
  sort_key: string
  completed_at: string | null
  decided_at: string
  /** When it was written, for the card's own footer. */
  created_at?: string
  /** Which stretch of dates it is in. */
  cycle_id?: string | null
  /** The task this one is a part of. */
  parent_id: string | null
  /** Its first picture, for a card. */
  picture?: TaskPicture
  /** The start of its description as plain words, or nothing. */
  excerpt?: string | null
  /** The handles of what it waits on that is still open.
      Empty or absent for nothing. */
  waiting_on?: string[]
  /** How it repeats, or nothing. */
  repeat?: Repeat | null
  /** Whether its next one opens on its date, and the day it does. */
  repeat_on_date?: boolean
  repeat_opens_on?: string | null
  /** The time on its repeat, who set it and its next run. */
  repeat_at?: RepeatAt | null
  repeat_by?: string | null
  repeat_run_at?: string | null
  /** Its 👍: how many, who in the order they voted, and their names.
      Absent from a server before them. */
  votes?: number
  voter_ids?: string[]
  voter_names?: string[]
}

/** How many voted for it. */
export const votesOf = (t: Pick<Task, 'votes' | 'voter_ids'>): number => t.votes ?? t.voter_ids?.length ?? 0

/*
 * The counts the order by votes reads while a hand is on the list or the
 * board.
 *
 * Ordered by votes, a vote moves its row, and the row somebody just pressed
 * left from under the pointer with the next one sliding into its place. So
 * the counts are held as they were when the pointer came on, and the order
 * reads those while it stays; the rows still say the counts as they are.
 * Let go when the pointer leaves, and whoever listens sorts again.
 */
let held: Map<string, number> | null = null
const letGo = new Set<() => void>()

/** Hold the order by votes where it stands, for these rows. */
export function holdVotes(rows: readonly Task[]): void {
  if (held) return
  held = new Map(rows.map((t) => [t.id, votesOf(t)]))
}

/** And let it settle into what the counts say now. */
export function letVotesGo(): void {
  if (!held) return
  held = null
  for (const said of letGo) said()
}

/** Told when the held order is let go, to sort again. */
export function onVotesLetGo(said: () => void): () => void {
  letGo.add(said)
  return () => letGo.delete(said)
}

/** The count a row sorts by: held while the pointer is on the list, live otherwise. */
const votesSortedBy = (t: Task): number => held?.get(t.id) ?? votesOf(t)

/** The copy for showing, signed for this reader, and its size or nothing. */
export type TaskPicture = { file_id: string; thumb_url: string; width?: number | null; height?: number | null }

/** A date the way somebody says it out loud, not the way it is stored:
    `5 Oct`, `5 oct.` in French. */
export function short(iso: string): string {
  /* A date or a timestamp: `due_on` is `2026-10-04` and `created_at` is the
     same with a time on the end, and the day segment of the second one is
     `04T08:30:…`, which `Number` reads as nothing. Taking the first ten
     characters makes the two one question. */
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return iso
  const thisYear = new Date().getFullYear()
  return `${dayMonth(new Date(y, m - 1, d))}${y === thisYear ? '' : ` ${String(y).slice(2)}`}`
}

/*
 * Two sort keys, in the order the keys were made for.
 *
 * Not `localeCompare`. A fractional key is a string compared by code unit —
 * that is the whole of how `generateKeyBetween` works — and a locale compare
 * sorts letters alphabetically with case as an afterthought, so it puts `Zz`
 * *after* `a0` where the key means before. Every key was `a0`, `a1`, `a2`
 * while things were only ever appended, and the two orders agreed. The day a
 * new task started going to the top of the pile the keys crossed the case
 * boundary, and the list disagreed with the database about which row was
 * first — while the drag, the board and the server all still agreed with
 * each other.
 */
/** Where a priority stands, with no answer standing after all of them. */
const rank = (p: Priority | null): number => (p ? PRIORITIES.indexOf(p) : PRIORITIES.length)

export function inKeyOrder(a: { sort_key: string }, b: { sort_key: string }): number {
  if (a.sort_key < b.sort_key) return -1
  return a.sort_key > b.sort_key ? 1 : 0
}

/**
 * The keys a run of cards will have once each has been moved after the one
 * before it — the first after `after`, or to the top when that is null.
 *
 * The server's own walk, one card at a time: a card's key is between its
 * anchor's and the lowest key above that anchor among the column's cards,
 * itself left out (`PATCH /tasks/:id` in `server/src/http/tasks.ts`). Each
 * key is written back before the next card is placed, as the requests are
 * sent one after another, so a card of the run still sitting in the column
 * is a neighbour until its own turn comes — exactly as it is on the server.
 *
 * Not `generateNKeysBetween` over the drop's two neighbours, though it would
 * sort the same: the server would answer with different keys, and a key
 * replaced by another one that sorts differently against its neighbours'
 * guesses is a card that moves after it has landed.
 *
 * Every row in the column rather than the cards the board shows, because
 * the server sees every row; parts are left out, as they are there. Stops,
 * with what it has, at an anchor it cannot find or neighbours the library
 * will not sit between — the answers put those right.
 */
/*
 * An action in the selection bar is its control and its word, as one thing
 * to press — `docs/specs/many-at-once.md`.
 *
 * The word sat beside the control and did nothing, so the target was the
 * twenty-pixel glyph and the word that named it was dead space a hand
 * reached for first. The whole chip lights under the pointer and a press
 * anywhere on it is a press on its control, so the menu opens from the
 * control as it always has.
 */
export const ACT = 'flex h-8 cursor-default items-center gap-2 rounded-[var(--r-row)] pr-3 pl-2 transition-colors hover:bg-[var(--hover)]'
export function pressInside(e: React.MouseEvent<HTMLElement>): void {
  /* Not a press that came out of the control's own menu or the sheet under
     it: those are drawn inside the chip, so their clicks rise through it,
     and taking them for a press on the chip pressed the control again — the
     menu shut on every tick, or opened again after a pick. */
  if ((e.target as Element).closest('[role="menu"], [data-over]')) return
  const control = e.currentTarget.querySelector('button')
  if (control && !control.contains(e.target as Node)) control.click()
}

export function chainKeys(rows: Task[], column: string, run: Task[], after: string | null): Map<string, string> {
  const keys = new Map<string, string>()
  for (const t of rows) if (!t.parent_id && t.list_id === column) keys.set(t.id, t.sort_key)
  const out = new Map<string, string>()
  let under: string | null = null
  if (after !== null) {
    const found = keys.get(after)
    if (found === undefined) return out
    under = found
  }
  for (const { id } of run) {
    let over: string | null = null
    for (const [other, k] of keys) {
      if (other === id || (under !== null && k <= under)) continue
      if (over === null || k < over) over = k
    }
    let key: string
    try {
      key = generateKeyBetween(under, over)
    } catch {
      return out
    }
    keys.set(id, key)
    out.set(id, key)
    under = key
  }
  return out
}

/**
 * The orders a list or a board can be put in.
 *
 * Out here rather than inside the list's memo, because the board sorts
 * its columns by the same answers: two copies of "by due date" is two
 * chances for a list and a board to disagree about what that means.
 */
const ORDERS: Record<string, (a: Task, b: Task) => number> = {
  // Undated work sits after dated work rather than being hidden by it.
  due: (a, b) => (a.due_on ?? '9999').localeCompare(b.due_on ?? '9999'),
  /* By the day it starts, for the timeline — a task with no start by its
     due date, and undated work after both. */
  start: (a, b) => (a.starts_on ?? a.due_on ?? '9999').localeCompare(b.starts_on ?? b.due_on ?? '9999'),
  recent: (a, b) => b.decided_at.localeCompare(a.decided_at),
  /* Newest first, and by id between two made in the same instant — ids
     are made in time order too, so the order is total and nothing a row
     has done to it moves it. */
  created: (a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '') || (b.id < a.id ? -1 : b.id > a.id ? 1 : 0),
  /* Most votes first, and newest first among the same count, as the
     server orders `order=votes`. */
  votes: (a, b) => votesSortedBy(b) - votesSortedBy(a) || (b.id < a.id ? -1 : b.id > a.id ? 1 : 0),
  /* Untriaged work after triaged work, never hidden by it — the same
     answer the dates give. */
  priority: (a, b) => rank(a.priority) - rank(b.priority),
  title: (a, b) => a.title.localeCompare(b.title),
  manual: inKeyOrder,
}

/** What each order is called, for the board to say while a card is held. */
export const SORT_SAID: Record<string, string> = {
  status: W.sortStatus,
  due: W.sortDue,
  recent: W.sortRecent,
  priority: W.sortPriority,
  title: W.sortTitle,
  cycle: W.sortCycle,
  created: W.sortCreated,
  start: W.sortStart,
  votes: W.sortVotes,
}

/**
 * In the order asked for, and the other way up if that is what was asked.
 *
 * `lists` is the project's lists in their order, which is what ordering by
 * status reads. `cycles` is
 * the project's sprints in the order the list grouped by sprint draws them
 * as bands — newest first by when they start, as the server gives them —
 * which is what ordering by sprint reads ("Ordered by sprint").
 */
export function inOrder(
  rows: Task[],
  sort: string,
  dir: string,
  lists: readonly { id: string }[] = [],
  cycles: readonly { id: string }[] = [],
): Task[] {
  const place = sort === 'status' ? placeIn(lists, listOf) : sort === 'cycle' ? placeIn(cycles, cycleOf) : null
  if (place) return byPlace(rows, dir, place)
  const sorted = [...rows].sort(ORDERS[sort] ?? ORDERS.manual!)
  /* Reversed rather than given a second comparator each: "the other way"
     is one answer about an order, not five more orders. */
  return dir === 'desc' ? sorted.reverse() : sorted
}

const listOf = (t: Task) => t.list_id
const cycleOf = (t: Task) => t.cycle_id

/** Where a task's list or sprint stands among the project's, or nowhere. */
function placeIn(things: readonly { id: string }[], of: (t: Task) => string | null | undefined) {
  const at = new Map(things.map((x, i) => [x.id, i]))
  return (t: Task) => {
    const id = of(t)
    return id ? at.get(id) : undefined
  }
}

/*
 * By status, which in this product is the list a task is in: in the order
 * the project's lists stand (Settings → Lists), first to last, and the
 * other way round when that is asked for. By sprint the same way, in the
 * order the sprints stand as bands when the list is grouped by them.
 *
 * Only the lists — or the sprints — turn round. Two tasks in the same one
 * stand in the order somebody dragged them into, whichever way they run —
 * reversing the whole run would turn that hand-made order upside down for
 * a question that was only about the lists. A task in none, or in one the
 * project no longer has, stands after all of them either way, as undated
 * work stands after dated work.
 */
function byPlace(rows: Task[], dir: string, place: (t: Task) => number | undefined): Task[] {
  const turn = dir === 'desc' ? -1 : 1
  return [...rows].sort((a, b) => {
    const pa = place(a)
    const pb = place(b)
    if (pa !== pb) {
      if (pa === undefined) return 1
      if (pb === undefined) return -1
      return (pa - pb) * turn
    }
    return inKeyOrder(a, b)
  })
}

/**
 * Which drawing an address asks for, at this width.
 *
 * The board is grouped by assignee (`?group=who`) or label as members or
 * labels for columns on a desk only, and the timeline is the list below
 * one.
 */
export function viewOf(mode: string, group: string, wide: boolean): 'list' | 'board' | 'people' | 'labels' | 'timeline' | 'calendar' {
  if (mode === 'calendar') return 'calendar'
  if (mode === 'timeline' && wide) return 'timeline'
  if (mode === 'board') return group === 'who' && wide ? 'people' : group === 'label' && wide ? 'labels' : 'board'
  return 'list'
}

/**
 * The ordering as it is drawn: by status means nothing where the lists
 * already are the groups — the list grouped by list, a board whose columns
 * are its lists, the timeline whose bands are — so it settles to manual
 * there. Every task in one band is in one list, so it would be the manual
 * order anyway; settled, the menu says so, and the drag the board gives up
 * under an ordering is not given up for nothing. The address keeps it, for
 * the grouping where it means something.
 *
 * By sprint settles the same way where the sprints are the groups: the
 * list grouped by sprint. A board's columns and the timeline's bands are
 * lists, so the sprints' order inside one still says something there.
 */
export function drawnSort(sort: string, view: ReturnType<typeof viewOf>, group: string): string {
  if (sort === 'cycle') return view === 'list' && group === 'cycle' ? 'manual' : sort
  if (sort !== 'status') return sort
  return (view === 'list' && group !== 'list') || view === 'people' || view === 'labels' ? sort : 'manual'
}

/** The board's own column for what nobody has sorted yet. */
/*
 * There is no fixed set of columns any more.
 *
 * The board draws the project's lists, in their order — a list is where a
 * task is and the only place that says so.
 */
export type List = {
  id: string
  name: string
  progress: number | null
  finishes: boolean
  /** How far round the ring its work has gone. */
  icon: string
  /** What that mark is drawn in, or null for the one the mark works out. */
  color: string | null
  /** Drawn narrowed until somebody opens it — Canceled, in a new project. */
  narrow?: boolean
  /** The project's triage. */
  intake?: boolean
  /** The agent that takes its new tasks, and whether it has left the
      project. */
  agent_id?: string | null
  agent_gone?: boolean
  /** That agent does not take work from the reader. */
  agent_refuses?: boolean
  /** That agent may only read, so the list gives it nothing. */
  agent_read_only?: boolean
}

/**
 * Who a task moved into this list is given to, said before the server
 * answers. With the project's lists, by the
 * rule of a pipeline: the list's agent goes on, the agents of the other
 * lists come off, people stay, and in a project with one person a task a
 * task left with somebody on it is not given. Without them, the first
 * rule: only a task with nobody on it. The server decides; its answer
 * settles the row.
 */
type Taking = Pick<List, 'id' | 'finishes'> & Partial<Pick<List, 'agent_id' | 'agent_gone' | 'agent_refuses' | 'agent_read_only'>>

export function takenBy(
  into: Taking | undefined,
  t: { list_id: string | null; assignee_ids?: string[]; parent_id?: string | null },
  pipeline?: { lists: readonly Taking[]; several: boolean },
): Partial<Task> {
  if (!into?.agent_id || into.agent_gone || into.agent_refuses || into.agent_read_only || into.finishes) return {}
  if (t.list_id === into.id || t.parent_id) return {}
  const had = t.assignee_ids ?? []
  if (!pipeline) return had.length > 0 ? {} : given([into.agent_id])
  if (had.includes(into.agent_id)) return {}
  if (pipeline.lists.some((l) => l.id === t.list_id && l.agent_id === into.agent_id)) return {}
  const steps = new Set(pipeline.lists.filter((l) => l.id !== into.id && l.agent_id).map((l) => l.agent_id as string))
  const next = [...had.filter((x) => !steps.has(x)), into.agent_id]
  if (next.length > 1 && !pipeline.several) return {}
  return given(next)
}

export function days(since: string): number {
  return Math.floor((Date.now() - Date.parse(since)) / 86_400_000)
}
