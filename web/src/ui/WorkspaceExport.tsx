import { useCallback, useEffect, useState } from 'react'
import { api, Refused } from '../data/api.js'
import { ahead, known } from '../data/ahead.js'
import { bytesSaid } from '../data/bytes.js'
import { LOCALE, MORE } from '../data/words.js'
import { WORKSPACE_EXPORT as W } from '../words/workspaceMove.js'
import { SETTINGS } from '../words/settings.js'
import { WORKSPACE_SETTINGS as S } from '../words/workspaceSettings.js'
import { PasswordField } from './Access.jsx'
import { Button, Dialog, Hairline, InboxCode, Panel, SectionHead, quietLook } from './kit.jsx'
import { Line } from './WorkspaceSettings.jsx'

/**
 * The whole workspace as one archive, Settings › Export.
 *
 * The press opens a window that says what is in the file and what is not,
 * and asks what deleting the workspace asks: the password, the code, or a
 * code sent to the inbox. Nothing starts but from that window's button.
 * The worker makes the file; this asks how far it has got while it runs,
 * and the download is a link made for this person alone.
 */

type Export = {
  id: string
  state: 'running' | 'ready' | 'failed' | 'expired'
  size: number | null
  left_out: unknown[]
  error: string | null
  expires_at: string | null
}
type Facts = { projects: number; people: number; asks: 'password' | 'password_and_code' | 'code' | 'email' }

export const EXPORTS = '/workspace/exports'

const pill =
  'inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full px-4 text-sm font-medium transition-transform active:scale-[0.97] disabled:cursor-default disabled:opacity-40'

export function WorkspaceExport() {
  const [exports, setExports] = useState<Export[]>(() => known<{ exports: Export[] }>(EXPORTS)?.exports ?? [])
  const [facts, setFacts] = useState<Facts | null>(null)
  const [open, setOpen] = useState(false)
  const [said, setSaid] = useState<string | null>(null)

  const load = useCallback(async () => {
    setExports((await ahead<{ exports: Export[] }>(EXPORTS)).exports)
  }, [])
  useEffect(() => void load().catch(() => {}), [load])
  useEffect(() => {
    void api<Facts>('/workspace/export', { method: 'POST', body: JSON.stringify({ dry: true }) })
      .then(setFacts)
      .catch(() => {})
  }, [])

  /* While one is being made, how far it has got, every few seconds. */
  const last = exports[0]
  const running = last?.state === 'running'
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => void load().catch(() => {}), 3000)
    return () => clearInterval(t)
  }, [running, load])

  async function download(id: string) {
    setSaid(null)
    try {
      const { url } = await api<{ url: string }>(`/workspace/exports/${id}/link`, { method: 'POST' })
      window.location.assign(url)
    } catch {
      setSaid(W.couldNotDownload)
    }
  }

  const until = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' }) : '')
  const status =
    last?.state === 'running'
      ? W.making
      : last?.state === 'ready'
        ? W.ready(bytesSaid(last.size ?? 0), until(last.expires_at))
        : last?.state === 'failed'
          ? W.failed
          : last?.state === 'expired'
            ? W.expired
            : null

  return (
    <section data-testid="workspace-export" className="mt-9 flex flex-col gap-3">
      <SectionHead>{SETTINGS.export}</SectionHead>
      <Panel>
        <Line label={W.line} hint={W.hint}>
          <button
            data-testid="workspace-export-open"
            disabled={!facts || running}
            onClick={() => setOpen(true)}
            className={pill}
            style={quietLook}
          >
            {W.exportEllipsis}
          </button>
        </Line>
        {status && (
          <>
            <Hairline inset={16} />
            <div
              data-testid="workspace-export-status"
              data-state={last?.state}
              className="flex min-h-[44px] flex-wrap items-center gap-3 px-4 py-2"
            >
              <span className="min-w-px flex-1 text-sm" style={{ color: last?.state === 'failed' ? 'var(--danger)' : 'var(--ink-3)' }}>
                {status}
                {last?.state === 'ready' && last.left_out.length > 0 && ` ${W.leftOut(last.left_out.length)}`}
              </span>
              {last?.state === 'ready' && (
                <Button data-testid="workspace-export-download" onClick={() => void download(last.id)}>
                  {W.download}
                </Button>
              )}
            </div>
          </>
        )}
        {said && (
          <p role="alert" className="px-4 pb-3 text-sm text-danger">
            {said}
          </p>
        )}
      </Panel>
      {open && facts && (
        <ExportWindow
          facts={facts}
          onClose={() => setOpen(false)}
          onStarted={async () => {
            setOpen(false)
            await load()
          }}
        />
      )}
    </section>
  )
}

