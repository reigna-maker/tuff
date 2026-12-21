import { useMemo, useCallback, useState, useEffect, useLayoutEffect, useRef } from 'react'
import { HEADS } from '../../data/words.js'
import { TASKS as W } from '../../words/tasks.js'
import { type Label, PRIORITY_SAID, PRIORITIES, useListKeys } from '../kit.jsx'
import { near } from '../TaskDetail.jsx'
import { type Task, inKeyOrder, inOrder } from './model.jsx'
import { type TasksProps } from '../Tasks.jsx'
import { type TaskData } from './useTaskData.js'
import { type BoardMoves } from './useBoardMoves.js'
import { type TaskActions } from './useTaskActions.js'
import { type PartsFold, readPartsFold, keepPartsFold } from './view.jsx'
import { onASharedBoard } from '../../data/sharedBoard.js'

/**
 * The list as drawn: sub-tasks under their parents, the bands, and the
 * cursor that walks the rows.
 */
export function useListShape({
  projectId,
  group,
  sort,
  dir,
  list,
  tasks,
  folds,
  justDone,
  view,
  open,
  setOpen,
  people,
  lists,
  cycles,
  fitsWho,
  fitsLabels,
  setTaken,
  anchor,
  today,
}: Pick<TasksProps, 'projectId' | 'group' | 'sort' | 'dir' | 'list'> &
  Pick<TaskData, 'tasks' | 'folds' | 'justDone' | 'view' | 'open' | 'setOpen' | 'people' | 'lists' | 'cycles' | 'fitsWho' | 'fitsLabels'> &
  Pick<BoardMoves, 'setTaken' | 'anchor'> &
  Pick<TaskActions, 'today'>) {
  /**
   * A task's parts, by the task they are parts of.
   *
   * Always in `sort_key` order, whatever the list is sorted by. The order of
   * a task's parts is a fact about that task; re-sorting them by due date
   * every time somebody sorts the list would shuffle the inside of a task
   * for a reason that is about the outside of it.
   */
  const parts = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const t of tasks ?? []) {
      if (!t.parent_id) continue
      const at = map.get(t.parent_id)
      if (at) at.push(t)
      else map.set(t.parent_id, [t])
    }
    for (const rows of map.values()) rows.sort(inKeyOrder)
    return map
  }, [tasks])

  /**
   * What the list is showing, and in what order.
   *
   * It used to be every task in `sort_key` order, which is an order nobody
   * can name: the dates ran 18, 17, 20, 19 September and the eye read that as
   * unordered. Sorting, filtering and grouping are how somebody looking at
   * forty rows finds the one they came for.
   *
   * Only whole tasks are rows here. A part is never a row of its own — it is
   * drawn under the task it belongs to, in that task's place, because a part
   * that floats away from its parent under a sort is a line nobody can read.
   */
  const shown = useMemo(() => {
    const keep = (t: Task) => (list === null || t.list_id === list) && fitsWho(t) && fitsLabels(t)

    /* A whole task is drawn when it survives, or when something under it
       does — otherwise filtering to "mine" hides my subtask along with the
       task it is a part of, and the work goes missing rather than narrowing. */
    const rows = (tasks ?? []).filter((t) => !t.parent_id && (keep(t) || (parts.get(t.id) ?? []).some(keep)))

    /* By status reads the project's lists, in their order; by sprint, its
       sprints, in the order the bands grouped by sprint stand in. */
    return inOrder(rows, sort, dir, lists, cycles)
  }, [tasks, parts, list, fitsWho, fitsLabels, sort, dir, lists, cycles])

  /** The parts of one task that survive the same narrowing its parent did. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: justDone is the trigger: a task just finished stays in view until the view changes
  const partsShown = useCallback(
    (parent: Task) => (parts.get(parent.id) ?? []).filter((t) => (fitsWho(t) || fitsWho(parent)) && (fitsLabels(t) || fitsLabels(parent))),
    [parts, fitsWho, fitsLabels, justDone],
  )

  /*
   * Which parents have their sub-tasks folded away.
   *
   * The View menu's answer for the whole list, the bands whose own menu
   * said the other thing, and the rows turned away from their band's answer
   * by their own arrow since. Held with the project it was read for, so a
   * screen reused for the next project never draws one frame of the last
   * one's folds. Read against the bands below, which say whose band a row
   * is in.
   */
  const [heldFold, setHeldFold] = useState<PartsFold & { of: string }>(() => ({ of: projectId, ...readPartsFold(projectId) }))
  const partsFold: PartsFold = heldFold.of === projectId ? heldFold : readPartsFold(projectId)
  /* Whether the last fold came from a key: nothing a key does is animated,
     so the arrow on the row turns at once rather than through its 140 ms. */
  const [quiet, setQuiet] = useState(false)

  /*
   * Finished work goes to the bottom, folded.
   *
   * Left in place it is most of the list within a month, and every row of it
   * is a row somebody has to read past to reach the work that is not done.
   */
  /* Declared here and loaded further down, because the bands read it. */
  const [allLabels, setAllLabels] = useState<Label[]>([])

  /*
   * The list, in bands.
   *
   * It has only ever been flat: the list chips filtered to one list, which
   * answers "show me only this" rather than "show me how it divides".
   *
   * Grouped or not, the rows come out in one order and the keyboard walks
   * that order — a cursor that counts rows the screen has rearranged is a
   * cursor that lands somewhere else.
   */
  /* A band's name in storage. The project and the grouping are in it because
     "0" under Due and "0" under Assignee are not the same band, and neither
     are two projects' Backlogs. */
  const foldKey = (key: string) => `${projectId}:${group}:${key}`
  const shut = (key: string) => folds.has(foldKey(key))

  const bands = useMemo(() => {
    /*
     * A band's `at` is where the thing it is named after stands, not where
     * the first task that happened to be in it landed. Bands used to come
     * out in the order the rows were read, so a project whose oldest task
     * was finished drew Backlog, Done, Doing, In review — the lists in the
     * order somebody's work had touched them, which is no order at all.
     * Backlog before Done is the whole reason a list has a place.
     */
    const named = (t: Task): { key: string; said: string; at: number } => {
      if (group === 'who') {
        const id = t.assignee_id
        const at = people.findIndex((x) => x.actor_id === id)
        const p = at < 0 ? undefined : people[at]
        return { key: id ?? '~', said: p?.name ?? W.noAssignee, at: p ? at : Infinity }
      }
      if (group === 'label') {
        /* One band per label, and a task under each of its own — the one
           place in this product where a row appears twice. A task that is
           both a bug and a client request is in both bands, and showing it
           once under whichever label came first would be a lie about which
           band it is in. */
        const first = t.labels?.[0]
        return first
          ? { key: first.id, said: first.name, at: allLabels.findIndex((l) => l.id === first.id) }
          : { key: '~', said: W.noLabels, at: Infinity }
      }
      if (group === 'priority') {
        const p = t.priority
        return {
          key: p ?? '~',
          said: p ? PRIORITY_SAID[p] : W.noPriority,
          at: p ? PRIORITIES.indexOf(p) : Infinity,
        }
      }
      if (group === 'due') {
        if (!t.due_on) return { key: '~', said: W.noDueDate, at: Infinity }
        return t.due_on <= today ? { key: '0', said: W.dueByToday, at: 0 } : { key: '1', said: W.dueLater, at: 1 }
      }
      if (group === 'cycle') {
        /* In the order the cycles run, newest first — the same order the
           picker offers them in, so a band and a menu agree. */
        const at = cycles.findIndex((y) => y.id === t.cycle_id)
        const y = at < 0 ? undefined : cycles[at]
        return { key: y?.id ?? '~', said: y?.name ?? HEADS.noCycle, at: y ? at : Infinity }
      }
      const at = lists.findIndex((x) => x.id === t.list_id)
      const l = at < 0 ? undefined : lists[at]
      return { key: l?.id ?? '~', said: l?.name ?? W.noList, at: l ? at : Infinity }
    }
    const out: { key: string; said: string | null; at: number; rows: Task[] }[] = []
    for (const t of shown) {
      const { key, said, at } = named(t)
      const band = out.find((b) => b.key === key)
      if (band) band.rows.push(t)
      else out.push({ key, said, at, rows: [t] })
    }
    /* Whatever has no answer goes last — `at` is Infinity for it. A band
       called "Nobody" at the top is the first thing read on a screen about
       what people are doing. The sort is stable, so two bands standing in
       the same place keep the order the rows gave them. */
    return out.sort((a, b) => a.at - b.at)
  }, [shown, group, lists, cycles, people, allLabels, today])

  /* A band's name among the folds: the grouping is in it, as it is in a
     shut band's, because Backlog folded under Status says nothing about the
     same tasks grouped by who has them. */
  const bandFoldKey = useCallback((key: string) => `${group}:${key}`, [group])
  /** The band each parent is drawn in, by the name its fold is kept under. */
  const bandOf = useMemo(() => {
    const m = new Map<string, string>()
    for (const b of bands) for (const t of b.rows) if (!m.has(t.id)) m.set(t.id, bandFoldKey(b.key))
    return m
  }, [bands, bandFoldKey])
  /** Whether a parent's parts are folded under a given answer: the project's, turned by its band's, turned by its own arrow. */
  const foldedUnder = useCallback(
    (fold: PartsFold, id: string) => {
      const band = bandOf.get(id)
      const base = fold.folded !== (band !== undefined && fold.turned.has(band))
      return base !== fold.flipped.has(id)
    },
    [bandOf],
  )
  const partsFolded = useCallback((id: string) => foldedUnder(partsFold, id), [foldedUnder, partsFold])
  /** What is drawn under a task: its parts, unless they are folded away. */
  const partsDrawn = useCallback((parent: Task) => (partsFolded(parent.id) ? [] : partsShown(parent)), [partsFolded, partsShown])
  /**
   * What a band's menu offers: `null` when nothing in it has parts to fold,
   * `open` while any of its parents is open — Collapse — and `folded` once
   * every one of them is — Expand.
   */
  const bandParts = useCallback(
    (rows: Task[]): 'open' | 'folded' | null => {
      const parents = rows.filter((t) => partsShown(t).length > 0)
      if (parents.length === 0) return null
      return parents.every((t) => partsFolded(t.id)) ? 'folded' : 'open'
    },
    [partsShown, partsFolded],
  )

  /*
   * Every row the screen draws, in the order it draws them: a task, then its
   * parts, then the next task. The keyboard walks this, so a part is reached
   * by pressing down from its parent — which is where the eye already is.
   */
  /* A row inside a shut band is not walked. The keyboard moving onto
     something nobody can see is a cursor that has left the screen. */
  /* Nor is a sub-task folded under its parent, for the same reason. */
  const walkable = bands.flatMap((b) => (shut(b.key) ? [] : b.rows.flatMap((t) => [t, ...partsDrawn(t)])))

  /*
   * Where each row is in that walk, asked by id.
   *
   * It was arithmetic before — `bands.slice(0, b).reduce(…) + j` in one
   * place and a count of the open work plus `i` in another, for the same
   * row. The two
   * agreed only while every band row was exactly one line on screen, which
   * stopped being true the moment a task could have parts under it. An id is
   * the thing that does not need the two sums to match.
   */
  const indexOf = useMemo(() => {
    const at = new Map<string, number>()
    walkable.forEach((t, i) => at.set(t.id, i))
    return at
  }, [walkable])
  const { at, setAt } = useListKeys(walkable, (t) => setOpen(t.id))
  /* The row the keys are on is read ahead, as the one under the pointer is:
     moving down a list with j and opening with Enter is the same gesture. */
  useEffect(() => {
    const t = at >= 0 ? walkable[at] : undefined
    if (t) near(t.id)
  }, [at, walkable])

  /*
   * The cursor stays on its row when sub-tasks fold or open above or under
   * it, and a sub-task folded away hands it to its parent.
   *
   * The cursor is a position in the walk, and folding changes the walk: left
   * alone it would be pointing at whatever row slid into its place. The row
   * it was on is noted before the change and found again after it, before
   * the paint, so the highlight never stands one frame on the wrong row.
   */
  const follow = useRef<string | null>(null)
  useLayoutEffect(() => {
    const id = follow.current
    if (id === null) return
    follow.current = null
    setAt(indexOf.get(id) ?? -1)
  }, [indexOf, setAt])
  /** Notes where the cursor goes once `folds` says which parents are shut. */
  const keepCursor = (folds: (parentId: string) => boolean) => {
    const t = at >= 0 ? walkable[at] : undefined
    if (!t) return
    follow.current = t.parent_id && folds(t.parent_id) ? t.parent_id : t.id
  }
  useEffect(() => {
    if (heldFold.of !== projectId) setHeldFold({ of: projectId, ...readPartsFold(projectId) })
  }, [projectId, heldFold.of])
  const setPartsFold = (next: PartsFold, keyed: boolean) => {
    keepCursor((id) => foldedUnder(next, id))
    setQuiet(keyed)
    setHeldFold({ of: projectId, ...next })
    keepPartsFold(projectId, next)
  }
  /** One parent's sub-tasks, folded or opened by its own arrow or a key. */
  const foldParts = (id: string, fold: boolean, keyed = false) => {
    if (partsFolded(id) === fold) return
    const flipped = new Set(partsFold.flipped)
    /* Turned back to its band's answer, it is forgotten rather than kept
       as a flip that flips nothing. */
    if (fold === foldedUnder({ ...partsFold, flipped: new Set() }, id)) flipped.delete(id)
    else flipped.add(id)
    setPartsFold({ ...partsFold, flipped }, keyed)
  }
  /** Every parent one way, from the View menu: the bands and the rows
      turned by hand are turned back with the rest. */
  const foldAllParts = (fold: boolean) => setPartsFold({ folded: fold, turned: new Set(), flipped: new Set() }, false)
  /**
   * Every parent in one band one way, from the band's own menu: the rows in
   * it turned by hand are turned back with the rest, and the band keeps the
   * answer only while it is not the project's.
   */
  const foldBandParts = (key: string, fold: boolean) => {
    const band = bandFoldKey(key)
    const turned = new Set(partsFold.turned)
    if (fold === partsFold.folded) turned.delete(band)
    else turned.add(band)
    const flipped = new Set([...partsFold.flipped].filter((id) => bandOf.get(id) !== band))
    setPartsFold({ folded: partsFold.folded, turned, flipped }, false)
  }

  /*
   * ← folds the parent the cursor is on, → opens it, and ← on a sub-task
   * goes up to its parent — the way an outline a keyboard walks does it (a
   * tree in ARIA's own pattern, a code editor's file list).
   * `docs/specs/keyboard.md`.
   *
   * Free on the list: ← and → page through tasks only while one is open,
   * and then this list is not on the screen. Not in a field, not with a
   * modifier, not under a menu or a window, and not when something nearer
   * — a column's width handle — has already taken the key.
   */
  const arrows = useRef({ walkable, at, partsShown, partsFolded, foldParts, indexOf, setAt })
  arrows.current = { walkable, at, partsShown, partsFolded, foldParts, indexOf, setAt }
  useEffect(() => {
    /* The list only: a board, a timeline or a calendar has no cursor here. */
    if (open || view !== 'list') return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return
      if (document.querySelector('[data-over],[data-scrim],[role="menu"],[role="dialog"],[data-testid="palette-input"]')) return
      const { walkable: rows, at: i, partsShown: under, partsFolded: folded, foldParts: turn, indexOf: where, setAt: put } = arrows.current
      const t = i >= 0 ? rows[i] : undefined
      if (!t) return
      if (t.parent_id) {
        if (e.key !== 'ArrowLeft') return
        const up = where.get(t.parent_id)
        if (up === undefined) return
        e.preventDefault()
        put(up)
        return
      }
      if (under(t).length === 0) return
      const fold = e.key === 'ArrowLeft'
      if (folded(t.id) === fold) return
      e.preventDefault()
      turn(t.id, fold, true)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, view])

  const take = useCallback(
    /* `along` is the order a range runs in. The list has one order and passes
       nothing; the board has one per column and passes that column. */
    (id: string, how: 'one' | 'range', along?: { id: string }[]) => {
      /* A board shared to the web has nothing to do to several at once,
         so nothing is taken there. */
      if (onASharedBoard()) return
      setTaken((was) => {
        const next = new Set(was)
        if (how === 'range' && anchor.current) {
          const order = (along ?? walkable).map((t) => t.id)
          const from = order.indexOf(anchor.current)
          const to = order.indexOf(id)
          if (from >= 0 && to >= 0) {
            for (const x of order.slice(Math.min(from, to), Math.max(from, to) + 1)) next.add(x)
            return next
          }
        }
        if (next.has(id)) next.delete(id)
        else next.add(id)
        anchor.current = id
        return next
      })
    },
    [walkable, setTaken, anchor],
  )
  return {
    parts,
    partsShown,
    partsDrawn,
    partsFolded,
    partsFold,
    foldParts,
    foldAllParts,
    bandParts,
    foldBandParts,
    quiet,
    allLabels,
    setAllLabels,
    foldKey,
    shut,
    bands,
    walkable,
    indexOf,
    at,
    setAt,
    take,
  } as const
}
export type ListShape = ReturnType<typeof useListShape>
