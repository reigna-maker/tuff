import { useState } from 'react'
import { Popover } from '../kit/popover.jsx'
import { Dot, markColor } from '../kit/marks.jsx'
import type { Placed } from '../kit/status.jsx'
import { Icon } from '../glyphs.jsx'
import { api } from '../../data/api.js'
import { FINISH as W } from './words.js'

/*
 * Mark complete, and the other ways a task can end up.
 *
 * In Compound a task's status is the list (board column) it is in, and the
 * ring beside "Status" sets it. That is a menu of column names, and people
 * coming from Asana look for one button that says the task is done. This
 * is that button, at the top of the task, with the other outcomes behind
 * its arrow: partially complete, incomplete, paused, cancelled, rejected.
 *
 * Each outcome is a column. A project that has no column for one is given
 * it the first time somebody uses it — Done and Cancelled finish the task,
 * Rejected too; Partially complete and Paused keep it open.
 */

export type Outcome = 'complete' | 'partial' | 'incomplete' | 'paused' | 'cancelled' | 'rejected'

/** Said on `window` when a Compound screen added a column to a project. */
export const LISTS_CHANGED = 'compound:lists-changed'

type Make = { name: string; icon: string; color: string; finishes: boolean }

const OUTCOMES: Record<Exclude<Outcome, 'incomplete'>, { names: string[]; make: Make }> = {
  complete: { names: ['done', 'complete', 'completed', 'finished'], make: { name: 'Done', icon: 'done', color: 'green', finishes: true } },
  partial: {
    names: ['partially complete', 'partially completed', 'partially done', 'partial'],
    make: { name: 'Partially complete', icon: 'review', color: 'yellow', finishes: false },
  },
  paused: { names: ['paused', 'on hold'], make: { name: 'Paused', icon: 'started', color: 'blue', finishes: false } },
  cancelled: { names: ['cancelled', 'canceled'], make: { name: 'Cancelled', icon: 'stopped', color: 'grey', finishes: true } },
  rejected: { names: ['rejected', 'declined'], make: { name: 'Rejected', icon: 'stopped', color: 'red', finishes: true } },
}

const norm = (s: string) => s.trim().toLowerCase()

/** The project's column for an outcome, or null when it has none yet. */
export function columnFor(lists: Placed[], outcome: Outcome): Placed | null {
  const open = lists.filter((l) => !l.finishes && !l.intake)
  if (outcome === 'incomplete') {
    const named = open.find((l) => ['to do', 'todo', 'to-do'].includes(norm(l.name)))
    return (
      named ??
      open.find((l) => l.icon === 'open') ??
      open.find((l) => l.icon === 'doing' || l.icon === 'started') ??
      open.find((l) => !isOutcome(l)) ??
      null
    )
  }
  const shape = OUTCOMES[outcome]
  const byName = lists.find((l) => shape.names.includes(norm(l.name)))
  if (byName) return byName
  // A finishing list with the right mark, when nobody named it the usual way.
  if (outcome === 'complete') return lists.find((l) => l.finishes && l.icon === 'done') ?? null
  if (outcome === 'cancelled')
    return lists.find((l) => l.finishes && l.icon === 'stopped' && !OUTCOMES.rejected.names.includes(norm(l.name))) ?? null
  return null
}

function isOutcome(l: Placed): boolean {
  return Object.values(OUTCOMES).some((o) => o.names.includes(norm(l.name)))
}

/** Which outcome the task's column says it has — null for a task still open. */
export function outcomeOf(list: Placed | null | undefined): Exclude<Outcome, 'incomplete'> | null {
  if (!list) return null
  for (const [k, o] of Object.entries(OUTCOMES) as [Exclude<Outcome, 'incomplete'>, (typeof OUTCOMES)['complete']][])
    if (o.names.includes(norm(list.name))) return k
  if (list.finishes && list.icon === 'done') return 'complete'
  if (list.finishes && list.icon === 'stopped') return 'cancelled'
  return null
}

const FACE: Record<Exclude<Outcome, 'incomplete'>, { said: string; tone: string }> = {
  complete: { said: W.completed, tone: 'var(--cp-done, #b5e3a1)' },
  partial: { said: W.partial, tone: 'var(--cp-partial, #fbdb5b)' },
  paused: { said: W.paused, tone: 'var(--cp-paused, #9fd0ff)' },
  cancelled: { said: W.cancelled, tone: 'var(--cp-cancelled, #a59db3)' },
  rejected: { said: W.rejected, tone: 'var(--cp-rejected, #ff8a80)' },
}

