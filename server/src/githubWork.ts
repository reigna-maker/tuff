import { v7 as uuidv7 } from 'uuid'
import { asWorker, withActor, withoutActor, type Tx } from './db.js'
import { issueAccessToken } from './auth/tokens.js'
import { app } from './http/routes.js'
import { fromInside } from './http/limits.js'
import { asInstallation, forwardTo, GithubRefused, handlesIn } from './github.js'
import { fromComment, fromIssue, fromSubIssue, Later as IssuesLater, linkerCan } from './githubIssues.js'
import { publish, publishTo } from './realtime.js'
import { deployFailed, environmentOf } from './githubDeploys.js'

/**
 * What GitHub said, applied.
 *
 * The worker's half of `POST /hooks/github`: each event in the queue, in the
 * order it came, as the person who linked the repository. What is written
 * about a pull request is GitHub's own state, kept beside the tasks it
 * names; what is done to a task — moving it — goes through the same
 * endpoint a person's move does, with a token that says GitHub caused it.
 */

type Event = { id: string; event: string; installation_id: string | null; payload: Record<string, unknown> }
type Route = {
  workspace_id: string
  install_id: string
  link_id: string | null
  project_id: string | null
  project_key: string | null
  linked_by: string | null
}

/** Something GitHub said that cannot be applied now but may be later. */
class Later extends Error {}

export async function githubWork(n = 20, wait = '3 seconds'): Promise<number> {
  const events = await asWorker((tx) => tx<Event[]>`select * from github_events_claim(${n}, ${wait}::interval)`)
  for (const e of events) {
    try {
      await apply(e)
      await asWorker((tx) => tx`select github_event_done(${e.id}, ${null}, false)`)
    } catch (err) {
      const said = err instanceof Error ? err.message : String(err)
      /* Kept for another try only when trying again could help. */
      const retry = err instanceof Later || err instanceof IssuesLater
      if (!retry) console.error('github: an event could not be applied', e.event, e.id, said)
      await asWorker((tx) => tx`select github_event_done(${e.id}, ${said}, ${retry})`)
    }
  }
  return events.length
}

async function apply(e: Event): Promise<void> {
  const p = e.payload as Record<string, any>
  const installation = Number(e.installation_id ?? p.installation?.id ?? 0)
  if (!installation) return

  if (e.event === 'installation') {
    if (p.action === 'deleted' || p.action === 'suspend') {
      await asWorker((tx) => tx`select github_install_gone(${installation})`)
    }
    return
  }
  if (e.event === 'installation_repositories') {
    for (const r of (p.repositories_removed ?? []) as { id: number }[]) {
      await asWorker((tx) => tx`select github_repo_gone(${installation}, ${r.id})`)
    }
    return
  }

  const repo = Number(p.repository?.id ?? 0)
  const [route] = await withoutActor((tx) => tx<Route[]>`select * from github_route(${installation}, ${repo})`)
  if (!route?.link_id || !route.project_id || !route.project_key || !route.linked_by) return
  const as = route as Required<{ [K in keyof Route]: NonNullable<Route[K]> }>
  if (!(await linkerCan(as.link_id, as.linked_by, as.workspace_id, as.project_id))) return

  if (e.event === 'issues') await fromIssue(as.project_id, p)
  else if (e.event === 'issue_comment') await fromComment(as.project_id, p)
  else if (e.event === 'sub_issues') await fromSubIssue(as.project_id, p)
  else if (e.event === 'pull_request' || e.event === 'pull_request_review') await pull(as, p)
  else if (e.event === 'check_suite') await checks(as, p)
  else if (e.event === 'push') await push(as, p)
  else if (e.event === 'deployment' || e.event === 'deployment_status') await deployment(as, installation, e.event, p)
}

/* ------------------------------------------------------- pull requests */

