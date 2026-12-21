import { useCallback, useEffect, useState } from 'react'
import type { ChangeOnTask } from '@tracker/shared-schema'
import { api, Refused } from '../data/api.js'
import { ahead, known } from '../data/ahead.js'
import { FORGE as W } from '../words/forge.js'
import { GITHUB as G } from '../words/github.js'
import { Icon } from './glyphs.jsx'
import { Button, Hairline, Panel, SectionHead } from './kit.jsx'
import { linkField, SecretInput } from './kit/fields.jsx'
import { ChecksMark, review, standing, StatePill } from './Github.jsx'

/**
 * GitLab and Gitea: a project's repository on
 * one of them, connected with a token, and the merge and pull requests on
 * a task.
 */

type Host = 'gitlab' | 'gitea'
type Link = {
  host: Host
  base_url: string
  repo_name: string
  web_url: string
  private: boolean
  linked_by: string
  linked_by_name: string
  created_at: string
  stopped_at: string | null
}
type Answer = { link: Link | null; github: boolean }

const NAME: Record<Host, string> = { gitlab: 'GitLab', gitea: 'Gitea' }

const field = 'h-8 w-full rounded-[var(--r-tile)] bg-sunken px-2 text-base text-ink outline-none placeholder:text-[var(--ink-3)]'

/** In a project's settings: its repository on GitLab or Gitea. */
export function ProjectForge({ projectId, may }: { projectId: string; may: boolean }) {
  const path = `/projects/${projectId}/forge`
  const [answer, setAnswer] = useState<Answer | null>(() => known<Answer>(path))
  const [host, setHost] = useState<Host>('gitlab')
  const [url, setUrl] = useState('')
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [trouble, setTrouble] = useState<string | null>(null)

  const load = useCallback(async (again = false) => setAnswer(await ahead<Answer>(path, again)), [path])
  useEffect(() => void load().catch(() => {}), [load])

  if (!answer) return null
  const { link } = answer
  /* Nothing to say to somebody who may not connect one. */
  if (!link && !may) return null
  /* One code host a project: GitHub's section says which. */
  if (!link && answer.github) {
    return (
      <section data-testid="project-forge" className="flex flex-col gap-3">
        <SectionHead>{W.head}</SectionHead>
        <p className="px-4 text-sm text-ink-3">{W.githubFirst}</p>
      </section>
    )
  }

  const act = async (how: () => Promise<unknown>) => {
    setTrouble(null)
    setBusy(true)
    try {
      await how()
      setToken('')
    } catch (err) {
      setTrouble(err instanceof Refused ? err.message : String(err))
    }
    await load(true).catch(() => {})
    setBusy(false)
  }

  return (
    <section data-testid="project-forge" className="flex flex-col gap-3">
      <SectionHead>{W.head}</SectionHead>
      <Panel>
        {link ? (
          <div className="flex min-h-[56px] items-center gap-3 px-4 py-3">
            <Icon name="code" size={20} className="text-ink" />
            <div className="flex min-w-px flex-1 flex-col gap-1">
              <a
                data-testid="forge-repo"
                href={link.web_url}
                target="_blank"
                rel="noreferrer"
                className="truncate text-base text-ink mouse:hover:underline"
              >
                {NAME[link.host]} · {link.repo_name}
              </a>
              <span className="text-sm" style={{ color: trouble || link.stopped_at ? 'var(--danger)' : 'var(--ink-3)' }}>
                {trouble ?? (link.stopped_at ? W.stopped(link.linked_by_name) : W.linkedBy(link.linked_by_name))}
              </span>
            </div>
            {may && (
              <Button data-testid="forge-disconnect" disabled={busy} onClick={() => void act(() => api(path, { method: 'DELETE' }))}>
                {busy ? W.disconnecting : W.disconnect}
              </Button>
            )}
          </div>
        ) : (
          /* Connecting says what it does before the press, and does nothing until it. */
          <form
            data-testid="forge-connect"
            className="flex flex-col gap-3 px-4 py-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (busy || !url.trim() || !token.trim()) return
              void act(() => api(path, { method: 'PUT', body: JSON.stringify({ host, url: url.trim(), token: token.trim() }) }))
            }}
          >
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-2">{W.address}</span>
              <div className="flex gap-2">
                <select
                  data-testid="forge-host"
                  aria-label={W.host}
                  data-pill
                  value={host}
                  onChange={(e) => setHost(e.target.value as Host)}
                  className="h-8 shrink-0 rounded-full bg-transparent px-3 text-base text-ink"
                  style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}
                >
                  <option value="gitlab">GitLab</option>
                  <option value="gitea">Gitea</option>
                </select>
                <input
                  {...linkField}
                  data-testid="forge-url"
                  aria-label={W.address}
                  placeholder={host === 'gitlab' ? 'https://gitlab.com/group/project' : 'https://gitea.example.com/owner/repo'}
                  maxLength={600}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className={field}
                />
              </div>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-sm text-ink-2">{W.token}</span>
              <SecretInput
                data-testid="forge-token"
                maxLength={512}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className={field}
              />
              <span className="text-sm text-ink-3">{host === 'gitlab' ? W.tokenHintGitlab : W.tokenHintGitea}</span>
            </label>
            <p className="text-sm text-ink-3">{W.connectHint}</p>
            {trouble && (
              <p data-testid="forge-trouble" role="alert" className="text-sm" style={{ color: 'var(--danger)' }}>
                {trouble}
              </p>
            )}
            <div className="flex justify-end">
              <Button tone="primary" type="submit" data-testid="forge-connect-button" disabled={busy || !url.trim() || !token.trim()}>
                {busy ? W.connecting : W.connect}
              </Button>
            </div>
          </form>
        )}
      </Panel>
    </section>
  )
}

