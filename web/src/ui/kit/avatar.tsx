import { agentAway, awaySince } from '../../data/agentWorking.js'
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { KIT as W } from '../../words/kit.js'
import { type PersonInWorkspace } from '@tracker/shared-schema'
import { agentFaceWorn } from '../../data/agentFaces.js'
import { useFace } from '../../data/faces.js'
import { AgentFaceMark } from './marks.jsx'
import type { Mood as FaceMood } from './faceLife.js'

/** Somebody, at the size a name needs when there is no picture of them. */
/** Here, away or busy — `docs/specs/presence.md`. */
export type Presence = 'here' | 'away' | 'busy'

/*
 * A face's picture, kept on screen while its link is renewed.
 *
 * A face is read through a link signed for the hour (`faced` on the
 * server), so the same picture comes back under a new address every hour,
 * and every start draws the last answer kept on this machine before the
 * server's arrives with the new one. Swapping the address straight away
 * fetches the bytes again and leaves an empty disc while they come: we saw their own face reload on every open. So a new link to the
 * same picture (the address without its signature) is loaded beside the
 * one on screen and takes its place only once it can be drawn. A
 * different picture is a different address and is shown at once.
 */
const FACES_KEPT = 'faces-on-screen'
/* Kept across starts too: the first answer of a new hour carries links the
   browser has never fetched, while last hour's are still in its cache (the
   bytes are served immutable for a year). A link whose signature ran out
   and is not in the cache fails, and the letter stands in until the new
   one is ready, which is no worse than before. */
const pictureOnScreen = new Map<string, string>(
  (() => {
    try {
      return Object.entries(JSON.parse(localStorage.getItem(FACES_KEPT) ?? '{}') as Record<string, string>)
    } catch {
      return []
    }
  })(),
)
function keepPicture(picture: string, url: string) {
  pictureOnScreen.set(picture, url)
  try {
    localStorage.setItem(FACES_KEPT, JSON.stringify(Object.fromEntries([...pictureOnScreen].slice(-200))))
  } catch {
    // A browser that keeps nothing reloads the picture, as it always did.
  }
}
const pictureOf = (url: string) => url.split('?')[0]!

function useSteadyPicture(url: string | null | undefined): string | null {
  const picture = url ? pictureOf(url) : null
  const [, redraw] = useState(0)
  const showing = picture ? pictureOnScreen.get(picture) : undefined
  if (url && picture && !showing) keepPicture(picture, url)
  useEffect(() => {
    if (!url || !picture) return
    const now = pictureOnScreen.get(picture)
    if (!now || now === url) return
    let gone = false
    const next = new Image()
    next.src = url
    next
      .decode()
      .then(() => {
        if (gone) return
        keepPicture(picture, url)
        redraw((n) => n + 1)
      })
      .catch(() => {
        /* The old link still draws; the next answer brings another new one. */
      })
    return () => {
      gone = true
    }
  }, [url, picture])
  if (!url || !picture) return null
  return pictureOnScreen.get(picture) ?? url
}

/*
 * A face put on the screen only once all of it is here and decoded.
 *
 * A face was an `<img>` from its first frame, on the argument that it is a
 * few hundred bytes. It is what somebody uploaded: our own is a
 * photograph of 1024 pixels a side, 1.7 MB of PNG, drawn at 24 in the top
 * bar — and on a first visit, the bytes not in this browser yet, it was
 * painted a band at a time as they came, top to bottom, for as long as
 * they took (ten seconds on a slow line). Now it is read and
 * decoded beside the page while its disc holds its place, and drawn once,
 * whole. A picture this page has decoded before is drawn at once, and one
 * the browser holds in memory is found in the layout effect, before the
 * paint — so a card landing on a board still has its face on the frame
 * it lands.
 */
const decodedFaces = new Set<string>()
function useWholePicture(src: string | null, onLost: () => void): boolean {
  const [, redraw] = useState(0)
  const lostNow = useRef(onLost)
  lostNow.current = onLost
  useLayoutEffect(() => {
    if (!src || decodedFaces.has(src)) return
    let gone = false
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    const done = () => {
      if (decodedFaces.size > 400) decodedFaces.clear()
      decodedFaces.add(src)
      if (!gone) redraw((n) => n + 1)
    }
    /* In this browser's memory already: drawn before the paint. */
    if (img.complete && img.naturalWidth > 0) done()
    else
      img
        .decode()
        .then(done)
        .catch(() => {
          if (!gone) lostNow.current()
        })
    return () => {
      gone = true
    }
  }, [src])
  return !!src && decodedFaces.has(src)
}

