import type { ReportWeek } from '@tracker/shared-schema'
import { useState } from 'react'
import { REPORTS as W } from '../../words/reports.js'
import { usePhone } from '../kit/layout.jsx'
import { short } from '../MyTasks.jsx'
import { Card, column, Key, niceTop, Table, Tip, useWidth } from './parts.jsx'

const SERIES = [
  { key: 'done', color: 'var(--chart-done)', label: () => W.finished },
  { key: 'added', color: 'var(--chart-added)', label: () => W.added },
] as const

/* The plot and the bands around it, all on the grid of four. */
const PLOT = 160
const TOP = 16
const AXIS = 24
const LEFT = 32
/** A column is at most 16 wide, the pair 2 apart: thin marks. */
const BAR = 16
const GAP = 2

/**
 * Finished and new, a pair of columns a week. One
 * axis, both counts of tasks: whether the work is finished as fast as it
 * arrives is the two columns of a week side by side, and the sentence over
 * the chart says it for the last four.
 *
 * The weeks are the seven days ending today and the seven before those, up
 * to eight back — from the week the workspace's first task was made, when
 * that is nearer, so a new workspace is not drawn as weeks of nothing. The
 * last pair is the Done number at the top.
 *
 * The pointer finds a week, not a column: the week under it is lit and the
 * readout gives both counts. The keys do the same, from the chart's one
 * stop for Tab, ← and →.
 */
export function Weeks({ weeks: all, startedOn }: { weeks: readonly ReportWeek[]; startedOn: string | null }) {
  const phone = usePhone()
  const [box, width] = useWidth<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const weeks = startedOn ? all.filter((w) => w.to >= startedOn) : all.slice(-1)
  const top = niceTop(Math.max(0, ...weeks.flatMap((w) => [w.done, w.added])))
  const inner = Math.max(0, width - LEFT)
  const band = inner / Math.max(1, weeks.length)
  const bar = Math.max(4, Math.min(BAR, Math.floor((band - 16) / 2)))
  const mid = (i: number) => LEFT + (i + 0.5) * band
  const y = (n: number) => TOP + PLOT - (n / top) * PLOT
  const ticks = top % 2 ? [0, top] : [0, top / 2, top]
  const range = (w: ReportWeek) => W.weekOf(short(w.from), short(w.to))
  const nearest = (clientX: number) => {
    const o = box.current?.getBoundingClientRect()
    if (!o || weeks.length === 0) return null
    return Math.max(0, Math.min(weeks.length - 1, Math.floor((clientX - o.left - LEFT) / Math.max(1, band))))
  }
  const last = weeks[weeks.length - 1]
  const lit = at === null ? null : weeks[at]

  /* What it says: the last seven days, and whether the last four weeks
     brought in more than they finished. */
  const recent = weeks.slice(-4)
  const inflow = recent.reduce((n, w) => n + w.added, 0) > recent.reduce((n, w) => n + w.done, 0)
  const say = last ? `${W.weeksSay(last.done, last.added)}${inflow ? ` ${W.inflow}` : ''}` : undefined

  return (
    <Card
      title={W.weeks}
      note={W.weeksNote(weeks.length)}
      say={say}
      testId="weeks"
      aside={
        <div className="flex items-center gap-4" aria-hidden>
          {SERIES.map((s) => (
            <Key key={s.key} color={s.color} label={s.label()} />
          ))}
        </div>
      }
    >
      <div
        ref={box}
        data-weeks
        data-count={weeks.length}
        role="img"
        tabIndex={0}
        aria-label={`${W.weeks}. ${W.weeksNote(weeks.length)}. ${say ?? ''}`}
        className="relative rounded-[var(--r-row)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        style={{ height: TOP + PLOT + AXIS }}
        onPointerMove={(e) => setAt(nearest(e.clientX))}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            const step = e.key === 'ArrowRight' ? 1 : -1
            setAt((i) => Math.max(0, Math.min(weeks.length - 1, (i ?? (step > 0 ? -1 : weeks.length)) + step)))
          }
          if (e.key === 'Escape') setAt(null)
        }}
      >
        {width > 0 && (
          <svg width={width} height={TOP + PLOT + AXIS} className="block overflow-visible" aria-hidden>
            {/* The week under the pointer, a quiet ground behind its pair. */}
            {at !== null && <rect x={LEFT + at * band + 2} y={TOP} width={band - 4} height={PLOT} rx={4} fill="var(--hover)" />}
            {/* A hairline a tick, the same grey as every line on the page. */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={LEFT} x2={width} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} shapeRendering="crispEdges" />
                <text x={LEFT - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-[var(--ink-3)] text-xs tabular-nums">
                  {t}
                </text>
              </g>
            ))}
            {weeks.map((w, i) =>
              /* On a phone, with eight weeks, every third is named from the last back. */
              phone && weeks.length > 4 && (weeks.length - 1 - i) % 3 ? null : (
                <text
                  key={w.to}
                  x={mid(i)}
                  y={TOP + PLOT + AXIS - 4}
                  textAnchor="middle"
                  className="fill-[var(--ink-3)] text-xs tabular-nums"
                >
                  {short(w.to)}
                </text>
              ),
            )}
            {weeks.map((w, i) =>
              SERIES.map((s, k) => {
                const x = mid(i) + (k === 0 ? -GAP / 2 - bar : GAP / 2)
                const n = w[s.key]
                return (
                  <g key={`${w.to}:${s.key}`}>
                    {n > 0 && <path data-week-bar={s.key} d={column(x, y(n), bar, PLOT + TOP - y(n))} fill={s.color} />}
                    {/* The last week's two numbers, over their columns. */}
                    {i === weeks.length - 1 && at === null && (
                      <text x={x + bar / 2} y={y(n) - 4} textAnchor="middle" className="fill-[var(--ink-2)] text-xs tabular-nums">
                        {n}
                      </text>
                    )}
                  </g>
                )
              }),
            )}
          </svg>
        )}
        {lit && at !== null && (
          <Tip x={mid(at)} y={y(Math.max(lit.done, lit.added))} width={width}>
            <span className="text-ink-3">{range(lit)}</span>
            {SERIES.map((s) => (
              <span key={s.key} className="flex items-center gap-2">
                <span aria-hidden className="size-2 shrink-0 rounded-[2px]" style={{ background: s.color }} />
                <span className="font-medium tabular-nums text-ink">{lit[s.key]}</span>
                <span className="text-ink-2">{s.label()}</span>
              </span>
            ))}
          </Tip>
        )}
      </div>
      {/* What the keys landed on, said: the picture is hidden from a reader. */}
      <span className="sr-only" aria-live="polite">
        {lit ? `${range(lit)}: ${W.finished} ${lit.done}, ${W.added} ${lit.added}` : ''}
      </span>
      <Table caption={W.weeks} head={[W.week, W.finished, W.added]} rows={weeks.map((w) => [range(w), w.done, w.added])} />
    </Card>
  )
}
