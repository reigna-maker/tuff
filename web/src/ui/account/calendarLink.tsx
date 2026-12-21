import { useEffect, useState } from 'react'
import type { CalendarFeed, CalendarFeedMade } from '@tracker/shared-schema'
import { api } from '../../data/api.js'
import { CALENDAR_FEED, ahead, know, known } from '../../data/ahead.js'
import { dayMonth, relative } from '../../data/words.js'
import { CALENDAR_FEED as W } from '../../words/calendarFeed.js'
import { Button, Hairline, Panel, SectionHead, quietLook } from '../kit.jsx'
import { Line } from './line.jsx'

/**
 * Settings › Calendar.
 *
 * One line: your calendar link in this workspace, off or on. Made, it is
 * shown once in the sunken box, with Copy and the same address as
 * `webcal://` for the device's own calendar; only its hash is kept, so a
 * later visit says when it was made and when a calendar last read it, and
 * offers a new one or turning it off.
 */
export function CalendarLink() {
  const [state, setState] = useState<CalendarFeed | null>(() => known<CalendarFeed>(CALENDAR_FEED))
  const [fresh, setFresh] = useState<(CalendarFeedMade & { replaced: boolean }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    void ahead<CalendarFeed>(CALENDAR_FEED)
      .then(setState)
      .catch(() => {})
  }, [])

  async function make() {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      const made = await api<CalendarFeedMade>(CALENDAR_FEED, { method: 'POST' })
      setFresh({ ...made, replaced: Boolean(state?.feed) })
      setState(know<CalendarFeed>(CALENDAR_FEED, { feed: { created_at: made.created_at, last_read_at: null } }))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  async function turnOff() {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      await api(CALENDAR_FEED, { method: 'DELETE' })
      setFresh(null)
      setState(know<CalendarFeed>(CALENDAR_FEED, { feed: null }))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  /* Drawn whole or not at all: the section waits for this read. */
  if (!state) return null
  const feed = state.feed

  return (
    <section className="mt-9 flex flex-col gap-3" data-testid="calendar-link">
      <SectionHead>{W.head}</SectionHead>
      <Panel>
        <Line
          label={W.head}
          hint={
            feed ? (
              <span data-testid="calendar-link-on">
                {W.onSince(dayMonth(new Date(feed.created_at), true))} ·{' '}
                {feed.last_read_at ? W.lastRead(since(feed.last_read_at)) : W.notReadYet}
              </span>
            ) : (
              W.about
            )
          }
        >
          {feed ? (
            <>
              <Button data-testid="calendar-link-new" disabled={busy} onClick={() => void make()}>
                {W.newLink}
              </Button>
              <button
                type="button"
                data-testid="calendar-link-off"
                disabled={busy}
                onClick={() => void turnOff()}
                className="inline-flex h-8 items-center rounded-full px-4 text-sm font-medium text-ink-3"
              >
                {W.turnOff}
              </button>
            </>
          ) : (
            <Button tone="primary" data-testid="calendar-link-get" disabled={busy} onClick={() => void make()}>
              {W.get}
            </Button>
          )}
        </Line>
        {fresh && feed && (
          <>
            <Hairline inset={16} />
            <div className="flex flex-col gap-3 px-4 py-3">
              {/* Something shown once. */}
              <div data-testid="calendar-link-fresh" className="flex flex-col gap-2 rounded-[var(--r-row)] p-3 text-sm bg-sunken">
                <span className="text-ink-3">
                  {W.copyItNow}
                  {fresh.replaced ? ` ${W.oldStopped}` : ''}
                </span>
                <code data-testid="calendar-link-url" className="block break-all select-all text-ink">
                  {fresh.url}
                </code>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton text={fresh.url} />
                <a
                  data-testid="calendar-link-open"
                  href={fresh.webcal}
                  className="inline-flex h-8 items-center rounded-full px-4 text-sm font-medium"
                  style={quietLook}
                >
                  {W.openInApp}
                </a>
              </div>
              <div className="flex flex-col gap-1 text-sm text-ink-3">
                <span>{W.anyone}</span>
                <span>{W.googleHow}</span>
                <span>{W.appleHow}</span>
                <span>{W.unreadStops}</span>
              </div>
            </div>
          </>
        )}
      </Panel>
      {failed && (
        <p data-testid="calendar-link-failed" className="px-1 text-sm text-danger">
          {W.failed}
        </p>
      )}
    </section>
  )
}

/** Said on the document when the link goes by something other than its own screens. */
const ENDED = 'calendar-link-ended'

/**
 * The link is gone with the other devices' sessions (`DELETE /sessions`):
 * the cache and whatever shows the link are told at once.
 */
export function calendarLinkEnded(): void {
  know<CalendarFeed>(CALENDAR_FEED, { feed: null })
  document.dispatchEvent(new Event(ENDED))
}

/**
 * The link in Settings › Security, beside the devices signed in — shown only
 * while there is one, so whoever checks their account after a break-in sees
 * that something reads their work by a secret, and can turn it off there.
 */
export function CalendarLinkInSecurity({ onOpen }: { onOpen: () => void }) {
  const [state, setState] = useState<CalendarFeed | null>(() => known<CalendarFeed>(CALENDAR_FEED))
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    void ahead<CalendarFeed>(CALENDAR_FEED)
      .then(setState)
      .catch(() => {})
    const ended = () => setState({ feed: null })
    document.addEventListener(ENDED, ended)
    return () => document.removeEventListener(ENDED, ended)
  }, [])

  const feed = state?.feed
  if (!feed) return null

  async function turnOff() {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      await api(CALENDAR_FEED, { method: 'DELETE' })
      setState(know<CalendarFeed>(CALENDAR_FEED, { feed: null }))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-9 flex flex-col gap-3" data-testid="calendar-link-security">
      <SectionHead>{W.head}</SectionHead>
      <Panel>
        <Line
          label={W.securityOn}
          hint={`${W.onSince(dayMonth(new Date(feed.created_at), true))} · ${feed.last_read_at ? W.lastRead(since(feed.last_read_at)) : W.notReadYet}`}
        >
          <Button data-testid="calendar-link-security-open" onClick={onOpen}>
            {W.openSettings}
          </Button>
          <button
            type="button"
            data-testid="calendar-link-security-off"
            disabled={busy}
            onClick={() => void turnOff()}
            className="inline-flex h-8 items-center rounded-full px-4 text-sm font-medium text-ink-3"
          >
            {W.turnOff}
          </button>
        </Line>
      </Panel>
      {failed && <p className="px-1 text-sm text-danger">{W.failed}</p>}
    </section>
  )
}

/**
 * Copy, then Copied — the two words stacked in one cell, so the button is
 * as wide as the longer of them in every language and does not change size
 * when it is pressed.
 */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new link is a new copy to make, so the tick goes
  useEffect(() => setCopied(false), [text])
  return (
    <Button
      data-testid="calendar-link-copy"
      onClick={() => {
        void navigator.clipboard
          .writeText(text)
          .then(() => setCopied(true))
          .catch(() => {})
      }}
    >
      <span className="grid">
        <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>{W.copy}</span>
        <span className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`} aria-hidden={!copied}>
          {W.copied}
        </span>
      </span>
    </Button>
  )
}

/** How long ago, as the people list says it. */
function since(at: string): string {
  const s = (Date.now() - new Date(at).getTime()) / 1000
  if (s < 3600) return relative(-Math.max(1, Math.round(s / 60)), 'minute')
  if (s < 86_400) return relative(-Math.round(s / 3600), 'hour')
  return relative(-Math.round(s / 86_400), 'day')
}
