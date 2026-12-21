import type { PersonInWorkspace, Report, ReportDashboard, ReportTask } from '@tracker/shared-schema'
import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../../data/api.js'
import { isKey } from '../../data/keys.js'
import { moveLoad, readLoad } from '../../data/load.js'
import { severalIn } from '../../data/several.js'
import { REPORTS as W } from '../../words/reports.js'
import { Dot, WhoPick } from '../kit.jsx'
import { short } from '../MyTasks.jsx'
import { reassigned } from '../tasks/peopleView.jsx'
import { columnAt, type Spot, useBoardDrag } from '../useDrag.js'
import type { Dropping } from './Workload.jsx'

/*
 * Handing work out.
 *
 * The author's ask of 14 December 2026: a manager sees everybody's load at
 * once and hands tasks out looking at it. The queue of what nobody has
 * stands beside the workload, a person's row opens into their tasks, and a
 * task carried onto a row is given to that person — through the task's own
 * `PATCH /tasks/:id`, the request the board's drop and the task's face send,
 * so the server decides it with `can()` as it decides any assignment. The
 * screen moves first and the server's answer settles it; a refusal puts it
 * back. ⌘Z takes the last one back with another `PATCH`, as a move on the
 * board is taken back (`docs/specs/many-at-once.md`).
 */

type Person = PersonInWorkspace

/** Where a carried row came from — `nobody` for the queue — and which task. */
const cardOf = (from: string, id: string) => `${from}|${id}`
const partsOf = (card: string) => {
  const [from, id] = card.split('|')
  return { from: from!, id: id! }
}

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i])
const byDue = (a: ReportTask, b: ReportTask) =>
  (a.due_on ?? '9999-12-31').localeCompare(b.due_on ?? '9999-12-31') || a.id.localeCompare(b.id)

/** A task said moved before the server has answered: who it is on now. */
type Moved = { next: string[]; seq: number }

/** Which of the four parts a task's due day puts it in. */
function partOf(due: string | null, d: ReportDashboard): 'overdue' | 'this_week' | 'later' | 'undated' {
  if (!due) return 'undated'
  if (due < d.today) return 'overdue'
  if (due <= d.week_ends) return 'this_week'
  return 'later'
}

/**
 * The dashboard with the moves the server has not counted yet: each person
 * taken off a task one fewer in its part, each put on it one more, and
 * Unassigned the other way when nobody was or is left on it.
 */
function counted(d: ReportDashboard, moves: Map<string, Moved>, server: Map<string, ReportTask>): ReportDashboard {
  if (moves.size === 0) return d
  const people = d.people.map((p) => ({ ...p }))
  const nobody = { ...d.unassigned }
  const numbers = { ...d.numbers }
  for (const [id, m] of moves) {
    const t = server.get(id)
    if (!t) continue
    const was = t.assignee_ids
    const part = partOf(t.due_on, d)
    const step = (load: { open: number } & Record<typeof part, number>, by: 1 | -1) => {
      load.open += by
      load[part] += by
    }
    for (const a of was) if (!m.next.includes(a)) people.find((p) => p.actor_id === a) && step(people.find((p) => p.actor_id === a)!, -1)
    for (const a of m.next) if (!was.includes(a)) people.find((p) => p.actor_id === a) && step(people.find((p) => p.actor_id === a)!, 1)
    const by = was.length === 0 && m.next.length > 0 ? -1 : was.length > 0 && m.next.length === 0 ? 1 : 0
    if (by) {
      step(nobody, by)
      numbers.unassigned += by
      if (t.due_on) numbers.unassigned_dated += by
      if (part === 'this_week') numbers.this_week_unassigned += by
    }
  }
  return { ...d, people, unassigned: nobody, numbers }
}

