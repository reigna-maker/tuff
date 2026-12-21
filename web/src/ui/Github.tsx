import { useCallback, useEffect, useState } from 'react'
import type { PullDeploy, PullOnTask, PullToMerge } from '@tracker/shared-schema'
import { api, Refused } from '../data/api.js'
import { dayMonth } from '../data/words.js'
import { ahead, known } from '../data/ahead.js'
import { GITHUB as W } from '../words/github.js'
import { Icon } from './glyphs.jsx'
import { Button, Dialog, Hairline, Panel, SectionHead, Switch } from './kit.jsx'

/**
 * GitHub: the workspace's installation, a
 * project's repository, and the pull requests on a task.
 */

type Hello = { configured: boolean; install: { account_login: string } | null; can_install: boolean }

/** In the workspace's settings: connecting the Tuff app on GitHub, the owner's. */
export function GithubSection() {
  const [hello, setHello] = useState<Hello | null>(() => known<Hello>('/github') ?? null)
  /* Whose GitHub you are: an installation is claimed only by somebody whose
     own GitHub can see it, so that comes first. */
  const [linked, setLinked] = useState<boolean | null>(() => {
    const me = known<{ linked: unknown }>('/github/me')
    return me ? Boolean(me.linked) : null
  })
  const [busy, setBusy] = useState(false)
  const [trouble, setTrouble] = useState<string | null>(null)

  const load = useCallback(async () => {
    const [h, me] = await Promise.all([ahead<Hello>('/github'), ahead<{ linked: unknown }>('/github/me')])
    setHello(h)
    setLinked(Boolean(me.linked))
  }, [])

  useEffect(() => {
    /* Back from GitHub with the installation in the address: finished here,
       and the address put back to the settings it is. */
    const q = new URLSearchParams(window.location.search)
    const id = q.get('installation_id')
    const state = q.get('state')
    if (q.get('github') === 'installed' && id && state) {
      window.history.replaceState(window.history.state, '', window.location.pathname)
      setBusy(true)
      /* GitHub says who installed it in an event of its own, which can land
         a moment after the owner does: asked again until it has. */
      const claim = async (left: number): Promise<void> => {
        const r = await api<{ pending?: boolean }>('/github/installs', {
          method: 'POST',
          body: JSON.stringify({ installation_id: Number(id), state }),
        })
        if (r?.pending && left > 0) {
          await new Promise((done) => setTimeout(done, 2000))
          return claim(left - 1)
        }
      }
      void claim(15)
        .catch((e) => setTrouble(e instanceof Refused ? e.message : String(e)))
        .finally(() => {
          setBusy(false)
          void load()
        })
    } else {
      void load().catch(() => {})
    }
  }, [load])

  if (!hello?.can_install) return null
  return (
    <section data-testid="github" className="mt-9 flex flex-col gap-3">
      <SectionHead>{W.head}</SectionHead>
      <Panel>
        <div className="flex min-h-[56px] items-center gap-3 px-4 py-3">
          <Icon name="github" size={20} className="text-ink" />
          <div className="flex min-w-px flex-1 flex-col gap-1">
            <span className="text-base text-ink">
              {!hello.configured ? W.notSetUp : hello.install ? W.connectedTo(hello.install.account_login) : W.head}
            </span>
            <span className="text-sm" style={{ color: trouble ? 'var(--danger)' : 'var(--ink-3)' }}>
              {trouble ?? (hello.install ? W.disconnectHint : linked === false ? W.linkYoursFirstHint : W.connectHint)}
            </span>
          </div>
          {hello.configured &&
            (hello.install ? (
              <Button
                data-testid="github-disconnect"
                onClick={async () => {
                  await api('/github/install', { method: 'DELETE' })
                  await load()
                }}
              >
                {W.disconnect}
              </Button>
            ) : (
              <Button
                tone="primary"
                data-testid="github-connect"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  setTrouble(null)
                  try {
                    const r = await api<{ url: string }>(linked === false ? '/github/me/start' : '/github/start', { method: 'POST' })
                    window.location.assign(r.url)
                  } catch (e) {
                    setTrouble(e instanceof Refused ? e.message : String(e))
                    setBusy(false)
                  }
                }}
              >
                {busy ? W.connecting : linked === false ? W.linkYoursFirst : W.connect}
              </Button>
            ))}
        </div>
      </Panel>
    </section>
  )
}

