import { idOf, SHA, text, ZEROS, type Fact } from '../forge.js'
import { bodyId, hostJson, HostRefused, PATH, repositoryPage, sameSecret, type Provider } from './reach.js'

/**
 * GitLab — gitlab.com or one of your own.
 *
 * Its webhooks: https://docs.gitlab.com/user/project/integrations/webhooks/
 * and their bodies: https://docs.gitlab.com/user/project/integrations/webhook_events/
 * The API, v4, with a project access token in `PRIVATE-TOKEN`.
 */

const api = (base: string) => `${base}/api/v4`
const auth = (token: string) => ({ 'private-token': token })

type Project = {
  id?: unknown
  path_with_namespace?: unknown
  web_url?: unknown
  visibility?: unknown
  default_branch?: unknown
  permissions?: { project_access?: { access_level?: unknown } | null; group_access?: { access_level?: unknown } | null } | null
}

/* A pipeline's status, as the task's checks mark says it; anything else (canceled, skipped, manual) changes nothing. */
const PIPELINE: Record<string, 'pending' | 'success' | 'failure'> = {
  created: 'pending',
  waiting_for_resource: 'pending',
  preparing: 'pending',
  pending: 'pending',
  running: 'pending',
  scheduled: 'pending',
  success: 'success',
  failed: 'failure',
}

export const gitlab: Provider = {
  host: 'gitlab',
  checksBeforeBody: true,

  secretHeader: (h) => h('x-gitlab-token'),

  /* GitLab sends the secret as it is: compared, never parsed. */
  signed: (h, _raw, secret) => {
    const said = h('x-gitlab-token')
    return Boolean(said) && sameSecret(said!, secret)
  },

  delivery: (h, raw) => h('idempotency-key') ?? h('webhook-id') ?? h('x-gitlab-event-uuid') ?? bodyId(raw),

  event: (h) => h('x-gitlab-event') ?? null,

  kept: (event) => event === 'Push Hook' || event === 'Merge Request Hook' || event === 'Pipeline Hook',

  repoOf: (p) => idOf((p.project as { id?: unknown } | undefined)?.id) ?? idOf(p.project_id),

  facts(event, p: Record<string, any>, repoId): Fact[] {
    if (event === 'Merge Request Hook') {
      const a = p.object_attributes ?? {}
      const number = idOf(a.iid)
      if (!number) return []
      const state = a.state === 'merged' ? 'merged' : a.state === 'closed' ? 'closed' : 'open'
      const action = typeof a.action === 'string' ? a.action : ''
      const changes = p.changes && typeof p.changes === 'object' ? (p.changes as Record<string, unknown>) : {}
      const sha = typeof a.last_commit?.id === 'string' && SHA.test(a.last_commit.id) ? (a.last_commit.id as string) : null
      return [
        {
          kind: 'change',
          number,
          title: text(a.title, 300) ?? '',
          body: text(a.description, 20_000) ?? '',
          /* The event's user is whoever acted; on `open` that is its author. */
          author: action === 'open' ? text(p.user?.username, 255) : null,
          headRef: text(a.source_branch, 255),
          headSha: sha,
          state,
          draft: a.draft === true || a.work_in_progress === true,
          ...(action === 'approved' || action === 'approval'
            ? { review: 'approved' as const }
            : action === 'unapproved' || action === 'unapproval'
              ? { review: null }
              : {}),
          inside: idOf(a.source_project_id) === repoId && idOf(a.target_project_id) === repoId,
          moves:
            ['open', 'reopen', 'close', 'merge'].includes(action) ||
            (action === 'update' && ('draft' in changes || 'work_in_progress' in changes)),
        },
      ]
    }
    if (event === 'Pipeline Hook') {
      const a = p.object_attributes ?? {}
      const state = PIPELINE[String(a.status ?? '')]
      if (!state || typeof a.sha !== 'string' || !SHA.test(a.sha)) return []
      /* One pipeline a commit, the latest saying how it stands. */
      return [{ kind: 'checks', sha: a.sha, state, sticky: false }]
    }
    if (event === 'Push Hook') {
      const ref = String(p.ref ?? '')
      if (!ref.startsWith('refs/heads/') || ZEROS.test(String(p.after ?? ''))) return []
      const commits = Array.isArray(p.commits) ? (p.commits as { message?: unknown }[]) : []
      return [
        {
          kind: 'push',
          branch: ref.slice('refs/heads/'.length).slice(0, 255),
          created: ZEROS.test(String(p.before ?? '')),
          messages: commits.slice(0, 100).map((c) => text(c?.message, 20_000) ?? ''),
          defaultBranch: text(p.project?.default_branch, 255),
        },
      ]
    }
    return []
  },

  async read(base, path, token) {
    const p = await hostJson<Project>(`${api(base)}/projects/${encodeURIComponent(path)}`, { headers: auth(token) })
    const id = idOf(p?.id)
    const name = text(p?.path_with_namespace, 255)
    if (!id || !name || !PATH.test(name)) throw new HostRefused(502)
    const level = Math.max(
      Number(p.permissions?.project_access?.access_level ?? 0) || 0,
      Number(p.permissions?.group_access?.access_level ?? 0) || 0,
    )
    return {
      id,
      name,
      webUrl: repositoryPage(base, name, p.web_url),
      private: p.visibility !== 'public',
      defaultBranch: text(p.default_branch, 255),
      /* Maintainer is 40; adding a webhook needs it. */
      mayHook: level >= 40,
    }
  },

  async hook(base, repo, token, url, secret) {
    const h = await hostJson<{ id?: unknown }>(`${api(base)}/projects/${repo.id}/hooks`, {
      method: 'POST',
      headers: auth(token),
      body: {
        url,
        token: secret,
        push_events: true,
        merge_requests_events: true,
        pipeline_events: true,
        enable_ssl_verification: url.startsWith('https://'),
      },
    })
    const id = idOf(h?.id)
    if (!id) throw new HostRefused(502)
    return id
  },

  async unhook(base, repo, token, hookId) {
    await hostJson(`${api(base)}/projects/${repo.id}/hooks/${hookId}`, { method: 'DELETE', headers: auth(token) })
  },
}