export function useHanding({
  dashboard,
  queue,
  theirs,
  list = null,
  saved,
  person,
  people,
  reread,
}: {
  dashboard: ReportDashboard | null
  /** An open list's answer, every page of it: its rows carry the face too. */
  list?: Report | null
  /** What the server took, for the screen to write into the list it keeps. */
  saved?: (id: string, next: string[]) => void
  /** The queue's answer: open tasks nobody has. */
  queue: Report | null
  /** The opened row's answer: that person's open tasks. */
  theirs: Report | null
  person: string | undefined
  people: readonly Person[]
  /** Everything this screen draws, read again and kept. */
  reread: () => Promise<void>
}) {
  const [moves, setMoves] = useState<Map<string, Moved>>(() => new Map())
  const seq = useRef(0)

  /* Every task the screen knows, as the server last said it. */
  const server = useMemo(() => {
    const m = new Map<string, ReportTask>()
    for (const t of [...(queue?.tasks ?? []), ...(theirs?.tasks ?? []), ...(list?.tasks ?? [])]) m.set(t.id, t)
    return m
  }, [queue, theirs, list])
  /* Who each project's tasks may go to, from both answers. */
  const reach = useMemo(() => {
    const m = new Map<string, Set<string>>()
    for (const p of [...(queue?.project_people ?? []), ...(theirs?.project_people ?? []), ...(list?.project_people ?? [])])
      m.set(p.project_id, new Set(p.actor_ids))
    return m
  }, [queue, theirs, list])
  const now = (t: ReportTask): string[] => moves.get(t.id)?.next ?? server.get(t.id)?.assignee_ids ?? t.assignee_ids
  const drawn = (t: ReportTask): ReportTask => ({ ...t, assignee_ids: now(t) })

  const inQueue = new Set((queue?.tasks ?? []).map((t) => t.id))
  const inTheirs = new Set((theirs?.tasks ?? []).map((t) => t.id))
  const queued = [...server.values()]
    .filter((t) => (moves.has(t.id) ? now(t).length === 0 : inQueue.has(t.id)))
    .sort(byDue)
    .map(drawn)
  const theirsNow =
    person && theirs
      ? [...server.values()]
          .filter((t) => (moves.has(t.id) ? now(t).includes(person) : inTheirs.has(t.id)))
          .sort(byDue)
          .map(drawn)
      : null
  const shown = dashboard ? counted(dashboard, moves, server) : null

  const peopleFor = (t: ReportTask) => {
    const may = reach.get(t.project_id)
    return may ? people.filter((p) => may.has(p.actor_id)) : []
  }

  /* What a drop or a pick said, to a screen reader; and a refusal, shown. */
  const [said, setSaid] = useState('')
  const [failed, setFailed] = useState(false)
  const nameOf = (id: string) => people.find((p) => p.actor_id === id)?.name ?? ''

  /*
   * One task's writes go one after another: a drop and its ⌘Z sent at
   * once could land in the other order and leave the task where the drop
   * put it.
   */
  const chains = useRef(new Map<string, Promise<unknown>>())
  const send = (t: ReportTask, was: string[], next: string[]) => {
    const n = ++seq.current
    setMoves((m) => new Map(m).set(t.id, { next, seq: n }))
    moveLoad(was, next, Boolean(t.due_on && dashboard && t.due_on < dashboard.today))
    const settle = () =>
      setMoves((m) => {
        if (m.get(t.id)?.seq !== n) return m
        const out = new Map(m)
        out.delete(t.id)
        return out
      })
    const before = chains.current.get(t.id) ?? Promise.resolve()
    const going = before
      .catch(() => {})
      .then(() => api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ assignee_ids: next }) }))
      .then(
        async () => {
          setFailed(false)
          saved?.(t.id, next)
          await reread().catch(() => {})
          settle()
          readLoad(true)
        },
        () => {
          /* Refused: everything goes back to what the server holds. */
          settle()
          setFailed(true)
          readLoad(true)
        },
      )
    chains.current.set(t.id, going)
  }

  /* ⌘Z's history: each hand-out with who had the task before it. */
  const undone = useRef<{ task: ReportTask; was: string[] }[]>([])
  const assign = (t: ReportTask, next: string[]) => {
    const was = now(t)
    if (same(was, next)) return
    undone.current.push({ task: t, was })
    setSaid(next.length ? W.gaveTo(next.map(nameOf).join(', ')) : W.gaveToNobody)
    send(t, was, next)
  }

  /*
   * ⌘Z, and Ctrl+Z off a Mac — by the key, so it is the same key on any
   * layout. Not while somebody types, nor under a dialog or a menu, which
   * have their own. `docs/specs/many-at-once.md`.
   */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isKey(e, 'z') || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el?.isContentEditable || (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return
      if (document.querySelector('[role="dialog"], [data-who-menu]')) return
      const step = undone.current.pop()
      if (!step) return
      e.preventDefault()
      const t = server.get(step.task.id) ?? step.task
      setSaid(W.undone)
      send(t, now(t), step.was)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* --------------------------------------------------------- the carry */

  /** Whether a carried task may land on this row. */
  const takes = (card: string, row: string): boolean => {
    const { from, id } = partsOf(card)
    const t = server.get(id)
    if (!t || row === from) return false
    if (row === 'nobody') return from !== 'nobody'
    if (now(t).includes(row) || !reach.get(t.project_id)?.has(row)) return false
    const p = people.find((x) => x.actor_id === row)
    /* An agent that does not take work from the reader is no place to put it. */
    return !(p?.agent && p.may_give_work === false)
  }
  /* The drag hook keeps the last of these it was handed, so each draw's
     answers are the ones a move is measured against. */
  const resolve = (x: number, y: number, card: string): Spot | null => {
    const row = columnAt(board.current, x, y)?.dataset.list
    return row && takes(card, row) ? { column: row, index: 0 } : null
  }
  const drop = (card: string, spot: Spot) => {
    const { from, id } = partsOf(card)
    const t = server.get(id)
    if (!t) return
    const was = now(t)
    const one = !severalIn(t.project_id)
    const next =
      from === 'nobody'
        ? one
          ? [spot.column]
          : [...was, spot.column]
        : spot.column === 'nobody'
          ? was.filter((x) => x !== from)
          : reassigned(was, from, spot.column, new Set(people.map((p) => p.actor_id)), one)
    assign(t, next)
  }
  const { drag, board, layer, handlers } = useBoardDrag({ enabled: true, resolve, onDrop: drop, into: true })
  /* A mouse or a pen carries a row; a finger gives a task from its face's
     menu, which is the screen's way on a phone. */
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return
    handlers.onPointerDown(e)
  }

  const carrying = drag && !drag.settling ? drag.id : null
  const dropping: Dropping | null = carrying ? { takes: (row) => takes(carrying, row), over: drag?.spot?.column ?? null } : null
  const landing = drag?.settling && drag.spot ? { row: drag.spot.column, id: drag.id } : null
  const held = drag ? server.get(partsOf(drag.id).id) : undefined

  return {
    dashboard: shown,
    /** A task as it stands with the moves not yet counted — a list's row. */
    drawn,
    queued,
    theirs: theirsNow,
    assign,
    peopleFor,
    said,
    failed,
    drag,
    held,
    board,
    layer,
    handlers: { ...handlers, onPointerDown },
    dropping,
    landing,
  }
}
export type Handing = ReturnType<typeof useHanding>

