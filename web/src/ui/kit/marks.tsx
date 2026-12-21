import { KIT as W } from '../../words/kit.js'
import { type AgentFace, type AgentTint } from '@tracker/shared-schema'
import { agentFaceSvg } from '../../data/agentFaces.js'
import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
import { bringToLife, hdrGlow, heartEyes, type Mood, type Moment } from './faceLife.js'
import { Icon, type IconName } from '../glyphs.jsx'

/**
 * A tile's ground: a wash of the colour its glyph is drawn in, as a
 * project's mark has (`ProjectMark` in `icons.tsx`) — the theme says how
 * much, and in which space, so the two grounds each get the mix they need.
 */
export const washOf = (colour: string): string => `color-mix(in var(--mark-space), ${colour} var(--mark-wash-pct), transparent)`

/**
 * A written document's mark: its glyph in its colour, on a wash of it —
 * the doc in the accent until somebody chooses — `docs/specs/docs.md`, "A
 * document's mark". Drawn as a project's mark is, and as every tile in the
 * Files list is; one place draws it, so the list, the card, the
 * document's head and the palette agree.
 */
export function DocMark({ icon, tint, size }: { icon: string | null; tint: number | null; size: number }) {
  return (
    <span
      data-doc-mark={icon ?? 'doc'}
      data-doc-tint={tint ?? 'own'}
      className="flex shrink-0 items-center justify-center"
      style={{
        width: size,
        height: size,
        background: washOf(tint == null ? 'var(--accent)' : `var(--tint-${tint})`),
        borderRadius: size >= 40 ? 'var(--r-row)' : 8,
        /* A chosen tint's glyph is the tint walked until it reads on its
           own wash, as a project's is — a yellow glyph on yellow is 1.4:1. */
        color: tint == null ? 'var(--accent)' : `var(--tint-${tint}-ink)`,
      }}
    >
      {/* Larger on a small tile, as a project's mark is: a coloured glyph on
          a wash reads by its size where a white one on a fill read by its
          contrast. */}
      <Icon name={(icon ?? 'doc') as IconName} size={Math.round(size * (size >= 40 ? 0.42 : 0.6))} />
    </span>
  )
}

/* ----------------------------------------------------------------- marks */

/**
 * Where a piece of work has got to, as a shape rather than a word.
 *
 * A ring that fills as it moves along. It reads at a glance in a list of
 * forty, which a coloured word does not, and it takes the space of a
 * character.
 */
/**
 * The mark on a list, and on every task in it.
 *
 * It used to be worked out from the list's name — "Doing" or "Review" got
 * the half-filled ring and everything else got the empty one — so Doing and
 * In review were the same picture, and renaming a list changed what its
 * tasks looked like. The list carries its own mark now.
 *
 * Before that it was a ring with an arc drawn part of the way round it and
 * nothing to say which arc meant what. Nobody read it that way: an unclosed
 * ring at eighteen pixels is a spinner, and a spinner beside a task says the
 * row is loading. It was asked about, which is the whole evidence needed —
 * a status somebody has to ask about is not one. The difference now is that
 * the arc has a name beside it in the menu that sets it.
 */
const MARKS: Record<string, { glyph: React.ComponentProps<typeof Icon>['name']; lit: boolean }> = {
  // Before anybody has picked it up, so grey and drawn broken.
  backlog: { glyph: 'statusBacklog', lit: false },
  open: { glyph: 'statusOpen', lit: false },
  started: { glyph: 'statusStarted', lit: true },
  doing: { glyph: 'statusDoing', lit: true },
  review: { glyph: 'statusReview', lit: true },
  done: { glyph: 'tasks', lit: true },
  // An ending rather than a stage, so it is grey: nothing about it is live.
  stopped: { glyph: 'statusStopped', lit: false },
}

