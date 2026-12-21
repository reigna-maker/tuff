import { createHash, timingSafeEqual } from 'node:crypto'
import { edition } from '../edition.js'
import { env } from '../env.js'
import { askHost, type Resolve } from '../outbound.js'
import type { Fact, Host } from '../forge.js'

/**
 * Asking a GitLab or Gitea somebody typed.
 * Every call goes through `askHost`: checked at
 * the socket, no redirect followed, a deadline, a bounded answer. Private
 * addresses only on your own server and only where its owner said so.
 */
export const reach: { allowPrivate: () => boolean; resolve: Resolve | undefined } = {
  allowPrivate: () => edition.instance && env.codeHostsAllowPrivate,
  resolve: undefined,
}

/** A host's answer that was not a success, by its status alone: its words are never passed on. */
export class HostRefused extends Error {
  constructor(readonly status: number) {
    super(`code host answered ${status}`)
  }
}

/** One JSON request to a host, its token in a header of the host's choosing. */
export async function hostJson<T>(url: string, opts: { method?: string; headers: Record<string, string>; body?: unknown }): Promise<T> {
  const r = await askHost(
    url,
    {
      method: opts.method ?? 'GET',
      headers: {
        accept: 'application/json',
        'user-agent': 'Tuff',
        ...opts.headers,
        ...(opts.body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(opts.body === undefined ? {} : { body: JSON.stringify(opts.body) }),
    },
    { allowPrivate: reach.allowPrivate(), resolve: reach.resolve },
  )
  if (r.status < 200 || r.status >= 300) throw new HostRefused(r.status)
  if (r.status === 204 || !r.body) return undefined as T
  try {
    return JSON.parse(r.body) as T
  } catch {
    throw new HostRefused(502)
  }
}

/* ------------------------------------------------------------ addresses */

/**
 * A repository's address as somebody typed it — `gitlab.com/acme/web`,
 * `https://git.example.com/acme/web.git`, a merge request's page — read as
 * the server's address and the repository's path on it. GitLab's path is a
 * group, any subgroups and the project; Gitea's an owner and the
 * repository. Null when it is neither.
 */
export function addressOf(host: Host, typed: string): { base: string; path: string } | null {
  let raw = typed.trim()
  if (!raw || raw.length > 600 || /\s/.test(raw)) return null
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = `https://${raw}`
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if ((url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password || !url.hostname) return null
  let parts = url.pathname.split('/').filter(Boolean)
  /* GitLab's pages under a project: `/-/merge_requests/7` and the like. */
  const dash = parts.indexOf('-')
  if (dash >= 0) parts = parts.slice(0, dash)
  if (host === 'gitea') parts = parts.slice(0, 2)
  if (parts.length) parts[parts.length - 1] = parts[parts.length - 1]!.replace(/\.git$/i, '')
  if (parts.length < 2 || parts.some((p) => !/^[A-Za-z0-9_.][A-Za-z0-9_.-]{0,99}$/.test(p) || p === '.' || p === '..')) return null
  const path = parts.join('/')
  if (path.length > 255) return null
  return { base: `${url.protocol}//${url.host}`, path }
}

/** A repository's path as a host names it: segments of letters, digits, `_`, `.` and `-`. */
export const PATH = /^[A-Za-z0-9_.][A-Za-z0-9_.-]*(\/[A-Za-z0-9_.][A-Za-z0-9_.-]*)+$/

/**
 * The repository's own page, as the host names it answering the linker's
 * token: an `http(s)` address, no credentials, query or fragment, whose
 * path ends in the repository's own path. It may be on another host than
 * the one Tuff asks — a server reached inside its network as
 * `http://gitea:3000` is opened by people at `https://git.example.com`, and
 * the address Tuff asks would be a dead link in their browser. Anything
 * else: the page at the address Tuff asks. At most 560 characters as it is
 * kept — a path the parser percent-encodes grows — so the change's page
 * after it stays inside the 600 its row allows; the fallback is at most
 * 300 + 1 + 255.
 */
export function repositoryPage(base: string, name: string, url: unknown): string {
  if (typeof url === 'string' && url.length <= 600) {
    try {
      const u = new URL(url)
      const path = u.pathname.replace(/\/+$/, '')
      if (
        (u.protocol === 'https:' || u.protocol === 'http:') &&
        !u.username &&
        !u.password &&
        !u.search &&
        !u.hash &&
        path.toLowerCase().endsWith(`/${name.toLowerCase()}`)
      ) {
        const page = `${u.protocol}//${u.host}${path}`
        if (page.length <= 560) return page
      }
    } catch {
      /* not an address: the one Tuff asks */
    }
  }
  return `${base}/${name}`
}

/**
 * A merge or pull request's page, made from the repository's page kept on
 * the link and its number — never the address a delivery names, which is
 * text in a payload and could point anywhere. A page kept before
 * `repositoryPage` could end in a slash, a query or a fragment; they are
 * left off.
 */
export function changePage(host: Host, repository: string, number: number): string {
  const page = repository.replace(/[?#].*$/s, '').replace(/\/+$/, '')
  return host === 'gitlab' ? `${page}/-/merge_requests/${number}` : `${page}/pulls/${number}`
}

/** Two secrets compared in time that says nothing about where they differ, or how long either is. */
export function sameSecret(a: string, b: string): boolean {
  const x = createHash('sha256').update(a, 'utf8').digest()
  const y = createHash('sha256').update(b, 'utf8').digest()
  return timingSafeEqual(x, y) && a.length === b.length
}

/* ------------------------------------------------------------- providers */

/** What Tuff reads of a repository when it is linked. */
export type Repository = {
  id: number
  name: string
  webUrl: string
  private: boolean
  defaultBranch: string | null
  /** Whether the token may add a webhook there: a maintainer's on GitLab, an admin's on Gitea. */
  mayHook: boolean
}

/** A delivery's headers, read by name, case-blind. */
export type Headers = (name: string) => string | undefined

/**
 * One code host: how its deliveries are checked and read, and the three
 * calls a link makes. Bitbucket is one more of these.
 */
export type Provider = {
  host: Host
  /** The header the secret or signature comes in, read before the body; absent, refused unread. */
  secretHeader(h: Headers): string | undefined
  /** Whether a delivery carries this link's secret — before the body is read when the host allows. */
  signed(h: Headers, raw: string, secret: string): boolean
  /** Whether the secret can be checked before the body is read. */
  checksBeforeBody: boolean
  delivery(h: Headers, raw: string): string
  event(h: Headers): string | null
  kept(event: string): boolean
  /** The host's id of the repository a payload is about. */
  repoOf(payload: Record<string, unknown>): number | null
  facts(event: string, payload: Record<string, unknown>, repoId: number): Fact[]
  read(base: string, path: string, token: string): Promise<Repository>
  hook(base: string, repo: { id: number; name: string }, token: string, url: string, secret: string): Promise<number>
  unhook(base: string, repo: { id: number; name: string }, token: string, hookId: number): Promise<void>
}

/** Delivered with no id of its own: the body's hash, so the same body twice is once. */
export const bodyId = (raw: string): string => createHash('sha256').update(raw).digest('hex')
