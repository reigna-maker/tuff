import { Hono, type Context } from 'hono'
import { z } from 'zod'
import { withActor } from '../db.js'
import { allowIn, type AuthContext } from '../auth/context.js'
import { call, forwardTo, GithubRefused, personToken } from '../github.js'
import { record } from './activity.js'
import { fromInside } from './limits.js'
import { publishTo } from '../realtime.js'
import { forbidden, missing } from './objects.js'

/**
 * A pull request, merged from its task.
 *
 * `GET` reads it live from GitHub, as the person, for the window that says
 * what a merge will do; `POST` is the press. Both only for whoever may
 * merge here (`pull.merge`), in a session of their own, and both with the
 * person's own GitHub — never the installation's — so GitHub decides
 * whether they may merge into that branch and its protection holds for
 * them. Nothing here is reached from a link, a parameter or the
 * background: the merge is a `POST` whose body says it is the press.
 */
type Vars = { ctx: AuthContext }
export const pullMerge = new Hono<{ Variables: Vars }>()

/** How long GitHub is given to work out whether it conflicts, asked once more. A test shortens it. */
export const MERGE = { settle: 1500 }

const METHODS = ['squash', 'merge', 'rebase'] as const
type Method = (typeof METHODS)[number]

/* A person in a session of their own: never a token of any kind, an agent,
   GitHub or an import acting as somebody, a board or a feedback page. */
const inPerson = (ctx: AuthContext): boolean =>
  Boolean(ctx.sessionId) && !ctx.tokenId && !ctx.viaMcp && !ctx.viaGithub && !ctx.viaImport && !ctx.agent && !ctx.board && !ctx.feedbackPage

type Found = {
  pull_id: string
  number: number
  repo_id: string
  repo_name: string
  project_id: string
  task_id: string
}

/*
 * The pull request by its number among those that name this task, under
 * this project's live link, of an installation this workspace holds — so
 * a number of another repository, project or workspace is nothing here.
 * As the person, under the policies everything else is read under.
 */
async function find(ctx: AuthContext, taskId: string, number: number): Promise<Found | null> {
  const [row] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<Found[]>`
      select p.id as pull_id, p.number, l.repo_id::text as repo_id, l.repo_name, t.project_id, t.id as task_id
      from task t
      join github_pull_task pt on pt.task_id = t.id
      join github_pull p on p.id = pt.pull_id and p.number = ${number} and p.project_id = t.project_id
      join github_link l on l.id = p.link_id and l.project_id = t.project_id and l.workspace_id = t.workspace_id
                        and l.deleted_at is null and l.stopped_at is null
      join github_install i on i.id = l.install_id and i.workspace_id = t.workspace_id and i.deleted_at is null
      where t.id = ${taskId} and t.deleted_at is null and t.workspace_id = ${ctx.workspaceId}`,
  )
  return row ?? null
}

type Repo = {
  id: number
  full_name: string
  permissions?: { admin?: boolean; maintain?: boolean; push?: boolean }
  allow_squash_merge?: boolean
  allow_merge_commit?: boolean
  allow_rebase_merge?: boolean
}
type Pr = {
  number: number
  title: string
  html_url: string
  state: string
  draft?: boolean
  merged?: boolean
  mergeable?: boolean | null
  mergeable_state?: string
  additions?: number
  deletions?: number
  changed_files?: number
  user?: { login?: string } | null
  head: { ref: string; sha: string; label?: string; repo: { id: number } | null }
  base: { ref: string; repo: { id: number } | null }
}

export type Live = {
  number: number
  title: string
  url: string
  files_url: string
  head_ref: string
  /** GitHub's `owner:branch`, which says whose branch it is. */
  head_label: string
  author_login: string | null
  base_ref: string
  head_sha: string
  state: 'open' | 'closed' | 'merged'
  draft: boolean
  mergeable: boolean | null
  checks: 'success' | 'pending' | 'failure' | null
  additions: number | null
  deletions: number | null
  changed_files: number | null
  methods: Method[]
  why_not: string | null
}