export function Avatar({
  name,
  id,
  url,
  size = 20,
  presence,
  on = 'var(--chrome)',
  live = false,
  full = false,
  mood,
}: {
  name: string
  /** What the tint is taken from, when the thing has an id of its own. */
  id?: string
  /** A picture somebody uploaded, or null for the letter. */
  url?: string | null | undefined
  size?: number
  /** Drawn on the corner where a person is a person, and nowhere else. */
  presence?: Presence | null | undefined
  /**
   * What is behind the mark, for the ring that separates the dot from it.
   *
   * The ring is the ground, not a colour of its own — a grey halo on a
   * white panel is a halo. The sidebar is where most of these are drawn, so
   * it is the default, and the two places on a panel say so.
   */
  on?: string
  /** The one face a screen is about: a premade face comes alive — `faceLife.ts`. */
  full?: boolean
  /** How it is, for a face that is alive: working, dozing, or neither. */
  mood?: FaceMood | undefined
  /** A premade face moves, slowly, while this is on. */
  live?: boolean
}) {
  /*
   * Two letters: the first and last names' initials, or the first two of a
   * single name — Bruno Costa is BC, Dev is DE.
   *
   * It was one, on the argument that two in a 20px circle is a smudge and
   * the tint tells people apart. With fifteen people the tints repeat and a
   * column of B, B and C names nobody; we asked for two, as Slack
   * and Linear draw them. The letters are set smaller to fit, with the
   * tracking taken in so the pair reads as one mark.
   */
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letter = (
    words.length > 1 ? (words[0]![0] ?? '') + (words[words.length - 1]![0] ?? '') : (words[0] ?? '?').slice(0, 2)
  ).toUpperCase()
  /* Dealt across the workspace so two people rarely share one —
     `data/faces.ts`. */
  const dealt = useFace(id ?? name)
  /*
   * A photograph, where there is one.
   *
   * `cover` rather than `contain`: the mark is a circle and a picture that
   * does not fill it leaves bars of ground inside the disc, which reads as a
   * broken image rather than a considered one. A picture that is wrong in a
   * circle is a picture to replace — there is no crop dialog and
   * `docs/specs/avatar.md` says why there is not.
   *
   * The letter stays the default rather than a fallback for a failed load.
   * It is what a person who has uploaded nothing has, and it is complete.
   */
  /*
   * And back to the letter if the picture does not arrive.
   *
   * The spec says the letter is the default rather than a fallback, and that
   * is right about somebody who never uploaded anything. It assumed the
   * bytes are always there, and they are not: the key lives in Postgres and
   * the file lives on a disk that a rebuilt environment wipes, so a row can
   * point at nothing. What that drew was the browser's broken-image glyph,
   * for ever, with no way back but uploading again.
   *
   * A letter is a complete answer and a broken frame is not, so a load that
   * fails falls back to the one that cannot.
   */
  const src = useSteadyPicture(url)
  const [lost, setLost] = useState(false)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new picture is a new chance to load, so what was lost is forgotten
  useEffect(() => setLost(false), [src])
  /* A premade face is drawn, not loaded: the same art the still at its
     address was made from, with the parts that move. */
  const preset = agentFaceWorn(url)
  const whole = useWholePicture(preset ? null : src, () => setLost(true))
  const shown = preset ? (
    <AgentFaceMark id={preset.id} tint={preset.tint} size={size} live={live} full={full} mood={mood} title={name} />
  ) : url && src && !lost && !whole ? (
    /* Its place, held while the picture comes: the bar does not move and
       nothing is drawn in pieces — `useWholePicture`. */
    <span
      data-face-coming
      className="inline-block shrink-0 bg-sunken"
      style={{ width: size, height: size, borderRadius: '50%' }}
      title={name}
    />
  ) : url && src && !lost ? (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      draggable={false}
      /*
       * Decoded before it is painted, not after.
       *
       * A card landing on a board is new in its column and held hidden
       * while its copy flies home (`BoardCard`, `landing`); it is shown on
       * the frame the copy goes, and its face has to be there on that
       * frame. Chrome may decode an image it has not painted yet off the
       * main thread, during an animation especially, and draw the frame
       * without it. Only a face already in, and decoded, is put here
       * (`useWholePicture`), so decoding it at once costs nothing, and the
       * first frame is a whole one.
       */
      decoding="sync"
      onError={() => setLost(true)}
      className="inline-block shrink-0 object-cover"
      style={{ width: size, height: size, borderRadius: '50%' }}
    />
  ) : null
  const face = shown ?? (
    <span
      className="inline-flex shrink-0 items-center justify-center font-semibold"
      style={{
        width: size,
        height: size,
        /*
         * A disc, where a project's mark is a rounded square.
         *
         * They were the same shape on the argument that a person and a
         * project are the same object at a glance — a small coloured mark
         * with something in it. They are not: one is a who and the other a
         * what, and in a column that holds both, the shape is the fastest
         * thing to read. The sidebar lists projects and rooms together and
         * the chat rows carry a person beside a project; a circle says
         * which is which before the name is read.
         *
         * The two vocabularies are the point, not an accident — it is the
         * same distinction every other product makes with the same two
         * shapes, which is a reason to keep it rather than to avoid it.
         */
        borderRadius: '50%',
        /*
         * Smaller than the square it sits in, and heavier to pay for it.
         *
         * It was seven tenths, which is a letter wearing the mark rather
         * than sitting in one: at 24px the D touched both edges and the
         * tint — the thing that actually tells two people apart — was
         * reduced to a rim. Then just under a half, which was measured
         * against a circle, where the widest line through the mark is also
         * its edge.
         *
         * This is a rounded square now. Its corners hold the letter's own
         * corners, so the same proportion reads as a letter adrift in a
         * tile with room on every side — and at 16px, which is most of the
         * ones on a screen, the glyph lands at 7px and stops being a
         * letter at all. Fourteen twenty-fifths puts the cap height back
         * against the sides without touching them.
         *
         * Rounded, because a stem drawn across two pixels reads as grey
         * rather than as white.
         */
        fontSize: Math.round(size * (letter.length > 1 ? 0.42 : 0.56)),
        letterSpacing: letter.length > 1 ? '-0.02em' : undefined,
        lineHeight: `${size}px`,
        /* The face's own ground, not the tint: a letter has to read on it,
           and white does not read on most of the tints — 1.4:1 on the
           yellow. Each one is taken down only as far as white needs, so the
           hue is the tint's and the letter is legible on all ten. The tints
           themselves are untouched, because a label dot and a project's
           mark carry no text and nothing was wrong with them. `theme.css`. */
        background: `var(--face-${dealt})`,
        color: '#ffffff',
      }}
      title={name}
    >
      {letter}
    </span>
  )
  if (!presence) return face
  /*
   * The dot sits on the corner of the mark, in a ring of whatever is behind
   * it — a green dot on a green tile is nothing, and a dot with no ring on a
   * list that scrolls over a panel edge is a smudge.
   *
   * Away is a ring and not a disc, because absence is not a thing: the eye
   * reads filled as present and hollow as not, before it has read any
   * colour, which is also how it reads for somebody who cannot tell the
   * green from the grey.
   */
  /* Smaller on a disc than it was on a square. The square's corner is far
     from the letter and a third of the width sat in empty tint; a circle
     curves that corner back in, so the same dot crossed the glyph. */
  const dot = Math.max(6, Math.round(size * 0.3))
  /*
   * Away is a ring on the ground, not a hole in it.
   *
   * Left transparent, the middle of the ring showed whatever was behind —
   * the avatar's own tint at the corner — so it read as a bite taken out of
   * the mark rather than as a mark of its own. Filled with the ground, it is
   * a ring sitting on the surface, which is what hollow is supposed to say:
   * a place where somebody is not.
   */
  const paint = presence === 'here' ? 'var(--tint-3)' : presence === 'busy' ? 'var(--tint-0)' : on
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {face}
      <span
        data-presence={presence}
        aria-label={presence === 'here' ? W.active : presence === 'busy' ? W.doNotDisturb : W.away}
        title={presence === 'here' ? W.active : presence === 'busy' ? W.doNotDisturb : W.away}
        className="absolute flex items-center justify-center"
        style={{
          /*
           * On the disc's edge, at the point where the edge actually is.
           *
           * At -1 the dot sat where a rounded square's corner used to be,
           * which on a circle is outside the shape — it floated off the
           * mark with a gap behind it. The circle's lower-right lies on the
           * 45° diagonal, inset from each side by half the radius times
           * (1 - 1/√2), so the dot's own centre lands on the curve.
           */
          /* And pushed out past the edge by most of itself, so it sits on
             the rim rather than on the letters: centred on the curve, the
             dot's inner half lay over the second initial. */
          right: Math.round(size * 0.5 * (1 - Math.SQRT1_2)) - Math.round(dot * 0.75),
          bottom: Math.round(size * 0.5 * (1 - Math.SQRT1_2)) - Math.round(dot * 0.75),
          width: dot,
          height: dot,
          borderRadius: dot,
          background: paint,
          border: presence === 'away' ? '2px solid var(--ink-2)' : 'none',
          boxShadow: `0 0 0 2px ${on}`,
        }}
      >
        {/* The bar across the red one, so Do not disturb is not the same
            picture as Here in a different colour. */}
        {presence === 'busy' && <span style={{ width: Math.round(dot * 0.52), height: 1.5, borderRadius: 1, background: '#fff' }} />}
      </span>
    </span>
  )
}

/**
 * An agent, said as one — and away, when it is: an agent on somebody's
 * machine answers when the machine is on.
 */
export function agentLabel(p: PersonInWorkspace): string {
  const away = agentAway(p)
  return away === null ? W.agent : away === 0 ? W.agentNotYet : W.agentAwaySince(awaySince(away))
}

/**
 * An agent the reader may not give work to, in an @ menu: its name can be
 * written, and it will not be told. Said
 * at the end of its row, with whose agent it is on the pointer, so the row
 * keeps its height.
 */
export function NotTold({
  p,
}: {
  p: {
    agent?: boolean | undefined
    may_give_work?: boolean | undefined
    connected_by_name?: string | null | undefined
    chosen_others?: number | undefined
  }
}) {
  /* Only an agent carries `may_give_work`; a room's people say no `agent`. */
  if (p.may_give_work !== false) return null
  return (
    <span
      data-mention-not-told
      title={p.connected_by_name ? W.takesOnlyFrom(p.connected_by_name, p.chosen_others ?? 0) : undefined}
      className="ml-auto shrink-0 text-xs text-ink-3"
    >
      {W.notTold}
    </span>
  )
}
