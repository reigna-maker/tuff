import type { ReportDashboard } from '@tracker/shared-schema'
import { useRef, useState } from 'react'
import { dayMonth, weekday } from '../../data/words.js'
import { REPORTS as W } from '../../words/reports.js'
import { Card, column, niceTop, Table, Tip, useWidth } from './parts.jsx'

/* The columns' room, the number over the tallest, and the days' names in
   the band at the foot — all on the grid of four. */
const PLOT = 96
const OVER = 20
const FOOT = 40
const HEIGHT = OVER + PLOT + FOOT
const BAR = 16

/** What a date says about the week: a cross-project week is Monday first,
    Saturday and Sunday off, as My Tasks' calendar draws it (`week.md`). */
const isWeekend = (day: string) => {
  const d = new Date(`${day}T00:00:00Z`).getUTCDay()
  return d === 0 || d === 6
}
const dateOf = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y!, m! - 1, d!, 12)
}

/**
 * The next two weeks. A column a day from today,
 * as tall as the number of open tasks due that day, the number written over
 * it; the weekend's days named in a quieter ink, today marked as every
 * calendar here marks it. The sentence over it says how many are due and
 * how many of them this week.
 *
 * The pointer on a day lists what is due on it; a press opens that day's
 * list, at its own address. One stop for Tab: ← and → walk the days that
 * have something due, Enter opens one.
 */
export function NextTwoWeeks({
  dashboard,
  onDay,
  onDayNear,
  onAll,
  onAllNear,
}: {
  dashboard: Pick<ReportDashboard, 'days' | 'today' | 'week_ends'>
  onDay: (day: string) => void
  onDayNear: (day: string) => void
  onAll: () => void
  onAllNear: () => void
}) {
  const { days, today, week_ends: weekEnds } = dashboard
  const [box, width] = useWidth<HTMLDivElement>()
  const band = width / Math.max(1, days.length)
  const bar = Math.max(4, Math.min(BAR, Math.floor(band - 8)))
  const top = niceTop(Math.max(0, ...days.map((d) => d.count)))
  const tall = (n: number) => (n / top) * PLOT
  const due = days.map((d, i) => (d.count > 0 ? i : -1)).filter((i) => i >= 0)
  const [lit, setLit] = useState<number | null>(null)
  const [at, setAt] = useState<number | null>(null)
  const buttons = useRef(new Map<number, HTMLButtonElement>())
  const focusAt = at !== null && due.includes(at) ? at : (due[0] ?? null)
  const move = (dir: 1 | -1) => {
    if (focusAt === null) return
    const k = due.indexOf(focusAt) + dir
    const next = due[k]
    if (next === undefined) return
    setAt(next)
    buttons.current.get(next)?.focus()
  }
  const said = (day: string) => `${weekday(dateOf(day), 'short')} ${dayMonth(dateOf(day))}`

  const total = days.reduce((n, d) => n + d.count, 0)
  const thisWeek = days.filter((d) => d.day <= weekEnds).reduce((n, d) => n + d.count, 0)
  const say = total ? W.nextSay(total, thisWeek) : W.noDeadlines
  const litDay = lit === null ? null : days[lit]

  return (
    <Card
      title={W.next}
      say={say}
      testId="next"
      aside={
        <button
          type="button"
          data-report-upcoming
          onClick={onAll}
          onPointerEnter={onAllNear}
          className="-mr-2 h-8 rounded-full px-2 text-sm text-ink-2 mouse:hover:bg-[var(--hover)]"
        >
          {W.allUpcoming}
        </button>
      }
    >
      <div
        ref={box}
        data-next-days
        className="relative"
        style={{ height: HEIGHT }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            move(e.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        onPointerLeave={() => setLit(null)}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} className="absolute inset-0 block overflow-visible" aria-hidden>
            <line x1={0} x2={width} y1={OVER + PLOT} y2={OVER + PLOT} stroke="var(--line)" strokeWidth={1} shapeRendering="crispEdges" />
            {days.map((d, i) => {
              const x = (i + 0.5) * band - bar / 2
              const h = tall(d.count)
              return (
                d.count > 0 && (
                  <g key={d.day}>
                    <path d={column(x, OVER + PLOT - h, bar, h)} fill="var(--accent)" opacity={lit !== null && lit !== i ? 0.6 : 1} />
                    <text
                      x={(i + 0.5) * band}
                      y={OVER + PLOT - h - 4}
                      textAnchor="middle"
                      className="fill-[var(--ink-2)] text-xs tabular-nums"
                    >
                      {d.count}
                    </text>
                  </g>
                )
              )
            })}
          </svg>
        )}
        {width > 0 &&
          days.map((d, i) => {
            const weekend = isWeekend(d.day)
            const date = dateOf(d.day)
            const isToday = d.day === today
            return (
              <div
                key={d.day}
                data-day={d.day}
                data-count={d.count}
                className="absolute top-0 bottom-0"
                style={{ left: i * band, width: band }}
              >
                {d.count > 0 && (
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) buttons.current.set(i, el)
                      else buttons.current.delete(i)
                    }}
                    data-day-open={d.day}
                    tabIndex={focusAt === i ? 0 : -1}
                    aria-label={W.dueOn(d.count, said(d.day))}
                    onPointerEnter={() => {
                      setLit(i)
                      onDayNear(d.day)
                    }}
                    onFocus={() => {
                      setAt(i)
                      setLit(i)
                      onDayNear(d.day)
                    }}
                    onBlur={() => setLit(null)}
                    onClick={() => onDay(d.day)}
                    /* The whole day is the target, not the column alone. */
                    className="absolute inset-0 rounded-[var(--r-row)] outline-none mouse:hover:bg-[var(--hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  />
                )}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center justify-end gap-1 pb-1"
                  style={{ height: FOOT }}
                >
                  <span className="text-xs leading-none" style={{ color: weekend ? 'var(--ink-3)' : 'var(--ink-2)' }}>
                    {weekday(date, 'narrow')}
                  </span>
                  <span
                    data-today={isToday || undefined}
                    className="flex size-5 items-center justify-center rounded-full text-xs tabular-nums"
                    style={
                      isToday
                        ? { background: 'var(--today)', color: 'var(--on-today)' }
                        : { color: weekend ? 'var(--ink-3)' : 'var(--ink)' }
                    }
                  >
                    {date.getDate()}
                  </span>
                </div>
              </div>
            )
          })}
        {litDay && lit !== null && (
          <Tip x={(lit + 0.5) * band} y={OVER + PLOT - tall(litDay.count) - 16} width={width}>
            <span className="text-ink-3">{W.dueOn(litDay.count, said(litDay.day))}</span>
            {litDay.tasks.map((t) => (
              <span key={t.id} className="truncate text-ink">
                {t.title}
              </span>
            ))}
            {litDay.count > litDay.tasks.length && <span className="text-ink-3">{W.andMore(litDay.count - litDay.tasks.length)}</span>}
          </Tip>
        )}
      </div>
      <Table
        caption={W.next}
        head={[W.day, W.task]}
        rows={days
          .filter((d) => d.count > 0)
          .map((d) => [
            W.dueOn(d.count, said(d.day)),
            `${d.tasks.map((t) => t.title).join(', ')}${d.count > d.tasks.length ? `, ${W.andMore(d.count - d.tasks.length)}` : ''}`,
          ])}
      />
    </Card>
  )
}