async function pull(r: Linked, p: Record<string, any>): Promise<void> {
  const pr = p.pull_request
  if (!pr?.number) return
  const state: 'open' | 'closed' | 'merged' = pr.merged || pr.merged_at ? 'merged' : pr.state === 'closed' ? 'closed' : 'open'
  const review =
    p.review?.state === 'approved'
      ? 'approved'
      : p.review?.state === 'changes_requested'
        ? 'changes'
        : p.action === 'review_requested'
          ? 'requested'
          : null
  /*
   * Only a pull request from inside: its branch in this repository, or
   * opened by somebody with a hand in it. On a public repository anybody
   * can open one from a fork, and naming RED-1 to RED-500 in it moved five
   * hundred tasks and hung a stranger's card on each.
   */
  const inside = pr.head?.repo?.id === p.repository?.id || ['OWNER', 'MEMBER', 'COLLABORATOR'].includes(pr.author_association)
  if (!inside) return
  const found = handlesIn(`${pr.title ?? ''}\n${pr.body ?? ''}\n${pr.head?.ref ?? ''}`, r.project_key)
  /* And a handful of tasks, not a list: a pull request is about a few. */
  const named = found.named.slice(0, 10)
  const closes = found.closes.filter((n) => named.includes(n))

  const linked = await asLinker(r, async (tx) => {
    const found = named.length
      ? await tx<{ id: string; number: number }[]>`
          select id, number from task
          where project_id = ${r.project_id} and number = any(${named}::int[]) and deleted_at is null`
      : []
    /* GitHub's own counts and whether it conflicts — never the code.
       `mergeable` is null while GitHub is
       still working it out, which keeps what was known. */
    const count = (n: unknown) => (Number.isInteger(n) && (n as number) >= 0 ? (n as number) : null)
    const mergeable = typeof pr.mergeable === 'boolean' ? pr.mergeable : null
    /* Whose branch: GitHub's owner:branch, and whether it is a fork's —
       a fork is never merged from Compound. */
    const headLabel = typeof pr.head?.label === 'string' ? pr.head.label.slice(0, 300) : null
    const fromFork = pr.head?.repo?.id !== p.repository?.id
    /* The commit the merge made, kept only for a merge into the default
       branch — what a deploy of that branch is matched by. */
    const mergeSha =
      state === 'merged' &&
      typeof pr.merge_commit_sha === 'string' &&
      SHA.test(pr.merge_commit_sha) &&
      typeof pr.base?.ref === 'string' &&
      pr.base.ref === p.repository?.default_branch
        ? pr.merge_commit_sha
        : null
    const [row] = await tx<{ id: string }[]>`
      insert into github_pull (id, workspace_id, project_id, link_id, number, title, url, author_login, author_avatar,
                               head_ref, head_sha, state, draft, review,
                               base_ref, additions, deletions, changed_files, mergeable, merged_at, merged_login,
                               head_label, from_fork, merge_sha)
      values (${uuidv7()}, ${r.workspace_id}, ${r.project_id}, ${r.link_id}, ${pr.number}, ${String(pr.title ?? '')},
              ${String(pr.html_url ?? '')}, ${pr.user?.login ?? null}, ${pr.user?.avatar_url ?? null},
              ${pr.head?.ref ?? null}, ${pr.head?.sha ?? null}, ${state}, ${Boolean(pr.draft)}, ${review},
              ${typeof pr.base?.ref === 'string' ? pr.base.ref : null}, ${count(pr.additions)}, ${count(pr.deletions)},
              ${count(pr.changed_files)}, ${mergeable},
              ${state === 'merged' && typeof pr.merged_at === 'string' ? pr.merged_at : null},
              ${state === 'merged' && typeof pr.merged_by?.login === 'string' ? pr.merged_by.login : null},
              ${headLabel}, ${fromFork}, ${mergeSha})
      on conflict (link_id, number) do update set
        title = excluded.title, url = excluded.url, author_login = excluded.author_login,
        author_avatar = excluded.author_avatar, head_ref = excluded.head_ref,
        head_sha = excluded.head_sha, state = excluded.state, draft = excluded.draft,
        review = coalesce(excluded.review, github_pull.review),
        checks = case when github_pull.head_sha is distinct from excluded.head_sha then null else github_pull.checks end,
        base_ref = coalesce(excluded.base_ref, github_pull.base_ref),
        additions = coalesce(excluded.additions, github_pull.additions),
        deletions = coalesce(excluded.deletions, github_pull.deletions),
        changed_files = coalesce(excluded.changed_files, github_pull.changed_files),
        mergeable = case when github_pull.head_sha is distinct from excluded.head_sha then excluded.mergeable
                         else coalesce(excluded.mergeable, github_pull.mergeable) end,
        merged_at = coalesce(github_pull.merged_at, excluded.merged_at),
        merged_login = coalesce(excluded.merged_login, github_pull.merged_login),
        head_label = coalesce(excluded.head_label, github_pull.head_label),
        from_fork = excluded.from_fork,
        merge_sha = coalesce(github_pull.merge_sha, excluded.merge_sha),
        updated_at = now()
      returning id`
    const pullId = row!.id
    await tx`delete from github_pull_task where pull_id = ${pullId} and not (task_id = any(${found.map((t) => t.id)}::uuid[]))`
    for (const t of found) {
      await tx`
        insert into github_pull_task (workspace_id, project_id, pull_id, task_id, closes)
        values (${r.workspace_id}, ${r.project_id}, ${pullId}, ${t.id}, ${closes.includes(t.number)})
        on conflict (pull_id, task_id) do update set closes = excluded.closes`
    }
    return { pullId, mergeSha, tasks: found.map((t) => ({ ...t, closes: closes.includes(t.number) })) }
  })
  const tasks = linked.tasks

  /* What moves, and only when the pull request itself changed state — an
     edit to its words is not news about the work. */
  const moving = ['opened', 'reopened', 'ready_for_review', 'converted_to_draft', 'closed']
  if (e_action(p) && !moving.includes(e_action(p)!)) return
  if (state === 'merged') {
    /* Merged on GitHub itself: the agent's approvals folded as a merge
       pressed here folds them, and the tasks whose agent asked to merge
       this one go to done with those it says it closes. */
    const intoDefault = typeof pr.base?.ref === 'string' && pr.base.ref === p.repository?.default_branch
    const asked = e_action(p) === 'closed' && intoDefault ? await mergedOnGithub(r, pr, p, tasks) : []
    await move(r, [...new Set([...tasks.filter((t) => t.closes).map((t) => t.id), ...asked])], ['done'])
    /* A deploy that came before the merge was told: carried now. */
    if (linked.mergeSha) await carryKnown(r, linked.pullId, linked.mergeSha)
  } else if (state === 'open') {
    await move(
      r,
      tasks.map((t) => t.id),
      pr.draft ? ['started', 'doing'] : ['review', 'doing'],
    )
  }
}