type Me = { configured: boolean; linked: { login: string; avatar_url: string | null } | null }

/** In Account settings: who you are on GitHub, yours to connect. */
export function GithubAccount() {
  const [me, setMe] = useState<Me | null>(() => known<Me>('/github/me') ?? null)
  const [busy, setBusy] = useState(false)
  const [trouble, setTrouble] = useState<string | null>(null)
  const load = useCallback(async () => setMe(await ahead<Me>('/github/me')), [])

  useEffect(() => {
    /* Back from GitHub with its code: finished here, with this session,
       and the address put back. */
    const q = new URLSearchParams(window.location.search)
    const code = q.get('code')
    const state = q.get('state')
    if (q.get('github') === 'linked' && code && state) {
      window.history.replaceState(window.history.state, '', window.location.pathname)
      setBusy(true)
      void api('/github/me', { method: 'POST', body: JSON.stringify({ code, state }) })
        .catch((e) => setTrouble(e instanceof Refused ? e.message : String(e)))
        .finally(() => {
          setBusy(false)
          void load()
        })
    } else {
      void load().catch(() => {})
    }
  }, [load])

  if (!me?.configured) return null
  return (
    <section data-testid="github-me" className="mt-9 flex flex-col gap-3">
      <SectionHead>{W.yours}</SectionHead>
      <Panel>
        <div className="flex min-h-[56px] items-center gap-3 px-4 py-3">
          <Icon name="github" size={20} className="text-ink" />
          <div className="flex min-w-px flex-1 flex-col gap-1">
            <span className="text-base text-ink">{me.linked ? W.yoursAs(me.linked.login) : W.yours}</span>
            <span className="text-sm" style={{ color: trouble ? 'var(--danger)' : 'var(--ink-3)' }}>
              {trouble ?? W.yoursHint}
            </span>
          </div>
          {me.linked ? (
            <Button
              data-testid="github-me-unlink"
              onClick={async () => {
                await api('/github/me', { method: 'DELETE' })
                await load()
              }}
            >
              {W.unlinkYours}
            </Button>
          ) : (
            <Button
              tone="primary"
              data-testid="github-me-link"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setTrouble(null)
                try {
                  window.location.assign((await api<{ url: string }>('/github/me/start', { method: 'POST' })).url)
                } catch (e) {
                  setTrouble(e instanceof Refused ? e.message : String(e))
                  setBusy(false)
                }
              }}
            >
              {busy ? W.connecting : W.linkYours}
            </Button>
          )}
        </div>
      </Panel>
    </section>
  )
}

type Repo = { id: number; name: string; private: boolean; project_id: string | null }
type Link = { repo_id: string; repo_name: string; private: boolean; issues: boolean; linked_by_name: string; stopped_at: string | null }

