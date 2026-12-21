import { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { MORE, BAR } from '../../data/words.js'
import { Icon } from '../glyphs.jsx'
import { usePhone } from './layout.jsx'
import { Button } from './controls.jsx'

/* ---------------------------------------------------------------- dialog */

/**
 * What a modal window stands on: the work dimmed, and a little out of focus.
 *
 * Its own layer, under the panel rather than around it. A `backdrop-filter`
 * makes a new backdrop root, and anything glass inside one — a picker's
 * menu, opened from the window — has nothing left to sample but the layer
 * already filtered. WebKit draws that as no blur at all, and every iPhone
 * is WebKit. As a sibling the blur is behind the window and not around it,
 * so what floats over the window is still over the window.
 */
export function Scrim({ onPress }: { onPress: () => void }) {
  return (
    <div
      aria-hidden
      data-scrim
      className="absolute inset-0 bg-dialog-scrim"
      style={{
        backdropFilter: 'blur(var(--scrim-blur))',
        WebkitBackdropFilter: 'blur(var(--scrim-blur))',
      }}
      onPointerDown={onPress}
    />
  )
}

/**
 * A modal task: one thing to answer, and the rest of the screen pushed back.
 *
 * Glass, because the glass spec names modals among the places it goes,
 * and the same material as the palette because they are the same object seen
 * at two sizes — a panel that floats over the work and takes the keyboard.
 *
 * Escape is bound on the window rather than on the panel. Bound to the panel
 * it only works while something inside it has focus, which is most of the
 * time and not all of it, and a close that works most of the time is one
 * people stop trusting.
 */
/**
 * What goes in a Dialog, said apart from the window — so one window can
 * hold two of them behind tabs (the plus)
 * and each can still stand in a window of its own.
 */
export type Framed = {
  title: string
  testId: string
  body: React.ReactNode
  footer: React.ReactNode
  /** What the window's stage shows beside it — `Dialog`'s `stage`. */
  stage?: React.ReactNode
}

export function Dialog({
  title,
  onClose,
  children,
  footer,
  testId,
  size = 'small',
  head,
  sheet = false,
  stage,
  onWork = false,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
  /** Its actions at the foot; none, and the window has no foot — one that
      only shows something, shut by its ×, Escape or the scrim. */
  footer?: React.ReactNode
  testId?: string
  /**
   * Large is a window somebody writes in — a task, made in the shape it is
   * read in. Its height is fixed from the first
   * frame, the body scrolling inside it, so nothing it holds can grow it.
   */
  size?: 'small' | 'large'
  /** What stands where the title does — the place the thing will live. */
  head?: React.ReactNode
  /**
   * On a phone, a sheet the height of the screen rather than a box over it,
   * with Cancel and the footer's actions across its top — the iPhone app's
   * new-task sheet.
   */
  sheet?: boolean
  /**
   * A stage over the form: the thing being made, large and alive, in a
   * band across the window's top while the form is filled in under it.
   * The window is centred and its height fixed
   * from the first frame, so nothing the stage or a step holds can move its
   * edge; on a phone the band is a strip.
   */
  stage?: React.ReactNode
  /**
   * A window that shows a task rather than asks for one: on the ground an
   * open task is on inside the app — the work's sheet, `--chrome` — so a
   * card opened on a shared board reads as the same task does inside.
   */
  onWork?: boolean
}) {
  /* Shut the way it opened — `[data-leaving]` in the theme — and then gone.
     Without motion to wait for, at once. */
  const [leaving, setLeaving] = useState(false)
  const leave = useCallback(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return onClose()
    setLeaving(true)
    setTimeout(onClose, 160)
  }, [onClose])
  useEffect(() => {
    /*
     * A menu open inside it is what the key is shutting — a picker's, or
     * the editor's blocks. Both heard the same press, and the window went
     * with the menu.
     *
     * Looked at on the way down, before anything has answered: by the time
     * the press reaches the window the menu has shut and React has already
     * taken it off the page. And looked at on the page rather than asked of
     * `defaultPrevented`, because the editor takes every Escape for itself —
     * ProseMirror's own keymap selects the block around the caret.
     */
    let menu = false
    const before = (e: KeyboardEvent) => {
      if (e.key === 'Escape') menu = Boolean(document.querySelector('[data-over], [data-testid="block-list"], [data-mention-list]'))
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || menu) return
      leave()
    }
    window.addEventListener('keydown', before, true)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', before, true)
      window.removeEventListener('keydown', key)
    }
  }, [leave])
  const large = size === 'large'
  const phone = usePhone()
  /*
   * How much room the head's tabs take: as much as we asked for
   * where it fits — a word with room either side, the pair set in from the
   * track — and less, a step at a time, for a language whose words need
   * it. Centred first: the roomiest step that fits between the close's
   * room on both sides; only when none does, the roomiest that fits left
   * of the close alone, so nothing goes under it. Measured before paint,
   * so nobody sees a step that did not fit.
   */
  const headRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = headRef.current
    const seg = el?.querySelector<HTMLElement>('[data-fluid]')
    if (!el || !seg) return
    const LEVELS = ['roomy', 'tight', 'tighter']
    const fits = (room: number) =>
      LEVELS.find((level) => {
        el.dataset.fit = level
        return seg.offsetWidth <= el.clientWidth - room
      })
    const fit = () => {
      if (!fits(88) && !fits(48)) el.dataset.fit = 'tighter'
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    watch.observe(seg)
    return () => watch.disconnect()
  })
  if (sheet && large && phone) {
    return createPortal(
      <div
        data-leaving={leaving || undefined}
        className="fixed inset-0 z-50 flex items-start justify-center"
        style={{ paddingTop: 'calc(var(--above) + 8px)' }}
      >
        <Scrim onPress={leave} />
        {/*
          The height of what can be seen, which a keyboard takes its share
          of (`--app-h`), from just under the top of the screen down to the
          keys. Cornered at the top only: its foot stands on the keyboard or
          the edge of the screen, and a rounded corner there draws a card
          floating on nothing.
        */}
        <div
          data-dialog-panel
          data-sheet
          className="relative flex w-full flex-col overflow-hidden bg-chrome"
          style={{
            height: 'calc(var(--app-h) - var(--above) - 8px)',
            borderRadius: '16px 16px 0 0',
            boxShadow: 'var(--dialog-shadow), 0 0 0 1px var(--dialog-edge)',
          }}
        >
          <div role="dialog" aria-modal="true" aria-label={title} data-testid={testId} className="flex min-h-0 flex-1 flex-col">
            {/* Cancel and the actions at the top, where they are above the
                keys whatever the keys cover. No inset on the left: Cancel is
                a quiet button, so its word is what is seen, and its padding
                puts that word on the edge everything under it starts from. */}
            <div data-sheet-bar className="flex shrink-0 items-center gap-2 pt-3 pr-4 pb-2">
              <Button data-testid="dialog-close" onClick={leave}>
                {MORE.cancel}
              </Button>
              {footer}
            </div>
            {head && <div className="flex shrink-0 items-center gap-2 px-4 pt-1 pb-2 text-sm">{head}</div>}
            {children}
            {/* The room the writing dock takes over the foot while the
                words are being written in — `--dock-h` — and the home
                indicator's with the keys down. The sheet keeps its height;
                only what scrolls in it ends sooner. */}
            <div data-sheet-foot aria-hidden className="shrink-0" />
          </div>
        </div>
      </div>,
      document.body,
    )
  }

  if (stage !== undefined) {
    /* One column, in the middle of what can be seen: the stage a band
       across its top, with the window's title and its close in that band,
       and the step under it. Its height is fixed from the first frame, so
       neither the stage nor a step can move an edge. On a phone it hangs
       from the top instead (`[data-staged-room]` in the theme): the keys
       coming up shorten it from below, and a centred window would jump. */
    return createPortal(
      <div data-leaving={leaving || undefined} className="fixed inset-0 z-50">
        <Scrim onPress={leave} />
        <div data-staged-room className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
          {/* Solid, as every window somebody fills in is. */}
          <div
            data-dialog-panel
            data-staged
            className="pointer-events-auto relative flex w-[min(440px,calc(100vw-16px))] overflow-hidden bg-[var(--staged-ground)]"
            style={{
              borderRadius: 16,
              boxShadow: 'var(--dialog-shadow), 0 0 0 1px var(--dialog-edge)',
              height: 'var(--staged-h)',
            }}
          >
            <div role="dialog" aria-modal="true" aria-label={title} data-testid={testId} className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div data-stage-pane className="relative flex shrink-0 flex-col bg-[var(--staged-group)]">
                {/* The tabs, or the title, in the middle of the band's top,
                    on the stage's axis; the close on the right, out of it.
                    The close's room is kept on both sides while the middle
                    has room for it, and only on its own side when a long
                    language needs the rest: the side columns share what is
                    left, the close's never less than its width. */}
                <div
                  ref={headRef}
                  data-stage-head
                  className="relative grid h-12 shrink-0 grid-cols-[minmax(4px,1fr)_minmax(0,auto)_minmax(44px,1fr)] items-center text-sm"
                >
                  <div className="col-start-2 flex min-w-0 justify-center">
                    {head ?? (
                      <span className="truncate text-ink-2" style={{ letterSpacing: 'var(--track-body)' }}>
                        {title}
                      </span>
                    )}
                  </div>
                  <button
                    data-control
                    data-testid="dialog-close"
                    aria-label={BAR.close}
                    onClick={leave}
                    className="absolute top-2 right-2 flex size-8 items-center justify-center text-ink-3"
                    style={{ borderRadius: 'var(--r-row)' }}
                  >
                    <Icon name="plus" size={14} style={{ transform: 'rotate(45deg)' }} />
                  </button>
                </div>
                <div data-stage-band className="relative flex h-35 items-start overflow-hidden sm:h-51">
                  {stage}
                </div>
              </div>
              <div
                data-staged-body
                className="min-h-0 flex-1 overflow-y-auto"
                style={{ scrollbarGutter: 'stable' }}
                /* On a phone, the field the keys came up for is brought into
                   view inside the step, once the stage has given up its
                   room and the window has shrunk to what can be seen. */
                onFocus={(e) => {
                  const el = e.target as HTMLElement
                  if (!matchMedia('(max-width: 639px)').matches || !el.matches('input, textarea, [contenteditable]')) return
                  setTimeout(() => el.scrollIntoView({ block: 'nearest' }), 320)
                }}
              >
                {children}
              </div>
              <div className="flex shrink-0 items-center gap-2 px-4 py-3" style={{ borderTop: '1px solid var(--line)' }}>
                {footer}
              </div>
            </div>
          </div>
        </div>
      </div>,
      document.body,
    )
  }

  return createPortal(
    <div
      data-leaving={leaving || undefined}
      className={`fixed inset-0 z-50 flex items-start justify-center ${large ? 'pt-[var(--dialog-top)]' : 'pt-[14vh]'}`}
    >
      <Scrim onPress={leave} />
      {/* Solid, not glass. Making a task, a project or a conversation is
          a form somebody fills in, and the page swimming through it behind
          the fields was something to read past rather than a sense of
          place — we asked for it gone. The scrim still dims what
          is behind; the panel is opaque. */}
      <div
        data-dialog-panel
        className={`relative flex flex-col overflow-hidden ${large ? 'w-[min(800px,94vw)]' : 'w-[min(600px,94vw)]'} bg-surface`}
        style={{
          borderRadius: 16,
          boxShadow: 'var(--dialog-shadow), 0 0 0 1px var(--dialog-edge)',
          /* The ground the open task is on — the work's sheet — since this
             is that screen before it exists. */
          /*
           * Never taller than what can be seen: `--app-h`, which a phone's
           * keyboard takes its share of, and not `dvh`, which it does not.
           * At 88dvh a task being written on a phone ran on behind the
           * keys, its body had nothing left to scroll, and a finger trying
           * to reach the words below moved the page instead — which is
           * held at its top while the keyboard is up, so it shook back.
           * With the keys up a large window also ends clear of
           * the writing dock on them, `--keys-dock`.
           */
          ...(large
            ? {
                height: 'min(720px, 88dvh, calc(var(--app-h) - var(--dialog-top) - 8px - var(--keys-dock)))',
                background: 'var(--chrome)',
              }
            : /* Never taller than the screen below where it opens: what is
                 in it scrolls, and the footer's buttons stay in reach. A
                 window inviting people onto forty projects stood with its
                 Send under the fold. */
              {
                maxHeight: 'min(calc(100dvh - 14vh - 16px), calc(var(--app-h) - 14vh - 16px))',
                ...(onWork ? { background: 'var(--chrome)' } : {}),
              }),
        }}
      >
        <div role="dialog" aria-modal="true" aria-label={title} data-testid={testId} className="flex min-h-0 flex-1 flex-col">
          <div className={`flex items-center gap-2 px-4 pt-4 text-sm ${large ? 'pb-2' : 'pb-1'}`}>
            {head ?? (
              <span className="text-ink-2" style={{ letterSpacing: 'var(--track-body)' }}>
                {title}
              </span>
            )}
            <button
              data-control
              data-testid="dialog-close"
              aria-label={BAR.close}
              onClick={leave}
              className="ml-auto flex size-6 items-center justify-center text-ink-3"
              style={{ borderRadius: 'var(--r-row)' }}
            >
              <Icon name="plus" size={14} style={{ transform: 'rotate(45deg)' }} />
            </button>
          </div>
          {large ? children : <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>}
          {footer !== undefined && (
            <div className="flex shrink-0 items-center gap-2 px-4 py-3" style={{ borderTop: '1px solid var(--line)' }}>
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