const e_action = (p: Record<string, any>): string | null => (typeof p.action === 'string' ? p.action : null)

/** A suite of checks finished: the pull requests on that commit say so. */
async function checks(r: Linked, p: Record<string, any>): Promise<void> {
  const suite = p.check_suite
  if (!suite?.head_sha) return
  const said =
    p.action === 'completed'
      ? suite.conclusion === 'success' || suite.conclusion === 'neutral' || suite.conclusion === 'skipped'
        ? 'success'
        : 'failure'
      : 'pending'
  await asLinker(
    r,
    (tx) => tx`
    update github_pull set checks = ${said}, updated_at = now()
    where link_id = ${r.link_id} and head_sha = ${suite.head_sha}`,
  )
}

/**
 * A push: a new branch that names a task starts it, and a commit on the
 * default branch that says it closes one finishes it — the way GitHub
 * closes an issue from a commit.
 */
async function push(r: Linked, p: Record<string, any>): Promise<void> {
  const ref = String(p.ref ?? '')
  if (!ref.startsWith('refs/heads/') || p.deleted) return
  const branch = ref.slice('refs/heads/'.length)
  if (p.created) {
    const { named } = handlesIn(branch, r.project_key)
    await move(r, await numbered(r, named), ['started', 'doing'])
  }
  if (branch === p.repository?.default_branch) {
    const closing = ((p.commits ?? []) as { message?: string }[]).flatMap((c) => handlesIn(c.message ?? '', r.project_key).closes)
    await move(r, await numbered(r, [...new Set(closing)]), ['done'])
  }
}