class Refusal extends Error {
  constructor(
    readonly status: 400 | 403 | 404 | 409 | 502,
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

/* What the window says when it cannot be merged, and the press answers. */
export const WHY: Record<string, string> = {
  merged: 'This pull request is already merged.',
  closed: 'This pull request is closed.',
  draft: 'This pull request is a draft.',
  fork: 'This pull request comes from a fork. Merge it on GitHub if you mean to.',
  conflict: 'This pull request has conflicts. Resolve them on GitHub first.',
  checks_failed: 'Checks failed on this pull request.',
  checks_running: 'Checks are still running on this pull request.',
  checking: 'GitHub is still checking this pull request for conflicts. Try again in a moment.',
  behind: 'This branch is behind its base. Update it on GitHub first.',
  blocked: 'GitHub’s branch protection doesn’t allow merging this yet.',
}

/*
 * The check runs on the commit, every page of them: failed if any failed,
 * running if any runs, passed if there are some and all passed — what the
 * row and the window show. Read with the app's `checks: read`, through the
 * person's token. Commit statuses are not read here (the app has no
 * `statuses` permission): GitHub's own `mergeable_state` carries them, a
 * failing or pending one making it `unstable` or `blocked`, which refuses.
 * A read GitHub refuses says nothing either way, and the merge then rests
 * on `mergeable_state` alone.
 */
export const CHECK_PAGES = 10
async function checksOn(token: string, fullName: string, sha: string): Promise<Live['checks']> {
  type Run = { status: string; conclusion: string | null }
  const runs: Run[] = []
  try {
    for (let page = 1; page <= CHECK_PAGES; page++) {
      const r = await call<{ total_count: number; check_runs: Run[] }>(
        `/repos/${fullName}/commits/${sha}/check-runs?per_page=100&page=${page}`,
        { as: token },
      )
      runs.push(...(r.check_runs ?? []))
      if ((r.check_runs ?? []).length < 100 || runs.length >= r.total_count) break
    }
  } catch {
    return null
  }
  const failed = ['failure', 'timed_out', 'cancelled', 'action_required', 'startup_failure', 'stale']
  if (runs.some((r) => r.status === 'completed' && failed.includes(r.conclusion ?? ''))) return 'failure'
  if (runs.some((r) => r.status !== 'completed')) return 'pending'
  return runs.length > 0 ? 'success' : null
}

/*
 * The repository and the pull request as GitHub has them now, read with the
 * person's own token: the repository by its id, which a rename keeps; the
 * pull request in it, whose base must be that repository.
 */
async function live(found: Found, token: string): Promise<{ now: Live; fullName: string }> {
  const repo = await call<Repo>(`/repositories/${found.repo_id}`, { as: token }).catch((e) => {
    if (e instanceof GithubRefused && (e.status === 404 || e.status === 403))
      throw new Refusal(403, 'github_forbidden', 'Your GitHub can’t see this repository.')
    throw new Refusal(502, 'github_unavailable', 'Couldn’t reach GitHub. Try again.')
  })
  if (String(repo.id) !== found.repo_id || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo.full_name ?? ''))
    throw new Refusal(409, 'not_this_repository', 'This isn’t the project’s repository.')
  const p = repo.permissions
  if (!(p?.admin || p?.maintain || p?.push)) throw new Refusal(403, 'github_forbidden', 'Your GitHub can’t merge into this repository.')

  const read = () =>
    call<Pr>(`/repos/${repo.full_name}/pulls/${found.number}`, { as: token }).catch((e) => {
      if (e instanceof GithubRefused && e.status === 404) throw new Refusal(404, 'not_found', 'GitHub doesn’t have this pull request.')
      throw new Refusal(502, 'github_unavailable', 'Couldn’t reach GitHub. Try again.')
    })
  let pr = await read()
  /* GitHub works out whether it conflicts after it is asked; asked once more. */
  if (pr.state === 'open' && (pr.mergeable === null || pr.mergeable === undefined) && MERGE.settle >= 0) {
    await new Promise((r) => setTimeout(r, MERGE.settle))
    pr = await read()
  }
  if (String(pr.base?.repo?.id ?? '') !== found.repo_id || pr.number !== found.number)
    throw new Refusal(409, 'not_this_repository', 'This pull request isn’t into the project’s repository.')
  /* A branch of the repository itself, or a fork — a fork's is anybody's,
     and naming a task's handle in it does not make it the agent's work. A
     head whose repository is gone is a fork deleted. */
  const fromFork = !pr.head?.repo || String(pr.head.repo.id) !== found.repo_id

  const checks = pr.state === 'open' ? await checksOn(token, repo.full_name, pr.head.sha) : null
  /* The repository's own choices, in GitHub's order; one that says none
     offers all three, and GitHub refuses one it does not allow. */
  const said = [repo.allow_squash_merge, repo.allow_merge_commit, repo.allow_rebase_merge]
  const methods = said.every((x) => x === undefined) ? [...METHODS] : METHODS.filter((_, i) => said[i] === true)

  const state: Live['state'] = pr.merged ? 'merged' : pr.state === 'open' ? 'open' : 'closed'
  const ms = pr.mergeable_state ?? 'unknown'
  const mergeable = typeof pr.mergeable === 'boolean' ? pr.mergeable : null
  const why_not =
    state === 'merged'
      ? 'merged'
      : state === 'closed'
        ? 'closed'
        : fromFork
          ? 'fork'
          : pr.draft || ms === 'draft'
            ? 'draft'
            : mergeable === false || ms === 'dirty'
              ? 'conflict'
              : checks === 'failure'
                ? 'checks_failed'
                : checks === 'pending'
                  ? 'checks_running'
                  : mergeable === null || ms === 'unknown'
                    ? 'checking'
                    : ms === 'behind'
                      ? 'behind'
                      : /* Never past branch protection: only what GitHub
                           says is clean is merged from here. */
                        ms === 'clean' || ms === 'has_hooks'
                        ? null
                        : 'blocked'
  const count = (n: unknown) => (Number.isInteger(n) ? (n as number) : null)
  const now: Live = {
    number: pr.number,
    title: pr.title,
    url: pr.html_url,
    files_url: `${pr.html_url}/files`,
    head_ref: pr.head.ref,
    head_label: typeof pr.head.label === 'string' ? pr.head.label : pr.head.ref,
    author_login: typeof pr.user?.login === 'string' ? pr.user.login : null,
    base_ref: pr.base.ref,
    head_sha: pr.head.sha,
    state,
    draft: Boolean(pr.draft),
    mergeable,
    checks,
    additions: count(pr.additions),
    deletions: count(pr.deletions),
    changed_files: count(pr.changed_files),
    methods: methods.length ? methods : [...METHODS],
    why_not,
  }
  return { now, fullName: repo.full_name }
}

type Ctx = Context<{ Variables: Vars }>

/* Who may, and the pull request, and the person's own GitHub — the same
   three questions for the window and the press. */
async function ready(c: Ctx): Promise<{ ctx: AuthContext; found: Found; token: string } | Response> {
  const ctx = c.get('ctx')
  if (!inPerson(ctx)) return c.json({ error: { code: 'forbidden', message: 'Only you can merge, signed in here.' } }, 403)
  const taskId = c.req.param('id') ?? ''
  const number = Number(c.req.param('number'))
  if (!/^[0-9a-f-]{36}$/i.test(taskId) || !Number.isInteger(number) || number < 1 || number > 2 ** 31 - 1) return c.json(missing, 404)
  const found = await find(ctx, taskId, number)
  if (!found) return c.json(missing, 404)
  if (!allowIn(ctx, 'pull.merge', found.project_id, { inProject: true })) return c.json(forbidden, 403)
  const token = await personToken(ctx.actorId)
  if (!token) return c.json({ error: { code: 'link_github', message: 'Connect your GitHub to merge from Compound.' } }, 409)
  return { ctx, found, token }
}

const refused = (c: Ctx, e: unknown): Response => {
  if (e instanceof Refusal) return c.json({ error: { code: e.code, message: (e as Error).message } }, e.status)
  throw e
}

/* The window's read: what a merge would do, or why it can't. */
pullMerge.get('/tasks/:id/pulls/:number/merge', async (c) => {
  const r = await ready(c)
  if (r instanceof Response) return r
  try {
    const { now } = await live(r.found, r.token)
    return c.json({ ...now, may: now.why_not === null })
  } catch (e) {
    return refused(c, e)
  }
})

const Press = z
  .object({
    /* The body says it is the press — nothing else merges. */
    merge: z.literal(true),
    method: z.enum(METHODS),
    /* The commit the window showed, and the one merged or nothing. */
    head_sha: z.string().regex(/^[0-9a-f]{40}([0-9a-f]{24})?$/),
  })
  .strict()

/* The press. */
pullMerge.post('/tasks/:id/pulls/:number/merge', async (c) => {
  const body = Press.safeParse(await c.req.json().catch(() => null))
  const r = await ready(c)
  if (r instanceof Response) return r
  if (!body.success)
    return c.json({ error: { code: 'invalid', message: 'Say merge: true, a method (squash, merge or rebase) and the head commit.' } }, 400)
  const { ctx, found, token } = r
  let now: Live
  let fullName: string
  try {
    ;({ now, fullName } = await live(found, token))
  } catch (e) {
    return refused(c, e)
  }
  if (now.why_not) return c.json({ error: { code: now.why_not, message: WHY[now.why_not] ?? 'This can’t be merged now.' } }, 409)
  if (now.head_sha !== body.data.head_sha)
    return c.json({ error: { code: 'moved', message: 'New commits were pushed. Look again before merging.' } }, 409)
  if (!now.methods.includes(body.data.method))
    return c.json({ error: { code: 'method_not_allowed', message: 'This repository doesn’t allow that way of merging.' } }, 400)

  /* GitHub's own merge, as the person, of exactly the commit drawn. */
  let merged: { sha?: string; merged?: boolean }
  try {
    merged = await call(`/repos/${fullName}/pulls/${found.number}/merge`, {
      method: 'PUT',
      as: token,
      body: { sha: body.data.head_sha, merge_method: body.data.method },
    })
  } catch (e) {
    if (!(e instanceof GithubRefused))
      return c.json({ error: { code: 'github_unavailable', message: 'Couldn’t reach GitHub. Try again.' } }, 502)
    /* GitHub's own words go apart, as `github`, for the screen to put in its language's sentence. */
    if (e.status === 409) return c.json({ error: { code: 'moved', message: 'New commits were pushed. Look again before merging.' } }, 409)
    if (e.status === 403 || e.status === 404)
      return c.json({ error: { code: 'github_forbidden', message: 'GitHub refused the merge.', github: e.said } }, 403)
    if (e.status === 405 || e.status === 422)
      return c.json({ error: { code: 'refused_by_github', message: 'GitHub refused the merge.', github: e.said } }, 409)
    return c.json({ error: { code: 'github_unavailable', message: 'Couldn’t reach GitHub. Try again.' } }, 502)
  }
  /* Merged is what GitHub says it is, and nothing less is recorded. */
  if (merged?.merged !== true)
    return c.json({ error: { code: 'refused_by_github', message: 'GitHub didn’t merge it.', github: null } }, 409)

  /* Said here at once, in one go as the person: the row, the approvals it
     answers or spends, and the line in the feed. GitHub's own event
     follows. Should this fail after GitHub merged, the merge stands and is
     said so; the webhook brings the row up to it. */
  const folded = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    await tx`
      update github_pull set state = 'merged', merged_by = ${ctx.actorId}, merged_at = now(),
        head_sha = ${body.data.head_sha}, updated_at = now()
      where id = ${found.pull_id}`
    const rows = await tx<{ id: string; asked: string[] | null; spent: boolean }[]>`
      select * from fold_merge_approvals(${found.task_id}, ${found.number}, ${body.data.head_sha})`
    await record(tx, ctx, 'task.merge', {
      projectId: found.project_id,
      objectType: 'task',
      objectId: found.task_id,
      meta: {
        number: found.number,
        repo: fullName,
        base: now.base_ref,
        head: now.head_ref,
        method: body.data.method,
        sha: merged.sha ?? null,
      },
    })
    const asked = [...new Set(rows.flatMap((q) => q.asked ?? []))]
    if (asked.length)
      await publishTo(
        tx,
        asked.map((x) => `actor:${x}`),
        'notification',
        { reason: 'asked', object_type: 'task', object_id: found.task_id, workspace_id: ctx.workspaceId },
      )
    return rows.length
  }).catch((e) => {
    console.error('pull merge: merged on GitHub, not written here', found.pull_id, e instanceof Error ? e.message : e)
    return 0
  })

