import { useCallback, useEffect, useRef, useState } from 'react'
import { api, Refused } from '../../data/api.js'
import { ahead, known } from '../../data/ahead.js'
import { RIGHTS } from '../../data/rights.js'
import { IMPORT_FROM as F } from '../../words/importFrom.js'
import { IMPORT_TUFF as W } from '../../words/workspaceMove.js'
import { Button, Hairline } from '../kit.jsx'
import type { PanelProps } from './KeyImport.jsx'

/**
 * Another Tuff's export brought in whole.
 *
 * The file is uploaded as it is and checked; the worker reads it through
 * for what it would add, and this shows that — each project with its
 * address here, the people it puts on it with their rights, who is not
 * here, what never travels — before anything is written. Only Import
 * starts it. After it, the archive's people who are not here are invited
 * by a press of their own, never by the import.
 *
 * Its own list (`GET /api/import/tuff`), so the apps' list of imports keeps
 * the sources it decodes.
 */

export const TUFF_IMPORTS = '/import/tuff'

type Project = {
  ref: string
  name: string
  slug: string
  tasks: number
  posts: number
  docs: number
  events: number
  messages: number
  people: { name: string; email: string; rights: string[] }[]
  exists: boolean
}
type Preview = {
  from: string
  from_slug: string
  exported_at: string
  projects: Project[]
  partial: boolean
  channels: number
  matched: number
  absent: { name: string; email: string; projects: string[] }[]
  unmatched: number
  left_behind: Record<string, number>
}
type Run = {
  id: string
  state: 'waiting' | 'running' | 'done' | 'failed'
  error: string | null
  preview: Preview | null
  done: number
  of: number
  report: Record<string, number>
  invited: number
}

const rightsSaid = (rights: string[]) =>
  RIGHTS.filter(([r]) => rights.includes(r))
    .map(([, label]) => label)
    .join(', ') || W.noRights

/* What never travels, each said with its count. */
const BEHIND: [string, (n: number) => string][] = [
  ['agents', W.agents],
  ['webhooks', W.webhooks],
  ['integrations', W.integrations],
  ['room_hooks', W.roomHooks],
  ['feedback_pages', W.feedbackPages],
  ['public_links', W.publicLinks],
  ['time_entries', W.timeEntries],
]

export function behindSaid(left: Record<string, number>): string | null {
  const parts = BEHIND.filter(([k]) => (left[k] ?? 0) > 0).map(([k, say]) => say(left[k]!))
  return parts.length ? W.notBrought(parts) : null
}

/** What a finished import brought and what stayed behind — "The report". */
export function tuffReport(r: Record<string, number>): { came: string | null; left: string[] } {
  const n = (k: string) => r[k] ?? 0
  const came = [
    n('projects') ? W.nProjects(n('projects')) : null,
    n('tasks') ? F.nTasks(n('tasks')) : null,
    n('comments') ? F.nComments(n('comments')) : null,
    n('documents') ? F.nDocuments(n('documents')) : null,
    n('files') ? F.nFiles(n('files')) : null,
    n('folders') ? F.nFolders(n('folders')) : null,
    n('posts') ? W.nPosts(n('posts')) : null,
    n('events') ? W.nEvents(n('events')) : null,
    n('messages') ? W.nMessages(n('messages')) : null,
  ].filter((s): s is string => Boolean(s))
  const left = [
    n('files_big') ? W.noRoom(n('files_big')) : null,
    n('files_left_out') ? W.notInArchive(n('files_left_out')) : null,
    n('numbers_taken') ? W.numbersTaken(n('numbers_taken')) : null,
    n('drafts_left') ? W.draftsLeft(n('drafts_left')) : null,
    n('events_left') ? W.eventsLeft(n('events_left')) : null,
  ].filter((s): s is string => Boolean(s))
  return { came: came.length ? F.broughtAll(came) : null, left }
}