/* ------------------------------------------------------------ the doing */

type Linked = { workspace_id: string; install_id: string; link_id: string; project_id: string; project_key: string; linked_by: string }

/** A transaction as the person who linked the repository, inside their workspace. */
function asLinker<T>(r: Linked, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return withActor(r.linked_by, r.workspace_id, fn)
}

async function numbered(r: Linked, numbers: number[]): Promise<string[]> {
  if (!numbers.length) return []
  const rows = await asLinker(
    r,
    (tx) => tx<{ id: string }[]>`
    select id from task where project_id = ${r.project_id} and number = any(${numbers}::int[]) and deleted_at is null`,
  )
  return rows.map((t) => t.id)
}

/**
 * Moving tasks forward, through `PATCH /api/tasks/:id` as the person who
 * linked the repository, with a token that says GitHub caused it. Refused —
 * that person has left, or may no longer change tasks there — and the move
 * is not made; nobody else's rights are borrowed.
 */
async function move(r: Linked, ids: string[], wants: string[]): Promise<void> {
  if (!ids.length) return
  const { lists, tasks } = await asLinker(r, async (tx) => ({
    lists: await tx<{ id: string; icon: string | null }[]>`
      select id, icon from task_list where project_id = ${r.project_id} and deleted_at is null order by sort_key`,
    tasks: await tx<{ id: string; icon: string | null; parent_id: string | null }[]>`
      select t.id, l.icon, t.parent_id from task t left join task_list l on l.id = t.list_id
      where t.id = any(${ids}::uuid[]) and t.deleted_at is null`,
  }))
  const token = await issueAccessToken({ sub: r.linked_by, workspace_id: r.workspace_id, via: 'github' })
  for (const t of tasks) {
    const to = forwardTo(lists, t, wants)
    if (!to) continue
    const res = await app.request(`/api/tasks/${t.id}`, {
      method: 'PATCH',
      headers: { ...fromInside(), 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ list_id: to }),
    })
    if (res.status >= 500) throw new Later(`moving ${t.id} → ${res.status}`)
    if (!res.ok) console.log(`github: ${t.id} not moved, ${res.status}`)
  }
}

/* ------------------------------------------------------- after the merge */

/* A commit, as GitHub names one; a login, as GitHub allows one (an app's
   with `[bot]` after it). */
const SHA = /^[0-9a-f]{40}([0-9a-f]{24})?$/
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})(?:\[bot\])?$/
/* A branch name as it goes into a compare's address unescaped. */
const BRANCH = /^[A-Za-z0-9._/-]{1,200}$/

/**
 * A pull request merged on GitHub itself.
 *
 * Each task it names has its `github.merge` approvals folded by the rule a
 * merge pressed here follows (`fold_merge_approvals_github`, the worker's
 * alone): the open ones naming this pull request closed as merged by
 * GitHub's login, and every Approve no run has used spent. Answers the
 * tasks whose agent asked to merge this one — an approval on the task
 * naming it, in any state — which go to done as a press of Approve & merge
 * on the task would take them. A subtask is finished by its tick.
 */
