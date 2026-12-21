import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TASKS as W } from '../words/tasks.js'
import { reactedBy } from './Reactions.jsx'
import { votesOf } from './tasks/model.jsx'

/** What a task says about its 👍. */
export type Voted = { votes?: number; voter_ids?: string[]; voter_names?: string[] }

/** The task's 👍 with yours on or off — the screen's guess before the server says. */
export function turnedVote(
  t: Voted,
  meId: string,
  meName: string,
  on: boolean,
): { votes: number; voter_ids: string[]; voter_names: string[] } {
  const ids = t.voter_ids ?? []
  const names = t.voter_names ?? ids.map(() => '')
  const at = ids.indexOf(meId)
  if (on && at < 0) return { votes: ids.length + 1, voter_ids: [...ids, meId], voter_names: [...names, meName] }
  if (!on && at >= 0)
    return { votes: ids.length - 1, voter_ids: ids.filter((_, i) => i !== at), voter_names: names.filter((_, i) => i !== at) }
  return { votes: ids.length, voter_ids: ids, voter_names: names }
}

/**
 * The 👍 on a task and how many, lit when one of them is yours, who voted
 * under the pointer after a beat — a reaction's pill, because it is one
 * (`ui/Reactions.tsx`). Pressing it puts yours on or takes it back.
 *
 * `quiet` is a row's with no votes yet: the column is held open, and the
 * thumb shows under the pointer, so the first vote is one press like the
 * rest and a list nobody voted on is not a column of thumbs. The pill is
 * the same width with a count and without, so a vote moves nothing beside
 * it.
 */
export function VotePill({
  task,
  title,
  meId,
  disabled = false,
  quiet = false,
  onVote,
}: {
  task: Voted
  /** What it is a vote for, for whoever cannot see the pill. */
  title: string
  meId: string
  disabled?: boolean
  quiet?: boolean
  onVote: (on: boolean) => void
}) {
  const n = votesOf(task)
  const ids = task.voter_ids ?? []
  const names = task.voter_names ?? []
  const mine = ids.includes(meId)
  const who = n > 0 ? reactedBy(ids, meId, (_id, i) => names[i] ?? '') : ''
  /*
   * Who voted, over the pill after a beat under a mouse. Drawn on the page
   * rather than inside the row: a list's band and a board's column clip
   * what stands outside them, and the first row's sentence was cut off at
   * the band's head.
   */
  const pill = useRef<HTMLButtonElement>(null)
  const [tip, setTip] = useState<{ x: number; y: number; on: boolean } | null>(null)
  const soon = useRef<ReturnType<typeof setTimeout> | null>(null)
  const away = () => {
    if (soon.current) clearTimeout(soon.current)
    soon.current = null
    setTip(null)
  }
  /* Unmounted: the beat stops, so no tip is set on a row that is gone. */
  useEffect(
    () => () => {
      if (soon.current) clearTimeout(soon.current)
    },
    [],
  )
  useEffect(() => {
    if (!tip || tip.on) return
    const f = requestAnimationFrame(() => setTip((t) => t && { ...t, on: true }))
    return () => cancelAnimationFrame(f)
  }, [tip])
  return (
    <span className="relative flex" data-no-drag>
      {n > 0 &&
        tip &&
        createPortal(
          <span
            role="tooltip"
            data-vote-who
            className="pointer-events-none fixed z-50 w-max max-w-[240px] px-3 py-2 text-center text-sm transition-opacity duration-100 bg-ink text-canvas"
            style={{
              left: tip.x,
              top: tip.y,
              transform: 'translate(-50%, calc(-100% - 8px))',
              opacity: tip.on ? 1 : 0,
              borderRadius: 'var(--r-card)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <span className="font-medium">{who}</span>
            <span style={{ opacity: 0.7 }}>{W.voted(mine, n > 1)}</span>
            <span
              aria-hidden
              className="absolute top-full left-1/2 size-0 -translate-x-1/2"
              style={{
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderTop: '8px solid var(--ink)',
              }}
            />
          </span>,
          document.body,
        )}
      <button
        ref={pill}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse' || n === 0) return
          if (soon.current) clearTimeout(soon.current)
          soon.current = setTimeout(() => {
            const r = pill.current?.getBoundingClientRect()
            if (r) setTip({ x: r.left + r.width / 2, y: r.top, on: false })
          }, 300)
        }}
        onPointerLeave={away}
        type="button"
        data-vote
        data-votes={n}
        data-mine={mine || undefined}
        aria-pressed={mine}
        aria-label={`${mine ? W.unvoteFor(title) : W.voteFor(title)}, ${W.nVotes(n)}`}
        disabled={disabled}
        onClick={(e) => {
          /* A press on the pill is a vote, never the row's open. */
          e.stopPropagation()
          away()
          onVote(!mine)
        }}
        className={`flex h-6 min-w-12 items-center justify-center gap-1 rounded-full px-2 text-sm tabular-nums transition-[background-color,color,opacity,transform] duration-150 active:scale-[0.96] disabled:active:scale-100 ${
          quiet && n === 0 && !mine ? 'opacity-0 on-group-hover:opacity-100 focus-visible:opacity-100 touch:opacity-100' : ''
        } ${mine ? '' : 'mouse:hover:bg-[var(--hover)]'}`}
        style={{
          background: mine ? 'var(--accent-soft)' : n > 0 ? 'var(--line)' : undefined,
          color: mine ? 'var(--accent)' : n > 0 ? 'var(--ink-2)' : 'var(--ink-3)',
          boxShadow: mine ? 'inset 0 0 0 1px var(--accent)' : undefined,
        }}
      >
        <span className="text-base leading-none" style={{ filter: n === 0 && !mine ? 'grayscale(1)' : undefined }}>
          👍
        </span>
        {n > 0 && <span>{n}</span>}
      </button>
    </span>
  )
}
