/**
 * What every code host shares.
 *
 * GitHub, GitLab and Gitea (and Bitbucket later) differ in how they sign a
 * delivery, how they name things in it and how a repository is asked for;
 * they do not differ in what a branch, a pull or merge request and a commit
 * mean to a task. That part is here, once: how a handle is found in text,
 * how far a task may be moved and in which direction, the branch a task is
 * worked on, and the shape every host's events are read into — the facts —
 * so what is done with them (`forgeWork.ts`) is written once too.
 *
 * Nothing here talks to anybody: no database, no network. GitHub's own
 * module re-exports the first three for the code that already imports
 * them from there.
 */

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * The numbers a text names in this project — `RED-12`, `red-12-sign-in` —
 * and which of them it says it closes. Case-blind; only the project's own
 * key, so a repository cannot reach another project's tasks by naming them.
 */
export function handlesIn(text: string, key: string): { named: number[]; closes: number[] } {
  /* Bounded, and with no run of spaces a pattern can try every split of:
     a sixty-kilobyte body of spaces took two seconds a pass. */
  text = text.slice(0, 20_000)
  const k = escape(key)
  const named = new Set<number>()
  const closes = new Set<number>()
  for (const m of text.matchAll(new RegExp(`(?<![A-Za-z0-9])${k}-(\\d+)(?![A-Za-z0-9])`, 'gi'))) named.add(Number(m[1]))
  const closing = new RegExp(`\\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)[\\s:]{1,10}${k}-(\\d+)(?![A-Za-z0-9])`, 'gi')
  for (const m of text.matchAll(closing)) closes.add(Number(m[1]))
  return { named: [...named], closes: [...closes] }
}

/** How far round a list's mark has gone — `lists.md`; the endings last. */
export const RANK: Record<string, number> = { backlog: 0, open: 1, started: 2, doing: 3, review: 4, done: 5, stopped: 5 }

/**
 * Where a code host would put a task, by the marks of the project's lists,
 * or nowhere — and only forwards: a task already further on stays where it
 * is. `wants` is the marks to try, in order.
 */
export function forwardTo(
  lists: { id: string; icon: string | null }[],
  now: { icon: string | null } | null,
  wants: string[],
): string | null {
  for (const mark of wants) {
    const to = lists.find((l) => l.icon === mark)
    if (!to) continue
    const here = RANK[now?.icon ?? 'open'] ?? 1
    return (RANK[mark] ?? 0) > here ? to.id : null
  }
  return null
}

/** The branch a task is worked on, as Linear names it. */
export function branchName(who: string, key: string, number: number, title: string): string {
  const words = title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '')
  const person = who.toLowerCase().replace(/[^a-z0-9-]+/g, '')
  return `${person ? `${person}/` : ''}${key.toLowerCase()}-${number}${words ? `-${words}` : ''}`
}

/* ---------------------------------------------------------------- facts */

/** The hosts a project links with a token. GitHub has its app. */
export type Host = 'gitlab' | 'gitea'
export const HOSTS: readonly Host[] = ['gitlab', 'gitea']

/** A merge request (GitLab) or pull request (Gitea), as one event says it stands. */
export type ChangeFact = {
  kind: 'change'
  number: number
  title: string
  body: string
  author: string | null
  headRef: string | null
  headSha: string | null
  state: 'open' | 'closed' | 'merged'
  draft: boolean
  /** What reviewers said, when this event says it; undefined keeps what was known. */
  review?: 'requested' | 'approved' | 'changes' | null
  /** Its branch is in the linked repository itself — a fork's moves nothing. */
  inside: boolean
  /** Whether this event is a change of state (opened, ready, merged, closed) and not an edit of words. */
  moves: boolean
}

/** The checks on a commit, as one event says they stand. */
export type ChecksFact = { kind: 'checks'; sha: string; state: 'pending' | 'success' | 'failure'; sticky: boolean }

/** A push: the branch, whether it was just made, what its commits say, and the repository's default branch as the host says it now. */
export type PushFact = { kind: 'push'; branch: string; created: boolean; messages: string[]; defaultBranch: string | null }

export type Fact = ChangeFact | ChecksFact | PushFact

/** A commit as hosts name one. */
export const SHA = /^[0-9a-f]{40}([0-9a-f]{24})?$/
/** A branch that names nothing: all zeros is a branch made (before) or deleted (after). */
export const ZEROS = /^0{40}$/

/** A string of at most `n` characters, or null. */
export function text(v: unknown, n: number): string | null {
  return typeof v === 'string' && v.length > 0 ? v.slice(0, n) : null
}

/** A positive whole number a host sent, or null. */
export function idOf(v: unknown): number | null {
  const n = typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? n : null
}