/**
 * The seven, in the order the work goes round the ring.
 *
 * Beside the table that draws them, because they are the same six: the
 * picker offering a mark the renderer does not know is a list with an empty
 * ring and nobody able to say why. Two screens set this — the dialog that
 * makes a list and the project's settings — and one order between them.
 */
export const LIST_MARKS: readonly (readonly [string, string])[] = [
  ['backlog', W.backlog],
  ['open', W.notStarted],
  ['started', W.started],
  ['doing', W.inProgress],
  ['review', W.almostDone],
  ['done', W.finished],
  ['stopped', W.stopped],
]

/**
 * The sixteen a project's mark can be, in the order they are offered.
 *
 * The same sixteen the server offers — `MarkIcon` in `shared-schema`, which
 * is where the refusal is written and therefore where the truth is. Here as
 * a plain list rather than imported, because importing the schema package
 * into the browser brings zod with it: fifteen kilobytes for sixteen
 * strings, on a product with a two-hundred-millisecond budget. The e2e
 * presses every one of them and the server answers, so the two lists cannot
 * drift without a test going red.
 */
export const PROJECT_MARKS: readonly IconName[] = [
  'globe',
  'rocket',
  'briefcase',
  'code',
  'palette',
  'camera',
  'book',
  'chart',
  'target',
  'bolt',
  'star',
  'heart',
  'home',
  'bag',
  'leaf',
  'music',
]

/* What each is called under the pointer: what the project is about, not
   the glyph's own name — "cal" was what the tooltip said. */
export const MARK_SAID: Partial<Record<IconName, string>> = {
  globe: W.website,
  rocket: W.launch,
  briefcase: W.client,
  code: W.code,
  palette: W.design,
  camera: W.photo,
  book: W.writing,
  chart: W.growth,
  target: W.goal,
  bolt: W.sprint,
  star: W.favourite,
  heart: W.care,
  home: W.home,
  bag: W.shop,
  leaf: W.nature,
  music: W.music,
}

/**
 * The ten a mark can be given, in the order they go round the wheel.
 *
 * The tints the product already has — a project's tile and a person's avatar
 * are drawn in them. Ten the eye can name rather than a picker: a hundred
 * greens are one thing nobody can learn, and a second palette beside the
 * first is two products.
 */
export const LIST_TINTS: readonly (readonly [string, string])[] = [
  ['red', 'var(--tint-0)'],
  ['orange', 'var(--tint-1)'],
  ['yellow', 'var(--tint-2)'],
  ['green', 'var(--tint-3)'],
  ['teal', 'var(--tint-4)'],
  ['blue', 'var(--tint-5)'],
  ['indigo', 'var(--tint-6)'],
  ['purple', 'var(--tint-7)'],
  ['pink', 'var(--tint-8)'],
  ['grey', 'var(--tint-9)'],
]

const TINT = new Map(LIST_TINTS)

/** What each of the ten is called, under the pointer — the name a label
    stores, in English. */
export const TINT_SAID: Readonly<Record<string, string>> = {
  red: W.red,
  orange: W.orange,
  yellow: W.yellow,
  green: W.green,
  teal: W.teal,
  blue: W.blue,
  indigo: W.indigo,
  purple: W.purple,
  pink: W.pink,
  grey: W.grey,
}

/**
 * The same ten by name, as the index the chip paints with.
 *
 * A label stores the word — `red` — and the chip wants `--tint-0`; keeping
 * the order in one place is what stops the two drifting into disagreement
 * about which red is red.
 */
/**
 * The two rails a mark is chosen on: sixteen glyphs, then the ten tints,
 * each led by "its own look" drawn as what it does rather than as a swatch.
 *
 * One picker for everything that wears a chosen mark — a project
 *  and a document (`docs/specs/docs.md`, "A
 * document's mark"). It was written inside the project's settings; a
 * document asking the same question was going to be a second copy of it,
 * and two pickers for one question drift.
 *
 * Each press is the change — no Save and no Cancel — and pressing the one
 * already on does nothing.
 */