/**
 * One task in the queue or in an opened row: its mark, its title, its
 * number, when it is due, and its face — the menu that gives it to
 * somebody, with how much is on each of them. Carried by a mouse onto a
 * row; `a` opens the face's menu, the keyboard's way to do the same.
 */
export function TaskLine({
  task: t,
  from,
  hand,
  today,
  onOpen,
}: {
  task: ReportTask
  /** Whose row it is in — `nobody` for the queue. */
  from: string
  hand: Handing
  today: string
  onOpen: (t: ReportTask) => void
}) {
  const card = cardOf(from, t.id)
  const mine = hand.drag?.id === card
  const carried = t.may_assign === true
  return (
    <div
      data-hand-task={t.id}
      data-card={carried ? card : undefined}
      data-slot={card}
      onKeyDown={(e) => {
        if (!isKey(e, 'a') || e.metaKey || e.ctrlKey || e.altKey) return
        const face = e.currentTarget.querySelector<HTMLButtonElement>('[data-who]')
        if (!face || face.disabled) return
        e.preventDefault()
        face.click()
      }}
      className="-mx-2 flex h-14 items-center gap-3 rounded-[var(--r-row)] px-2"
      style={{ opacity: mine ? 0 : 1, cursor: carried ? 'grab' : undefined }}
    >
      <span className="flex size-5 shrink-0 items-center justify-center">
        <Dot icon={t.icon ?? null} color={t.color} />
      </span>
      {/* The title has the width to itself; its number and date under it,
          where a long title cut short is no longer what they cost. */}
      <span className="flex min-w-px flex-1 flex-col">
        <button
          type="button"
          data-open-task
          onClick={() => onOpen(t)}
          className="truncate text-left text-base leading-5 text-ink"
          style={{ letterSpacing: 'var(--track-body)' }}
        >
          {t.title}
        </button>
        <Under task={t} today={today} />
      </span>
      <span data-no-drag className="flex shrink-0">
        <WhoPick
          people={hand.peopleFor(t)}
          value={t.assignee_ids}
          said={t.title}
          project={t.project_id}
          disabled={!carried}
          onPick={(to) => hand.assign(t, to)}
        />
      </span>
    </div>
  )
}

/** A task's line under its title: its number, and its date when it has one. */
function Under({ task: t, today }: { task: ReportTask; today: string | undefined }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-sm leading-5 text-ink-3">
      <span className="font-mono">
        {t.project_key}-{t.number}
      </span>
      {t.due_on && (
        <span
          data-due={t.due_on}
          className="whitespace-nowrap tabular-nums"
          style={{ color: today && t.due_on < today ? 'var(--due)' : undefined }}
        >
          {short(t.due_on)}
        </span>
      )}
    </span>
  )
}

/** The copy that follows the pointer, out of every row so it is no answer
    to where the pointer is — the board's (`useDrag`). */
export function Carried({ hand }: { hand: Handing }) {
  const d = hand.drag
  const t = hand.held
  if (!d || !t) return null
  return (
    <div
      ref={hand.layer}
      data-in-flight
      className="pointer-events-none fixed z-50"
      style={{ left: d.x - d.grabX, top: d.y - d.grabY, width: d.w }}
    >
      <div
        data-lift
        className="flex h-14 items-center gap-3 px-2"
        style={{
          background: 'color-mix(in oklch, var(--ink) 4%, var(--surface))',
          borderRadius: 'var(--r-row)',
          boxShadow: 'var(--glass-shadow)',
          transform: 'scale(1.02)',
          transformOrigin: `${d.grabX}px ${d.grabY}px`,
        }}
      >
        <span className="flex size-5 shrink-0 items-center justify-center">
          <Dot icon={t.icon ?? null} color={t.color} />
        </span>
        <span className="flex min-w-px flex-1 flex-col">
          <span className="truncate text-base leading-5 text-ink">{t.title}</span>
          <Under task={t} today={hand.dashboard?.today} />
        </span>
      </div>
    </div>
  )
}