async function mergedOnGithub(r: Linked, pr: Record<string, any>, p: Record<string, any>, tasks: { id: string }[]): Promise<string[]> {
  if (!tasks.length) return []
  const login = [pr.merged_by?.login, p.sender?.login].find((x): x is string => typeof x === 'string' && LOGIN.test(x)) ?? null
  const head = typeof pr.head?.sha === 'string' && SHA.test(pr.head.sha) ? (pr.head.sha as string) : null
  for (const t of tasks) {
    await asWorker(async (tx) => {
      const rows = await tx<{ id: string; asked: string[] | null; spent: boolean }[]>`
        select * from fold_merge_approvals_github(${t.id}, ${pr.number}, ${head}, ${login})`
      const asked = [...new Set(rows.flatMap((q) => q.asked ?? []))]
      if (asked.length)
        await publishTo(
          tx,
          asked.map((x) => `actor:${x}`),
          'notification',
          { reason: 'asked', object_type: 'task', object_id: t.id, workspace_id: r.workspace_id },
        )
      if (rows.length) await heard(tx, r, t.id)
    })
  }
  const named = await asLinker(
    r,
    (tx) => tx<{ id: string }[]>`
      select t.id from task t
      where t.id = any(${tasks.map((t) => t.id)}::uuid[]) and t.deleted_at is null and t.parent_id is null
        and exists (
          select 1 from comment c
          where c.object_type = 'task' and c.object_id = t.id and c.approval_kind = 'github.merge' and c.deleted_at is null
            and approval_names_pull(c.approval_ref, c.approval_what, ${pr.number}, ${head}))`,
  )
  return named.map((n) => n.id)
}

/** The screens on a task read it again: its row, its approvals, its deploys. */
async function heard(tx: Tx, r: Linked, taskId: string): Promise<void> {
  await publish(`project:${r.project_id}`, 'task.update', { object_type: 'task', object_id: taskId, actor_id: null, tab: null }, tx)
}

/* How long ago a merge is still waiting for its deploy, and how many of the
   latest are asked about one deploy — constants, not settings. */
const CARRIED_DAYS = 7
const COMPARED_MOST = 5