export function MarkRails({
  icon,
  tint,
  ownIcon,
  ownTintIcon,
  ownTint,
  onIcon,
  onTint,
  iconSaid,
  tintSaid,
  ownSaid,
  iconAttrs,
  tintAttrs,
}: {
  /** What is chosen now; null is its own look. */
  icon: string | null
  tint: number | null
  /** The glyph its own look has, drawn in the first cell of the glyph rail. */
  ownIcon: IconName
  /** And the first cell of the colour rail: the glyph, in its own colour. */
  ownTintIcon: IconName
  ownTint: string
  onIcon: (icon: IconName | null) => void
  onTint: (tint: number | null) => void
  iconSaid: string
  tintSaid: string
  ownSaid: string
  /** What the tests and the screen's own code address each rail by. */
  iconAttrs?: Record<string, string>
  tintAttrs?: Record<string, string>
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        {...iconAttrs}
        role="radiogroup"
        aria-label={iconSaid}
        className="flex max-w-full min-w-0 flex-wrap items-center gap-1 p-1 bg-track"
        style={{ borderRadius: 'var(--r-panel)' }}
      >
        {[null, ...PROJECT_MARKS].map((name) => {
          const on = (icon ?? null) === name
          return (
            <Fragment key={name ?? 'hashed'}>
              {name === PROJECT_MARKS[0] && <span aria-hidden className="mx-1 my-2 w-px self-stretch bg-line" />}
              <button
                type="button"
                role="radio"
                data-mark-pick={name ?? 'hashed'}
                aria-label={name ? (MARK_SAID[name] ?? name) : ownSaid}
                title={name ? (MARK_SAID[name] ?? name) : ownSaid}
                aria-checked={on}
                {...(on ? {} : { 'data-control': '' })}
                onClick={() => !on && onIcon(name)}
                className="flex size-7 items-center justify-center"
                style={{
                  borderRadius: 'var(--r-pill)',
                  background: on ? 'var(--track-on)' : 'transparent',
                  boxShadow: on ? 'var(--control-shadow)' : undefined,
                }}
              >
                <Icon name={name ?? ownIcon} size={16} style={{ color: on ? 'var(--ink)' : 'var(--ink-2)' }} />
              </button>
            </Fragment>
          )
        })}
      </div>

      <TintRail
        tint={tint}
        ownTintIcon={ownTintIcon}
        ownTint={ownTint}
        onTint={onTint}
        said={tintSaid}
        ownSaid={ownSaid}
        attrs={tintAttrs}
      />
    </div>
  )
}

/**
 * The colour rail alone: "its own look" first, drawn as what it does, then
 * the ten tints. `MarkRails` draws it under the glyphs; a folder, which
 * keeps its glyph and takes only a colour, draws it on its own.
 * Each press is the change.
 */
export function TintRail({
  tint,
  ownTintIcon,
  ownTint,
  onTint,
  said: tintSaid,
  ownSaid,
  attrs: tintAttrs,
}: {
  tint: number | null
  ownTintIcon: IconName
  ownTint: string
  onTint: (tint: number | null) => void
  said: string
  ownSaid: string
  attrs?: Record<string, string> | undefined
}) {
  return (
    <div
      {...tintAttrs}
      role="radiogroup"
      aria-label={tintSaid}
      className="flex max-w-full min-w-0 flex-wrap items-center gap-1 p-1 bg-track"
      style={{ borderRadius: 'var(--r-panel)' }}
    >
      {[null, ...LIST_TINTS.map((_, i) => i)].map((i) => {
        const on = (tint ?? null) === i
        const said = i === null ? ownSaid : (TINT_SAID[LIST_TINTS[i]?.[0] ?? ''] ?? LIST_TINTS[i]?.[0] ?? '')
        return (
          <Fragment key={i ?? 'hashed'}>
            {i === 0 && <span aria-hidden className="mx-1 my-2 w-px self-stretch bg-line" />}
            <button
              type="button"
              role="radio"
              data-tint-pick={i ?? 'hashed'}
              aria-label={said}
              title={said}
              aria-checked={on}
              {...(on ? {} : { 'data-control': '' })}
              onClick={() => !on && onTint(i)}
              className="flex size-7 items-center justify-center"
              style={{
                borderRadius: 'var(--r-pill)',
                background: on ? 'var(--track-on)' : 'transparent',
                boxShadow: on ? 'var(--control-shadow)' : undefined,
              }}
            >
              {/* Its own look is drawn as what it does and not as a
                    colour: a swatch there would be a lie — it is not
                    orange, it is "whatever it would have been". */}
              {i === null ? (
                <Icon name={ownTintIcon} size={15} style={{ color: ownTint }} />
              ) : (
                <span className="size-4 rounded-full" style={{ background: `var(--tint-${i})`, opacity: on ? 1 : 0.7 }} />
              )}
            </button>
          </Fragment>
        )
      })}
    </div>
  )
}

