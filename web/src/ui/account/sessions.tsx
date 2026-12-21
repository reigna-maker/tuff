import { useState, useCallback, useEffect, useRef } from 'react'
import { onHost } from '../../data/host.js'
import { edition } from '../../edition.jsx'
import { dayMonth, HEADS, MORE, SAYS } from '../../data/words.js'
import { ACCOUNT as W } from '../../words/account.jsx'
import { api } from '../../data/api.js'
import { remember, recall } from '../../data/memory.js'
import { known, ahead, CALENDAR_FEED as FEED } from '../../data/ahead.js'
import { calendarLinkEnded } from './calendarLink.jsx'
import { SectionHead, quietLook, Empty, Panel, Hairline, RowActions, Button } from '../kit.jsx'
import { pushState, type PushState, type Drew, installed, pushOff, pushOn, pushProbe, badge } from '../../data/push.js'
import { Line } from './line.jsx'
import { CALENDAR_FEED as CAL } from '../../words/calendarFeed.js'

/*
 * Every zone the browser knows, each with its offset now — "Europe/Paris ·
 * GMT+1" — worked out once, on the first open of the list. The one the
 * account holds is kept even if this browser does not know it, so the
 * list never shows something other than what is saved.
 */
let ZONES: { id: string; label: string }[] | null = null

export function zones(current: string | null | undefined): { id: string; label: string }[] {
  if (!ZONES) {
    let ids: string[] = []
    try {
      ids = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
    } catch {
      ids = []
    }
    if (!ids.includes('UTC')) ids = ['UTC', ...ids]
    const now = new Date()
    ZONES = ids.map((id) => {
      let offset = ''
      try {
        offset =
          new Intl.DateTimeFormat('en-US', { timeZone: id, timeZoneName: 'shortOffset' })
            .formatToParts(now)
            .find((p) => p.type === 'timeZoneName')?.value ?? ''
      } catch {
        offset = ''
      }
      return { id, label: `${id.replaceAll('_', ' ')}${offset ? ` · ${offset}` : ''}` }
    })
  }
  return current && !ZONES.some((z) => z.id === current) ? [{ id: current, label: current }, ...ZONES] : ZONES
}

type Session = {
  id: string
  user_agent: string | null
  ip: string | null
  created_at: string
  last_used_at: string | null
  /** The device asking. */
  current?: boolean
  /** Its sign-in was told to the other devices as new, in the last week — `docs/specs/new-sign-in.md`. */
  new_sign_in?: boolean
}

/* A sign-in told as new and not this device: drawn first, marked, its Sign
   out always shown — `docs/specs/new-sign-in.md`. */
const flagged = (s: Session) => Boolean(s.new_sign_in && !s.current)
/* New sign-ins first, then this device, then the rest newest first, as they came. */
const ordered = (got: Session[]) => [
  ...got.filter(flagged),
  ...got.filter((s) => s.current),
  ...got.filter((s) => !s.current && !flagged(s)),
]

/*
 * Asked by "This wasn't me" — the banner's, or a note's — before Account
 * opens: the list brings itself into view once, with the new sign-in first.
 * Held for the one opening, not in the address: it changes nothing but
 * where the screen is scrolled.
 */
let lookAt = false
export function lookAtNewSignIns(): void {
  lookAt = true
}

/**
 * A device, said as a person would: "Safari on iPhone", not the browser's
 * own two hundred characters of history.
 */