function ExportWindow({ facts, onClose, onStarted }: { facts: Facts; onClose: () => void; onStarted: () => Promise<void> }) {
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<string | null>(null)
  const inbox = facts.asks === 'email'
  const withPassword = facts.asks === 'password' || facts.asks === 'password_and_code'
  const withCode = facts.asks === 'password_and_code' || facts.asks === 'code'
  const ready = inbox ? code.trim().length >= 6 : (!withPassword || password.length > 0) && (!withCode || code.trim().length > 0)

  async function go() {
    if (!ready || busy) return
    setBusy(true)
    setSaid(null)
    try {
      await api('/workspace/export', {
        method: 'POST',
        body: JSON.stringify({ ...(withPassword ? { password } : {}), ...(inbox || withCode ? { code: code.trim() } : {}) }),
      })
      await onStarted()
    } catch (e) {
      const status = e instanceof Refused ? e.status : 0
      setSaid(
        status === 403
          ? withCode
            ? S.wrongPasswordOrCode
            : inbox
              ? S.codeDidNotMatch
              : S.wrongPassword
          : status === 429 || status === 409
            ? (e as Error).message
            : W.couldNotStart,
      )
      setBusy(false)
    }
  }

  const field = 'h-10 rounded-[var(--r-row)] px-3 text-base outline-none'
  const ground = { background: 'var(--sunken)', color: 'var(--ink)' }
  return (
    <Dialog
      title={W.title}
      testId="workspace-export-dialog"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          <button onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
            {MORE.cancel}
          </button>
          <Button tone="primary" data-testid="workspace-export-go" disabled={!ready || busy} onClick={() => void go()}>
            {busy ? W.starting : W.go}
          </Button>
        </div>
      }
    >
      <form
        className="flex flex-col gap-3 px-4 pt-2 pb-4"
        onSubmit={(e) => {
          e.preventDefault()
          void go()
        }}
      >
        <p className="text-base leading-5 text-ink-2">{W.what(facts.projects, facts.people)}</p>
        <p className="text-sm leading-5 text-ink-3">{W.notIn}</p>
        <p className="text-sm leading-5 text-ink-3">{W.whoSees}</p>
        {withPassword && (
          <div className="flex flex-col gap-1">
            <span className="text-sm text-ink-3">{S.yourPassword}</span>
            <PasswordField
              look="window"
              rule={false}
              placeholder={S.password}
              testId="workspace-export-password"
              value={password}
              onChange={setPassword}
            />
          </div>
        )}
        {withCode && (
          <label className="flex flex-col gap-1">
            <span className="text-sm text-ink-3">{S.codeFromAuthenticator}</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              data-testid="workspace-export-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={field}
              style={ground}
            />
          </label>
        )}
        {inbox && (
          <div className="flex flex-col gap-1">
            <span className="text-sm text-ink-3">{S.codeFromEmail}</span>
            <InboxCode
              value={code}
              onChange={setCode}
              purpose="export"
              testId="workspace-export-inbox-code"
              look={{ className: field, style: ground }}
            />
          </div>
        )}
        {said && (
          <p role="alert" className="text-sm text-danger">
            {said}
          </p>
        )}
      </form>
    </Dialog>
  )
}