/** A folder's own colour, where nobody has chosen one. */
export const FOLDER_TINT = '#ff9f0a'

/** What a folder's glyph is drawn in: its tint, or a folder's own. */
export const folderColor = (tint: number | null | undefined): string => (tint == null ? FOLDER_TINT : `var(--tint-${tint})`)

export const TINT_AT = new Map(LIST_TINTS.map(([name], i) => [name, i]))

/**
 * The mark, in the colour the list was given or in the one it works out.
 *
 * No colour is not the absence of one: it means the mark decides, which is
 * what it always did — a stage is the accent, an ending is grey. Given one,
 * the mark is that colour whatever it is: a list marked Not started in red
 * is red, because the person said so, and a rule that kept the grey for
 * endings would make the setting a lie half the time.
 */
export function Dot({ icon, color }: { icon: string | null; color?: string | null | undefined }) {
  const mark = MARKS[icon ?? 'open'] ?? MARKS.open!
  return <Icon name={mark.glyph} size={18} style={{ color: markColor(icon, color) }} />
}

/** The colour a list's mark is drawn in — what the timeline draws its bars
    in, so a bar and its band's mark are one colour. */
export function markColor(icon: string | null, color?: string | null | undefined): string {
  const mark = MARKS[icon ?? 'open'] ?? MARKS.open!
  return (color ? TINT.get(color) : undefined) ?? (mark.lit ? 'var(--accent)' : 'var(--n-6)')
}

/** A moment asked of a face, played again whenever `at` changes. */
export type FaceMoment = { name: Moment; at: number }

/**
 * One of the premade faces an agent can wear.
 * The art is a constant of this product, never anything a person typed, so
 * it is set as markup; `theme.css` (`.af`) says when its parts move, and
 * `faceLife.ts` turns it. Still by default: under a mouse it turns toward
 * it, which costs nothing until the mouse comes. `full` for the one face a
 * screen is about — it glances, hops while it works, dozes while it is
 * paused, and plays the `moment` it is given.
 */
/**
 * Copies a face's colours from its drawing in another glaze onto the one
 * on screen: the same elements in the same order, so each attribute that
 * differs is set where it is. `transform` is left alone — it is where the
 * face is turned to (`faceLife.ts`), not what colour it is.
 */
function repaint(live: Element, html: string) {
  const next = new DOMParser().parseFromString(html, 'image/svg+xml').documentElement
  const walk = (a: Element, b: Element) => {
    for (const { name, value } of b.attributes) if (name !== 'transform' && a.getAttribute(name) !== value) a.setAttribute(name, value)
    const n = Math.min(a.children.length, b.children.length)
    for (let i = 0; i < n; i++) walk(a.children[i]!, b.children[i]!)
  }
  walk(live, next)
}

