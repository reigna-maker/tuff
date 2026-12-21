import { useEffect, useRef, useState } from 'react'
import type { PublicBoardPassword, PublicBoardShared } from '@tracker/shared-schema'
import { api, Refused } from '../data/api.js'
import { BOARD_SHARING as W } from '../words/publicBoard.js'
import { Between, Label, Line, Row } from './FeedbackSettings.jsx'
import { Icon } from './glyphs.jsx'
import { Button, Panel, SectionHead, Switch as OnOff, SecretInput } from './kit.jsx'

/**
 * A project's board on the web by its link, in its settings.
 *
 * On or off, the link with Copy and Open, and an optional password. Every
 * change is a press somebody sees: nothing here is sent by opening the
 * screen. Whoever may not change it sees the switch as it stands, and no
 * link — the server does not give them one.
 */
export function BoardSharing({
  projectId,
  read,
  may,
  archived,
  onChanged,
}: {
  projectId: string
  read: { token: string | null; password: boolean } | null | undefined
  may: boolean
  archived: boolean
  onChanged: () => Promise<void> | void
}) {
  const path = `/projects/${projectId}/public`
  const [on, setOn] = useState(Boolean(read))
  const [token, setToken] = useState<string | null>(read?.token ?? null)
  const [password, setPassword] = useState(read?.password ?? false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [trouble, setTrouble] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const busy = useRef(false)

  /* The project's answer wins whenever no press of ours is on its way. */
  useEffect(() => {
    if (busy.current) return
    setOn(Boolean(read))
    setToken(read?.token ?? null)
    setPassword(read?.password ?? false)
  }, [read])

  const flip = async (next: boolean) => {
    setTrouble(null)
    setOn(next)
    if (!next) {
      setEditing(false)
      setToken(null)
      setPassword(false)
    }
    busy.current = true
    try {
      const r = await api<PublicBoardShared>(path, { method: 'PUT', body: JSON.stringify({ public: next }) })
      setToken(r.token)
    } catch (e) {
      setOn(!next)
      setTrouble(e instanceof Refused && e.message ? e.message : W.couldntSave)
    } finally {
      busy.current = false
    }
    await onChanged()
  }

  const keep = async (value: string | null) => {
    if (value !== null && value.length < 8) return setTrouble(W.tooShort)
    setTrouble(null)
    busy.current = true
    try {
      const r = await api<PublicBoardPassword>(`${path}/password`, { method: 'PUT', body: JSON.stringify({ password: value }) })
      setPassword(r.password)
      setEditing(false)
      setDraft('')
    } catch (e) {
      setTrouble(e instanceof Refused && e.message ? e.message : W.couldntSave)
    } finally {
      busy.current = false
    }
    await onChanged()
  }

  const href = token ? `/s/${token}` : null

  return (
    <section data-testid="board-sharing" className="flex flex-col gap-3">
      <SectionHead>
        <span className="inline-flex items-center gap-2">
          {W.head}
          {/* Said where it is set, as beside the project's name — so nobody shares one and forgets. */}
          {on && (
            <span data-testid="board-sharing-globe" title={W.shared} className="inline-flex text-accent">
              <Icon name="globe" size={14} />
            </span>
          )}
        </span>
      </SectionHead>
      <Panel>
        <Row>
          <Line title={W.on} hint={!may ? W.managersOnly : archived && !on ? W.archived : W.hint} />
          <OnOff
            testId="board-sharing-switch"
            said={W.on}
            on={on}
            disabled={!may || (archived && !on)}
            onChange={(next) => void flip(next)}
          />
        </Row>
        {on && may && (
          <>
            <Between />
            <Row>
              <Label>{W.link}</Label>
              {/* Its row is drawn on the press; the address fills it when the server has made it. */}
              <span data-testid="board-sharing-link" className="min-w-px flex-1 truncate text-base text-ink-2">
                {href ? `${location.host}${href}` : ''}
              </span>
              <Button
                type="button"
                data-testid="board-sharing-copy"
                disabled={!href}
                onClick={() => {
                  if (!href) return
                  void navigator.clipboard
                    ?.writeText(`${location.origin}${href}`)
                    .then(() => {
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1600)
                    })
                    .catch(() => {})
                }}
              >
                {/* Both words take the same room, so the button never changes size. */}
                <span className="grid">
                  <span className="col-start-1 row-start-1" style={{ visibility: copied ? 'hidden' : 'visible' }}>
                    {W.copy}
                  </span>
                  <span className="col-start-1 row-start-1" style={{ visibility: copied ? 'visible' : 'hidden' }}>
                    {W.copied}
                  </span>
                </span>
              </Button>
              <a
                href={href ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="board-sharing-open"
                aria-disabled={!href}
                className="inline-flex shrink-0 items-center rounded-full px-4 text-sm font-medium bg-control text-ink"
                style={{ height: 'var(--control-h)', opacity: href ? 1 : 0.5 }}
              >
                {W.open}
              </a>
            </Row>
            <Between />
            {editing ? (
              <Row>
                <form
                  className="flex w-full items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void keep(draft)
                  }}
                >
                  <Label>{W.password}</Label>
                  <SecretInput
                    data-testid="board-sharing-password"
                    aria-label={W.newPassword}
                    placeholder={W.newPassword}
                    autoFocus
                    maxLength={200}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.stopPropagation()
                        setEditing(false)
                        setDraft('')
                      }
                    }}
                    className="h-8 min-w-px flex-1 rounded-[var(--r-tile)] px-2 text-base outline-none placeholder:text-[var(--ink-3)]"
                    style={{ background: 'var(--sunken)', color: 'var(--ink)' }}
                  />
                  <Button type="submit" tone="primary" data-testid="board-sharing-save" disabled={!draft}>
                    {W.save}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setEditing(false)
                      setDraft('')
                      setTrouble(null)
                    }}
                  >
                    {W.cancel}
                  </Button>
                </form>
              </Row>
            ) : (
              <Row>
                <Label>{W.password}</Label>
                <span className="min-w-px flex-1 truncate text-base text-ink-2">{password ? W.hasPassword : W.noPassword}</span>
                {password ? (
                  <>
                    <Button type="button" data-testid="board-sharing-change" onClick={() => setEditing(true)}>
                      {W.change}
                    </Button>
                    <Button type="button" tone="danger" data-testid="board-sharing-remove" onClick={() => void keep(null)}>
                      {W.remove}
                    </Button>
                  </>
                ) : (
                  <Button type="button" data-testid="board-sharing-set" onClick={() => setEditing(true)}>
                    {W.setPassword}
                  </Button>
                )}
              </Row>
            )}
          </>
        )}
      </Panel>
      {trouble && (
        <p data-testid="board-sharing-trouble" className="max-w-[560px] px-1 text-sm text-danger">
          {trouble}
        </p>
      )}
    </section>
  )
}
