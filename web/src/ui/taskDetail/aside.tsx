import { useEffect } from 'react'
import { useShown } from '../kit.jsx'
import { type IconName, Icon } from '../glyphs.jsx'
import { QUICK } from './triage.jsx'

/** The round face alone, for a control that brings its own button. */
export function RoundFace({ icon, on }: { icon: IconName; on: boolean }) {
  return (
    <span
      data-control
      className="relative flex size-9 items-center justify-center rounded-full"
      style={{
        background: on ? 'var(--track-on)' : 'var(--track)',
        boxShadow: on ? 'var(--control-shadow)' : undefined,
        color: on ? 'var(--ink)' : 'var(--ink-2)',
      }}
    >
      <Icon name={icon} size={16} />
    </span>
  )
}

/** A round button that opens something beside the work — the face the
    list's view has, so the two read as one kind of control. */
export function Round({
  icon,
  label,
  testId,
  on,
  onPress,
}: {
  icon: IconName
  label: string
  testId: string
  on: boolean
  onPress: () => void
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onPress}
      className="flex shrink-0"
    >
      <span
        data-control
        className="relative flex size-9 items-center justify-center rounded-full"
        style={{
          background: on ? 'var(--track-on)' : 'var(--track)',
          boxShadow: on ? 'var(--control-shadow)' : undefined,
          color: on ? 'var(--ink)' : 'var(--ink-2)',
        }}
      >
        <Icon name={icon} size={16} />
      </span>
    </button>
  )
}

/**
 * Beside the task, sliding in from its right — the list's view panel, the
 * same width, the same movement, a border and no ground: it stands beside
 * the work rather than over it.
 */
export function Aside({
  open,
  floating,
  onRoom,
  children,
}: {
  open: boolean
  /** In the margin beside the column, out of the flow, so the task stays put. */
  floating: boolean
  /** Told when it starts or stops taking room from the column. */
  onRoom: (taking: boolean) => void
  children: React.ReactNode
}) {
  const { there, shown, ref } = useShown(open, QUICK)
  const taking = there && !floating
  useEffect(() => onRoom(taking), [taking, onRoom])
  if (!there) return null
  return (
    <div
      ref={ref}
      data-task-aside
      data-floating={floating || undefined}
      className={`shrink-0 self-start ${floating ? 'absolute top-0' : ''}`}
      style={{
        /* Past the right edge of the task's column, which is the measure
           wide and centred. */
        ...(floating ? { left: 'calc(50% + var(--measure) / 2)' } : {}),
        /* Its room taken at once and given back once it has gone; the task
           slides to its new place from the old one (see `TaskDetail`). */
        width: 292,
      }}
    >
      {/*
        The panel arrives whole: a few pixels in from the right and faded
        up, rather than uncovered by a widening mask. Revealed by its box,
        its border and its words were cut down the middle for the whole of
        the opening — a panel being drawn rather than one arriving.
      */}
      <div
        className="ml-3 flex w-[280px] flex-col overflow-x-hidden overflow-y-auto"
        style={{
          maxHeight: 'calc(100vh - 140px)',
          borderRadius: 'var(--r-card)',
          boxShadow: 'inset 0 0 0 1px var(--line)',
          opacity: shown ? 1 : 0,
          transform: shown ? 'none' : 'translateX(12px)',
          transition: `opacity ${QUICK}ms var(--ease-out), transform ${QUICK}ms var(--ease-out)`,
        }}
      >
        {children}
      </div>
    </div>
  )
}

/**
 * One fact under the title: what it is, and the control that answers it.
 *
 * The whole chip is the control, as in the list's bar for many at once: a
 * press anywhere on it is a press on the control inside, so the menu opens
 * from where it always does, and the word beside a twenty-pixel glyph is no
 * longer dead space a hand reaches for first.
 */
export function Fact({
  icon,
  label,
  testId,
  chip = false,
  lead = false,
  snug = false,
  after,
  keep = false,
  grow = false,
  children,
}: {
  icon: IconName
  label: string
  testId?: string
  /** One chip in a wrapping row, as on a phone — no label column. */
  chip?: boolean
  /** The chip wears the fact's mark, for a control that has none of its
      own: a date, a sprint. */
  lead?: boolean
  /** The chip holds a pill of its own — one label — so its two sides are
      the same: the extra on the right is for a word, and here the word is
      in the inner pill. */
  snug?: boolean
  /** Beside the fact, outside its pressable ground: a button of its own,
      on a ground of its own, so pressing it is never pressing the fact. */
  after?: React.ReactNode
  /** The value keeps its width and what is after it gives way — Status
      beside a "Waiting on" mark, in half the screen's width. */
  keep?: boolean
  /** The value may take more lines than one and the fact grows down for
      them — labels, three long ones wider than the column, which ran over
      Priority beside it (issue #34). One line is the 36 it always was. */
  grow?: boolean
  children: React.ReactNode
}) {
  if (chip)
    return (
      <>
        <span
          data-testid={testId}
          data-fact={label}
          title={label}
          onClick={pressInside}
          className={`flex h-8 max-w-full min-w-px cursor-default items-center gap-2 rounded-full ${snug ? 'px-2' : 'pr-3 pl-2'} text-base text-ink bg-track`}
        >
          {lead && <Icon name={icon} size={14} className="text-ink-3" style={{ flexShrink: 0 }} />}
          {children}
        </span>
        {after}
      </>
    )
  /*
   * A label longer than its column wraps, and the value stays beside its
   * first line — by decision, for this column only: a word
   * with no shorter form (Armenian's Առաջնահերթություն, Priority, is 145
   * pixels against the 72 beside the mark) is given a second line rather
   * than worded shorter or run into its value. The second line runs under
   * the mark, the whole 96, and the word breaks where its language's words
   * allow it (a soft hyphen), or anywhere as a last resort. A label that
   * fits is one line of 20 between 8 above and 8 below, the 36 it always
   * was, and the value is centred in the first 36 as it always was.
   */
  return (
    <div className="flex min-h-9 min-w-px items-start gap-3">
      <span data-fact-label className="w-[96px] shrink-0 py-2 text-base leading-5 text-ink-3 [hyphens:manual] [overflow-wrap:anywhere]">
        <span className="mr-2 inline-flex h-5 items-center align-top">
          <Icon name={icon} size={16} />
        </span>
        {label}
      </span>
      <div className={`flex ${grow ? 'min-h-9' : 'h-9'} min-w-px flex-1 items-center gap-3`}>
        <span
          data-testid={testId}
          onClick={pressInside}
          className={`flex ${grow ? 'min-h-8 py-1' : 'h-8'} min-w-px cursor-default items-center gap-2 rounded-[var(--r-row)] px-2 text-base transition-colors mouse:hover:bg-[var(--hover)] text-ink ${keep ? 'max-w-full shrink-0' : ''}`}
        >
          {children}
        </span>
        {after}
      </div>
    </div>
  )
}

function pressInside(e: React.MouseEvent<HTMLElement>): void {
  /* Not a press that came out of the control's own menu, or one on the
     control itself, which answers by itself. */
  if ((e.target as Element).closest('[role="menu"], [data-over], button, select, input')) return
  const control = e.currentTarget.querySelector<HTMLElement>('button, select')
  control?.click()
}