/** On a task: the merge requests (GitLab) and pull requests (Gitea) that name it. */
export function ChangesOnTask({ changes }: { changes: ChangeOnTask[] }) {
  if (changes.length === 0) return null
  const host = changes[0]!.host === 'gitea' ? 'gitea' : 'gitlab'
  /* GitLab writes a merge request `!7`, Gitea a pull request `#7`. */
  const markOf = (c: ChangeOnTask) => (c.host === 'gitea' ? '#' : '!')
  return (
    <section data-testid="task-changes" className="flex flex-col gap-2">
      <SectionHead>{host === 'gitlab' ? W.onGitlab : W.onGitea}</SectionHead>
      <Panel>
        {changes.map((c, i) => (
          <div key={`${c.host}:${c.repo_name}${markOf(c)}${c.number}`} className="contents">
            {i > 0 && <Hairline inset={16} />}
            <a
              data-change={c.number}
              href={c.url}
              target="_blank"
              rel="noreferrer"
              className="@container flex min-h-[48px] items-center gap-3 px-4 py-2 text-base mouse:hover:bg-[var(--hover)]"
            >
              <Icon name={standing(c).glyph} size={16} style={{ color: standing(c).color }} />
              <span className="min-w-0 grow truncate text-ink">{c.title}</span>
              {c.author_login && (
                <span className="min-w-0 max-w-[240px] shrink truncate text-sm text-ink-3 @max-[640px]:hidden">@{c.author_login}</span>
              )}
              <span className="flex shrink-0 items-center gap-2">
                <span className="shrink-0 text-sm tabular-nums text-ink-3">
                  {markOf(c)}
                  {c.number}
                </span>
                <StatePill p={c} />
                {review(c) && <span className="whitespace-nowrap text-sm text-ink-2">{review(c)}</span>}
                <ChecksMark p={c} />
                {c.closes && c.state !== 'closed' && (
                  <span className="whitespace-nowrap text-sm text-ink-3 @max-[480px]:hidden">{G.closes}</span>
                )}
              </span>
            </a>
          </div>
        ))}
      </Panel>
    </section>
  )
}
