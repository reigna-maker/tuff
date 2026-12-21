import type { ReportPerson } from '@tracker/shared-schema'
import { useLayoutEffect, useRef, useState } from 'react'
import type { ReportLens } from '../../data/route.js'
import { REPORTS as W } from '../../words/reports.js'
import { Icon } from '../glyphs.jsx'
import { Avatar, Fluid } from '../kit.jsx'
import { Card, Key, More, Table, Tip, useWidth } from './parts.jsx'

/** A person's open work, or nobody's, split as the bar draws it. */
type Load = { overdue: number; this_week: number; later: number; undated: number; open: number }
type Face = { actor_id: string; name: string; avatar_url?: string | null | undefined }

/**
 * The four parts of a bar, in the order they are drawn, each with the list
 * it opens: the most pressing at the baseline, where the eye starts.
 */
export const PARTS = [
  { key: 'overdue', lens: 'overdue', color: 'var(--chart-overdue)', label: () => W.partOverdue },
  { key: 'this_week', lens: 'week', color: 'var(--chart-week)', label: () => W.partWeek },
  { key: 'later', lens: 'later', color: 'var(--chart-later)', label: () => W.partLater },
  { key: 'undated', lens: 'undated', color: 'var(--chart-quiet)', label: () => W.partUndated },
] as const satisfies readonly { key: keyof Load; lens: ReportLens; color: string; label: () => string }[]

/** How many people are drawn before Show all. */
const SHOWN = 8
/** A bar is 20 tall in a 40 row: the row is somewhere to drop a task as
    well as to read, so it is a hand's height — "Handing work out". */
const ROW = 40

