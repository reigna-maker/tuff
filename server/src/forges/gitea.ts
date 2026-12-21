import { createHmac, timingSafeEqual } from 'node:crypto'
import { idOf, SHA, text, ZEROS, type Fact } from '../forge.js'
import { bodyId, hostJson, HostRefused, PATH, repositoryPage, type Provider } from './reach.js'

/**
 * Gitea (and Forgejo, which speaks the same).
 *
 * Its webhooks: https://docs.gitea.com/usage/webhooks — signed with
 * HMAC-SHA256 of the body, hex, in `X-Gitea-Signature`. The API, v1, with
 * an access token in `Authorization: token …`. Its payloads are shaped
 * like GitHub's, which is how it is read.
 */

const api = (base: string) => `${base}/api/v1`
const auth = (token: string) => ({ authorization: `token ${token}` })

type Repo = {
  id?: unknown
  full_name?: unknown
  html_url?: unknown
  private?: unknown
  default_branch?: unknown
  permissions?: { admin?: unknown } | null
}

/* What a commit status says, as the task's checks mark does. */
const STATUS: Record<string, 'pending' | 'success' | 'failure'> = {
  pending: 'pending',
  success: 'success',
  warning: 'success',
  failure: 'failure',
  error: 'failure',
}

/* A pull request is a draft by its title's prefix, Gitea's own way of saying so. */
const DRAFT = /^\s*(\[wip\]|wip:|\[draft\]|draft:)/i

const signature = (h: (n: string) => string | undefined): string | undefined => {
  const g = h('x-gitea-signature')
  if (g) return g
  const hub = h('x-hub-signature-256')
  return hub?.startsWith('sha256=') ? hub.slice(7) : undefined
}

export const gitea: Provider = {
  host: 'gitea',
  checksBeforeBody: false,

  secretHeader: signature,

  signed(h, raw, secret) {
    const said = signature(h)
    if (!said || !/^[0-9a-f]{64}$/i.test(said)) return false
    const want = createHmac('sha256', secret).update(raw).digest()
    return timingSafeEqual(want, Buffer.from(said, 'hex'))
  },

  delivery: (h, raw) => h('x-gitea-delivery') ?? h('x-gogs-delivery') ?? bodyId(raw),

  /* The event's type when it says one — `pull_request_review_approved` — else its group. */
  event: (h) => h('x-gitea-event-type') ?? h('x-gitea-event') ?? null,

  kept: (event) =>
    [
      'push',
      'pull_request',
      'pull_request_sync',
      'pull_request_review_approved',
      'pull_request_review_rejected',
      'pull_request_review_request',
      /* The group names an older Gitea puts in X-Gitea-Event for reviews. */
      'pull_request_approved',
      'pull_request_rejected',
      'status',
    ].includes(event),

  repoOf: (p) => idOf((p.repository as { id?: unknown } | undefined)?.id),

  facts(event, p: Record<string, any>, repoId): Fact[] {
    if (event.startsWith('pull_request')) {
      const pr = p.pull_request ?? {}
      const number = idOf(pr.number ?? p.number)
      if (!number) return []
      const title = text(pr.title, 300) ?? ''
      const state = pr.merged === true ? 'merged' : pr.state === 'closed' ? 'closed' : 'open'
      const action = typeof p.action === 'string' ? p.action : ''
      const head = idOf(pr.head?.repo_id ?? pr.head?.repo?.id)
      const into = idOf(pr.base?.repo_id ?? pr.base?.repo?.id)
      const approved = event === 'pull_request_review_approved' || event === 'pull_request_approved'
      const rejected = event === 'pull_request_review_rejected' || event === 'pull_request_rejected'
      return [
        {
          kind: 'change',
          number,
          title,
          body: text(pr.body, 20_000) ?? '',
          author: text(pr.user?.login, 255),
          headRef: text(pr.head?.ref, 255),
          headSha: typeof pr.head?.sha === 'string' && SHA.test(pr.head.sha) ? pr.head.sha : null,
          state,
          draft: pr.draft === true || DRAFT.test(title),
          ...(approved
            ? { review: 'approved' as const }
            : rejected
              ? { review: 'changes' as const }
              : event === 'pull_request_review_request'
                ? { review: 'requested' as const }
                : {}),
          inside: head === repoId && into === repoId,
          moves:
            event === 'pull_request' &&
            (['opened', 'reopened', 'closed'].includes(action) || (action === 'edited' && Boolean(p.changes?.title))),
        },
      ]
    }
    if (event === 'status') {
      const state = STATUS[String(p.state ?? '')]
      if (!state || typeof p.sha !== 'string' || !SHA.test(p.sha)) return []
      /* Several reporters a commit, each its own status: one failing is the commit failing. */
      return [{ kind: 'checks', sha: p.sha, state, sticky: true }]
    }
    if (event === 'push') {
      const ref = String(p.ref ?? '')
      if (!ref.startsWith('refs/heads/') || ZEROS.test(String(p.after ?? ''))) return []
      const commits = Array.isArray(p.commits) ? (p.commits as { message?: unknown }[]) : []
      return [
        {
          kind: 'push',
          branch: ref.slice('refs/heads/'.length).slice(0, 255),
          created: ZEROS.test(String(p.before ?? '')),
          messages: commits.slice(0, 100).map((c) => text(c?.message, 20_000) ?? ''),
          defaultBranch: text(p.repository?.default_branch, 255),
        },
      ]
    }
    return []
  },

  async read(base, path, token) {
    const r = await hostJson<Repo>(`${api(base)}/repos/${path}`, { headers: auth(token) })
    const id = idOf(r?.id)
    const name = text(r?.full_name, 255)
    if (!id || !name || !PATH.test(name)) throw new HostRefused(502)
    return {
      id,
      name,
      webUrl: repositoryPage(base, name, r.html_url),
      private: r.private !== false,
      defaultBranch: text(r.default_branch, 255),
      mayHook: r.permissions?.admin === true,
    }
  },

  async hook(base, repo, token, url, secret) {
    const made = (events: string[]) =>
      hostJson<{ id?: unknown }>(`${api(base)}/repos/${repo.name}/hooks`, {
        method: 'POST',
        headers: auth(token),
        body: { type: 'gitea', active: true, events, config: { url, content_type: 'json', secret } },
      })
    let h: { id?: unknown }
    try {
      h = await made(['push', 'pull_request', 'status'])
    } catch (e) {
      /* An older Gitea that has no `status` event refuses the list: asked without it. */
      if (!(e instanceof HostRefused) || (e.status !== 400 && e.status !== 422)) throw e
      h = await made(['push', 'pull_request'])
    }
    const id = idOf(h?.id)
    if (!id) throw new HostRefused(502)
    return id
  },

  async unhook(base, repo, token, hookId) {
    await hostJson(`${api(base)}/repos/${repo.name}/hooks/${hookId}`, { method: 'DELETE', headers: auth(token) })
  },
}