export function Finish({
  lists,
  listId,
  projectId,
  disabled = false,
  onMove,
  onAdded,
}: {
  lists: Placed[]
  listId: string | null
  projectId: string
  disabled?: boolean
  /** Moves the task into a list, the way the Status ring does. */
  onMove: (listId: string, finishes: boolean) => void
  /** A column it added to the project, for the screen to show at once. */
  onAdded?: (list: Placed) => void
}) {
  const [fault, setFault] = useState<string | null>(null)
  const here = lists.find((l) => l.id === listId) ?? null
  const now = outcomeOf(here)

  async function mark(outcome: Outcome) {
    setFault(null)
    const there = columnFor(lists, outcome)
    if (there) return onMove(there.id, there.finishes)
    if (outcome === 'incomplete') return
    const make = OUTCOMES[outcome].make
    try {
      const made = await api<{ id: string }>(`/projects/${projectId}/lists`, { method: 'POST', body: JSON.stringify(make) })
      onAdded?.({ id: made.id, name: make.name, icon: make.icon, color: make.color, finishes: make.finishes })
      onMove(made.id, make.finishes)
      /* The board and list behind read their columns again: adding one
         tells no screen by itself. */
      window.dispatchEvent(new CustomEvent(LISTS_CHANGED, { detail: { projectId } }))
    } catch {
      setFault(W.couldNotAdd)
    }
  }

  const face = now ? FACE[now] : null
  const primary: Outcome = now === 'complete' ? 'incomplete' : 'complete'
  const rows: Outcome[] = ['complete', 'partial', 'incomplete', 'paused', 'cancelled', 'rejected']

  return (
    <div data-compound-finish className="flex flex-col gap-1">
      <div className="flex items-center">
        <button
          type="button"
          data-testid="mark-complete"
          data-outcome={now ?? 'open'}
          disabled={disabled}
          onClick={() => void mark(primary)}
          className="flex h-8 items-center gap-2 rounded-l-full border border-line-strong py-0 pr-3 pl-2.5 text-sm font-medium text-ink transition-[background-color,transform] active:scale-[0.97] disabled:opacity-50 mouse:hover:bg-[var(--hover)]"
          style={face ? { background: `color-mix(in oklab, ${face.tone} 22%, transparent)`, borderColor: face.tone } : undefined}
        >
          <span
            className="flex size-4 items-center justify-center rounded-full"
            style={{ background: face?.tone ?? 'transparent', border: face ? 'none' : '1.5px solid currentColor' }}
          >
            {now === 'complete' && <Icon name="check" size={12} />}
          </span>
          {face ? face.said : W.markComplete}
        </button>
        <Popover
          shape="bare"
          width={252}
          sheet={false}
          testId="mark-menu"
          said={W.more}
          label={
            <span
              className="flex h-8 items-center rounded-r-full border border-l-0 border-line-strong px-2 text-ink-2 mouse:hover:bg-[var(--hover)]"
              style={face ? { borderColor: face.tone } : undefined}
            >
              <Icon name="chevron" size={14} />
            </span>
          }
        >
          {(close) => (
            <div data-menu className="py-1">
              {rows.map((r) => {
                const col = columnFor(lists, r)
                const make = r === 'incomplete' ? null : OUTCOMES[r].make
                const isNow = (now ?? 'incomplete') === r || (r === 'incomplete' && now === null)
                return (
                  <button
                    key={r}
                    type="button"
                    data-row
                    data-testid={`mark-${r}`}
                    disabled={disabled || (r === 'incomplete' && !col)}
                    onClick={() => {
                      close()
                      void mark(r)
                    }}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-base text-ink disabled:opacity-50"
                  >
                    <Dot icon={col?.icon ?? make?.icon ?? 'open'} color={col?.color ?? make?.color ?? null} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span>{W.menu[r]}</span>
                      {!col && make && <span className="text-xs text-ink-3">{W.willAdd(make.name)}</span>}
                    </span>
                    {isNow && <Icon name="check" size={14} />}
                  </button>
                )
              })}
            </div>
          )}
        </Popover>
      </div>
      {fault && <p className="text-xs text-danger">{fault}</p>}
    </div>
  )
}

/** The status on the task screen, as a pill in its list's colour. */
export function StatusPill({ list, fallback }: { list: Placed | null | undefined; fallback: string }) {
  if (!list) return <span className="truncate">{fallback}</span>
  const tone = markColor(list.icon, list.color)
  return (
    <span
      data-compound-status
      className="truncate rounded-full px-2.5 py-0.5 text-sm font-medium"
      style={{ background: `color-mix(in oklab, ${tone} 22%, transparent)`, color: tone }}
    >
      {list.name}
    </span>
  )
}