export function deviceOf(ua: string | null): string {
  if (!ua) return W.unknownDevice
  if (/^curl\//i.test(ua)) return 'curl'
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\/|FxiOS/.test(ua)
        ? 'Firefox'
        : /Chrome\/|CriOS/.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : null
  const system = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'Mac'
          : /Windows/.test(ua)
            ? 'Windows'
            : /Linux/.test(ua)
              ? 'Linux'
              : null
  if (browser && system) return W.browserOn(browser, system)
  /* Whatever the browser wrote, at most its first word, and short. */
  const first = ua.split(/[\s/]/)[0] ?? ''
  return browser ?? system ?? (/^[A-Za-z0-9._-]{1,24}$/.test(first) ? first : W.unknownDevice)
}

/** "Active today", "yesterday", "3 days ago", then the date. */
function lastSeen(at: string): string {
  const days = Math.floor((Date.now() - new Date(at).getTime()) / 86_400_000)
  if (days <= 0) return W.activeToday
  if (days === 1) return W.activeYesterday
  if (days < 7) return W.activeDaysAgo(days)
  return W.activeOn(dayMonth(new Date(at)))
}

/**
 * Where this account is signed in.
 *
 * One line a device, this one first and said so, each with when it was last
 * used and from where; any other signed out from its line, or all of them at
 * once. It showed one line a sign-in, and a sign-in was every switch of
 * workspace and every refresh that lost its device's name: two devices read
 * as fifteen, most of them "Unknown device".
 */
export function Sessions() {
  const [rows, setRows] = useState<Session[] | null>(() => {
    const got = known<{ sessions: Session[] }>('/sessions')?.sessions
    return got ? ordered(got) : null
  })
  const section = useRef<HTMLElement>(null)
  const [busy, setBusy] = useState(false)
  /*
   * The last read asked is the one drawn, and a read after an ending is
   * asked anew (`again`).
   *
   * The screen opens on the last answer while the door's read is still on
   * its way, so a line could be ended before that read came back. The read
   * after the ending joined it, and it answered with the line still in: the
   * line came back and stayed, on a slow server every time.
   */
  const asked = useRef(0)
  /* The calendar links signing the others out would end, in every workspace. */
  const [links, setLinks] = useState(() => known<{ calendar_links?: number }>('/sessions')?.calendar_links ?? 0)
  const load = useCallback(async (again = false) => {
    const n = ++asked.current
    const got = await ahead<{ sessions: Session[]; calendar_links?: number }>('/sessions', again)
    if (n !== asked.current) return
    setRows(ordered(got.sessions))
    setLinks(got.calendar_links ?? 0)
  }, [])
  useEffect(() => void load().catch(() => setRows([])), [load])
  /* A press makes every read already asked one that is not drawn. */
  const ending = () => {
    asked.current++
  }
  /* Signing the others out turns every calendar link off too, in every
     workspace: asked first, and only when there is one. */
  const [asking, setAsking] = useState(false)
  const [failed, setFailed] = useState(false)
  const linkOn = () => links > 0 || Boolean(known<{ feed: unknown }>(FEED)?.feed)
  const endOthers = async () => {
    setAsking(false)
    setFailed(false)
    setBusy(true)
    // Gone from the list at the press; the server's answer agrees.
    ending()
    setRows((had) => (had ?? []).filter((s) => s.current))
    const done = await api('/sessions', { method: 'DELETE' }).then(
      () => true,
      () => false,
    )
    /* All or nothing on the server: refused, nothing ended, and the list
       comes back as it was — said, not left to look done. */
    if (done) calendarLinkEnded()
    else setFailed(true)
    await load(true).catch(() => undefined)
    setBusy(false)
  }
  const others = (rows ?? []).filter((s) => !s.current).length
  const anyNew = (rows ?? []).some(flagged)
  /* Brought into view once, when "This wasn't me" asked for it. */
  useEffect(() => {
    if (!lookAt || !rows) return
    lookAt = false
    if (rows.some(flagged)) section.current?.scrollIntoView({ block: 'start' })
  }, [rows])

  return (
    <section ref={section} data-sessions className="mt-9 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <SectionHead>{HEADS.signedIn}</SectionHead>
        {others > 0 && (
          <button
            data-testid="end-other-sessions"
            disabled={busy}
            onClick={() => (linkOn() ? setAsking(true) : void endOthers())}
            className="inline-flex h-8 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-transform active:scale-[0.97] disabled:opacity-40"
            style={quietLook}
          >
            {others === 1 ? W.signOutOther : W.signOutOthers(others)}
          </button>
        )}
      </div>
      {asking && (
        <div data-testid="end-sessions-ask" className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 text-sm text-ink-3">
          <span className="min-w-px flex-1">{CAL.alsoTurnsOff}</span>
          <button type="button" data-testid="end-sessions-cancel" onClick={() => setAsking(false)} className="shrink-0 text-sm text-ink-3">
            {W.cancel}
          </button>
          <button
            type="button"
            data-testid="end-sessions-confirm"
            onClick={() => void endOthers()}
            className="shrink-0 text-sm font-medium text-accent"
          >
            {W.signOut}
          </button>
        </div>
      )}
      {failed && (
        <p data-testid="end-sessions-failed" className="px-4 text-sm text-danger">
          {W.couldntSignOutOthers}
        </p>
      )}
      {rows && rows.length === 0 && <Empty>{MORE.onlyHere}</Empty>}
      {(rows ?? []).length > 0 && (
        <Panel>
          {(rows ?? []).map((s, i) => (
            <div key={s.id} className="contents">
              {i > 0 && <Hairline inset={16} />}
              <div
                data-session={s.id}
                data-current={s.current || undefined}
                data-new-sign-in={flagged(s) || undefined}
                className="group flex min-h-[56px] items-center gap-3 px-4 py-3"
              >
                <div className="flex min-w-px flex-1 flex-col gap-1">
                  <span className="truncate text-base text-ink">{deviceOf(s.user_agent)}</span>
                  <span className="truncate text-sm" style={{ color: s.current || flagged(s) ? 'var(--accent)' : 'var(--ink-3)' }}>
                    {[
                      s.current ? W.thisDevice : flagged(s) ? W.newSignIn : null,
                      s.current ? null : lastSeen(s.last_used_at ?? s.created_at),
                      s.ip,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
                {!s.current &&
                  (() => {
                    const end = (
                      <button
                        data-testid="end-session"
                        onClick={async () => {
                          ending()
                          setRows((had) => (had ?? []).filter((r) => r.id !== s.id))
                          await api(`/sessions/${s.id}`, { method: 'DELETE' }).catch(() => undefined)
                          await load(true).catch(() => undefined)
                        }}
                        className={flagged(s) ? 'shrink-0 text-sm font-medium text-accent' : 'text-sm text-ink-3'}
                      >
                        {W.signOut}
                      </button>
                    )
                    /* A new sign-in's is shown without the pointer on it. */
                    return flagged(s) ? end : <RowActions>{end}</RowActions>
                  })()}
              </div>
            </div>
          ))}
        </Panel>
      )}
      {anyNew && (
        <div data-not-you className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 text-sm text-ink-3">
          <span className="min-w-px flex-1">{W.notYouHint}</span>
          {/* The password is changed above, in the account's own panel: this brings it to hand. */}
          <button
            type="button"
            data-testid="not-you-password"
            onClick={() => {
              const change = document.querySelector<HTMLElement>('[data-testid="password-change"], [data-testid="password-set"]')
              change?.scrollIntoView({ block: 'center' })
              change?.focus()
            }}
            className="shrink-0 text-sm font-medium text-accent"
          >
            {W.changePassword}
          </button>
        </div>
      )}
    </section>
  )
}

/**
 * Notifications on this machine, asked for here and nowhere else.
 *
 * A permission prompt on the first paint is the one people deny for ever, and
 * a denial cannot be asked again from a web page — the browser remembers it
 * and the only way back is through the site settings, which nobody finds. So
 * the person who wants them comes and turns them on, which is fewer people
 * than a prompt would catch and every one of them meant it.
 */
/*
 * Whether this browser takes notifications, worked out ahead — for the
 * account screen to wait on, so this row is drawn with the rest and does
 * not arrive after them. Remembered for the tab. `data/ahead.ts`.
 */
let pushAsk: Promise<void> | null = null
export function warmPush(): Promise<void> {
  /* Nothing is asked about push on a workspace's own domain. */
  if (onHost()) return Promise.resolve()
  pushAsk ??= ahead<{ key: string | null }>('/push')
    .then(async (r) => void remember('push:state', await pushState(r.key)))
    .catch(() => {})
    .finally(() => {
      pushAsk = null
    })
  return pushAsk
}
export const pushKnown = () => recall<PushState>('push:state') !== null

export function OnThisDevice() {
  /* In the Mac app the Mac is the device, told through the app rather
     than the browser's push, which cannot reach it. */
  const Mac = edition.desktop?.here() ? edition.desktop.ThisMac : null
  if (Mac) return <Mac unread={unreadCount} />
  return <OnThisBrowser />
}

const unreadCount = () =>
  api<{ unread: Record<string, string> }>('/inbox?unread=1').then((inbox) => Object.values(inbox.unread).reduce((n, v) => n + Number(v), 0))

function OnThisBrowser() {
  const [key, setKey] = useState<string | null>(() => known<{ key: string | null }>('/push')?.key ?? null)
  /* The other machines from the same read the screen waited for (`warmPush`),
     so their rows are drawn with the rest: started empty, they arrived a
     beat after the screen and pushed everything under them down — 45
     pixels a device, in every full browser run where another test had left
     one on the account. */
  const [devices, setDevices] = useState<{ id: string; said: string | null }[]>(
    () => known<{ devices?: { id: string; said: string | null }[] }>('/push')?.devices ?? [],
  )
  const [state, setState] = useState<PushState | null>(() => recall<PushState>('push:state'))
  const [drew, setDrew] = useState<Drew | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const r = await ahead<{ key: string | null; devices: { id: string; said: string | null }[] }>('/push')
    setKey(r.key)
    setDevices(r.devices ?? [])
    setState(remember('push:state', await pushState(r.key)))
    /* After, not before: `pushState` may just have told the server about this
       browser, and the list read first would not have it in. */
    const again = await api<{ devices: { id: string; said: string | null }[] }>('/push')
    setDevices(again.devices ?? [])
  }, [])
  useEffect(() => void load(), [load])

  if (!state) return null

  /* Said plainly, because every one of these is a different thing to do next
     and "notifications are off" would be the same sentence for all of them. */
  const SAID: Record<PushState, string> = {
    unsupported: W.pushUnsupported,
    unavailable: W.pushUnavailable,
    denied: W.pushDenied,
    off: W.pushOff,
    on: W.pushOn,
  }

  return (
    <div>
      <Line
        label={W.thisDevice}
        hint={
          <span data-push-state={state}>
            {SAID[state]}
            {state === 'on' && !installed() && <span data-not-installed> {W.installForCount}</span>}
          </span>
        }
        wrap
      >
        <Button
          data-testid="push-switch"
          tone={state === 'on' ? 'quiet' : 'primary'}
          disabled={busy || state === 'unsupported' || state === 'unavailable' || state === 'denied'}
          onClick={async () => {
            setBusy(true)
            try {
              setState(state === 'on' ? await pushOff() : await pushOn(key ?? ''))
              await load()
            } finally {
              setBusy(false)
            }
          }}
        >
          {state === 'on' ? W.turnOff : W.turnOn}
        </Button>
        {/* Only once they are on, because before that there is nothing to
            show and a button that explains why it cannot is worse than no
            button. */}
        {state === 'on' && (
          <button
            data-control
            data-testid="push-probe"
            className="flex h-7 items-center px-2 text-sm font-medium text-accent"
            style={{ borderRadius: 'var(--r-field)' }}
            onClick={async () => {
              setDrew(await pushProbe())
              /* And the number, so the icon of an installed copy shows what
                 it will look like at the same moment the notification does. */
              const inbox = await api<{ unread: Record<string, string> }>('/inbox?unread=1')
              badge(Object.values(inbox.unread).reduce((n, v) => n + Number(v), 0))
            }}
          >
            {MORE.showMeOne}
          </button>
        )}
      </Line>

      {/*
        What happened when we drew one, because otherwise nothing did and
        there is no way to tell that from a feature that does not work.

        A browser keeps a notification it has drawn on the registration, so
        "drawn" and an empty screen is not a mystery: it is the operating
        system declining to show what the browser handed it, which is a
        setting on the machine and nothing the product can reach.
      */}
      {drew && (
        <p data-drew={drew} className="px-4 pb-3 text-sm text-ink-3">
          {drew === 'drawn' ? <>{W.probeSent}</> : drew === 'refused' ? <>{SAYS.browserWouldNotDraw}</> : <>{SAYS.nothingToDrawWith}</>}
        </p>
      )}

      {/* And whether the number has anywhere to go. `setAppBadge` does
          nothing in a tab and says nothing, so "no dot" would mean two
          different things with no way to tell them apart. */}

      {/* The other machines, because a subscription somebody has forgotten is
          a notification arriving on a laptop they left at the office. */}
      {devices.length > 0 && (
        <div>
          <>
            {devices.map((d) => (
              <div key={d.id} className="contents">
                <Hairline inset={16} />
                <div data-device className="group flex items-center gap-3 px-4 py-3 text-base">
                  <span className="min-w-px flex-1 truncate text-ink">{d.said ?? W.unknownBrowser}</span>
                  <RowActions>
                    <button
                      aria-label={W.stopOn(d.said ?? W.thisBrowser)}
                      className="text-sm text-ink-3"
                      onClick={async () => {
                        await api(`/push/${d.id}`, { method: 'DELETE' })
                        await load()
                      }}
                    >
                      {W.remove}
                    </button>
                  </RowActions>
                </div>
              </div>
            ))}
          </>
        </div>
      )}
    </div>
  )
}