export function AgentFaceMark({
  id,
  tint,
  size,
  live = false,
  full = false,
  mood: moodGiven,
  moment,
  title,
  at = 0,
  love = false,
}: {
  id: AgentFace
  /** A glaze of its own, or its default. */
  tint?: AgentTint | null | undefined
  size: number
  live?: boolean
  full?: boolean
  mood?: Mood | undefined
  moment?: FaceMoment | null | undefined
  title?: string
  /** Seconds into its loop it starts, so faces side by side are not in step. */
  at?: number
  /** Hearts for eyes, a moment — the stage's easter egg. */
  love?: boolean
}) {
  /* Its gradients under ids of its own, so twenty on a screen — or one in
     a hidden panel ahead of the rest — never paint each other. */
  const uid = useId()
  const svg = useMemo(() => agentFaceSvg(id, 'aria-hidden="true" focusable="false"', uid, tint), [id, uid, tint])
  /*
   * The markup React owns is drawn again for a new face, never for a new
   * glaze. A glaze is a repaint: every face is the same tree in every
   * glaze, so its colours are copied onto the drawing already there, in
   * place. Handing React the new string instead swapped the whole SVG,
   * and with it went the turn in progress, where it was looking, the
   * blink's place in its loop and the HDR glow's canvas — we saw
   * the face jump at every colour.
   */
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new glaze is painted onto this drawing, not drawn anew
  const drawing = useMemo(() => svg, [id, uid])
  const root = useRef<HTMLSpanElement>(null)
  /* What the drawing on screen is painted in, so a face that keeps its
     glaze — a thousand in a list — never parses anything. */
  const painted = useRef({ drawing, svg })
  useLayoutEffect(() => {
    const was = painted.current
    painted.current = { drawing, svg }
    if (was.drawing !== drawing || was.svg === svg) return
    const el = root.current?.firstElementChild
    if (el) repaint(el, svg)
  }, [drawing, svg])
  const life = useRef<ReturnType<typeof bringToLife> | null>(null)
  const mood = moodGiven ?? 'idle'
  const moodNow = useRef(mood)
  moodNow.current = mood
  /* A new drawing is new parts to move: what held the old ones lets go. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the drawing is what is brought to life, and it changes with `svg`
  useLayoutEffect(() => {
    const el = root.current
    if (!el || !full) return
    const l = bringToLife(el, true)
    l.mood(moodNow.current)
    life.current = l
    /* Brighter than white, where the display can show it — big faces only. */
    const unglow = size >= 96 ? hdrGlow(el) : () => {}
    return () => {
      unglow()
      l.stop()
      life.current = null
    }
  }, [drawing, full, size])
  useEffect(() => {
    life.current?.mood(mood)
  }, [mood])
  useEffect(() => {
    if (moment) life.current?.play(moment.name)
  }, [moment])
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new drawing has its eyes where the hearts go again
  useLayoutEffect(() => {
    const el = root.current
    if (!love || !el) return
    return heartEyes(el, id, tint)
  }, [love, drawing, id, tint])
  /* A still one is woken by the first mouse over it, and let go with it. */
  const wake = () => {
    if (full || life.current || !root.current) return
    life.current = bringToLife(root.current, false)
  }
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new drawing lets the old parts go
  useEffect(
    () => () => {
      if (!full) {
        life.current?.stop()
        life.current = null
      }
    },
    [drawing, full],
  )
  return (
    <span
      ref={root}
      data-agent-face={id}
      data-agent-tint={tint ?? undefined}
      data-live={live ? '' : undefined}
      data-full={full ? '' : undefined}
      data-small={size < 64 ? '' : undefined}
      data-love={love ? '' : undefined}
      role="img"
      aria-label={title}
      title={title}
      className="af"
      onPointerEnter={full ? undefined : wake}
      style={{ width: size, height: size, ['--af-at' as string]: `${-at}s` }}
      dangerouslySetInnerHTML={{ __html: drawing }}
    />
  )
}
