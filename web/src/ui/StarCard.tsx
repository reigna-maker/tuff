import { useState } from 'react'
import { edition } from '../edition.jsx'
import { REPO, starAsked, starDue } from '../data/star.js'
import { Icon } from './glyphs.jsx'
import { quietLook } from './kit.jsx'
import { STAR as W } from '../words/star.js'

/**
 * The sidebar's one ask for a star on GitHub, on a server of one's own.
 *
 * Decided as the column is first drawn, from what this browser stored, so
 * it is in the first frame and never arrives under somebody reading. It
 * stands below the column's list rather than in it, so nothing in the list
 * moves when it is there or when it goes. The cross and the button both put
 * it away for good on this browser. Never on the service (`edition.star`).
 */
export function StarCard({ shut }: { shut: boolean }) {
  /* Asked whether shut or not, so the week starts the first time the app is
     drawn here, whatever the column looks like. */
  const [due, setDue] = useState(() => edition.star && starDue())
  const [leaving, setLeaving] = useState(false)

  if (!due || shut) return null

  const away = () => {
    starAsked()
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) return setDue(false)
    setLeaving(true)
    setTimeout(() => setDue(false), 200)
  }

  return (
    <section
      data-testid="star-card"
      aria-label={W.star}
      className="shrink-0 px-2 pb-2 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
      style={leaving ? { opacity: 0, transform: 'translateY(8px)', pointerEvents: 'none' } : undefined}
    >
      <div
        className="relative flex flex-col items-start gap-2 rounded-xl p-3 bg-surface"
        style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}
      >
        {/* Room for the cross on the first line only, so the second runs
            the card's full width and the sentence fits in two. */}
        <p className="text-sm leading-[1.4] text-pretty text-ink-2">
          <span aria-hidden className="float-right h-4 w-6" />
          {W.said}
        </p>
        <a
          data-control
          data-testid="star-card-star"
          href={REPO}
          target="_blank"
          rel="noreferrer noopener"
          onClick={away}
          className="inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-medium transition-transform active:scale-[0.97]"
          style={quietLook}
        >
          <Icon name="github" size={16} />
          {W.star}
        </a>
        <button
          type="button"
          data-testid="star-card-close"
          aria-label={W.close}
          title={W.close}
          onClick={away}
          className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full text-ink-3 hover:text-ink"
        >
          <Icon name="close" size={12} />
        </button>
      </div>
    </section>
  )
}