/** The address a deploy is at, or its log: a secure web address, or nothing. */
function web(u: unknown): string | null {
  if (typeof u !== 'string' || u.length > 2000 || !/^https:\/\//i.test(u)) return null
  try {
    return new URL(u).href
  } catch {
    return null
  }
}

/**
 * A deploy GitHub reported — `deployment` (it started) or
 * `deployment_status` (how it stands) — for the linked repository's default
 * branch. Kept by GitHub's id, a late status never over a newer one; then
 * carried by the merged pull requests it holds: the one whose merge commit
 * it is, and the latest of the week no deploy has carried to that
 * environment yet whose merge commit GitHub says is in it. A failure, when
 * nothing newer has replaced it, is told (`tellFailed`).
 * Read-only towards GitHub: a compare of two commits, nothing written.
 */
async function deployment(r: Linked, installation: number, event: string, p: Record<string, any>): Promise<void> {
  const d = p.deployment
  const id = Number(d?.id)
  if (!Number.isSafeInteger(id) || id <= 0 || typeof d?.sha !== 'string' || !SHA.test(d.sha)) return
  const sha = d.sha as string
  /* The default branch only — named, or as a commit on it — and never a preview. */
  const branch =
    typeof p.repository?.default_branch === 'string' && BRANCH.test(p.repository.default_branch)
      ? (p.repository.default_branch as string)
      : null
  const ref = typeof d.ref === 'string' ? (d.ref as string) : ''
  const named = ref === branch || ref === `refs/heads/${branch}`
  if (!branch || !(named || SHA.test(ref))) return
  if (d.transient_environment === true) return
  const environment = environmentOf(d.environment)
  const full = p.repository?.full_name
  const fullName = typeof full === 'string' && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(full) ? full : null

  let state: 'deploying' | 'deployed' | 'failed'
  let url: string | null = null
  let statusId = 0
  if (event === 'deployment') {
    state = 'deploying'
  } else {
    const s = p.deployment_status ?? {}
    const said = String(s.state ?? '')
    /* `inactive` is a later deploy taking its place: what went out stays out. */
    if (said === 'success') state = 'deployed'
    else if (said === 'failure' || said === 'error') state = 'failed'
    else if (said === 'queued' || said === 'pending' || said === 'in_progress') state = 'deploying'
    else return
    const n = Number(s.id)
    statusId = Number.isSafeInteger(n) && n > 0 ? n : 1
    /* Each state its own address: deployed, where it is live, and nothing
       else; deploying or failed, its log. */
    url = state === 'deployed' ? web(s.environment_url) : (web(s.log_url) ?? web(s.target_url))
  }

  /* A deploy named by a commit rather than the branch is believed only when
     GitHub says that commit is on the default branch — the branch is that
     commit or ahead of it. A preview of a feature branch is a commit ahead
     of every merge too, and would otherwise carry them all. Asked once, the
     first time the deployment is heard of. */
  if (!named) {
    const [known] = await asLinker(r, (tx) => tx`select 1 from github_deploy where link_id = ${r.link_id} and deployment_id = ${id}`)
    if (!known) {
      if (!fullName) return
      const on = await compared(installation, fullName, branch, sha)
      if (on !== 'identical' && on !== 'behind') return
    }
  }

  const kept = await asLinker(r, async (tx) => {
    const [row] = await tx<{ id: string }[]>`
      insert into github_deploy (id, workspace_id, project_id, link_id, deployment_id, sha, environment, state, url, status_id)
      values (${uuidv7()}, ${r.workspace_id}, ${r.project_id}, ${r.link_id}, ${id}, ${sha}, ${environment}, ${state}, ${url}, ${statusId})
      on conflict (link_id, deployment_id) do update set
        state = excluded.state, url = excluded.url,
        status_id = excluded.status_id, updated_at = now()
        where excluded.status_id > github_deploy.status_id
      returning id`
    const [now] = await tx<{ id: string; state: string }[]>`
      select id, state from github_deploy where link_id = ${r.link_id} and deployment_id = ${id}`
    /* The merges it may carry, newest first: its own commit's, and the
       week's that nothing newer or deployed carries to this environment. */
    const waiting = await tx<{ id: string; merge_sha: string }[]>`
      select g.id, g.merge_sha from github_pull g
      where g.link_id = ${r.link_id} and g.state = 'merged' and g.merge_sha is not null
        and coalesce(g.merged_at, g.updated_at) > now() - make_interval(days => ${CARRIED_DAYS})
        and not exists (select 1 from github_deploy_pull dp where dp.deploy_id = ${now!.id} and dp.pull_id = g.id)
        and (g.merge_sha = ${sha} or not exists (
          select 1 from github_deploy_pull dp join github_deploy x on x.id = dp.deploy_id
          where dp.pull_id = g.id and x.environment = ${environment}
            and (x.state = 'deployed' or x.deployment_id > ${id})))
      order by coalesce(g.merged_at, g.updated_at) desc
      limit 20`
    return { id: now!.id, state: now!.state, changed: Boolean(row), waiting }
  })

  /* A status heard twice, or one older than the one kept, changes nothing
     and asks GitHub nothing. */
  if (!kept.changed) return
  const carried = kept.waiting.filter((w) => w.merge_sha === sha).map((w) => w.id)
  for (const w of kept.waiting.filter((w) => w.merge_sha !== sha).slice(0, COMPARED_MOST)) {
    if (!fullName) break
    /* GitHub's own answer to whether the deployed commit holds the merge:
       `ahead` or `identical` from the merge to it. Anything else, or no
       answer, carries nothing. */
    const holds = await compared(installation, fullName, w.merge_sha, sha)
    if (holds === 'ahead' || holds === 'identical') carried.push(w.id)
  }
  const touched = await asLinker(r, async (tx) => {
    for (const pullId of carried) {
      await tx`
        insert into github_deploy_pull (workspace_id, project_id, deploy_id, pull_id)
        values (${r.workspace_id}, ${r.project_id}, ${kept.id}, ${pullId})
        on conflict do nothing`
    }
    const tasks = await tx<{ task_id: string }[]>`
      select distinct pt.task_id from github_deploy_pull dp join github_pull_task pt on pt.pull_id = dp.pull_id
      where dp.deploy_id = ${kept.id}
      limit 50`
    for (const t of tasks) await heard(tx, r, t.task_id)
    return tasks.length
  })
  if (touched && kept.state === 'failed') await tellFailed(r, kept.id)
}

/**
 * How GitHub compares two commits of the repository — `ahead`, `behind`,
 * `identical` or `diverged` from `base` to `head` — or null for any refusal,
 * failure or timeout: an answer not had carries nothing. One commit a page,
 * the least the compare will send; it still lists the changed files, which
 * no smaller call says.
 */
async function compared(installation: number, fullName: string, base: string, head: string): Promise<string | null> {
  try {
    const c = await asInstallation<{ status?: unknown }>(installation, `/repos/${fullName}/compare/${base}...${head}?per_page=1`)
    return typeof c?.status === 'string' ? c.status : null
  } catch (e) {
    /* GitHub saying no — an unknown commit, say — is an answer; anything else is worth a line. */
    if (!(e instanceof GithubRefused)) console.error('github: a compare was not answered', fullName, e instanceof Error ? e.message : e)
    return null
  }
}

/** A pull request just said merged: the deploys of its commit already known carry it. */
async function carryKnown(r: Linked, pullId: string, sha: string): Promise<void> {
  const failed = await asLinker(r, async (tx) => {
    const rows = await tx<{ id: string; state: string }[]>`
      select d.id, d.state from github_deploy d where d.link_id = ${r.link_id} and d.sha = ${sha}`
    for (const d of rows) {
      await tx`
        insert into github_deploy_pull (workspace_id, project_id, deploy_id, pull_id)
        values (${r.workspace_id}, ${r.project_id}, ${d.id}, ${pullId})
        on conflict do nothing`
    }
    return rows.filter((d) => d.state === 'failed').map((d) => d.id)
  })
  for (const id of failed) await tellFailed(r, id)
}

/**
 * A failed deploy, told. Not when a later
 * deploy to the same environment has replaced it: that is old news. Each
 * pull request it carries tells the people on its tasks once an hour at
 * most (`deploy_told_at`), and wakes the agents on them as the person who
 * pressed Merge, or who last gave the agent that work (`deployFailed`).
 */
async function tellFailed(r: Linked, deployId: string): Promise<void> {
  const told = await asLinker(r, async (tx) => {
    const [d] = await tx<{ environment: string; newest: boolean }[]>`
      select d.environment,
             not exists (select 1 from github_deploy x
                         where x.link_id = d.link_id and x.environment = d.environment and x.deployment_id > d.deployment_id) as newest
      from github_deploy d where d.id = ${deployId} and d.state = 'failed'`
    if (!d?.newest) return null
    const pulls = await tx<{ id: string }[]>`
      update github_pull g set deploy_told_at = now()
      where g.id in (select dp.pull_id from github_deploy_pull dp where dp.deploy_id = ${deployId})
        and (g.deploy_told_at is null or g.deploy_told_at < now() - interval '1 hour')
      returning g.id`
    if (!pulls.length) return null
    const tasks = await tx<{ id: string; author_id: string; assignee_ids: string[]; merged_by: string | null }[]>`
      select distinct on (t.id) t.id, t.author_id, t.assignee_ids, g.merged_by
      from github_pull_task pt
      join github_pull g on g.id = pt.pull_id
      join task t on t.id = pt.task_id and t.deleted_at is null
      where pt.pull_id = any(${pulls.map((x) => x.id)}::uuid[])
      order by t.id, g.merged_by nulls last
      limit 20`
    return { environment: d.environment, tasks }
  })
  if (!told) return
  for (const t of told.tasks) await deployFailed(r, t, told.environment, t.merged_by)
}