/** In a project's settings: which repository is its, for whoever may change its settings. */
export function ProjectGithub({ projectId, may }: { projectId: string; may: boolean }) {
  const [hello, setHello] = useState<Hello | null>(() => known<Hello>('/github') ?? null)
  const [link, setLink] = useState<Link | null>(() => known<{ link: Link | null }>(`/projects/${projectId}/github`)?.link ?? null)
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [trouble, setTrouble] = useState<string | null>(null)
  /* The switch moves when pressed, not when the server has answered. */
  const [syncing, setSyncing] = useState<boolean | null>(null)

  const load = useCallback(async () => {
    const [h, l] = await Promise.all([ahead<Hello>('/github'), ahead<{ link: Link | null }>(`/projects/${projectId}/github`)])
    setHello(h)
    setLink(l.link)
    if (h.install && may) setRepos((await api<{ repos: Repo[] }>('/github/repos')).repos)
  }, [projectId, may])
  useEffect(() => void load().catch(() => {}), [load])

  if (!hello?.configured) return null
  return (
    <section data-testid="project-github" className="flex flex-col gap-3">
      <SectionHead>{W.head}</SectionHead>
      <Panel>
        <div className="flex min-h-[56px] items-center gap-3 px-4 py-3">
          <Icon name="github" size={20} className="text-ink" />
          <div className="flex min-w-px flex-1 flex-col gap-1">
            {hello.install && may ? (
              <select
                data-testid="github-repo"
                aria-label={W.repository}
                data-pill
                value={link?.repo_id ?? ''}
                onChange={async (e) => {
                  setTrouble(null)
                  try {
                    if (!e.target.value) await api(`/projects/${projectId}/github`, { method: 'DELETE' })
                    else
                      await api(`/projects/${projectId}/github`, {
                        method: 'PUT',
                        body: JSON.stringify({ repo_id: Number(e.target.value) }),
                      })
                  } catch (err) {
                    setTrouble(err instanceof Refused ? err.message : String(err))
                  }
                  await load()
                }}
                className="h-8 max-w-full rounded-full bg-transparent px-3 text-base text-ink"
                style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}
              >
                <option value="">{W.noRepository}</option>
                {(repos ?? (link ? [{ id: Number(link.repo_id), name: link.repo_name, private: true, project_id: projectId }] : [])).map(
                  (r) => (
                    <option key={r.id} value={String(r.id)} disabled={Boolean(r.project_id && r.project_id !== projectId)}>
                      {r.name}
                      {r.project_id && r.project_id !== projectId ? ` — ${W.takenBy}` : ''}
                    </option>
                  ),
                )}
              </select>
            ) : (
              <span className="text-base text-ink">{link?.repo_name ?? (hello.install ? W.noRepository : W.ownerConnects)}</span>
            )}
            <span className="text-sm" style={{ color: trouble || link?.stopped_at ? 'var(--danger)' : 'var(--ink-3)' }}>
              {trouble ?? (link ? (link.stopped_at ? W.stopped(link.linked_by_name) : W.linkedBy(link.linked_by_name)) : W.linkHint)}
            </span>
          </div>
          {link?.stopped_at && may && (
            /* Linked again as whoever presses it, who is who it acts as now. */
            <Button
              data-testid="github-relink"
              onClick={async () => {
                setTrouble(null)
                try {
                  await api(`/projects/${projectId}/github`, {
                    method: 'PUT',
                    body: JSON.stringify({ repo_id: Number(link.repo_id), issues: link.issues, confirm: link.repo_name }),
                  })
                } catch (err) {
                  setTrouble(err instanceof Refused ? err.message : String(err))
                }
                await load()
              }}
            >
              {W.relink}
            </Button>
          )}
        </div>
        {link && (
          <>
            <Hairline inset={16} />
            {/* Code, or code and issues — chosen here, not a setting with a
                default: A public repository is
                confirmed by its name, since all of it becomes public. */}
            <div className="flex min-h-[56px] items-center gap-4 px-4 py-3">
              <span className="flex min-w-px flex-1 flex-col gap-1">
                <span className="text-base text-ink">{W.syncIssues}</span>
                <span className="text-sm text-ink-3">{W.syncIssuesHint}</span>
              </span>
              <Switch
                testId="github-issues"
                said={W.syncIssues}
                on={syncing ?? link.issues}
                disabled={!may}
                onChange={async (on) => {
                  let confirm: string | undefined
                  if (on && !link.private) {
                    confirm = window.prompt(W.confirmPublic(link.repo_name)) ?? undefined
                    if (confirm === undefined) return
                  }
                  setTrouble(null)
                  setSyncing(on)
                  try {
                    await api(`/projects/${projectId}/github`, {
                      method: 'PUT',
                      body: JSON.stringify({ repo_id: Number(link.repo_id), issues: on, ...(confirm ? { confirm } : {}) }),
                    })
                  } catch (err) {
                    setTrouble(err instanceof Refused ? err.message : String(err))
                  }
                  await load()
                  setSyncing(null)
                }}
              />
            </div>
          </>
        )}
      </Panel>
    </section>
  )
}