/** What a carried task may land on, while it is carried. */
export type Dropping = {
  /** Whether this row takes it — `nobody` for Unassigned. */
  takes: (row: string) => boolean
  /** The row under the pointer that takes it, lit. */
  over: string | null
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Workload. One bar a person, split by when their
 * open work is due, the most work first, with the work nobody has at the
 * foot. Every bar on one scale, the largest person's load across the bar,
 * so a bar twice as long is twice the work — and the scale is everybody's,
 * shown or not, so Show all adds rows and moves none.
 *
 * Unassigned is a count and no bar, by decision of 15 December
 * 2026: the bars are for setting people beside each other, and a backlog of
 * a hundred drawn on their scale shrank every person to a sliver.
 *
 * A press on a part opens that person's tasks of that kind; a press on a
 * name, their page (Unassigned's, its list). The bars are one stop for Tab
 * and walked with the arrows, as a grid: a hundred parts are not a hundred
 * stops on the way to the next chart.
 */
export function Workload({
  people,
  nobody,
  faces,
  onPart,
  onNear,
  open,
  onOpen,
  onOpenNear,
  opened,
  dropping,
  landing,
}: {
  people: readonly ReportPerson[]
  nobody: Load
  faces: ReadonlyMap<string, Face>
  /** A part pressed: the list of that kind, for a person or for nobody. */
  onPart: (lens: ReportLens, who: string) => void
  /** A part under the pointer or the keys: its list, read ahead. */
  onNear: (lens: ReportLens, who: string) => void
  /** The person whose row is opened into their tasks — from the address. */
  open?: string | undefined
  /** A name pressed: their row opened, or closed when it is. */
  onOpen: (actorId: string) => void
  /** A name under the pointer: their tasks, read ahead. */
  onOpenNear: (actorId: string) => void
  /** What an opened row shows: their tasks. */
  opened: React.ReactNode
  /** A task being carried, and where it may land. */
  dropping: Dropping | null
  /** The row a dropped task is flying into, as the copy's place to land. */
  landing: { row: string; id: string } | null
}) {
  const [all, setAll] = useState(false)
  /* The opened row stays drawn when it is past the first eight. */
  const shown = all ? people : people.filter((p, i) => i < SHOWN || p.actor_id === open)
  const rows: { id: string; name: string; load: Load }[] = [
    ...shown.map((p) => ({ id: p.actor_id, name: faces.get(p.actor_id)?.name ?? p.name, load: p })),
    { id: 'nobody', name: W.unassigned, load: nobody },
  ]
  /* Everybody's scale, so a row shown later is drawn on the same one —
     people only: Unassigned has no bar to measure. */
  const most = Math.max(1, ...people.map((p) => p.open))

  const [box, width] = useWidth<HTMLDivElement>()
  const [lit, setLit] = useState<{ row: number; part: number; x: number; y: number } | null>(null)
  /* The part the keys are on; the first one there is until they move. */
  const [at, setAt] = useState<[number, number] | null>(null)
  const parts = useRef(new Map<string, HTMLButtonElement>())
  const has = (r: number, p: number) => rows[r]?.id !== 'nobody' && (rows[r]?.load[PARTS[p]!.key] ?? 0) > 0
  const first = (() => {
    for (let r = 0; r < rows.length; r++) for (let p = 0; p < PARTS.length; p++) if (has(r, p)) return [r, p] as [number, number]
    return null
  })()
  const focusAt = at && has(at[0], at[1]) ? at : first
  const move = (r: number, p: number) => {
    setAt([r, p])
    parts.current.get(`${r}:${p}`)?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (!focusAt) return
    const [r, p] = focusAt
    const along = (dir: 1 | -1) => {
      for (let q = p + dir; q >= 0 && q < PARTS.length; q += dir) if (has(r, q)) return move(r, q)
    }
    const across = (dir: 1 | -1) => {
      for (let s = r + dir; s >= 0 && s < rows.length; s += dir) {
        /* The part nearest the one the keys were on, in the next row that has any. */
        const near = [0, 1, 2, 3].filter((q) => has(s, q)).sort((a, b) => Math.abs(a - p) - Math.abs(b - p))[0]
        if (near !== undefined) return move(s, near)
      }
    }
    const keys: Record<string, () => void> = {
      ArrowRight: () => along(1),
      ArrowLeft: () => along(-1),
      ArrowDown: () => across(1),
      ArrowUp: () => across(-1),
    }
    const k = keys[e.key]
    if (k) {
      e.preventDefault()
      k()
    }
  }

  /*
   * The bars grow in place when work is handed out: each part is drawn at
   * its new size and slides there from the old one, by a transform only —
   * 200 ms on the page's ease-out, the parts of one row and the rows a new
   * scale moved all on the one curve. Nothing with reduced motion.
   */
  const marks = useRef(new Map<string, { l: number; w: number }>())
  useLayoutEffect(() => {
    const root = box.current
    if (!root) return
    const now = new Map<string, { l: number; w: number }>()
    /* Every row drawn, parts or none, so a first task given to somebody
       with nothing grows in as well. */
    for (const t of root.querySelectorAll<HTMLElement>('[data-bar-track]')) now.set(`${t.dataset.barTrack}:`, { l: 0, w: 0 })
    for (const el of root.querySelectorAll<HTMLElement>('[data-bar-part]')) {
      /* Where layout put it, which a transform in flight does not move:
         measured from its box, a draw during a slide read the slide. */
      const hit = el.offsetParent as HTMLElement | null
      const at = { l: (hit?.offsetLeft ?? 0) + el.offsetLeft, w: el.offsetWidth }
      const key = el.dataset.barPart!
      now.set(key, at)
      const was = marks.current.get(key)
      if (reduced() || !at.w) continue
      /* A part new to a row that was drawn grows from nothing; a row just
         shown (Show all) is drawn where it is. */
      const row = key.slice(0, key.lastIndexOf(':'))
      const drawn = marks.current.has(`${row}:`)
      const from = was ?? (drawn ? { l: at.l, w: 0 } : null)
      if (!from || (Math.abs(from.l - at.l) < 0.5 && Math.abs(from.w - at.w) < 0.5)) continue
      for (const a of el.getAnimations()) a.cancel()
      el.animate(
        [
          { transform: `translateX(${from.l - at.l}px) scaleX(${Math.max(0, from.w / at.w)})`, transformOrigin: 'left' },
          { transform: 'none', transformOrigin: 'left' },
        ],
        { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      )
    }
    marks.current = now
  })

  return (
    <Card
      title={W.workload}
      testId="workload"
      aside={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-hidden>
          {PARTS.map((p) => (
            <Key key={p.key} color={p.color} label={p.label()} />
          ))}
        </div>
      }
    >
      <div ref={box} className="relative flex flex-col" onKeyDown={onKey} onPointerLeave={() => setLit(null)}>
        {/* The row lit end to end, travelling between rows as every list's
            light does — `Fluid`; not while a task is carried over them. */}
        {!dropping && <Fluid what="[data-workload-row]" />}
        {rows.map((row, r) => {
          const total = row.load.open
          let from = 0
          const last = PARTS.reduce((n, p, i) => (row.load[p.key] > 0 ? i : n), -1)
          const nobodyRow = row.id === 'nobody'
          const isOpen = open === row.id
          /* While a task is carried: the rows it may land on say so, the one
             under the pointer most; the rest step back. */
          const takes = dropping?.takes(row.id) ?? false
          const over = dropping?.over === row.id
          return (
            <div key={row.id} className="contents">
              <div
                data-workload-row={row.id}
                data-list={row.id}
                data-drop={dropping ? (over ? 'over' : takes ? 'yes' : 'no') : undefined}
                data-slot={landing?.row === row.id ? landing.id : undefined}
                className="-mx-2 grid items-center gap-3 px-2 max-sm:grid-cols-[112px_1fr_32px] sm:grid-cols-[184px_1fr_48px]"
                style={{
                  height: ROW,
                  borderRadius: 'var(--r-row)',
                  background: over ? 'var(--accent-soft)' : undefined,
                  boxShadow: over ? 'inset 0 0 0 2px var(--accent)' : takes ? 'inset 0 0 0 1px var(--hairline)' : undefined,
                  opacity: dropping && !takes ? 0.5 : 1,
                }}
              >
                <button
                  type="button"
                  data-workload-name
                  aria-expanded={nobodyRow ? undefined : isOpen}
                  aria-label={nobodyRow ? undefined : isOpen ? W.hideTheirs(row.name) : W.showTheirs(row.name)}
                  onClick={() => (nobodyRow ? onPart('unassigned', '') : onOpen(row.id))}
                  onPointerEnter={() => (nobodyRow ? onNear('unassigned', '') : onOpenNear(row.id))}
                  onFocus={() => !nobodyRow && onOpenNear(row.id)}
                  className="-ml-1 flex h-8 min-w-0 items-center gap-2 rounded-[var(--r-row)] pr-2 pl-1 text-left text-base text-ink"
                >
                  {/* Turned, not animated: what a key opens opens at once. */}
                  <span
                    aria-hidden
                    className="flex w-4 shrink-0 justify-center text-ink-3"
                    style={{ transform: isOpen ? 'rotate(90deg)' : undefined }}
                  >
                    {!nobodyRow && <Icon name="chevR" size={12} />}
                  </span>
                  {nobodyRow ? (
                    <span
                      className="flex size-6 shrink-0 items-center justify-center rounded-full text-ink-3"
                      style={{ background: 'var(--track)' }}
                    >
                      <Icon name="person" size={14} />
                    </span>
                  ) : (
                    <Avatar name={row.name} id={row.id} url={faces.get(row.id)?.avatar_url ?? null} size={24} on="var(--card)" />
                  )}
                  <span className="truncate">{row.name}</span>
                </button>
                <div
                  data-bar-track={row.id}
                  data-sink
                  className="relative h-5"
                  style={{ background: total || nobodyRow ? undefined : 'var(--track)', borderRadius: total ? undefined : 2 }}
                >
                  {!nobodyRow &&
                    PARTS.map((part, p) => {
                      const n = row.load[part.key]
                      if (!n) return null
                      const left = (from / most) * 100
                      const span = (n / most) * 100
                      from += n
                      const end = p === last
                      const who = row.id
                      const label = W.partOf(row.name, part.label(), n)
                      const show = (el: HTMLElement) => {
                        const b = el.getBoundingClientRect()
                        const o = box.current?.getBoundingClientRect()
                        if (o) setLit({ row: r, part: p, x: b.left - o.left + b.width / 2, y: b.top - o.top })
                        onNear(part.lens, who === 'nobody' ? 'nobody' : who)
                      }
                      return (
                        <button
                          key={part.key}
                          type="button"
                          ref={(el) => {
                            if (el) parts.current.set(`${r}:${p}`, el)
                            else parts.current.delete(`${r}:${p}`)
                          }}
                          data-part={part.lens}
                          data-count={n}
                          tabIndex={focusAt && focusAt[0] === r && focusAt[1] === p ? 0 : -1}
                          aria-label={label}
                          onPointerEnter={(e) => show(e.currentTarget)}
                          onFocus={(e) => {
                            setAt([r, p])
                            show(e.currentTarget)
                          }}
                          onBlur={() => setLit(null)}
                          onClick={() => onPart(part.lens, who === 'nobody' ? 'nobody' : who)}
                          /* The row's height is the target; the mark is the 16 in its middle. */
                          className="group absolute -top-2 -bottom-2 outline-none"
                          style={{ left: `${left}%`, width: `${span}%` }}
                        >
                          <span
                            data-bar-part={`${row.id}:${part.key}`}
                            className="absolute inset-y-2 left-0 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-[var(--accent)]"
                            style={{
                              /* A gap of the card's own ground between parts: four,
                             the grid's smallest step. */
                              right: end ? 0 : 4,
                              minWidth: 4,
                              background: part.color,
                              /* Every part rounded all round, by decision: the gaps already part them, and a square
                               edge read as a part cut off. */
                              borderRadius: 4,
                              opacity: lit && (lit.row !== r || lit.part !== p) ? 0.6 : 1,
                            }}
                          />
                        </button>
                      )
                    })}
                </div>
                <span
                  data-workload-open-count={total}
                  aria-label={W.openCount(total)}
                  className="text-right text-base tabular-nums"
                  style={{ color: total ? 'var(--ink)' : 'var(--ink-3)' }}
                >
                  {total}
                </span>
              </div>
              {isOpen && (
                <div data-workload-open={row.id} className="relative flex flex-col pt-1 pb-2 sm:pl-8">
                  {opened}
                </div>
              )}
            </div>
          )
        })}
        {lit &&
          (() => {
            const row = rows[lit.row]
            const part = PARTS[lit.part]
            if (!row || !part) return null
            return (
              <Tip x={lit.x} y={lit.y} width={width}>
                <span className="flex items-center gap-2">
                  <span aria-hidden style={{ width: 12, height: 2, borderRadius: 1, background: part.color }} />
                  <span className="font-medium tabular-nums text-ink">{row.load[part.key]}</span>
                  <span className="text-ink-2">{part.label()}</span>
                </span>
                <span className="truncate text-ink-3">{row.name}</span>
              </Tip>
            )
          })()}
      </div>
      <More
        shown={SHOWN}
        all={people.length}
        open={all}
        onToggle={() => setAll((a) => !a)}
        label={W.showAll(people.length)}
        fewer={W.showFewer}
      />
      <Table
        caption={W.workload}
        head={[W.person, ...PARTS.map((p) => p.label()), W.open]}
        rows={[
          ...people.map((p) => ({ name: faces.get(p.actor_id)?.name ?? p.name, load: p as Load })),
          { name: W.unassigned, load: nobody },
        ].map((r) => [r.name, ...PARTS.map((p) => r.load[p.key]), r.load.open])}
      />
    </Card>
  )
}