  /* Then to the project's first done list, forwards only, through the
     endpoint every move goes through, as the person. */
  const moved = await moveToDone(c, ctx, found).catch(() => false)
  return c.json({ ok: true, merged: true, sha: merged.sha ?? null, moved, folded })
})

async function moveToDone(c: Ctx, ctx: AuthContext, found: Found): Promise<boolean> {
  const { lists, task } = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => ({
    lists: await tx<{ id: string; icon: string | null }[]>`
      select id, icon from task_list where project_id = ${found.project_id} and deleted_at is null order by sort_key`,
    task: (
      await tx<{ icon: string | null; parent_id: string | null }[]>`
        select l.icon, t.parent_id from task t left join task_list l on l.id = t.list_id
        where t.id = ${found.task_id} and t.deleted_at is null`
    )[0],
  }))
  /* A subtask sits in its parent's list and is finished by its tick. */
  if (!task || task.parent_id) return false
  const to = forwardTo(lists, task, ['done'])
  if (!to) return false
  /* Imported here, not above: the routes import this file. */
  const { app } = await import('./routes.js')
  const res = await app.request(`/api/tasks/${found.task_id}`, {
    method: 'PATCH',
    headers: {
      ...fromInside(),
      'content-type': 'application/json',
      authorization: c.req.header('authorization') ?? '',
    },
    body: JSON.stringify({ list_id: to }),
  })
  return res.ok
}