/** On a task: the pull requests that name it, as GitHub last said they stand. */
export function PullsOnTask({
  pulls,
  issue = null,
  taskId,
  canMerge = false,
  onMerged,
}: {
  pulls: PullOnTask[]
  issue?: { number: number; repo_name: string; url: string } | null
  /** The task they are on, for Approve & merge. */
  taskId?: string
  /** `pull.merge` on the project. GitHub is asked as well, when the window opens. */
  canMerge?: boolean
  /** Read the task again once one is merged: its row, its list, its approvals. */
  onMerged?: () => void | Promise<void>
}) {
  const [merging, setMerging] = useState<{ pull: PullOnTask; first: PullToMerge | null } | null>(null)
  if (pulls.length === 0 && !issue) return null
  return (
    <section data-testid="task-pulls" className="flex flex-col gap-2">
      <SectionHead>{W.onGithub}</SectionHead>
      <Panel>
        {issue && (
          <a
            data-issue={issue.number}
            href={issue.url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[48px] items-center gap-3 px-4 py-2 text-base mouse:hover:bg-[var(--hover)]"
          >
            <Icon name="github" size={16} className="text-ink" />
            <span className="min-w-px flex-1 truncate text-ink">{W.issueIn(issue.repo_name)}</span>
            <span className="shrink-0 text-sm tabular-nums text-ink-3">#{issue.number}</span>
          </a>
        )}
        {issue && pulls.length > 0 && <Hairline inset={16} />}
        {pulls.map((p, i) => {
          const mayMerge = Boolean(taskId) && canMerge && mergeOffered(p)
          return (
            <div key={`${p.repo_name}#${p.number}`} className="contents">
              {i > 0 && <Hairline inset={16} />}
              <div className="@container flex min-h-[48px] items-center gap-2 pr-4 mouse:hover:bg-[var(--hover)]">
                <a
                  data-pull={p.number}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-base"
                >
                  <Icon name={standing(p).glyph} size={16} style={{ color: standing(p).color }} />
                  {/* Only the title gives way; what stands after it is short and
                      is kept whole, the pill above all — a review cut to
                      "Approv…" says less than a shorter title does. On a phone
                      "Closes it", the size and who merged it go, to leave the
                      title some room. */}
                  <span className="min-w-0 grow truncate text-ink">{p.title}</span>
                  {/* Whose it is: who opened it and from which branch —
                      a fork's says so by its owner. Gives way before the
                      title does, and goes on a narrow row. */}
                  {(p.author_login || p.head_label) && (
                    <span data-whose className="min-w-0 max-w-[240px] shrink truncate text-sm text-ink-3 @max-[640px]:hidden">
                      {whose(p.author_login, p.head_label)}
                    </span>
                  )}
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="shrink-0 text-sm tabular-nums text-ink-3">#{p.number}</span>
                    <StatePill p={p} />
                    {review(p) && <span className="whitespace-nowrap text-sm text-ink-2">{review(p)}</span>}
                    <ChecksMark p={p} />
                    {p.state === 'open' && p.mergeable === false && (
                      <span data-conflicts className="whitespace-nowrap text-sm" style={{ color: 'var(--gh-closed)' }}>
                        {W.conflicts}
                      </span>
                    )}
                    {p.state === 'open' && <Size p={p} />}
                    {p.state === 'merged' && merged(p) && (
                      <span data-merged-by className="whitespace-nowrap text-sm text-ink-3 @max-[480px]:hidden">
                        {merged(p)}
                      </span>
                    )}
                    {p.closes && p.state !== 'closed' && (
                      <span className="whitespace-nowrap text-sm text-ink-3 @max-[480px]:hidden">{W.closes}</span>
                    )}
                  </span>
                </a>
                {p.state === 'merged' && <Deploys deploys={p.deploys ?? []} />}
                {mayMerge && taskId && (
                  <button
                    type="button"
                    data-testid="approve-merge"
                    aria-label={W.approveMerge}
                    data-control
                    /* Read ahead on the way to the press, so the window opens whole. */
                    onPointerEnter={() => void readAhead(taskId, p.number)}
                    onFocus={() => void readAhead(taskId, p.number)}
                    onClick={() => {
                      const key = `${taskId}#${p.number}`
                      const had = ready.get(key) ?? null
                      if (had) {
                        setMerging({ pull: p, first: had })
                        return
                      }
                      /* Not read yet: up to ~400 ms for it, then the window
                         with its line saying GitHub is being asked. */
                      let opened = false
                      const late = setTimeout(() => {
                        opened = true
                        setMerging({ pull: p, first: null })
                      }, 400)
                      void readAhead(taskId, p.number).finally(() => {
                        clearTimeout(late)
                        if (!opened) setMerging({ pull: p, first: ready.get(key) ?? null })
                      })
                    }}
                    className="inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap transition-transform active:scale-[0.97]"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    {/* On a phone the short word, so the row keeps its title. */}
                    <span className="@max-[480px]:hidden">{W.approveMerge}</span>
                    <span className="hidden @max-[480px]:inline">{W.merge}</span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </Panel>
      {merging && taskId && (
        <MergeDialog
          taskId={taskId}
          pull={merging.pull}
          first={merging.first}
          onClose={() => setMerging(null)}
          onMerged={() => {
            ready.delete(`${taskId}#${merging.pull.number}`)
            setMerging(null)
            void onMerged?.()
          }}
        />
      )}
    </section>
  )
}

/* Offered only while GitHub last said it could be: open, not a draft,
   checks not failed, no conflict, into the project's repository as linked
   now. The window asks GitHub again, and the server again after that. */
function mergeOffered(p: PullOnTask): boolean {
  return p.state === 'open' && !p.draft && p.checks !== 'failure' && p.mergeable !== false && p.linked !== false && p.from_fork !== true
}

/* @login · owner:branch, whichever is known. */
function whose(login: string | null | undefined, label: string | null | undefined): string {
  return [login ? `@${login}` : null, label].filter(Boolean).join(' · ')
}

/* +120 −14 · 6 files — GitHub's own counts; the code stays on GitHub. */
function Size({ p }: { p: Pick<PullOnTask, 'additions' | 'deletions' | 'changed_files'> }) {
  if (p.additions == null || p.deletions == null) return null
  return (
    <span data-size className="whitespace-nowrap text-sm tabular-nums text-ink-3 @max-[480px]:hidden">
      <span style={{ color: 'var(--gh-open)' }}>+{p.additions}</span> <span style={{ color: 'var(--gh-closed)' }}>−{p.deletions}</span>
      {p.changed_files != null && ` · ${W.size(p.changed_files)}`}
    </span>
  )
}

/* Who merged it: the person, when it was pressed here; GitHub's login otherwise. */
function merged(p: PullOnTask): string | null {
  if (p.merged_by_name) return W.mergedBy(p.merged_by_name, p.merged_at ? dayMonth(new Date(p.merged_at)) : '')
  if (p.merged_login) return W.mergedByLogin(p.merged_login)
  return null
}

/* What GitHub said last, kept for the window: read on the way to the press. */
const ready = new Map<string, PullToMerge>()
const reading = new Map<string, Promise<void>>()
function readAhead(taskId: string, number: number): Promise<void> {
  const key = `${taskId}#${number}`
  const going = reading.get(key)
  if (going) return going
  const p = api<PullToMerge>(`/tasks/${taskId}/pulls/${number}/merge`)
    .then((r) => {
      ready.set(key, r)
    })
    .catch(() => {})
    .finally(() => {
      reading.delete(key)
    })
  reading.set(key, p)
  return p
}

const codeOf = (e: unknown): string => {
  const said = e instanceof Refused ? (e.said as { error?: { code?: unknown } } | undefined) : undefined
  return typeof said?.error?.code === 'string' ? said.error.code : 'other'
}
const whyIs = (code: string): string => W.why[code] ?? W.why.other ?? ''
/* A refusal by GitHub itself is said in GitHub's own words, which the
   server passes on; every other one in ours. */
const refusalOf = (e: unknown): string => {
  const code = codeOf(e)
  const said = e instanceof Refused ? (e.said as { error?: { github?: unknown } } | undefined) : undefined
  const github = typeof said?.error?.github === 'string' && said.error.github ? said.error.github : null
  return (code === 'refused_by_github' || code === 'github_forbidden') && github ? W.githubRefused(github) : whyIs(code)
}

/**
 * The window that says exactly what a merge does:
 * what goes into what, how, how big, whether its checks passed — and the
 * press, which is the only thing that merges. Read live from GitHub as the
 * person; the commit it shows is the one merged, or nothing is.
 */
function MergeDialog({
  taskId,
  pull,
  first,
  onClose,
  onMerged,
}: {
  taskId: string
  pull: PullOnTask
  first: PullToMerge | null
  onClose: () => void
  onMerged: () => void
}) {
  const [now, setNow] = useState<PullToMerge | null>(first)
  const [refusal, setRefusal] = useState<string | null>(null)
  const [method, setMethod] = useState<string | null>(first?.methods[0] ?? null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    /* Asked again on opening, so what is pressed is what GitHub has now. */
    let gone = false
    api<PullToMerge>(`/tasks/${taskId}/pulls/${pull.number}/merge`)
      .then((r) => {
        if (gone) return
        ready.set(`${taskId}#${pull.number}`, r)
        setNow(r)
        setMethod((m) => (m && r.methods.includes(m) ? m : (r.methods[0] ?? null)))
      })
      .catch((e) => {
        if (!gone) setRefusal(refusalOf(e))
      })
    return () => {
      gone = true
    }
  }, [taskId, pull.number])

  const go = async () => {
    if (!now || !method) return
    setBusy(true)
    setRefusal(null)
    try {
      await api(`/tasks/${taskId}/pulls/${pull.number}/merge`, {
        method: 'POST',
        body: JSON.stringify({ merge: true, method, head_sha: now.head_sha }),
      })
      onMerged()
    } catch (e) {
      setRefusal(refusalOf(e))
      setBusy(false)
    }
  }

  const why = now && !now.may ? whyIs(now.why_not ?? 'other') : null
  const off = busy || !now?.may || !method
  const ways: Record<string, { word: string; hint: (base: string) => string }> = {
    squash: { word: W.squash, hint: W.squashHint },
    merge: { word: W.mergeCommit, hint: W.mergeCommitHint },
    rebase: { word: W.rebase, hint: W.rebaseHint },
  }
  return (
    <Dialog
      title={W.mergeTitle(pull.number)}
      testId="merge-dialog"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          {/* In the footer, whose height is fixed, so a refusal does not
              grow the window under the pointer. */}
          <p
            role="alert"
            data-testid="merge-refusal"
            className="mr-auto min-w-px truncate text-sm text-danger"
            title={refusal ?? why ?? ''}
          >
            {refusal ?? why}
          </p>
          <button type="button" onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
            {W.cancel}
          </button>
          <Button tone="primary" data-testid="merge-go" disabled={off} onClick={() => void go()} style={{ opacity: off ? 0.5 : 1 }}>
            {busy ? W.merging : W.merge}
          </Button>
        </div>
      }
    >
      {/* Its height kept from the first frame, whatever GitHub answers:
          room for the title, what into what, the size and three ways. */}
      <div className="flex min-h-[256px] flex-col gap-3 px-4 pt-2 pb-4">
        {/* The title, and who opened it — on one line, so the window keeps its height. */}
        <p className="flex min-w-0 items-baseline gap-2">
          <span className="min-w-0 truncate text-base text-ink">{now?.title ?? pull.title}</span>
          {(now?.author_login ?? pull.author_login) && (
            <span data-testid="merge-who" className="shrink-0 text-sm text-ink-3">
              {W.openedBy(`@${now?.author_login ?? pull.author_login}`)}
            </span>
          )}
        </p>
        {now ? (
          <>
            {/* What goes into what: the branch, then its base. */}
            <p data-testid="merge-what" className="flex min-w-0 items-center gap-2 text-sm text-ink-2">
              {/* owner:branch, so a fork's is seen for one. */}
              <code className="min-w-0 truncate rounded-[var(--r-tile)] bg-sunken px-1 font-mono text-sm">{now.head_label}</code>
              <span className="shrink-0 text-ink-3" role="img" aria-label={W.into}>
                →
              </span>
              <code className="min-w-0 truncate rounded-[var(--r-tile)] bg-sunken px-1 font-mono text-sm">{now.base_ref}</code>
            </p>
            <p className="flex min-h-5 items-center gap-2 text-sm text-ink-3">
              <ChecksMark p={{ ...pull, state: 'open', checks: now.checks }} />
              <Size p={now} />
              <a href={now.files_url} target="_blank" rel="noreferrer" className="ml-auto whitespace-nowrap text-sm text-accent">
                {W.viewChanges}
              </a>
            </p>
            {now.may && (
              <fieldset className="flex flex-col gap-1">
                <legend className="pb-1 text-sm text-ink-3">{W.how}</legend>
                {now.methods.map((m) => (
                  <label key={m} className="flex min-h-8 cursor-pointer items-center gap-2 text-sm text-ink">
                    <input
                      type="radio"
                      name="merge-method"
                      value={m}
                      data-method={m}
                      checked={method === m}
                      onChange={() => setMethod(m)}
                    />
                    <span className="shrink-0">{ways[m]?.word ?? m}</span>
                    <span className="min-w-px truncate text-ink-3">{ways[m]?.hint(now.base_ref)}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </>
        ) : (
          !refusal && <p className="text-sm text-ink-3">{W.reading}</p>
        )}
      </div>
    </Dialog>
  )
}

/*
 * Where a pull request stands, as GitHub draws it: the glyph, the colour and
 * the word go together, so the state is read three ways at once rather than
 * guessed from a tinted logo and a grey caption. A draft is a draft before it
 * is open — GitHub says "Draft", not "Open", on one.
 */
export function standing(p: { state: string; draft: boolean }): {
  key: 'open' | 'merged' | 'closed' | 'draft'
  glyph: 'pullOpen' | 'pullMerged' | 'pullClosed' | 'pullDraft'
  color: string
  word: string
} {
  if (p.state === 'merged') return { key: 'merged', glyph: 'pullMerged', color: 'var(--gh-merged)', word: W.merged }
  if (p.state === 'closed') return { key: 'closed', glyph: 'pullClosed', color: 'var(--gh-closed)', word: W.closed }
  if (p.draft) return { key: 'draft', glyph: 'pullDraft', color: 'var(--gh-draft)', word: W.draft }
  return { key: 'open', glyph: 'pullOpen', color: 'var(--gh-open)', word: W.open }
}

/* The state as a word in its colour, on a wash of it — the label pill's
   family, at its height, and never shortened. */
export function StatePill({ p }: { p: { state: string; draft: boolean } }) {
  const s = standing(p)
  return (
    <span
      data-pull-state={s.key}
      className="inline-flex h-5 shrink-0 items-center px-2 text-xs font-medium whitespace-nowrap"
      style={{
        color: s.color,
        background: `color-mix(in var(--mark-space), ${s.color} var(--mark-wash-pct), transparent)`,
        borderRadius: 'var(--r-pill)',
        letterSpacing: 'var(--track-body)',
      }}
    >
      {s.word}
    </span>
  )
}

/* What the reviewers said, while there is still something for them to say. */
export function review(p: { state: string; review?: string | null }): string | null {
  if (p.state !== 'open') return null
  if (p.review === 'approved') return W.approved
  if (p.review === 'changes') return W.changes
  if (p.review === 'requested') return W.inReview
  return null
}

/* The checks as one mark, apart from the state: a tick, a cross, or an amber
   dot while they run. Named for whoever cannot see the colour. */
export function ChecksMark({ p }: { p: { state: string; checks?: string | null } }) {
  if (p.state !== 'open' || !p.checks) return null
  const [label, color] =
    p.checks === 'success'
      ? [W.checksPassed, 'var(--gh-open)']
      : p.checks === 'failure'
        ? [W.checksFailed, 'var(--gh-closed)']
        : [W.checksRunning, 'var(--gh-running)']
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-checks={p.checks}
      className="flex size-4 shrink-0 items-center justify-center"
      style={{ color }}
    >
      {p.checks === 'success' ? (
        <Icon name="check" size={16} />
      ) : p.checks === 'failure' ? (
        <Icon name="close" size={16} />
      ) : (
        <span className="size-2 rounded-full" style={{ background: color }} />
      )}
    </span>
  )
}

/*
 * After the merge, where it went and how that ended — the latest deploy in
 * each environment, two at most, as GitHub reported it:
 * an amber dot while it deploys,
 * GitHub's green tick deployed, a red cross failed. Each opens the
 * environment, or the deploy's log, on its own; a phone keeps the word and
 * drops the environment.
 */
/** Where a deploy's link goes, said in its tooltip before it is pressed. */
function hostOf(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

function Deploys({ deploys }: { deploys: PullDeploy[] }) {
  const shown = deploys.filter((d) => d.state === 'deploying' || d.state === 'deployed' || d.state === 'failed').slice(0, 2)
  if (!shown.length) return null
  return (
    <span className="flex shrink-0 items-center gap-3">
      {shown.map((d) => {
        const [long, short, color] =
          d.state === 'deployed'
            ? [W.deployed(d.environment), W.deployedShort, 'var(--gh-open)']
            : d.state === 'failed'
              ? [W.deployFailed(d.environment), W.deployFailedShort, 'var(--gh-closed)']
              : [W.deploying(d.environment), W.deployingShort, 'var(--gh-running)']
        const inner = (
          <>
            <span className="flex size-4 shrink-0 items-center justify-center" style={{ color }} aria-hidden>
              {d.state === 'deployed' ? (
                <Icon name="check" size={16} />
              ) : d.state === 'failed' ? (
                <Icon name="close" size={16} />
              ) : (
                <span className="size-2 rounded-full" style={{ background: color }} />
              )}
            </span>
            <span className="max-w-[240px] truncate @max-[480px]:hidden">{long}</span>
            <span className="hidden @max-[480px]:inline">{short}</span>
          </>
        )
        const look = `flex h-7 min-w-0 items-center gap-1 whitespace-nowrap text-sm ${d.state === 'failed' ? '' : 'text-ink-2'}`
        const style = d.state === 'failed' ? { color } : undefined
        return d.url ? (
          <a
            key={d.environment}
            data-deploy={d.state}
            href={d.url}
            target="_blank"
            rel="noreferrer"
            title={`${long} — ${hostOf(d.url)}`}
            className={`${look} mouse:hover:underline`}
            style={style}
          >
            {inner}
          </a>
        ) : (
          <span key={d.environment} data-deploy={d.state} title={long} className={look} style={style}>
            {inner}
          </span>
        )
      })}
    </span>
  )
}