export function Tuff({ onStarted }: PanelProps) {
  const input = useRef<HTMLInputElement>(null)
  const [runs, setRuns] = useState<Run[]>(() => known<{ imports: Run[] }>(TUFF_IMPORTS)?.imports ?? [])
  const [busy, setBusy] = useState<'uploading' | 'starting' | 'inviting' | null>(null)
  const [trouble, setTrouble] = useState<string | null>(null)
  const [invited, setInvited] = useState<number | null>(null)
  /* Made but not mailed — past the mail's limit, or kept for handing over — said after the press. */
  const [notSent, setNotSent] = useState(0)

  const load = useCallback(async () => {
    setRuns((await ahead<{ imports: Run[] }>(TUFF_IMPORTS, true)).imports)
  }, [])
  useEffect(() => void load().catch(() => {}), [load])

  const last = runs[0] ?? null
  const reading = last?.state === 'waiting' && !last.preview
  const running = last?.state === 'running'
  /* While the worker reads it or brings it, how far it has got. */
  useEffect(() => {
    if (!reading && !running) return
    const t = setInterval(() => void load().catch(() => {}), 3000)
    return () => clearInterval(t)
  }, [reading, running, load])
  /* An import that ended tells the sidebar about the projects it made. */
  const was = useRef(last?.state)
  useEffect(() => {
    if (was.current === 'running' && last && last.state !== 'running') void onStarted()
    was.current = last?.state
  }, [last, onStarted])

  const said = (e: unknown, otherwise: string) =>
    setTrouble(e instanceof Refused ? (e.status === 413 ? W.tooLarge : e.message || otherwise) : otherwise)

  async function picked(file: File) {
    setTrouble(null)
    setBusy('uploading')
    try {
      /* Uploaded and checked, not started: the screen shows what it would add. */
      await api('/import/tuff/archive', { method: 'POST', headers: { 'content-type': 'application/zip' }, body: file })
      await load()
    } catch (e) {
      said(e, W.couldNotSend)
    } finally {
      setBusy(null)
      if (input.current) input.current.value = ''
    }
  }

  /* The press: only this starts what the screen just showed. */
  async function start(id: string) {
    setTrouble(null)
    setBusy('starting')
    try {
      await api(`/import/tuff/${id}/start`, { method: 'POST', body: JSON.stringify({ confirm: true }) })
      await load()
      await onStarted()
    } catch (e) {
      said(e, W.couldNotSend)
    } finally {
      setBusy(null)
    }
  }

  async function stop(id: string) {
    await api(`/import/linear/${id}/stop`, { method: 'POST' }).catch(() => {})
    await load()
  }

  async function invite(id: string) {
    setTrouble(null)
    setBusy('inviting')
    try {
      const r = await api<{ invited: number; skipped: number; not_sent: number }>(`/import/tuff/${id}/invite`, {
        method: 'POST',
        body: JSON.stringify({ confirm: true }),
      })
      setInvited(r.invited)
      setNotSent(r.not_sent ?? 0)
      await load()
    } catch (e) {
      said(e, W.couldNotInvite)
    } finally {
      setBusy(null)
    }
  }

  const here = location.pathname.split('/')[1] ?? ''
  const preview = last?.state === 'waiting' ? last.preview : null
  /* Stopped or cancelled with nothing brought leaves nothing to report. */
  const stopped = (r: Run) => r.state === 'failed' && /^stopped\.?$/i.test(r.error ?? '')
  const ended =
    last && (last.state === 'done' || (last.state === 'failed' && !(stopped(last) && Object.keys(last.report).length === 0))) ? last : null
  const report = ended ? tuffReport(ended.report) : null
  /* The archive's people who are not here, once it came, until they are invited. */
  const toInvite = ended?.state === 'done' && ended.invited === 0 && invited === null ? (ended.preview?.absent.length ?? 0) : 0

  return (
    <div data-testid="import-tuff-panel">
      <div className="flex flex-col gap-1 px-4 py-3">
        <span className="text-base text-ink">{W.title}</span>
        <span className="text-sm" style={{ color: trouble ? 'var(--danger)' : 'var(--ink-3)' }}>
          {trouble ?? W.where}
        </span>
      </div>

      {!reading && !preview && !running && (
        <div className="flex min-h-[44px] items-center gap-3 px-4 pb-3">
          <input
            ref={input}
            type="file"
            accept=".zip,application/zip"
            data-testid="import-tuff-file"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void picked(f)
            }}
          />
          <Button data-testid="import-tuff-choose" disabled={busy !== null} onClick={() => input.current?.click()}>
            {busy === 'uploading' ? W.uploading : W.choose}
          </Button>
        </div>
      )}

      {reading && last && (
        <div data-testid="import-tuff-reading">
          <Hairline inset={16} />
          <div className="flex min-h-[44px] items-center gap-3 px-4 py-2">
            <span className="min-w-px flex-1 text-sm text-ink-3">{W.reading}</span>
            <Button data-testid="import-tuff-cancel" onClick={() => void stop(last.id)}>
              {W.cancel}
            </Button>
          </div>
        </div>
      )}

      {preview && last && (
        <div data-testid="import-tuff-preview">
          <Hairline inset={16} />
          <div className="flex flex-col gap-1 px-4 py-3">
            <span className="text-base text-ink">{W.from(preview.from)}</span>
            {preview.from_slug && (
              <span data-testid="import-tuff-address" className="text-sm text-ink-3">
                {preview.from_slug === here ? W.sameAddress(preview.from_slug) : W.otherAddress(preview.from_slug)}
              </span>
            )}
          </div>
          {preview.projects.map((p) => (
            <div key={p.ref} data-testid={`import-tuff-project-${p.ref}`} className="flex flex-col gap-1 px-4 pb-3">
              <span className="flex flex-wrap items-baseline gap-x-2 text-base text-ink">
                <span>{p.name}</span>
                <span className="text-sm text-ink-3">/{p.slug || W.newAddress}</span>
              </span>
              <span className="text-sm tabular-nums text-ink-3">{W.counts(p.tasks, p.docs, p.events, p.messages)}</span>
              {p.exists && <span className="text-sm text-ink-2">{W.exists}</span>}
              {p.people.length === 0 ? (
                <span className="text-sm text-ink-3">{W.nobodyAdded}</span>
              ) : (
                p.people.map((who) => (
                  <span key={who.email} className="text-sm text-ink-2">
                    {W.added(who.name || who.email, rightsSaid(who.rights))}
                  </span>
                ))
              )}
            </div>
          ))}
          {(preview.absent.length > 0 || preview.partial || behindSaid(preview.left_behind)) && (
            <div className="flex flex-col gap-1 px-4 pb-3 text-sm text-ink-3">
              {preview.absent.length > 0 && (
                <span data-testid="import-tuff-absent">
                  {W.notHere(
                    Math.max(preview.unmatched, preview.absent.length),
                    preview.absent
                      .slice(0, 12)
                      .map((a) => a.name || a.email)
                      .join(', ') + (preview.absent.length > 12 ? '…' : ''),
                  )}
                </span>
              )}
              {preview.partial && <span>{W.partial}</span>}
              {behindSaid(preview.left_behind) && <span data-testid="import-tuff-behind">{behindSaid(preview.left_behind)}</span>}
            </div>
          )}
          <Hairline inset={16} />
          <div className="flex justify-end gap-2 px-4 py-3">
            <Button data-testid="import-tuff-cancel" disabled={busy !== null} onClick={() => void stop(last.id)}>
              {W.cancel}
            </Button>
            <Button tone="primary" data-testid="import-tuff-start" disabled={busy !== null} onClick={() => void start(last.id)}>
              {W.import}
            </Button>
          </div>
        </div>
      )}

      {running && last && (
        <div data-testid="import-tuff-running">
          <Hairline inset={16} />
          <div className="flex min-h-[44px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2">
            <span className="min-w-px flex-1 text-sm tabular-nums text-ink-3">{W.importing(last.done, last.of)}</span>
            <Button data-testid="import-stop" onClick={() => void stop(last.id)}>
              {F.stop}
            </Button>
            <span
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((last.done / Math.max(last.of, 1)) * 100)}
              className="relative block h-1 w-full overflow-hidden rounded-full bg-track"
            >
              <span
                className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-accent transition-transform duration-[250ms] ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${Math.max(last.done / Math.max(last.of, 1), 0.02)})` }}
              />
            </span>
          </div>
        </div>
      )}

      {ended && report && (
        <div data-testid={`import-tuff-report-${ended.id}`} data-state={ended.state}>
          <Hairline inset={16} />
          <div className="flex flex-col gap-1 px-4 py-3 text-sm text-ink-3">
            <span style={{ color: ended.state === 'failed' ? 'var(--danger)' : undefined }}>
              {ended.state === 'done' ? W.imported : stopped(ended) ? W.stopped : (ended.error ?? W.stopped)}
            </span>
            {report.came && <span className="text-ink-2">{report.came}</span>}
            {report.left.length > 0 && (
              <span>
                {F.leftBehind} {report.left.join(' · ')}
              </span>
            )}
            {ended.preview && behindSaid(ended.preview.left_behind) && <span>{behindSaid(ended.preview.left_behind)}</span>}
            {((invited !== null && (invited > 0 || notSent === 0)) || ended.invited > 0) && (
              <span data-testid="import-tuff-invited">{W.invited(invited ?? ended.invited)}</span>
            )}
            {notSent > 0 && <span data-testid="import-tuff-not-sent">{W.notSent(notSent)}</span>}
          </div>
          {toInvite > 0 && (
            <div className="flex flex-wrap items-center gap-3 px-4 pb-3">
              <span className="min-w-px flex-1 text-sm text-ink-3">{W.inviteWho}</span>
              <Button data-testid="import-tuff-invite" disabled={busy !== null} onClick={() => void invite(ended.id)}>
                {busy === 'inviting' ? W.inviting : W.invite(toInvite)}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
