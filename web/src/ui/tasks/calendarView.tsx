import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Repeat } from '@tracker/shared-schema'
import { LOCALE, fullDay, monthName, shortDay, weekday } from '../../data/words.js'
import { CALENDAR as W } from '../../words/calendar.js'
import { EVENTS } from '../../words/events.js'
import type { Drawn } from '../../data/events.js'
import { TIMELINE } from '../../words/timeline.js'
import { Button, EmptyState, Over, inWindow, writtenDay } from '../kit.jsx'
import { Glass } from '../Glass.jsx'
import { Dot, markColor } from '../kit/marks.jsx'
import { Icon } from '../glyphs.jsx'
import { HOLD_MS, THRESHOLD, useCarrying } from '../useDrag.js'
import { near } from '../TaskDetail.jsx'
import type { Week } from '../../data/week.js'
import { DatesMenu } from './datesMenu.jsx'
import type { CalShow, Calendar } from './calendarBar.jsx'
import { ShowSwitches } from './calendarShow.jsx'
import { dateOf, datesFor, dayOf, isoOf, monthStart, nextMonth, todayDay, weekdayOf } from './timeline/scale.js'
import {
  WEEKS,
  dayAtPoint,
  fit,
  laneWeek,
  monthNamed,
  repeatsOf,
  resized,
  spanOf,
  type CalGrip,
  type Item,
  type Placed,
} from './calendar/month.js'

/**
 * The tasks on the days they are on.
 *
 * A month of six weeks, or one week, on a desk; a list by day on a phone.
 * Drawn for a project's tasks and for My Tasks alike: the screen hands it
 * the tasks it holds, how to write a task's dates, and how to open one,
 * and this draws them and carries them. Nothing is read here.
 */

/** The task being drawn on empty days: a bar with no task behind it yet. */
const DRAFT_ID = '__draft'

/** A task as the calendar draws it, whichever screen it came from. */
export type CalTask = {
  id: string
  number: number
  title: string
  starts_on?: string | null | undefined
  due_on: string | null
  completed_at: string | null
  repeat?: Repeat | null | undefined
  /** The mark and colour of its list. */
  icon: string | null
  color?: string | null | undefined
  /** Whether its list finishes work. */
  finishes?: boolean
  /** What a sentence calls its project: `STU`, for `STU-41`. */
  key: string
  /** Its place in its list, for the tray's order. */
  sort_key?: string
  /** An event's time on its days, in place of a task. */
  event?: CalEvent
}

/**
 * An event drawn among the tasks: one of the times it happens, on the
 * reader's days. Its own id is the event's and that time's, so a repeat
 * is a piece of its own; `id` here is the event's.
 */
export type CalEvent = {
  id: string
  /** Its start on the reader's clock, `19:30`; null all day. */
  time: string | null
  mayEdit: boolean
  mayDelete: boolean
}

/** One time an event happens, as the calendar draws it among the tasks. */
export function eventOnCalendar(d: Drawn): CalTask {
  return {
    id: d.key,
    number: d.event.number,
    title: d.event.title,
    starts_on: d.first,
    due_on: d.last,
    completed_at: null,
    icon: null,
    color: null,
    key: '',
    event: { id: d.event.id, time: d.time, mayEdit: d.event.may_edit, mayDelete: d.event.may_delete },
  }
}

/** An event's quiet neutral: it has no list, so no list's colour. */
const EVENT_GROUND = 'var(--track)'
const EVENT_INK = 'var(--ink)'
/** Its name as the calendar says it: its time leading, *19:30 Call with Acme*. */
const nameOf = (t: CalTask) => (t.event?.time ? `${t.event.time} ${t.title}` : t.title)

export type Dates = { starts_on: string | null; due_on: string | null }

/** The board column's ground, and the panels on it — the month's days
    and the tray — on the list's own row ground. Two layers: the heads
    stand on the ground itself (`timelineView.tsx`, `listView.tsx`). */
const BODY = 'var(--lane)'
const PANEL = 'var(--card)'
/** The panels inside the ground, on every side and between them: four, as
    the Stats block holds its cards — the author's ask, 2 December 2026. */
const SIDE = 4
const INSET = 4
/** The panels' corner on a desk: the ground's sixteen less its four, so
    the two curves are concentric. */
const PANEL_CORNER = 12
/** The ground's corner. */
const GROUND_CORNER = 'var(--r-card)'
/** On a phone a day is the List's band: its panel's corner is the band's
    sixteen less the four it is inset. */
const CORNER = 12
const HEAD_H = 44
const WEEKDAYS_H = 28
/** A day's head: its number, and the + under the pointer. */
const DAY_HEAD = 32
/** A task on a day, and the lane it stands in. */
const ITEM = 24
const LANE = 28
/** A month's row is never shorter than a day's head and two tasks. */
const MIN_ROW = 96
const TRAY = 264
/** How wide a task is before the face beside its title is drawn: a day of a
    month on a laptop is eighty, and the face took the title's room. */
const FACED = 160
const DIAMOND = 8
/** A phone's day shows this many before *+N more*: a month of three
    thousand drawn as rows is a page a phone ends. */
const PHONE_DAY = 12
/** Saturday and Sunday — the project's weekend — at half the lines' strength. */
const HATCH = 'repeating-linear-gradient(135deg, color-mix(in srgb, var(--line) 50%, transparent) 0 1px, transparent 1px 8px)'
/** How near the grid's top or foot a carried task scrolls the weeks, and how fast. */
const EDGE = 48
const EDGE_SPEED = 12
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** On the run of weeks' height, its points to rest on and its rows: no
    transition at all. Reduced motion gives every element a 1 ms transition
    (`theme.css`), and an element with none of its own transitions every
    property — so when the rows grew from the first frame's 96 to the
    panel's sixth, the scroll put on the month's week was taken against the
    old heights, came to rest on the old grid's nearest point nine weeks on,
    and the browser kept it on that point as the heights arrived: the head
    named February on 2 December. */
const FIXED = 'none'
/** A carried task's shadow, the timeline's carried bar's. */
const LIFTED = '0 4px 12px rgb(0 0 0 / 0.16)'
/** The days a carried task would land on. */
const LANDING = 'color-mix(in srgb, var(--ink) 8%, transparent)'

/** The ink that reads on a list's colour: dark on yellow and orange, white on the rest. */
const inkOn = (color: string | null | undefined) => (color === 'yellow' || color === 'orange' ? 'rgb(0 0 0 / 0.84)' : '#ffffff')

/** A day with its weekday, as the label says it: *Mon 30 Nov*. */
export function dayWithWeekday(day: number): string {
  const on = isoOf(day)
  return `${weekday(new Date(`${on}T12:00:00`))} ${writtenDay(on)}`
}
const spanSaid = (from: number, to: number) => (from === to ? dayWithWeekday(from) : `${dayWithWeekday(from)} → ${dayWithWeekday(to)}`)

/** The days a task would be on, moved by so many. */
function shifted(t: CalTask, by: number): Dates {
  const move = (on: string | null | undefined) => (on ? isoOf(dayOf(on) + by) : null)
  return { starts_on: move(t.starts_on), due_on: move(t.due_on) }
}

const finishedOf = (t: CalTask) => !!t.completed_at || !!t.finishes
/** What the days being drawn are drawn as: a task of the first list's grey, with no title yet. */
const DRAFT: CalTask = { id: DRAFT_ID, number: 0, title: '', due_on: null, completed_at: null, icon: null, key: '' }
/** A name as a head says it: `lun.` is `Lun.`, `décembre` is `Décembre`. */
const capital = (s: string) => s.charAt(0).toLocaleUpperCase(LOCALE) + s.slice(1)

