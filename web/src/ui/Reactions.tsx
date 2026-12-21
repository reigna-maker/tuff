import { CHAT as W } from '../words/chat.js'
import { Icon } from './glyphs.jsx'
import { Popover } from './kit.jsx'
import { EmojiPicker } from './LazyEmojiPicker.jsx'

/** Each emoji once, with who put it there — a message's and a comment's alike. */
export type Reaction = { emoji: string; actors: string[]; names?: string[] | undefined }

/**
 * Who reacted, as a sentence — "You", "Robin and Sam", "Robin, Sam and 3
 * others" — the way Slack says it. `name` turns one id into a name.
 */
export function reactedBy(ids: readonly string[], meId: string | null | undefined, name: (id: string, at: number) => string): string {
  const names = ids.map((id, i) => (id === meId ? (i === 0 ? W.you : W.youAfter) : name(id, i)))
  if (names.length <= 1) return names[0] ?? ''
  if (names.length <= 3) return W.andLast(names.slice(0, -1).join(', '), names[names.length - 1]!)
  return W.andOthers(names.slice(0, 2).join(', '), names.length - 2)
}

/** The same emoji on, or off, for this person — the screen's guess before the server says. */
export function turned(had: readonly Reaction[], emoji: string, meId: string, on: boolean): Reaction[] {
  const one = had.find((r) => r.emoji === emoji)
  if (on)
    return one
      ? had.map((r) =>
          r.emoji === emoji && !r.actors.includes(meId)
            ? { ...r, actors: [...r.actors, meId], ...(r.names ? { names: [...r.names, ''] } : {}) }
            : r,
        )
      : [...had, { emoji, actors: [meId] }]
  return had
    .map((r) => {
      if (r.emoji !== emoji) return r
      const at = r.actors.indexOf(meId)
      if (at < 0) return r
      return {
        ...r,
        actors: r.actors.filter((_, i) => i !== at),
        ...(r.names ? { names: r.names.filter((_, i) => i !== at) } : {}),
      }
    })
    .filter((r) => r.actors.length > 0)
}

/**
 * The face that opens the picker. Small at the end of a row of pills, the
 * size of a row's control everywhere else.
 */
export function AddReaction({ testId, small, onPick }: { testId: string; small: boolean; onPick: (emoji: string) => void }) {
  return (
    <Popover
      shape="bare"
      width={344}
      sheet={false}
      testId={testId}
      said={W.addReaction}
      label={
        <span
          data-control
          className={`flex items-center justify-center transition-colors mouse:hover:bg-[var(--hover)] ${
            small ? 'h-6 w-8 rounded-full' : 'size-7 rounded-[var(--r-row)]'
          } text-ink-2`}
          style={{ background: small ? 'var(--line)' : undefined }}
        >
          <Icon name="smile" size={small ? 14 : 16} />
        </span>
      }
    >
      {(close) => (
        <EmojiPicker
          onPick={(e) => {
            close()
            onPick(e)
          }}
        />
      )}
    </Popover>
  )
}

/**
 * The pills under what was said: each emoji and how many, lit where one of
 * them is yours, who on hover, and `add` at the end of the row —
 * `docs/specs/chat-threads.md`. One
 * drawing for a message and a comment, so the two cannot come to look
 * different.
 */
export function ReactionPills({
  reactions,
  meId,
  named,
  onReact,
  add,
  inRow = false,
}: {
  reactions: readonly Reaction[]
  meId: string | null | undefined
  /** Who put it there, as a sentence. */
  named: (r: Reaction) => string
  onReact: (emoji: string, on: boolean) => void
  add?: React.ReactNode
  /** Set inside a row of controls, which places it — a task's, under its
      description — rather than under words. */
  inRow?: boolean
}) {
  if (reactions.length === 0) return null
  return (
    <div data-reactions className={`flex flex-wrap items-center gap-1 ${inRow ? '' : 'pt-1'}`}>
      {reactions.map((r) => {
        const mine = r.actors.includes(meId ?? '')
        const who = named(r)
        return (
          <span key={r.emoji} className="group/reaction relative flex">
            {/*
              Who, over the pill under the pointer — the emoji large and the
              names as a sentence, as Slack draws it. After a beat, so a
              pointer passing over a row of pills does not flash four of
              these; never on a touch screen, where the press is the
              reaction itself.
            */}
            <span
              role="tooltip"
              data-reaction-who
              className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 flex w-max max-w-[240px] -translate-x-1/2 flex-col items-center gap-2 px-3 py-3 text-center text-sm opacity-0 transition-opacity delay-0 duration-100 on-reaction-hover:opacity-100 on-reaction-hover:delay-300 [@media(hover:none)]:hidden bg-ink text-canvas"
              style={{ borderRadius: 'var(--r-card)', boxShadow: 'var(--card-shadow)' }}
            >
              <span
                className="flex size-12 items-center justify-center text-display leading-none bg-canvas"
                style={{ borderRadius: 'var(--r-row)' }}
              >
                {r.emoji}
              </span>
              <span>
                <span className="font-medium">{who}</span>
                <span style={{ opacity: 0.7 }}>{W.reacted(mine, r.actors.length > 1)}</span>
              </span>
              <span
                aria-hidden
                className="absolute top-full left-1/2 size-0 -translate-x-1/2"
                style={{
                  borderLeft: '8px solid transparent',
                  borderRight: '8px solid transparent',
                  borderTop: '8px solid var(--ink)',
                }}
              />
            </span>
            <button
              type="button"
              data-reaction={r.emoji}
              data-mine={mine || undefined}
              aria-pressed={mine}
              aria-label={W.reactedWith(who, r.emoji, mine, r.actors.length > 1)}
              onClick={() => onReact(r.emoji, !mine)}
              className="flex h-6 items-center gap-1 rounded-full pr-2 pl-2 text-sm tabular-nums"
              style={{
                background: mine ? 'var(--accent-soft)' : 'var(--line)',
                color: mine ? 'var(--accent)' : 'var(--ink-2)',
                boxShadow: mine ? 'inset 0 0 0 1px var(--accent)' : undefined,
              }}
            >
              <span className="text-base">{r.emoji}</span>
              {r.actors.length}
            </button>
          </span>
        )
      })}
      {add}
    </div>
  )
}
