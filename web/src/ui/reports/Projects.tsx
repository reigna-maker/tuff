import type { ReportProject } from '@tracker/shared-schema'
import { useState } from 'react'
import { REPORTS as W } from '../../words/reports.js'
import { Fluid } from '../kit.jsx'
import { Card, More, Table } from './parts.jsx'

/** How many projects are drawn before Show all. */
const SHOWN = 6

/**
 * Projects. How far each active project has got:
 * a meter of its tasks done out of all of them, the figure beside it, and
 * how many are late. The most late first, then the most still open — the
 * order a manager reads them in, the project that needs them at the top.
 * A press opens the project's tasks.
 *
 * A meter, not a bar chart: each project is measured against its own
 * whole, not against the others, so the bars are not on one scale and do
 * not pretend to be. The track is a light step of the fill's own blue.
 */
export function Projects({ projects, onProject }: { projects: readonly ReportProject[]; onProject: (projectId: string) => void }) {
  const [all, setAll] = useState(false)
  const shown = all ? projects : projects.slice(0, SHOWN)
  if (projects.length === 0) return null
  const anyLate = projects.some((p) => p.late > 0)
  /* The late column only when something is late: kept empty, it pushed
     "3 of 22 done" a column's width in from the card's edge. */
  const grid = anyLate
    ? 'max-sm:grid-cols-[1fr_112px_64px] sm:grid-cols-[176px_1fr_120px_64px]'
    : 'max-sm:grid-cols-[1fr_112px] sm:grid-cols-[176px_1fr_120px]'
  return (
    <Card title={W.projects} testId="projects">
      <div className="relative -mx-2 flex flex-col">
        <Fluid what="[data-report-project]" />
        {/* What the figures are, once over them. */}
        <div aria-hidden data-projects-head className={`grid h-6 items-center gap-x-3 px-2 text-xs text-ink-3 ${grid}`}>
          <span className="max-sm:hidden">{W.project}</span>
          <span className="max-sm:hidden" />
          <span className="text-right max-sm:col-start-2">{W.done}</span>
          {anyLate && <span className="text-right">{W.lateHead}</span>}
        </div>
        {shown.map((p) => (
          <button
            key={p.id}
            type="button"
            data-report-project={p.id}
            aria-label={W.progressOf(p.name, p.done, p.total, p.late)}
            onClick={() => onProject(p.id)}
            className={`grid items-center gap-x-3 rounded-[var(--r-row)] px-2 text-left max-sm:gap-y-2 max-sm:py-2 sm:h-8 ${grid}`}
          >
            <span className="truncate text-sm text-ink">{p.name}</span>
            <span
              aria-hidden
              className="relative h-2 overflow-hidden rounded-full max-sm:order-last max-sm:col-span-3"
              style={{ background: 'var(--accent-soft)' }}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%`, background: 'var(--accent)' }}
              />
            </span>
            <span className="whitespace-nowrap text-right text-sm tabular-nums text-ink-2">{W.doneOf(p.done, p.total)}</span>
            {anyLate && (
              <span className="whitespace-nowrap text-right text-sm tabular-nums" style={{ color: 'var(--danger)' }}>
                {p.late ? W.late(p.late) : ''}
              </span>
            )}
          </button>
        ))}
      </div>
      <More
        shown={SHOWN}
        all={projects.length}
        open={all}
        onToggle={() => setAll((a) => !a)}
        label={W.showAll(projects.length)}
        fewer={W.showFewer}
      />
      <Table
        caption={W.projects}
        head={[W.project, W.done, W.open, W.partOverdue]}
        rows={projects.map((p) => [p.name, W.doneOf(p.done, p.total), p.total - p.done, p.late])}
      />
    </Card>
  )
}