export function CalendarView({
  tasks,
  ready,
  cal,
  week,
  canWrite,
  shows,
  phone,
  onOpen,
  onDates,
  onMake,
  onDraw,
  who,
  trayMore,
  panel,
  todayInHead,
  onDeleteEvent,
  onNear,
  showing,
  makesEvent = false,
  noTray = false,
}: {
  /** Every task the screen holds: the dated are drawn on their days, the
      open undated in the tray. */
  tasks: readonly CalTask[]
  /** Whether the weeks shown are in — remembered or read. */
  ready: boolean
  cal: Calendar
  week: Week
  canWrite: boolean
  shows: { id: boolean; who: boolean; repeats?: boolean | undefined }
  phone: boolean
  onOpen: (t: CalTask) => void
  /** A task's dates changed here: written at once, and kept for ⌘Z. */
  onDates: (t: CalTask, next: Dates, sent: Partial<Dates>) => void
  /** The + on a day: the new-task window with that day due. */
  onMake?: ((day: string) => void) | undefined
  /** The + and days drawn open the window on Event — the Calendar tab's. */
  makesEvent?: boolean
  /** Days drawn on empty ground: the new-task window with them set. */
  onDraw?: ((from: string, to: string) => void) | undefined
  /** Who has it, the List row's picker — drawn at the right of a task. */
  who?: ((t: CalTask, size: number) => React.ReactNode) | undefined
  /** The tray's next page, as its end comes near. */
  trayMore?: (() => void) | undefined
  /** The View panel, beside the grid. */
  panel?: React.ReactNode
  /** Today in the month's head, where there is no View panel to hold it. */
  todayInHead?: boolean
  /** An event's right-click: Delete. */
  onDeleteEvent?: ((t: CalTask) => void) | undefined
  /** An event under the pointer, to read ahead of the press. */
  onNear?: ((t: CalTask) => void) | undefined
  /** Tasks, events or both — in the head where there is no View panel to hold it. */
  showing?: { value: CalShow; onPick: (to: CalShow) => void } | undefined
  /** No tray of undated tasks: My Tasks' calendar is the dated ones alone,
      the list a press away holding the rest — the author's ask. */
  noTray?: boolean
}) {
  const { grid, today, scale } = cal
  /* A cold start waits for the weeks, and draws what it has after 400 ms —
     and once drawn it stays drawn: the weeks a scroll brings in are not in
     yet either, and the grid went with them for whatever was left of the
     400 ms. */
  const [late, setLate] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 400)
    return () => clearTimeout(t)
  }, [])
  const [drawnOnce, setDrawnOnce] = useState(false)
  const shown = ready || late || drawnOnce
  if (shown && !drawnOnce) setDrawnOnce(true)

  /* ------------------------------------------------------------ the tasks */

  const byId = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks])
  /** Where a carried task would land, and where the hand is. */
  const [live, setLive] = useState<{ id: string; from: number; to: number; x: number; y: number; said: string } | null>(null)
  /* The carried task on the days it would land on, laid out as every task
     is — so what is drawn while it moves is what lands, as on the
     timeline. Worked out again only when its days change, not as the
     pointer moves inside one. */
  const litKey = live && !Number.isNaN(live.from) ? `${live.id}|${live.from}|${live.to}` : ''
  // biome-ignore lint/correctness/useExhaustiveDependencies: the key is the carried task's days, which is all that is read of it
  const carriedSpan = useMemo(() => (live && litKey ? { id: live.id, from: live.from, to: live.to } : null), [litKey])
  const { items, tray } = useMemo(() => {
    const items: Item[] = []
    const tray: CalTask[] = []
    for (const t of tasks) {
      const own = spanOf(t)
      if (!own && !finishedOf(t)) tray.push(t)
      const s = carriedSpan?.id === t.id ? carriedSpan : own
      if (!s) continue
      if (s.to >= grid.from && s.from <= grid.to) items.push({ id: t.id, from: s.from, to: s.to })
      if (own && shows.repeats !== false) for (const r of repeatsOf(t, grid.from, grid.to, today)) items.push(r)
    }
    /* The days being drawn, laid out as a task would be. */
    if (carriedSpan?.id === DRAFT_ID) items.push({ id: DRAFT_ID, from: carriedSpan.from, to: carriedSpan.to })
    tray.sort((a, b) => (a.sort_key && b.sort_key ? (a.sort_key < b.sort_key ? -1 : a.sort_key > b.sort_key ? 1 : 0) : 0))
    return { items, tray }
  }, [tasks, grid.from, grid.to, today, carriedSpan, shows.repeats])
  const rows = useMemo(() => grid.weeks.map((w) => ({ week: w, placed: laneWeek(items, w) })), [items, grid.weeks])
  const placedBy = useMemo(() => new Map(rows.map((x) => [x.week, x.placed])), [rows])
  /* The month's whole run of weeks, each drawn as its row of days — the
     weeks around the view first, the rest a frame after, out of the way of
     the screen's own first frame (a tab opened drew in 70 ms with the
     eighteen and 170 with all of them at once). */
  /* And only once the grid is drawn: begun at the mount, a cold start
     still waiting for its weeks had them all by the time it drew, and drew
     the run's hundred-odd weeks in its first frame — 237 ms of one frame
     on a laptop, a second at a quarter of its speed. Not as a
     transition any more: begun after the first frame, it was set aside for
     every week that landed after it, and a fling in the first moments
     found the far weeks bare. */
  const [whole, setWhole] = useState(false)
  useEffect(() => {
    if (scale !== 'month' || whole || !shown) return
    const all = () => setWhole(true)
    const id = requestAnimationFrame(all)
    /* And by the clock: a window hidden or covered gets no frames, and the
       far weeks waited for one. */
    const t = setTimeout(all, 200)
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(t)
    }
  }, [scale, whole, shown])
  const allWeeks = useMemo(
    () => (whole ? Array.from({ length: cal.count }, (_, i) => cal.range.first + 7 * i) : grid.weeks),
    [whole, cal.count, cal.range.first, grid.weeks],
  )
  /* One + for every day, steady across renders, so a week out of the
     carry's way is not drawn again for it. */
  const makeNow = useRef(onMake)
  makeNow.current = onMake
  const makeOn = useCallback((day: number) => makeNow.current?.(isoOf(day)), [])
  /** A repeat's task: the id before its day. */
  const taskOf = (id: string) => (id === DRAFT_ID ? DRAFT : byId.get(id.split('~')[0]!))

  /* ------------------------------------------------------- the panel's size */

  const panelRef = useRef<HTMLDivElement | null>(null)
  /* Each week's row by its first day — every week of the run is drawn. */
  const rowEls = useRef(new Map<number, HTMLDivElement>())
  const groundRef = useRef<HTMLDivElement | null>(null)
  const [panelH, setPanelH] = useState(0)
  const [panelW, setPanelW] = useState(0)
  const [groundW, setGroundW] = useState(0)
  /* Measured before the paint, so the first frame is drawn at its size —
     and again for the panel that is there after a change of scale: the
     agenda has none, and the panel drawn on coming back from it is a new
     one, which a watch on the old one never measured. Its height stayed the
     one before, and the rows were drawn that tall. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the panel is there once the weeks are drawn, not on a phone, and anew after the agenda
  useLayoutEffect(() => {
    const el = panelRef.current
    const ground = groundRef.current
    if (!ground) return
    const read = () => {
      setGroundW(ground.clientWidth)
      if (el) {
        setPanelH(el.clientHeight)
        setPanelW(el.clientWidth)
      }
    }
    read()
    const watch = new ResizeObserver(read)
    watch.observe(ground)
    if (el) watch.observe(el)
    return () => watch.disconnect()
  }, [shown, phone, scale])
  /* The tray beside the month while the month keeps room for a week of
     readable days; narrower — the View panel open on a laptop — the month
     has the width. */
  const withTray = groundW === 0 || groundW - 2 * SIDE - 4 - TRAY >= 448
  /* A day's width: who has a task is drawn where its title keeps room. */
  const dayW = panelW / 7
  /* A week's row is a sixth of the panel: six of them fill the view, and
     the month's run of weeks scrolls under it by whole rows. */
  const scrolls = scale === 'month'
  const rowH = scrolls ? Math.max(MIN_ROW, Math.floor(panelH / WEEKS)) : panelH
  /* How many tasks a month's day has room for; a week's has room for all. */
  const cap = scale === 'month' ? Math.max(1, Math.floor((rowH - DAY_HEAD - INSET) / LANE)) : Number.POSITIVE_INFINITY

  /* ------------------------------------------------------------ carrying */

  /* A task whose ends a finger's hold has shown. */
  const [held, setHeld] = useState<string | null>(null)
  const carry = useRef<{
    task: CalTask
    /** The whole task, or one of its ends — `resized` — or days being drawn. */
    grip: CalGrip | 'draw'
    from: number | null
    to: number | null
    day0: number | null
    x0: number
    y0: number
    pointer: number
    ready: boolean
    started: boolean
    timer: number | null
    by: number
    on: number | null
    /** The window's listeners for the carry, taken off when it ends. */
    off: () => void
    /** Where the hand last was, for the scroll at the grid's edge. */
    lastX: number
    lastY: number
  } | null>(null)
  const edgeLoop = useRef(0)
  useCarrying(
    live !== null,
    carry.current && carry.current.grip !== 'body' ? (carry.current.grip === 'draw' ? 'crosshair' : 'ew-resize') : 'grabbing',
  )
  /* The weeks drawn now, for a carry's listeners made a few renders ago:
     the window moves in steps as the run of weeks scrolls under the hand. */
  const weeksNow = useRef(grid.weeks)
  weeksNow.current = grid.weeks
  /** The day under a point of the screen, or null off the grid. */
  const dayAt = useCallback((x: number, y: number): number | null => {
    const box = panelRef.current?.getBoundingClientRect()
    if (!box || x < box.left || x >= box.right || y < box.top || y >= box.bottom) return null
    const weeks = weeksNow.current
    const rows = weeks.map((w) => {
      const r = rowEls.current.get(w)?.getBoundingClientRect()
      return r ? { top: r.top, bottom: r.bottom, left: r.left, width: r.width } : { top: 0, bottom: 0, left: 0, width: 0 }
    })
    return dayAtPoint(x, y, rows, weeks)
  }, [])
  const press = (e: React.PointerEvent<HTMLElement>, t: CalTask, fromTray: boolean) => {
    if (e.button !== 0 || carry.current) return
    const mouse = e.pointerType === 'mouse'
    const s = spanOf(t)
    /* An event is carried by whoever may change it, never by its ends. */
    const canWrite = writes(t)
    /* An end pressed takes that end; anywhere else on it, the whole task. */
    const end = (e.target as HTMLElement).closest<HTMLElement>('[data-grip]')?.dataset.grip
    const grip: CalGrip = !fromTray && !t.event && (end === 'start' || end === 'end') ? end : 'body'
    e.currentTarget.setPointerCapture(e.pointerId)
    carry.current = {
      task: t,
      grip,
      from: fromTray ? null : (s?.from ?? null),
      to: fromTray ? null : (s?.to ?? null),
      day0: fromTray ? null : dayAt(e.clientX, e.clientY),
      x0: e.clientX,
      y0: e.clientY,
      pointer: e.pointerId,
      ready: mouse && canWrite,
      started: false,
      timer:
        !mouse && canWrite
          ? window.setTimeout(() => {
              const c = carry.current
              if (!c) return
              c.ready = true
              c.timer = null
              /* The hold answered: its ends show, to be taken. */
              setHeld(t.id)
              if (navigator.vibrate) navigator.vibrate(8)
            }, HOLD_MS)
          : null,
      by: 0,
      on: null,
      off: () => {},
      lastX: e.clientX,
      lastY: e.clientY,
    }
    /* Heard on the window, not the task: as the task is laid out again on
       its new days, the element pressed can go — to another week's row, or
       out of one — and its pointer capture with it. */
    const move = (ev: PointerEvent) => drag(ev)
    const up = (ev: PointerEvent) => release(ev)
    const cancel = () => letGo(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    carry.current.off = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
    }
  }
  /* A press on a day's empty ground, carried across days, draws a new
     task's days — as the timeline draws a bar on an empty row. Not on a
     task, its ends, *+N more* or the day's +; a press that does not move is
     nothing. A finger holds first, so its moves stay a scroll. */
  const drawFrom = (e: React.PointerEvent<HTMLElement>) => {
    if (!onDraw || !canWrite || e.button !== 0 || carry.current) return
    if ((e.target as HTMLElement).closest('[data-cal-task],[data-cal-more],button,[data-no-drag]')) return
    const day = dayAt(e.clientX, e.clientY)
    if (day === null) return
    const mouse = e.pointerType === 'mouse'
    carry.current = {
      task: DRAFT,
      grip: 'draw',
      from: day,
      to: day,
      day0: day,
      x0: e.clientX,
      y0: e.clientY,
      pointer: e.pointerId,
      ready: mouse,
      started: false,
      timer: mouse
        ? null
        : window.setTimeout(() => {
            const c = carry.current
            if (!c) return
            c.ready = true
            c.timer = null
            if (navigator.vibrate) navigator.vibrate(8)
          }, HOLD_MS),
      by: 0,
      on: day,
      off: () => {},
      lastX: e.clientX,
      lastY: e.clientY,
    }
    const move = (ev: PointerEvent) => drag(ev)
    const up = (ev: PointerEvent) => release(ev)
    const cancel = () => letGo(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    carry.current.off = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
    }
  }
  type Pointer = { clientX: number; clientY: number; pointerId: number; pointerType: string }
  const drag = (e: Pointer) => {
    const c = carry.current
    if (!c || e.pointerId !== c.pointer) return
    if (!c.started) {
      if (Math.hypot(e.clientX - c.x0, e.clientY - c.y0) < THRESHOLD) return
      if (!c.ready) {
        if (c.timer !== null) clearTimeout(c.timer)
        c.off()
        carry.current = null
        return
      }
      c.started = true
      /* Held at the grid's top or foot, the month's weeks scroll under it. */
      if (scrolls && !edgeLoop.current) edgeLoop.current = requestAnimationFrame(edge)
    }
    c.lastX = e.clientX
    c.lastY = e.clientY
    const day = dayAt(e.clientX, e.clientY)
    if (c.grip === 'draw' && c.day0 !== null) {
      /* From the day pressed to the day under the hand, either way. */
      if (day !== null) c.on = day
      const from = Math.min(c.day0, c.on ?? c.day0)
      const to = Math.max(c.day0, c.on ?? c.day0)
      setLive({ id: DRAFT_ID, from, to, x: e.clientX, y: e.clientY, said: spanSaid(from, to) })
    } else if ((c.grip === 'start' || c.grip === 'end') && c.from !== null && c.to !== null) {
      /* An end goes to the day under the hand, across the weeks; off the
         grid it stays where the hand last had it. */
      if (day !== null) c.on = day
      const span = resized({ from: c.from, to: c.to }, c.grip, c.on ?? (c.grip === 'end' ? c.to : c.from))
      setLive({ id: c.task.id, from: span.from, to: span.to, x: e.clientX, y: e.clientY, said: spanSaid(span.from, span.to) })
    } else if (c.from !== null && c.to !== null && c.day0 !== null) {
      /* A task on the grid moves by the days the hand has; off the grid it
         stays where the hand last had it. */
      if (day !== null) c.by = day - c.day0
      const from = c.from + c.by
      const to = c.to + c.by
      setLive({ id: c.task.id, from, to, x: e.clientX, y: e.clientY, said: spanSaid(from, to) })
    } else {
      /* From the tray: the day under the hand, or nothing off the grid. */
      c.on = day
      setLive({
        id: c.task.id,
        from: day ?? Number.NaN,
        to: day ?? Number.NaN,
        x: e.clientX,
        y: e.clientY,
        said: day === null ? c.task.title : dayWithWeekday(day),
      })
    }
  }
  const letGo = (commit: boolean) => {
    const c = carry.current
    carry.current = null
    if (edgeLoop.current) cancelAnimationFrame(edgeLoop.current)
    edgeLoop.current = 0
    if (!c) return
    c.off()
    if (c.timer !== null) clearTimeout(c.timer)
    setLive(null)
    setHeld(null)
    if (!commit || !c.started) return
    const t = c.task
    if (c.grip === 'draw') {
      if (c.day0 === null || c.on === null) return
      onDraw?.(isoOf(Math.min(c.day0, c.on)), isoOf(Math.max(c.day0, c.on)))
      return
    }
    if ((c.grip === 'start' || c.grip === 'end') && c.from !== null && c.to !== null) {
      if (c.on === null) return
      const span = resized({ from: c.from, to: c.to }, c.grip, c.on)
      /* The timeline's own answer: a span shortened to one day is due
         that day with no start, a start alone stays one. */
      const next = datesFor(t, { kind: 'bar', from: span.from, to: span.to })
      onDates(t, next, next)
      return
    }
    if (c.from !== null) {
      if (c.by === 0) return
      const next = shifted(t, c.by)
      onDates(t, next, next)
      return
    }
    if (c.on === null) return
    onDates(t, { starts_on: null, due_on: isoOf(c.on) }, { due_on: isoOf(c.on) })
  }
  /* The scroll at the grid's edge while something is carried, as the
     timeline's carry scrolls at its own: the days under a still hand move,
     and the carry follows them. */
  function edge() {
    const c = carry.current
    const el = panelRef.current
    if (!c?.started || !el) {
      edgeLoop.current = 0
      return
    }
    const box = el.getBoundingClientRect()
    const step = c.lastY < box.top + EDGE ? -EDGE_SPEED : c.lastY > box.bottom - EDGE ? EDGE_SPEED : 0
    if (step) {
      el.scrollTop += step
      drag({ clientX: c.lastX, clientY: c.lastY, pointerId: c.pointer, pointerType: 'mouse' })
    }
    edgeLoop.current = requestAnimationFrame(edge)
  }
  const release = (e: Pointer) => {
    const c = carry.current
    if (!c || e.pointerId !== c.pointer) return
    const t = c.task
    if (!c.started) {
      const answered = e.pointerType !== 'mouse' && c.ready && c.timer === null
      letGo(false)
      /* A press on empty ground that did not move draws nothing. */
      if (!answered && c.grip !== 'draw') onOpen(t)
      return
    }
    letGo(true)
  }
  /* Escape puts it back. */
  useEffect(() => {
    if (!live) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      letGo(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  /* A finger that held is carrying: its moves are not a scroll. */
  useEffect(() => {
    const touch = (e: TouchEvent) => {
      if (carry.current?.ready && carry.current.started && e.cancelable) e.preventDefault()
    }
    window.addEventListener('touchmove', touch, { passive: false })
    return () => window.removeEventListener('touchmove', touch)
  }, [])
  const handlers = (t: CalTask, fromTray = false) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => press(e, t, fromTray),
    onPointerEnter: () => (t.event ? onNear?.(t) : near(t.id)),
    onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
      if (t.event ? !t.event.mayDelete || !onDeleteEvent : !canWrite || !spanOf(t)) return
      e.preventDefault()
      setMenu({ task: t, x: e.clientX, y: e.clientY })
    },
  })

  /* Whether this one may be carried: a task by the screen's right, an
     event by its own. */
  const writes = (t: CalTask) => (t.event ? t.event.mayEdit : canWrite)
  /* The right-click's one answer: the dates off, the task to the tray —
     or, for an event, Delete. */
  const [menu, setMenu] = useState<{ task: CalTask; x: number; y: number } | null>(null)
  const closeMenu = useCallback(() => setMenu(null), [])

  /* -------------------------------------------------------- the day's list */

  const [dayList, setDayList] = useState<{ day: number; x: number; y: number; w: number; at: number } | null>(null)
  /** A day's tasks, in the order its cell draws them. */
  const tasksOn = useCallback(
    (day: number): CalTask[] => {
      const row = rows.find((r) => day >= r.week && day <= r.week + 6)
      if (!row) return []
      const col = day - row.week
      return row.placed
        .filter((p) => !p.ghost && p.col0 <= col && p.col1 >= col)
        .sort((a, b) => a.lane - b.lane)
        .map((p) => byId.get(p.id))
        .filter((t): t is CalTask => !!t)
    },
    [rows, byId],
  )
  const openDay = (day: number, at = -1) => {
    const cell = panelRef.current?.querySelector<HTMLElement>(`[data-cal-day="${isoOf(day)}"]`)
    const box = cell?.getBoundingClientRect()
    if (!box) return
    const w = Math.max(240, Math.round(box.width) + 16)
    setDayList({ day, x: inWindow(box.left - 8, w), y: Math.max(8, box.top - 8), w, at })
  }

  /* ------------------------------------------------------------- the keys */

  const [cursor, setCursor] = useState<number | null>(null)
  const [focused, setFocused] = useState(false)
  const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return
    const at = cursor ?? (today >= grid.from && today <= grid.to ? today : monthStart(cal.anchor))
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    /* Handled here and nowhere else: the list's own keys listen on the
       window, and its Enter would open the row its cursor was left on. */
    if (step !== undefined) {
      e.preventDefault()
      e.stopPropagation()
      if (scrolls) {
        /* The month's run of weeks: held to its ends, and scrolled so the
           day stays in view. */
        const next = Math.min(cal.range.last + 6, Math.max(cal.range.first, at + step))
        setCursor(next)
        show(cal.indexOf(next))
        return
      }
      const next = at + step
      setCursor(next)
      /* Past the week's edge, the week goes with it. */
      if (next < grid.from || next > grid.to) cal.setAnchor(next)
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      const on = tasksOn(at)
      if (on.length === 1) onOpen(on[0]!)
      else if (on.length > 1) openDay(at, 0)
    }
  }
  /* The keys' day stays in the grid when the month is moved by ‹ ›. */
  useEffect(() => {
    if (cursor !== null && (cursor < grid.from || cursor > grid.to)) setCursor(null)
  }, [grid.from, grid.to, cursor])

  /* ------------------------------------------------- scrolling the month */

  /** The week on top of the view, as its place in the run. */
  const topIndex = useRef<number | null>(null)
  /** The panel the weeks were last put in place in, and at what height. */
  const placed = useRef<{ el: HTMLElement | null; rowH: number }>({ el: null, rowH: 0 })
  /* Put where it stood — the month the head names, its first week on top —
     before the paint, and kept there when the rows change height; and again
     in a panel that is new, at whatever height. The panel drawn on coming
     back from a phone's width is a new one at the top of the run, and with
     the rows' height the same nothing put it back: a year ago was drawn
     under the month's name. */
  useLayoutEffect(() => {
    const el = panelRef.current
    if (!scrolls || !el || !shown) {
      placed.current = { el: null, rowH: 0 }
      return
    }
    if (placed.current.el === el && placed.current.rowH === rowH) return
    placed.current = { el, rowH }
    const at = topIndex.current ?? cal.monthIndex(cal.anchor)
    topIndex.current = at
    el.scrollTop = at * rowH
    /* And the weeks drawn are the ones placed there, now: waiting for the
       scroll to say so left the view empty below the window that was. */
    cal.setBlock(Math.floor(at / WEEKS))
  })
  useEffect(() => {
    if (!scrolls) topIndex.current = null
  }, [scrolls])
  /** A week brought into view, the least scroll that does it. */
  const show = (index: number) => {
    const el = panelRef.current
    if (!el) return
    const top = Math.round(el.scrollTop / rowH)
    const rows = Math.max(1, Math.floor(el.clientHeight / rowH))
    const to = index < top ? index : index >= top + rows ? index - rows + 1 : top
    if (to !== top) el.scrollTo({ top: to * rowH, behavior: 'auto' })
  }
  /* ‹ › and Today: the month's first week brought to the top, smoothly. */
  useEffect(() => {
    if (!scrolls || phone) return
    cal.jump.current = (day: number) => {
      const el = panelRef.current
      if (!el) return
      el.scrollTo({ top: cal.monthIndex(day) * rowH, behavior: reduced() ? 'auto' : 'smooth' })
    }
    return () => {
      cal.jump.current = null
    }
  })
  /* Read as the scroll moves, a frame at a time, and said only when it
     changes: which six weeks are on top — the window drawn moves in whole
     steps of them — and which month fills most of the view, for the head. */
  const frame = useRef(0)
  /* The rows' height and the month named as they are when the frame comes,
     not when the scroll that asked for it came: a frame asked for before
     the rows changed height read the new scroll by the old height, and put
     the week on top — and the next placing of the weeks — rows away from
     where the view was, the head naming a month the view was not on. */
  const rowHNow = useRef(rowH)
  rowHNow.current = rowH
  const anchorNow = useRef(cal.anchor)
  anchorNow.current = cal.anchor
  /* And a view left between two weeks — a scroll the snap did not finish,
     a layout changed under it — goes to the nearer, once the scroll is
     still: half a week drawn at the top read as a blank band over the
     month. */
  const still = useRef(0)
  const onScroll = () => {
    window.clearTimeout(still.current)
    still.current = window.setTimeout(() => {
      const el = panelRef.current
      const h = rowHNow.current
      if (!el || !h || carry.current) return
      /* At the run's foot the last scroll is no week's edge, and the snap
         and this would hand it back and forth. */
      const end = el.scrollHeight - el.clientHeight
      if (el.scrollTop >= end - 1) return
      const to = Math.min(end, Math.round(el.scrollTop / h) * h)
      if (Math.abs(el.scrollTop - to) > 1) el.scrollTop = to
    }, 200)
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const el = panelRef.current
      const h = rowHNow.current
      if (!el || !h) return
      const top = Math.min(cal.count - 1, Math.max(0, Math.round(el.scrollTop / h)))
      topIndex.current = top
      cal.setBlock(Math.floor(top / WEEKS))
      const month = monthNamed(cal.range.first + 7 * top, Math.max(1, Math.round(el.clientHeight / h)))
      if (month !== monthStart(anchorNow.current)) cal.named(month)
    })
  }
  useEffect(
    () => () => {
      window.clearTimeout(still.current)
      cancelAnimationFrame(frame.current)
      frame.current = 0
    },
    [],
  )

  /* -------------------------------------------------------------- drawing */

  const off = (d: number) => week.weekend.includes(weekdayOf(d))
  const year = new Date().getFullYear()
  const title = (() => {
    const first = scale === 'week' ? grid.from : monthStart(cal.anchor)
    const d = new Date(first * 86_400_000)
    const name = monthName(d, 'long', { zone: 'UTC', year: d.getUTCFullYear() !== year })
    if (scale !== 'week') return capital(name)
    /* A week across two months names both. */
    const last = new Date(grid.to * 86_400_000)
    if (last.getUTCMonth() === d.getUTCMonth()) return capital(name)
    return `${capital(monthName(d, 'short', { zone: 'UTC' }))} – ${monthName(last, 'short', { zone: 'UTC', year: last.getUTCFullYear() !== year })}`
  })()
  const weekdays = Array.from({ length: 7 }, (_, i) => grid.from + i)

  if (phone) {
    return <PhoneDays tasks={tasks} cal={cal} title={title} shows={shows} onOpen={onOpen} who={who} />
  }

  const head = (
    <div data-cal-head className="flex shrink-0 items-center gap-2 pr-2 pl-4" style={{ height: HEAD_H }}>
      <span data-cal-title className={`min-w-0 truncate text-base font-medium text-ink ${todayInHead ? '' : 'flex-1'}`}>
        {title}
      </span>
      {/* Today beside the month it brings back, as Apple's and Google's
          have it — the author's ask; the switches keep the right. */}
      {todayInHead && (
        <button
          type="button"
          data-testid="calendar-today"
          onClick={cal.toToday}
          className="flex h-6 shrink-0 items-center rounded-full px-3 text-sm text-ink-2 transition-[background-color,color,transform] bg-track active:scale-[0.97] mouse:hover:text-ink"
        >
          {TIMELINE.today}
        </button>
      )}
      {todayInHead && <span aria-hidden className="min-w-0 flex-1" />}
      {todayInHead && showing && <ShowSwitches value={showing.value} onPick={showing.onPick} />}
      <Step side="back" label={scale === 'month' ? W.previousMonth : W.previousWeek} onPress={() => cal.go(-1)} />
      <Step side="on" label={scale === 'month' ? W.nextMonth : W.nextWeek} onPress={() => cal.go(1)} />
    </div>
  )

  return (
    /* Clear of the page's foot by the page's own padding: the month does not
       scroll on past the window, so its block ends where it ends, with room
       under it (a call). The timeline's runs to the foot. */
    <div data-calendar data-scale={scale} className="flex min-h-0 flex-1 flex-col">
      <DatesMenu
        at={menu}
        onClose={closeMenu}
        {...(menu?.task.event ? { label: EVENTS.delete, testId: 'calendar-delete-event', icon: 'trash' as const } : {})}
        onClear={() => {
          if (!menu) return
          if (menu.task.event) onDeleteEvent?.(menu.task)
          else onDates(menu.task, { starts_on: null, due_on: null }, { starts_on: null, due_on: null })
        }}
      />
      <div className="flex min-h-0 flex-1">
        <div
          ref={groundRef}
          data-calendar-ground
          className="flex min-h-0 min-w-px flex-1 gap-1"
          /* The card's own corner and not a step rounder: a ground of 32
             inside a sheet of 12 read as a bubble in a box — the author's
             ask. The panels four in, and four apart, as Stats' cards. */
          style={{ background: BODY, borderRadius: GROUND_CORNER, padding: SIDE }}
        >
          {shown && scale === 'agenda' && (
            <Agenda
              tasks={tasks}
              cal={cal}
              head={head}
              emptySaid={
                showing?.value === 'tasks' ? W.agendaEmptyTasks : showing?.value === 'both' ? W.agendaEmptyBoth : W.agendaEmptyEvents
              }
              {...(onMake && makesEvent ? { onFirst: () => onMake(isoOf(today)) } : {})}
              shows={shows}
              who={who}
              onOpen={onOpen}
              onMenu={(t, x, y) => {
                if (t.event ? t.event.mayDelete && onDeleteEvent : canWrite) setMenu({ task: t, x, y })
              }}
            />
          )}
          {shown && scale !== 'agenda' && (
            <>
              {/* The tasks with no date, on the left of the month — a call. */}
              {withTray && !noTray && showing?.value !== 'events' && (
                <Tray
                  rows={tray}
                  shows={shows}
                  who={who}
                  handlers={(t) => handlers(t, true)}
                  carried={live?.id ?? null}
                  onMore={trayMore}
                />
              )}
              {/* The month's head and its days of the week on the ground
                  itself, and the days on one panel under them — two
                  layers, a call: a block of its own between
                  them was one ground too many. */}
              <div data-cal-month className="flex min-h-0 min-w-px flex-1 flex-col">
                {head}
                {/* The days of the week, in the project's order. */}
                <div className="grid shrink-0 grid-cols-7" style={{ height: WEEKDAYS_H }}>
                  {weekdays.map((d) => (
                    <span
                      key={d}
                      className="flex items-center justify-center text-xs"
                      style={{ color: off(d) ? 'var(--ink-3)' : 'var(--ink-2)' }}
                    >
                      {capital(weekday(new Date(`${isoOf(d)}T12:00:00`)))}
                    </span>
                  ))}
                </div>
                <div
                  ref={panelRef}
                  data-calendar-grid
                  role="grid"
                  aria-label={title}
                  tabIndex={0}
                  onKeyDown={onKey}
                  onFocus={(e) => {
                    if (e.target !== e.currentTarget) return
                    setFocused(true)
                    /* Arrived at by Tab, the keys' day is lit at once: today, or the month's first. */
                    if (cursor === null && e.currentTarget.matches(':focus-visible'))
                      setCursor(today >= grid.from && today <= grid.to ? today : monthStart(cal.anchor))
                  }}
                  onBlur={() => setFocused(false)}
                  onScroll={scrolls ? onScroll : undefined}
                  className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto [scrollbar-width:none] focus-visible:outline-none"
                  style={{
                    background: PANEL,
                    borderRadius: PANEL_CORNER,
                    overscrollBehaviorY: 'contain',
                    /* The weeks are put in place here and nowhere else: the
                       browser's own anchoring moved the scroll again as the
                       rows changed height, after they had been placed. */
                    overflowAnchor: 'none',
                    /* To a week's top edge, never half a row — except while a
                       task is carried, when the edge's scroll goes a few
                       pixels at a time and snapping would hold it still. */
                    scrollSnapType: scrolls && !live ? 'y mandatory' : undefined,
                  }}
                >
                  {/* The whole run of weeks' height, and a point to come to
                      rest on at every week's top. */}
                  {scrolls && (
                    <div
                      aria-hidden
                      className="pointer-events-none relative shrink-0"
                      style={{ height: cal.count * rowH, transition: FIXED }}
                    >
                      {Array.from({ length: cal.count }, (_, i) => (
                        <span
                          key={i}
                          className="absolute left-0 w-px"
                          style={{ top: i * rowH, height: rowH, scrollSnapAlign: 'start', transition: FIXED }}
                        />
                      ))}
                    </div>
                  )}
                  {(scrolls ? allWeeks : rows.map((x) => x.week)).map((wk, i) => {
                    /* Every week of the run is a row with its days — the
                       cheap part, so a fling never outruns what is drawn
                       and shows bare ground; only the tasks on them are
                       laid for the weeks around the view (`grid.weeks`). */
                    const r = { week: wk, placed: placedBy.get(wk) ?? NONE }
                    const { drawn, more } = scale === 'month' ? fit(r.placed, cap) : { drawn: null, more: null }
                    const lanes = r.placed.reduce((m, p) => Math.max(m, p.lane + 1), 0)
                    const height = scale === 'month' ? undefined : Math.max(rowH, DAY_HEAD + lanes * LANE + 8)
                    return (
                      <div
                        key={r.week}
                        ref={(el) => {
                          if (el) rowEls.current.set(wk, el)
                          else rowEls.current.delete(wk)
                        }}
                        data-cal-week={isoOf(r.week)}
                        onPointerDown={drawFrom}
                        className={scrolls ? 'absolute inset-x-0' : 'relative shrink-0'}
                        style={
                          scrolls
                            ? {
                                top: cal.indexOf(r.week) * rowH,
                                height: rowH,
                                borderTop: cal.indexOf(r.week) > 0 ? '1px solid var(--line)' : undefined,
                                transition: FIXED,
                              }
                            : { height, borderTop: i > 0 ? '1px solid var(--line)' : undefined }
                        }
                      >
                        <WeekCells
                          week={r.week}
                          today={today}
                          weekend={week.weekend.join(',')}
                          month={scale === 'week' ? null : monthStart(cal.anchor)}
                          litFrom={live && !Number.isNaN(live.from) && live.to >= r.week && live.from <= r.week + 6 ? live.from : null}
                          litTo={live && !Number.isNaN(live.from) && live.to >= r.week && live.from <= r.week + 6 ? live.to : null}
                          cursor={focused && cursor !== null && cursor >= r.week && cursor <= r.week + 6 ? cursor : null}
                          make={canWrite && onMake ? makeOn : null}
                          makesEvent={makesEvent}
                        />
                        {r.placed.map((p) => {
                          if (drawn && !drawn.has(p.id)) return null
                          const t = taskOf(p.id)
                          if (!t) return null
                          return (
                            <Task
                              key={p.id}
                              t={t}
                              p={p}
                              shows={shows}
                              carried={live?.id === t.id && !p.ghost}
                              span={carriedSpan?.id === t.id && !p.ghost ? carriedSpan : undefined}
                              held={held === t.id && !p.ghost}
                              canWrite={writes(t)}
                              who={who}
                              faced={(p.col1 - p.col0 + 1) * dayW >= FACED}
                              handlers={p.ghost || t.id === DRAFT_ID ? undefined : handlers(t)}
                            />
                          )
                        })}
                        {more?.map((n, c) =>
                          n > 0 ? (
                            <button
                              key={`m${c}`}
                              type="button"
                              data-cal-more={isoOf(r.week + c)}
                              onClick={() => openDay(r.week + c)}
                              className="absolute flex items-center rounded-lg px-2 text-sm text-ink-2 transition-colors duration-150 mouse:hover:bg-[var(--hover)] mouse:hover:text-ink"
                              style={{
                                left: `calc(${c} * 100% / 7 + ${INSET}px)`,
                                width: `calc(100% / 7 - ${2 * INSET}px)`,
                                top: DAY_HEAD + (cap - 1) * LANE,
                                height: ITEM,
                              }}
                            >
                              {W.more(n)}
                            </button>
                          ) : null,
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>
        {panel}
      </div>
      {/* The days a carried task would land on, under the hand. */}
      {live && (
        <span
          data-testid="calendar-said"
          className="pointer-events-none fixed z-50 flex h-6 items-center whitespace-nowrap rounded-[var(--r-row)] px-2 text-sm font-medium tabular-nums"
          style={{ left: live.x + 12, top: live.y + 16, background: 'var(--ink)', color: 'var(--surface)' }}
        >
          {live.said}
        </span>
      )}
      {dayList && (
        <DayList
          at={dayList}
          tasks={tasksOn(dayList.day)}
          shows={shows}
          who={who}
          onOpen={(t) => {
            setDayList(null)
            onOpen(t)
          }}
          onMove={(at) => setDayList((was) => (was ? { ...was, at } : was))}
          onClose={() => {
            setDayList(null)
            panelRef.current?.focus()
          }}
        />
      )}
    </div>
  )
}

/** ‹ or ›, a month or a week back or on. */
function Step({ side, label, onPress }: { side: 'back' | 'on'; label: string; onPress: () => void }) {
  return (
    <button
      type="button"
      data-testid={side === 'back' ? 'calendar-prev' : 'calendar-next'}
      aria-label={label}
      title={label}
      onClick={onPress}
      className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors duration-150 mouse:hover:bg-[var(--hover)] mouse:hover:text-ink active:scale-[0.97]"
    >
      <Icon name={side === 'back' ? 'chevL' : 'chevR'} size={16} />
    </button>
  )
}

const NONE: Placed[] = []

/* A day as the + says it, worked out once a day: a date written through
   `Intl` costs a formatter each time, and the run's seven hundred days
   drawn again as the month in view changes spent most of a fling's frames
   on it (measured: 648 ms of a two-second fling, on the load's project). */
const writtenDays = new Map<number, string>()
function dayWritten(day: number): string {
  let w = writtenDays.get(day)
  if (w === undefined) {
    w = writtenDay(isoOf(day))
    writtenDays.set(day, w)
  }
  return w
}

/**
 * A week's seven days — numbers, hatch, lines, today's mark, the + — drawn
 * for every week of the run whether or not its tasks are laid, and kept
 * from being drawn again unless something of its own changed: a carry
 * across one week leaves the hundred others alone.
 */
const WeekCells = memo(function WeekCells({
  week,
  today,
  weekend,
  month,
  litFrom,
  litTo,
  cursor,
  make,
  makesEvent,
}: {
  week: number
  today: number
  /** The project's weekend as ISO days, `6,7` — a string, so it compares by value. */
  weekend: string
  /** The month in view, its other days dim; null for a week alone. */
  month: number | null
  litFrom: number | null
  litTo: number | null
  cursor: number | null
  make: ((day: number) => void) | null
  makesEvent: boolean
}) {
  const off = weekend.split(',').map(Number)
  return (
    <div className="absolute inset-0 grid grid-cols-7">
      {Array.from({ length: 7 }, (_, c) => {
        const d = week + c
        return (
          <DayCell
            key={d}
            day={d}
            first={c === 0}
            today={d === today}
            off={off.includes(weekdayOf(d))}
            dim={month !== null && monthStart(d) !== month}
            landing={litFrom !== null && litTo !== null && d >= litFrom && d <= litTo}
            cursor={cursor === d}
            make={make}
            makesEvent={makesEvent}
          />
        )
      })}
    </div>
  )
})

/** Today's number on the red mark — a 24px circle, the number centred and
    tabular. Centred by its figures, not its line: a line box keeps room
    for descenders under the digits, which put "15" a pixel and a half
    above the middle of the circle, and the circle read as lopsided. The
    line is trimmed to the cap height and the baseline, and the figures are
    then all there is to centre. */
function TodayMark({ n }: { n: number }) {
  return (
    <span
      data-today-mark
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-sm leading-none font-semibold tabular-nums"
      style={{ background: 'var(--today)', color: 'var(--on-today)', textBox: 'trim-both cap alphabetic' }}
    >
      {n}
    </span>
  )
}

/** One day of the grid: its number, today's red mark, the weekend's hatch,
    and the + under the pointer. */
const DayCell = memo(function DayCell({
  day,
  first,
  today,
  off,
  dim,
  landing,
  cursor,
  make,
  makesEvent,
}: {
  day: number
  first: boolean
  today: boolean
  off: boolean
  dim: boolean
  landing: boolean
  cursor: boolean
  /** The + on a day, given the day. */
  make: ((day: number) => void) | null
  makesEvent: boolean
}) {
  const adds = makesEvent ? W.addEventOn : W.addOn
  const written = dayWritten(day)
  const n = dateOf(day)
  /* The first of a month says which month, so the weeks either side of it
     read without counting. */
  const said = n === 1 ? shortDay(new Date(day * 86_400_000), { zone: 'UTC' }) : String(n)
  const month = n === 1 ? monthName(new Date(day * 86_400_000), 'short', { zone: 'UTC' }) : null
  return (
    <div
      data-cal-day={isoOf(day)}
      data-today={today || undefined}
      data-off={off || undefined}
      data-dim={dim || undefined}
      data-cursor={cursor || undefined}
      data-landing={landing || undefined}
      className="relative h-full transition-[background-color] duration-150"
      style={{
        borderLeft: first ? undefined : '1px solid var(--line)',
        backgroundColor: landing ? LANDING : cursor ? 'var(--hover)' : undefined,
        backgroundImage: off ? HATCH : undefined,
      }}
    >
      <div className="relative flex items-center justify-center" style={{ height: DAY_HEAD }}>
        {today ? (
          /* Today as Apple Calendar marks it: the number in white on the
             system red, round, and a month's first day keeps its month
             beside the mark as plain words — `calendar.md`, "Today". */
          <span className="relative flex h-6 items-center gap-1 text-sm tabular-nums" style={{ color: 'var(--ink-2)' }}>
            <TodayMark n={n} />
            {month}
          </span>
        ) : (
          <span
            className="relative flex h-6 items-center text-sm tabular-nums"
            style={{
              color: dim || off ? 'var(--ink-3)' : 'var(--ink-2)',
              opacity: dim ? 0.72 : undefined,
            }}
          >
            {said}
          </span>
        )}
        {make && (
          <button
            type="button"
            data-cal-add={isoOf(day)}
            aria-label={adds(written)}
            title={adds(written)}
            onClick={() => make(day)}
            className="absolute top-1 right-1 flex size-6 items-center justify-center text-ink-3 mouse:hover:text-ink"
            style={{ borderRadius: 'var(--r-field)' }}
          >
            <Icon name="plusThin" size={16} />
          </button>
        )}
      </div>
    </div>
  )
})

type Handlers = {
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void
  onPointerEnter: () => void
  onContextMenu: (e: React.MouseEvent<HTMLElement>) => void
}

/** The face's slot at the right of a task, whose presses are its own. */
function Face({ t, who, size }: { t: CalTask; who: ((t: CalTask, size: number) => React.ReactNode) | undefined; size: number }) {
  if (!who) return null
  return (
    <span
      data-no-drag
      data-cal-who
      className="relative flex shrink-0 items-center justify-end"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {who(t, size)}
    </span>
  )
}

/**
 * The mark at the head of a row in the day's list, the agenda and a phone's
 * days: a task's list's colour as a bar or a diamond, an event's outline.
 */
function RowMark({ t, diamond, ghost = false }: { t: CalTask; diamond: boolean; ghost?: boolean }) {
  if (t.event) {
    return (
      <span
        aria-hidden
        data-cal-event-mark
        className="block"
        style={{ width: 12, height: 8, borderRadius: 4, boxShadow: 'inset 0 0 0 1.5px var(--ink-3)', opacity: ghost ? 0.4 : 1 }}
      />
    )
  }
  return (
    <span
      aria-hidden
      className="block"
      style={
        diamond
          ? {
              width: DIAMOND,
              height: DIAMOND,
              borderRadius: 2,
              transform: 'rotate(45deg)',
              background: ghost ? 'transparent' : markColor(t.icon, t.color),
              boxShadow: ghost ? `inset 0 0 0 1px ${markColor(t.icon, t.color)}` : undefined,
            }
          : { width: 12, height: 8, borderRadius: 4, background: markColor(t.icon, t.color), opacity: ghost ? 0.4 : 1 }
      }
    />
  )
}

/** The words a task is called by, for whoever cannot see it. */
function said(t: CalTask): string {
  if (t.event) {
    const days =
      t.starts_on && t.due_on && t.starts_on !== t.due_on
        ? `${writtenDay(t.starts_on)} → ${writtenDay(t.due_on)}`
        : writtenDay(t.starts_on ?? t.due_on ?? '')
    return EVENTS.on(t.title, t.event.time ? `${days} ${t.event.time}` : days)
  }
  if (t.starts_on && t.due_on && t.starts_on !== t.due_on) return TIMELINE.span(t.title, writtenDay(t.starts_on), writtenDay(t.due_on))
  if (t.due_on) return TIMELINE.dueOnly(t.title, writtenDay(t.due_on))
  return TIMELINE.startOnly(t.title, writtenDay(t.starts_on ?? ''))
}

/** A task on its days in one week: a bar from its first day to its last, or a diamond on the day it is due. */
function Task({
  t,
  p,
  shows,
  carried,
  span,
  held,
  canWrite,
  who,
  faced,
  handlers,
}: {
  t: CalTask
  p: Placed
  shows: { id: boolean; who: boolean; repeats?: boolean | undefined }
  carried: boolean
  /** The days it is drawn on while it is carried, in place of its own. */
  span?: { from: number; to: number } | undefined
  /** A finger's hold answered: its ends show. */
  held: boolean
  canWrite: boolean
  who: ((t: CalTask, size: number) => React.ReactNode) | undefined
  /** Wide enough for the face beside the title. */
  faced: boolean
  handlers: Handlers | undefined
}) {
  const finished = finishedOf(t)
  const colour = markColor(t.icon, t.color)
  const s = span ?? spanOf(t)!
  /* A deadline is a diamond: a due date alone, or a start and a due date on
     one day — and one carried from the tray, which lands as one. A start
     alone is a bar of a day. */
  /* An event is a bar on its days, never a deadline's diamond. */
  const diamond = !t.event && s.from === s.to && !(t.starts_on && !t.due_on)
  const ghost = p.ghost
  /* Four in from its days on both sides, a piece cut at the week's edge
     too: flush with the edge it was the one square corner standing out of
     the panel's round one. */
  const left = `calc(${p.col0} * 100% / 7 + ${INSET}px)`
  const width = `calc(${p.col1 - p.col0 + 1} * 100% / 7 - ${2 * INSET}px)`
  const top = DAY_HEAD + p.lane * LANE
  const name = (
    <>
      {shows.id && !t.event && <span className="shrink-0 tabular-nums" style={{ opacity: 0.72 }}>{`${t.key}-${t.number}`}</span>}
      {t.event?.time ? (
        /* An event's time after its name, as Apple's month has it, whenever
           the two fit on the line: one line that may wrap, the name
           truncating at the whole width and the time never shrinking, so a
           name too long for both pushes the time onto a second line that is
           cut off — the name kept, never "09:30 S…". A short name keeps its
           time in any column, however narrow the week's days. */
        <span data-cal-event-line className="flex h-5 min-w-0 flex-1 flex-wrap items-center gap-x-2 overflow-hidden leading-5">
          <span data-cal-title-text className="min-w-0 max-w-full flex-auto truncate">
            {t.title}
          </span>
          <span data-cal-event-time className="flex-none tabular-nums" style={{ opacity: 0.72 }}>
            {t.event.time}
          </span>
        </span>
      ) : (
        <span data-cal-title-text className="min-w-0 flex-1 truncate">
          {t.title}
        </span>
      )}
    </>
  )
  const common = {
    'data-cal-task': ghost || t.id === DRAFT_ID ? undefined : t.id,
    'data-cal-draft': t.id === DRAFT_ID || undefined,
    'data-cal-repeat': ghost ? p.id : undefined,
    'data-from': ghost ? undefined : isoOf(s.from),
    'data-to': ghost ? undefined : isoOf(s.to),
    'data-kind': t.event ? 'event' : diamond ? 'diamond' : 'bar',
    'data-cal-event': t.event?.id,
    'data-carried': carried || undefined,
    'data-held': held || undefined,
    role: ghost ? undefined : 'button',
    'aria-label': ghost ? undefined : said(t),
    'aria-hidden': ghost || undefined,
  }
  /* Ends to take: a bar's on its first and last day, a deadline's when it
     opens into its day's bar under the pointer — the timeline's own. */
  const ends = canWrite && !ghost && t.id !== DRAFT_ID && !t.event
  if (diamond) {
    return (
      <div
        {...common}
        data-opens={ends || undefined}
        {...(handlers ?? {})}
        className={`absolute flex items-center gap-2 rounded-lg px-2 text-sm transition-[background-color,opacity,color] duration-150 ${ghost ? 'pointer-events-none' : 'mouse:hover:bg-[var(--hover)]'}`}
        style={{
          left,
          width,
          top,
          height: ITEM,
          ['--cal-on' as string]: inkOn(t.color),
          color: finished || ghost ? 'var(--ink-3)' : 'var(--ink-2)',
          /* Carried, it is drawn where it would land, lifted as the
             timeline's carried bar is. */
          opacity: ghost ? 0.72 : 1,
          boxShadow: carried ? LIFTED : undefined,
          zIndex: carried ? 2 : undefined,
          touchAction: ghost ? undefined : 'none',
          /* The arrow, the author's ask: a bar is pressed to open far more
             often than it is carried, and the hand is there while it is. */
          cursor: ghost ? undefined : 'default',
        }}
      >
        {ends && (
          <span
            data-diamond-day
            aria-hidden
            className="absolute inset-0 rounded-lg"
            /* Finished, the day's bar is fainter when it shows — through a
               variable the theme reads, never an opacity written here, which
               beat the theme's hiding and left a finished deadline sitting
               on its colour with grey words over it. */
            style={{ background: colour, ['--day-shown' as string]: finished ? 0.64 : 1 }}
          >
            <EndGrip side="start" colour={inkOn(t.color)} />
            <EndGrip side="end" colour={inkOn(t.color)} />
          </span>
        )}
        <span
          aria-hidden
          data-diamond-mark
          className="relative block shrink-0"
          style={{
            width: DIAMOND,
            height: DIAMOND,
            borderRadius: 2,
            transform: 'rotate(45deg)',
            background: ghost ? 'transparent' : colour,
            boxShadow: ghost ? `inset 0 0 0 1px ${colour}` : undefined,
            ['--mark-shown' as string]: finished ? 0.64 : 1,
          }}
        />
        <span className="relative flex min-w-0 flex-1 items-center gap-2">{name}</span>
        {!ghost && shows.who && faced && <Face t={t} who={who} size={20} />}
      </div>
    )
  }
  const ink = t.event ? EVENT_INK : inkOn(t.color)
  const ground = t.event ? EVENT_GROUND : colour
  return (
    <div
      {...common}
      {...(handlers ?? {})}
      className={`absolute flex items-center gap-1 overflow-hidden px-2 text-sm font-medium transition-opacity duration-150 ${ghost ? 'pointer-events-none' : ''}`}
      style={{
        left,
        width,
        top,
        height: ITEM,
        borderTopLeftRadius: p.cutStart ? 0 : 8,
        borderBottomLeftRadius: p.cutStart ? 0 : 8,
        borderTopRightRadius: p.cutEnd ? 0 : 8,
        borderBottomRightRadius: p.cutEnd ? 0 : 8,
        background: ghost ? `color-mix(in srgb, ${colour} 20%, transparent)` : ground,
        color: ghost ? 'var(--ink-3)' : ink,
        boxShadow: carried ? LIFTED : undefined,
        zIndex: carried ? 2 : undefined,
        touchAction: ghost ? undefined : 'none',
        /* The arrow, as on a deadline. */
        cursor: ghost ? undefined : 'default',
      }}
    >
      {finished && !ghost && <Icon name="check" size={12} />}
      {name}
      {!ghost && shows.who && faced && <Face t={t} who={who} size={20} />}
      {ends && !p.cutStart && <EndGrip side="start" colour={ink} />}
      {ends && !p.cutEnd && <EndGrip side="end" colour={ink} />}
    </div>
  )
}

/** An end of a task, a handle under the pointer — the timeline's `Grip`,
    shown by `theme.css` on hover, on a finger's hold and while carried. */
function EndGrip({ side, colour }: { side: 'start' | 'end'; colour: string }) {
  return (
    <span
      data-grip={side}
      className="absolute inset-y-0 z-[1] flex w-2 items-center justify-center"
      style={{ [side === 'start' ? 'left' : 'right']: 0, cursor: 'ew-resize' }}
    >
      <span
        data-grip-mark
        className="block h-3 w-1 rounded-full"
        style={{ background: `color-mix(in srgb, ${colour} 72%, transparent)` }}
      />
    </span>
  )
}

/** The tasks with no date, on the left of the month: carried onto a day to give them one. */
function Tray({
  rows,
  shows,
  who,
  handlers,
  carried,
  onMore,
}: {
  rows: CalTask[]
  shows: { id: boolean; who: boolean; repeats?: boolean | undefined }
  who: ((t: CalTask, size: number) => React.ReactNode) | undefined
  handlers: (t: CalTask) => Handlers
  carried: string | null
  onMore: (() => void) | undefined
}) {
  return (
    <div data-cal-tray className="flex min-h-0 shrink-0 flex-col" style={{ width: TRAY }}>
      {/* As tall as the month's head and its days of the week, so the two
          panels start on one line. */}
      <div className="shrink-0" style={{ height: HEAD_H + WEEKDAYS_H }}>
        <div data-cal-head className="flex items-center gap-2 pr-4 pl-4" style={{ height: HEAD_H }}>
          <span className="min-w-0 flex-1 truncate text-base font-medium text-ink">{W.noDate}</span>
        </div>
      </div>
      <div
        data-cal-tray-rows
        className="min-h-0 overflow-y-auto"
        style={{ background: PANEL, borderRadius: PANEL_CORNER }}
        onScroll={(e) => {
          const el = e.currentTarget
          if (onMore && el.scrollTop + el.clientHeight > el.scrollHeight - 200) onMore()
        }}
      >
        {rows.length === 0 && <div className="px-4 py-2 text-sm text-ink-3">{W.noneWithoutDate}</div>}
        {rows.map((t, i) => (
          <div
            key={t.id}
            data-cal-tray-task={t.id}
            role="button"
            tabIndex={-1}
            aria-label={t.title}
            {...handlers(t)}
            className="relative flex items-center gap-2 pr-2 pl-3 text-base text-ink transition-[background-color,opacity] duration-150 mouse:hover:bg-[var(--hover)]"
            style={{
              height: 40,
              touchAction: 'none',
              cursor: 'default',
              opacity: carried === t.id ? 0.4 : 1,
              borderRadius:
                i === 0 && i === rows.length - 1
                  ? PANEL_CORNER
                  : i === 0
                    ? `${PANEL_CORNER}px ${PANEL_CORNER}px 0 0`
                    : i === rows.length - 1
                      ? `0 0 ${PANEL_CORNER}px ${PANEL_CORNER}px`
                      : 0,
            }}
          >
            {i > 0 && (
              <span aria-hidden data-row-rule className="pointer-events-none absolute top-0 right-0 h-px bg-line" style={{ left: 12 }} />
            )}
            <span className="flex size-5 shrink-0 items-center justify-center">
              <Dot icon={t.icon} color={t.color} />
            </span>
            {shows.id && !t.event && <span className="shrink-0 text-sm tabular-nums text-ink-3">{`${t.key}-${t.number}`}</span>}
            <span className="min-w-0 flex-1 truncate">{t.title}</span>
            {shows.who && <Face t={t} who={who} size={24} />}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A day's whole list, over its cell: what *+N more* opens, and Enter on a busy day. */
function DayList({
  at,
  tasks,
  shows,
  who,
  onOpen,
  onMove,
  onClose,
}: {
  at: { day: number; x: number; y: number; w: number; at: number }
  tasks: CalTask[]
  shows: { id: boolean; who: boolean; repeats?: boolean | undefined }
  who: ((t: CalTask, size: number) => React.ReactNode) | undefined
  onOpen: (t: CalTask) => void
  onMove: (at: number) => void
  onClose: () => void
}) {
  const box = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    box.current?.focus()
  }, [])
  const heading = capital(fullDay(new Date(`${isoOf(at.day)}T12:00:00`)))
  return (
    <>
      <Over onClose={onClose} />
      <div
        ref={box}
        data-over
        data-cal-day-list={isoOf(at.day)}
        role="dialog"
        aria-label={heading}
        tabIndex={-1}
        onKeyDown={(e) => {
          /* Its keys are its own: the list's listen on the window. */
          if (['Escape', 'ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) e.stopPropagation()
          if (e.key === 'Escape') {
            e.preventDefault()
            onClose()
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            const by = e.key === 'ArrowDown' ? 1 : -1
            onMove(Math.max(0, Math.min(tasks.length - 1, at.at + by)))
          } else if (e.key === 'Enter' && at.at >= 0 && tasks[at.at]) {
            e.preventDefault()
            onOpen(tasks[at.at]!)
          }
        }}
        className="fixed z-40 focus-visible:outline-none"
        style={{ left: at.x, top: at.y, width: at.w, maxHeight: `calc(100vh - ${at.y + 16}px)` }}
      >
        <Glass data-menu radius={16} className="flex max-h-[inherit] flex-col overflow-hidden py-1">
          <div className="shrink-0 px-3 pt-2 pb-1 text-sm font-medium text-ink-2">{heading}</div>
          <div className="min-h-0 overflow-y-auto">
            {tasks.map((t, i) => {
              const s = spanOf(t)!
              const diamond = !t.event && s.from === s.to && !!t.due_on
              return (
                <div
                  key={t.id}
                  role="button"
                  tabIndex={-1}
                  data-row
                  data-cal-list-task={t.id}
                  data-cal-event={t.event?.id}
                  data-lit={i === at.at ? '' : undefined}
                  onPointerEnter={() => {
                    onMove(i)
                    near(t.id)
                  }}
                  onClick={() => onOpen(t)}
                  className="flex items-center gap-2 px-3 text-left text-base text-ink"
                  style={{ height: 'var(--row-h)', background: i === at.at ? 'var(--hover)' : undefined }}
                >
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    <RowMark t={t} diamond={diamond} />
                  </span>
                  {shows.id && !t.event && <span className="shrink-0 text-sm tabular-nums text-ink-3">{`${t.key}-${t.number}`}</span>}
                  <span className="min-w-0 flex-1 truncate" style={{ color: finishedOf(t) ? 'var(--ink-3)' : undefined }}>
                    {nameOf(t)}
                  </span>
                  {shows.who && <Face t={t} who={who} size={24} />}
                </div>
              )
            })}
          </div>
        </Glass>
      </div>
    </>
  )
}

/**
 * The agenda: the days with something on them,
 * one after another, as the phone's list by day is, on a desk. Each day's
 * head on the ground and its tasks on a panel under it; a span once, on its
 * first day here, with its days said beside it. It opens with today at the
 * top, the days before it above, and reads more weeks as its scroll nears
 * either end; the tasks with no date are a last block at its foot.
 */
function Agenda({
  tasks,
  cal,
  head,
  emptySaid,
  onFirst,
  shows,
  who,
  onOpen,
  onMenu,
}: {
  tasks: readonly CalTask[]
  cal: Calendar
  head: React.ReactNode
  /** What fills the list, said when nothing does. */
  emptySaid: string
  /** Making the first, from the empty list — the Calendar tab's New event. */
  onFirst?: (() => void) | undefined
  shows: { id: boolean; who: boolean; repeats?: boolean | undefined }
  who: ((t: CalTask, size: number) => React.ReactNode) | undefined
  onOpen: (t: CalTask) => void
  onMenu: ((t: CalTask, x: number, y: number) => void) | undefined
}) {
  const { grid, today } = cal
  const days = useMemo(() => {
    const on = new Map<number, { t: CalTask; ghost: boolean; from: number; to: number }[]>()
    const put = (d: number, x: { t: CalTask; ghost: boolean; from: number; to: number }) => {
      const list = on.get(d) ?? []
      list.push(x)
      on.set(d, list)
    }
    const undated: CalTask[] = []
    for (const t of tasks) {
      const s = spanOf(t)
      if (!s) {
        if (!finishedOf(t)) undated.push(t)
        continue
      }
      if (s.to >= grid.from && s.from <= grid.to) put(Math.max(grid.from, s.from), { t, ghost: false, ...s })
      if (shows.repeats !== false)
        for (const r of repeatsOf(t, grid.from, grid.to, today)) put(r.from, { t, ghost: true, from: r.from, to: r.to })
    }
    for (const list of on.values()) list.sort((a, b) => Number(a.ghost) - Number(b.ghost) || a.from - b.from || b.to - a.to)
    undated.sort((a, b) => (a.sort_key && b.sort_key ? (a.sort_key < b.sort_key ? -1 : a.sort_key > b.sort_key ? 1 : 0) : 0))
    return { dated: [...on.entries()].sort((a, b) => a[0] - b[0]), undated }
  }, [tasks, grid.from, grid.to, today, shows.repeats])

  const scroller = useRef<HTMLDivElement | null>(null)
  /** The first day in view, and how far its block stands from the top: kept
      as the scroll moves, so days read in above it do not move it. */
  const top = useRef<{ day: number; delta: number } | null>(null)
  /** A day to bring to the top once its weeks are read: Today, and ‹ ›. */
  const want = useRef<number | null>(today)
  const blocks = () => [...(scroller.current?.querySelectorAll<HTMLElement>('[data-cal-agenda-day]') ?? [])]
  const dayOfBlock = (el: HTMLElement) => dayOf(el.dataset.calAgendaDay!)
  /** Room under the last day, so any day can stand at the top. */
  const foot = useRef<HTMLDivElement | null>(null)
  /* Just enough of it for the last day to reach the top, and none when it
     already can: a short agenda did not scroll at all, and ‹ › had nowhere
     to take it. Set on the element, not in state, so it costs no render. */
  const fitFoot = () => {
    const box = scroller.current
    const room = foot.current
    if (!box || !room) return
    const last = blocks().at(-1)
    if (!last) {
      room.style.height = '0px'
      return
    }
    /* What stands from the last day's top to the room's, the gap before
       the room counted — not the scroll height, which is never less than
       the box and so read a short list as already filling it. */
    room.style.height = `${Math.max(0, box.clientHeight - (room.offsetTop - last.offsetTop))}px`
  }
  /** Watches the scroller and every block in it: a block's rows drawn
      after its day was, or the window's height, move what the room needs. */
  const sizes = useRef<ResizeObserver | null>(null)
  /** The first day in view, read from the page — what ‹ › count from. */
  const firstInView = () => {
    const box = scroller.current
    if (!box) return null
    const el = blocks().find((b) => b.offsetTop + b.offsetHeight > box.scrollTop)
    return el ? dayOfBlock(el) : null
  }
  /* Before the paint: a day asked for is brought to the top — the first day
     on or after it with something on it — and otherwise the day that was on
     top stays where it stood, whatever was read in above it. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: after every change of the days drawn
  useLayoutEffect(() => {
    const box = scroller.current
    if (!box) return
    fitFoot()
    if (sizes.current) for (const el of box.children) if (el !== foot.current) sizes.current.observe(el)
    const all = blocks()
    if (want.current !== null) {
      const target = want.current
      /* Held until a day on or after it is drawn; a hand on the scroll
         lets it go. Once the weeks read reach it and still nothing is on
         or after it, there is nothing further: it stays where it is. */
      const el = all.find((b) => dayOfBlock(b) >= target)
      if (!el) {
        if (target <= grid.to) want.current = null
        return
      }
      want.current = null
      box.scrollTop = el.offsetTop
      top.current = { day: dayOfBlock(el), delta: 0 }
      return
    }
    const was = top.current
    if (!was) return
    const el = all.find((b) => dayOfBlock(b) === was.day)
    if (el) box.scrollTop = el.offsetTop - was.delta
  }, [days])
  /* The room under the last day follows the window's height and the blocks'. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, for the scroller's life
  useEffect(() => {
    const box = scroller.current
    if (!box) return
    const watch = new ResizeObserver(() => fitFoot())
    watch.observe(box)
    for (const el of box.children) if (el !== foot.current) watch.observe(el)
    sizes.current = watch
    return () => {
      watch.disconnect()
      sizes.current = null
    }
  }, [])
  /* Read as it scrolls, a frame at a time: the first day in view — what the
     head names and ‹ › count from — and whether an end is near. */
  const frame = useRef(0)
  const onScroll = () => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const box = scroller.current
      if (!box) return
      const first = blocks().find((b) => b.offsetTop + b.offsetHeight > box.scrollTop)
      if (first) {
        const day = dayOfBlock(first)
        top.current = { day, delta: first.offsetTop - box.scrollTop }
        const month = monthStart(day)
        if (month !== monthStart(cal.anchor)) cal.named(month)
      }
      if (box.scrollTop + box.clientHeight > box.scrollHeight - 600) cal.more(true)
      if (box.scrollTop < 200) cal.more(false)
    })
  }
  /* ‹ › a week from the first day in view; Today, today. */
  useEffect(() => {
    const to = (day: number) => {
      want.current = day
      cal.reach(day)
      /* Already read: there at once. Otherwise once its weeks are in. */
      const el = blocks().find((b) => dayOfBlock(b) >= day)
      if (el && scroller.current && day >= grid.from && day <= grid.to) {
        want.current = null
        scroller.current.scrollTo({ top: el.offsetTop, behavior: 'auto' })
        /* Known at once, not at the next scroll: a list that did not move
           sends none, and every › counted from today again. */
        top.current = { day: dayOfBlock(el), delta: 0 }
      }
    }
    cal.jump.current = to
    cal.stepBy.current = (by: number) => {
      const from = firstInView() ?? top.current?.day ?? today
      const day = from + 7 * by
      /* Back a week with nothing in it lands on the day already on top:
         the nearest day before it instead. */
      if (by < 0 && !blocks().some((b) => dayOfBlock(b) >= day && dayOfBlock(b) < from)) {
        const before = blocks()
          .filter((b) => dayOfBlock(b) < from)
          .at(-1)
        if (before) return to(dayOfBlock(before))
      }
      to(day)
    }
    return () => {
      cal.jump.current = null
      cal.stepBy.current = null
    }
  })

  const row = (t: CalTask, ghost: boolean, from: number, to: number, i: number) => {
    const diamond = !t.event && from === to && !(t.starts_on && !t.due_on)
    return (
      <div
        key={`${t.id}${ghost ? `~${to}` : ''}`}
        data-cal-agenda-task={ghost ? undefined : t.id}
        data-cal-event={t.event?.id}
        data-cal-repeat={ghost ? t.id : undefined}
        role={ghost ? undefined : 'button'}
        tabIndex={ghost ? undefined : 0}
        onPointerEnter={ghost || t.event ? undefined : () => near(t.id)}
        onClick={ghost ? undefined : () => onOpen(t)}
        onKeyDown={(e) => {
          if (!ghost && e.key === 'Enter') onOpen(t)
        }}
        onContextMenu={(e) => {
          if (ghost || !onMenu) return
          e.preventDefault()
          onMenu(t, e.clientX, e.clientY)
        }}
        className={`relative flex items-center gap-3 pr-4 pl-4 text-base transition-colors duration-150 ${ghost ? '' : 'mouse:hover:bg-[var(--hover)]'}`}
        style={{ height: 44, color: ghost || finishedOf(t) ? 'var(--ink-3)' : 'var(--ink)', opacity: ghost ? 0.72 : 1 }}
      >
        {i > 0 && (
          <span aria-hidden data-row-rule className="pointer-events-none absolute top-0 right-0 h-px bg-line" style={{ left: 16 }} />
        )}
        <span className="flex size-5 shrink-0 items-center justify-center">
          <RowMark t={t} diamond={diamond} ghost={ghost} />
        </span>
        {shows.id && !t.event && <span className="shrink-0 text-sm tabular-nums text-ink-3">{`${t.key}-${t.number}`}</span>}
        <span className="min-w-0 flex-1 truncate">{nameOf(t)}</span>
        {Number.isFinite(from) && from !== to && (
          <span data-cal-agenda-span className="shrink-0 text-sm tabular-nums text-ink-3">
            {spanSaid(from, to)}
          </span>
        )}
        {!ghost && shows.who && <Face t={t} who={who} size={24} />}
      </div>
    )
  }
  /* Clipped to its corners: a lit first or last row is the panel's shape,
     not a square laid over its curve. */
  const panelStyle = { background: PANEL, borderRadius: PANEL_CORNER, overflow: 'hidden' as const }
  return (
    <div data-cal-agenda className="flex min-h-0 min-w-px flex-1 flex-col">
      {head}
      <div
        ref={scroller}
        data-cal-agenda-days
        onScroll={onScroll}
        onWheel={() => {
          want.current = null
        }}
        onTouchStart={() => {
          want.current = null
        }}
        className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto [scrollbar-width:none]"
        style={{ overscrollBehaviorY: 'contain', borderRadius: PANEL_CORNER }}
      >
        {days.dated.map(([d, list]) => (
          <div key={d} data-cal-agenda-day={isoOf(d)} data-today={d === today || undefined} className="flex shrink-0 flex-col">
            <div
              className="flex items-center gap-2 pr-4 pl-4 text-base font-medium"
              style={{ height: HEAD_H, color: d < today ? 'var(--ink-2)' : 'var(--ink)' }}
            >
              <span>{capital(fullDay(new Date(`${isoOf(d)}T12:00:00`)))}</span>
              {/* Today's word in the mark's red, as Apple Calendar's list says
                  it; tomorrow's quiet. */}
              {(d === today || d === today + 1) && (
                <span
                  data-today-word={d === today || undefined}
                  className="text-sm"
                  style={{ color: d === today ? 'var(--today)' : 'var(--ink-3)', fontWeight: d === today ? 500 : 400 }}
                >
                  {d === today ? TIMELINE.today : W.tomorrow}
                </span>
              )}
            </div>
            <div style={panelStyle}>{list.map(({ t, ghost, from, to }, i) => row(t, ghost, from, to, i))}</div>
          </div>
        ))}
        {/* Nothing in the weeks it reads: a drawing and what fills it, not a
            dark panel with no word on it — the author's catch. */}
        {days.dated.length === 0 && days.undated.length === 0 && (
          <EmptyState
            art="desk"
            title={W.agendaEmpty}
            {...(onFirst
              ? {
                  action: (
                    <Button tone="primary" data-testid="agenda-first" onClick={onFirst}>
                      {EVENTS.newEvent}
                    </Button>
                  ),
                }
              : {})}
          >
            {emptySaid}
          </EmptyState>
        )}
        {/* The tasks with no date have no day: a last block, at the foot. */}
        {days.undated.length > 0 && (
          <div data-cal-agenda-undated className="flex shrink-0 flex-col">
            <div className="flex items-center gap-2 pr-4 pl-4 text-base font-medium text-ink" style={{ height: HEAD_H }}>
              {W.noDate}
            </div>
            <div style={panelStyle}>{days.undated.map((t, i) => row(t, false, Number.NaN, Number.NaN, i))}</div>
          </div>
        )}
        {days.dated.length > 0 && <div ref={foot} aria-hidden data-cal-agenda-foot className="shrink-0" style={{ height: 0 }} />}
      </div>
    </div>
  )
}

/**
 * The month on a phone: a list by day. The days
 * that have something on them, each the List's band: its day for a head,
 * its tasks rows on the band's panel. A task over several days is listed
 * on its first day in the month, with its last day beside it.
 */
function PhoneDays({
  tasks,
  cal,
  title,
  shows,
  onOpen,
  who,
}: {
  tasks: readonly CalTask[]
  cal: Calendar
  title: string
  shows: { id: boolean; who: boolean; repeats?: boolean | undefined }
  onOpen: (t: CalTask) => void
  who: ((t: CalTask, size: number) => React.ReactNode) | undefined
}) {
  const first = monthStart(cal.anchor)
  const last = nextMonth(first) - 1
  const today = todayDay()
  const days = useMemo(() => {
    const on = new Map<number, { t: CalTask; ghost: boolean; to: number }[]>()
    const put = (d: number, x: { t: CalTask; ghost: boolean; to: number }) => {
      const list = on.get(d) ?? []
      list.push(x)
      on.set(d, list)
    }
    for (const t of tasks) {
      const s = spanOf(t)
      if (!s) continue
      if (s.to >= first && s.from <= last) put(Math.max(first, s.from), { t, ghost: false, to: s.to })
      if (shows.repeats !== false)
        for (const r of repeatsOf(t, first, last, today)) put(Math.max(first, r.from), { t, ghost: true, to: r.to })
    }
    return [...on.entries()].sort((a, b) => a[0] - b[0])
  }, [tasks, first, last, today, shows.repeats])
  /* The crowded days opened whole. */
  const [open, setOpen] = useState<Set<number>>(() => new Set())
  const scroller = useRef<HTMLDivElement | null>(null)
  /* Opened on today's day, or the first after it with something on it,
     when the month has them; a month gone by opens at its top. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: once a month, when it is shown
  useLayoutEffect(() => {
    const box = scroller.current
    if (!box) return
    const on = isoOf(today)
    const el = [...box.querySelectorAll<HTMLElement>('[data-cal-phone-day]')].find((d) => (d.dataset.calPhoneDay ?? '') >= on)
    box.scrollTop = el ? el.offsetTop : 0
  }, [first])
  return (
    <div data-calendar data-cal-phone className="-mb-6 flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 pr-1 pl-1" style={{ height: HEAD_H }}>
        <span data-cal-title className="min-w-0 flex-1 truncate text-base font-medium text-ink">
          {title}
        </span>
        <button
          type="button"
          data-testid="calendar-today"
          onClick={cal.toToday}
          className="flex h-8 shrink-0 items-center rounded-full px-3 text-sm text-ink-2 bg-track active:scale-[0.97]"
        >
          {TIMELINE.today}
        </button>
        <Step side="back" label={W.previousMonth} onPress={() => cal.go(-1)} />
        <Step side="on" label={W.nextMonth} onPress={() => cal.go(1)} />
      </div>
      <div ref={scroller} data-cal-phone-days className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-6">
        {days.length === 0 && (
          <div className="px-4 py-8 text-center">
            <div className="text-base font-medium text-ink">{W.nothingThisMonth}</div>
            <div className="pt-1 text-sm text-ink-3">{W.nothingThisMonthBody}</div>
          </div>
        )}
        {days.map(([d, list]) => (
          <div
            key={d}
            data-cal-phone-day={isoOf(d)}
            data-today={d === today || undefined}
            className="flex shrink-0 flex-col"
            style={{ background: BODY, borderRadius: 'var(--r-card)', padding: INSET }}
          >
            <div className="flex items-center gap-2 pr-4 pl-4 text-base font-medium" style={{ height: HEAD_H, color: 'var(--ink)' }}>
              <span>{capital(fullDay(new Date(`${isoOf(d)}T12:00:00`)))}</span>
              {d === today && (
                <span data-today-word className="text-sm font-medium" style={{ color: 'var(--today)' }}>
                  {TIMELINE.today}
                </span>
              )}
            </div>
            <div style={{ background: PANEL, borderRadius: CORNER, overflow: 'hidden' }}>
              {(open.has(d) ? list : list.slice(0, PHONE_DAY)).map(({ t, ghost, to }, i) => {
                const s = spanOf(t)!
                const diamond = !t.event && s.from === s.to && !!t.due_on
                return (
                  <div
                    key={`${t.id}${ghost ? `~${to}` : ''}`}
                    data-cal-phone-task={ghost ? undefined : t.id}
                    data-cal-event={t.event?.id}
                    data-cal-repeat={ghost ? t.id : undefined}
                    role={ghost ? undefined : 'button'}
                    tabIndex={ghost ? undefined : 0}
                    onClick={ghost ? undefined : () => onOpen(t)}
                    onKeyDown={(e) => {
                      if (!ghost && e.key === 'Enter') onOpen(t)
                    }}
                    className="relative flex items-center gap-3 pr-4 pl-4 text-base"
                    style={{ height: 44, color: ghost || finishedOf(t) ? 'var(--ink-3)' : 'var(--ink)', opacity: ghost ? 0.72 : 1 }}
                  >
                    {i > 0 && <span aria-hidden className="pointer-events-none absolute top-0 right-0 h-px bg-line" style={{ left: 16 }} />}
                    <span className="flex size-5 shrink-0 items-center justify-center">
                      <RowMark t={t} diamond={diamond} ghost={ghost} />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{nameOf(t)}</span>
                    {!diamond && to > d && <span className="shrink-0 text-sm tabular-nums text-ink-3">→ {writtenDay(isoOf(to))}</span>}
                    {!ghost && shows.who && <Face t={t} who={who} size={24} />}
                  </div>
                )
              })}
              {/* A crowded day shows its first dozen; the rest on a press. */}
              {!open.has(d) && list.length > PHONE_DAY && (
                <button
                  type="button"
                  data-cal-phone-more={isoOf(d)}
                  onClick={() => setOpen((was) => new Set(was).add(d))}
                  className="relative flex w-full items-center pr-4 pl-12 text-left text-base text-ink-2"
                  style={{ height: 44 }}
                >
                  <span aria-hidden className="pointer-events-none absolute top-0 right-0 h-px bg-line" style={{ left: 16 }} />
                  {W.more(list.length - PHONE_DAY)}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
