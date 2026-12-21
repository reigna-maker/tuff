import { v7 as uuidv7 } from 'uuid'
import { can, DEFAULT_SETTINGS, type Role } from '@tracker/shared-schema'
import { asWorker, withActor, withoutActor, type Tx } from './db.js'
import { issueAccessToken } from './auth/tokens.js'
import { open } from './auth/seal.js'
import { app } from './http/routes.js'
import { fromInside } from './http/limits.js'
import { forwardTo, handlesIn, type ChangeFact, type ChecksFact, type Fact, type Host, type PushFact } from './forge.js'
import { PROVIDERS } from './forges/index.js'
import { changePage } from './forges/reach.js'

/**
 * What a code host said, applied, and the part of
 * the github spec every host shares.
 *
 * The lowest layer is GitHub's too: whether the person who linked a
 * repository may still act on its project (`linkerMay`), and moving tasks
 * forward through `PATCH /api/tasks/:id` as them, with a token that says
 * which host caused it (`moveForward`). Above it, GitLab's and Gitea's
 * events, read into facts by their own modules (`forges/*.ts`), are kept
 * and acted on here, once for both.
 */

/** Something a host said that cannot be applied now but may be later. */
export class Later extends Error {}

/** A repository linked to a project, and who it acts as. */
export type Linked = { workspace_id: string; link_id: string; project_id: string; project_key: string; linked_by: string }

/** A transaction as the person who linked the repository, inside their workspace. */
export function asLinker<T>(r: Linked, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return withActor(r.linked_by, r.workspace_id, fn)
}

/**
 * Whether the person who linked a repository may still change the
 * project's tasks — asked of `can()`, so an owner's role held by an
 * unproved address counts as a member's here too.
 * Refused, the link stops; nobody
 * else's rights are borrowed.
 */
export async function linkerMay(actor: string, workspace: string, project: string): Promise<boolean> {
  const [ctx] = await withoutActor(
    (tx) =>
      tx<{ role: Role; rights: { p: string; r: string[] }[] | null; unproved: boolean }[]>`
      select role, rights, auth_email_confirmed(${actor}) is false as unproved from auth_context(${actor}, ${workspace})`,
  )
  return Boolean(
    ctx &&
      can('content.edit.own', {
        role: ctx.role,
        settings: DEFAULT_SETTINGS,
        inProject: (ctx.rights ?? []).some((x) => x.p === project),
        unproved: ctx.unproved,
      }),
  )
}

/** The tasks of the linked project with these numbers, and not in Trash. */
export async function taskIds(r: Linked, numbers: number[]): Promise<string[]> {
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
 * linked the repository, with a token that says which host caused it.
 * Refused — that person has left, or may no longer change tasks there —
 * and the move is not made.
 */
export async function moveForward(r: Linked, ids: string[], wants: string[], via: 'github' | Host): Promise<void> {
  if (!ids.length) return
  const { lists, tasks } = await asLinker(r, async (tx) => ({
    lists: await tx<{ id: string; icon: string | null }[]>`
      select id, icon from task_list where project_id = ${r.project_id} and deleted_at is null order by sort_key`,
    tasks: await tx<{ id: string; icon: string | null }[]>`
      select t.id, l.icon from task t left join task_list l on l.id = t.list_id
      where t.id = any(${ids}::uuid[]) and t.project_id = ${r.project_id} and t.deleted_at is null`,
  }))
  const token = await issueAccessToken({ sub: r.linked_by, workspace_id: r.workspace_id, via })
  for (const t of tasks) {
    const to = forwardTo(lists, t, wants)
    if (!to) continue
    const res = await app.request(`/api/tasks/${t.id}`, {
      method: 'PATCH',
      headers: { ...fromInside(), 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ list_id: to }),
    })
    if (res.status >= 500) throw new Later(`moving ${t.id} → ${res.status}`)
    if (!res.ok) console.log(`${via}: ${t.id} not moved, ${res.status}`)
  }
}

/* ------------------------------------------------------- GitLab and Gitea */

type Event = { id: string; link_id: string; event: string; payload: Record<string, unknown> }
type Route = {
  workspace_id: string
  project_id: string
  project_key: string
  linked_by: string
  host: Host
  repo_id: string
  base_url: string
  web_url: string
  default_branch: string | null
}
type Routed = Linked & { host: Host; repo_id: number; base_url: string; web_url: string; default_branch: string | null }

/** The queue GitLab's and Gitea's deliveries wait in, applied in the order they came. */
export async function forgeWork(n = 20, wait = '3 seconds'): Promise<number> {
  const events = await asWorker((tx) => tx<Event[]>`select * from forge_events_claim(${n}, ${wait}::interval)`)
  for (const e of events) {
    try {
      await apply(e)
      await asWorker((tx) => tx`select forge_event_done(${e.id}, ${null}, false)`)
    } catch (err) {
      const said = err instanceof Error ? err.message : String(err)
      const retry = err instanceof Later
      if (!retry) console.error('forge: an event could not be applied', e.event, e.id, said)
      await asWorker((tx) => tx`select forge_event_done(${e.id}, ${said}, ${retry})`)
    }
  }
  return events.length
}

async function apply(e: Event): Promise<void> {
  const [route] = await asWorker((tx) => tx<Route[]>`select * from forge_route(${e.link_id})`)
  /* Gone, stopped, or its project in Trash since it was queued: nothing. */
  if (!route) return
  const r: Routed = { ...route, link_id: e.link_id, repo_id: Number(route.repo_id) }
  const provider = PROVIDERS[r.host]
  /*
   * The payload must be about the link's own repository. The door already
   * proved the delivery is this link's (its secret); this holds the rest:
   * a hook moved to another project on the host, or anything naming a
   * repository that is not this link's, touches nothing.
   */
  if (provider.repoOf(e.payload) !== r.repo_id) {
    console.log(`forge: ${e.id} names a repository that is not its link's, dropped`)
    return
  }
  if (!(await linkerMay(r.linked_by, r.workspace_id, r.project_id))) {
    await stop(r.link_id, 'linker')
    console.log(`forge: link ${r.link_id} stopped, its person can no longer act there`)
    return
  }
  for (const f of provider.facts(e.event, e.payload, r.repo_id) as Fact[]) {
    if (f.kind === 'change') await change(r, f)
    else if (f.kind === 'checks') await checks(r, f)
    else if (f.kind === 'push') await push(r, f)
  }
}

type Stopped = { host: Host; base_url: string; repo_id: string; repo_name: string; hook_id: string | null; token_enc: string | null }

/**
 * A link stopped: its token and secret forgotten in the same statement
 * (`forge_link_stop`), and the webhook taken off the host once with the
 * token handed back on the way out — best effort, through `askHost` as
 * every call to a host is. A host that does not answer keeps the webhook,
 * and what it sends is refused here from now on.
 */
async function stop(link: string, why: string): Promise<void> {
  const [gone] = await asWorker((tx) => tx<Stopped[]>`select * from forge_link_stop(${link}, ${why})`)
  const token = open('forge', gone?.token_enc ?? null)
  if (!gone || !gone.hook_id || !token) return
  await PROVIDERS[gone.host]
    .unhook(gone.base_url, { id: Number(gone.repo_id), name: gone.repo_name }, token, Number(gone.hook_id))
    .catch(() => console.log(`forge: the webhook on ${gone.host} was not taken off; its deliveries are refused here`))
}

async function change(r: Routed, f: ChangeFact): Promise<void> {
  /* Only a change from inside: a fork's could name RED-1 to RED-500 and hang
     a stranger's card on each. */
  if (!f.inside) return
  const found = handlesIn(`${f.title}\n${f.body}\n${f.headRef ?? ''}`, r.project_key)
  const named = found.named.slice(0, 10)
  const closes = found.closes.filter((n) => named.includes(n))
  /* `web_url ??`: a worker on this code before migration 492 has run. */
  const url = changePage(r.host, r.web_url ?? r.base_url, f.number)
  const tasks = await asLinker(r, async (tx) => {
    const tasks = named.length
      ? await tx<{ id: string; number: number }[]>`
          select id, number from task
          where project_id = ${r.project_id} and number = any(${named}::int[]) and deleted_at is null`
      : []
    const [row] = await tx<{ id: string }[]>`
      insert into forge_change (id, workspace_id, project_id, link_id, number, title, url, author_login,
                                head_ref, head_sha, state, draft, review)
      values (${uuidv7()}, ${r.workspace_id}, ${r.project_id}, ${r.link_id}, ${f.number}, ${f.title.slice(0, 300)},
              ${url}, ${f.author}, ${f.headRef}, ${f.headSha}, ${f.state}, ${f.draft}, ${f.review ?? null})
      on conflict (link_id, number) do update set
        title = excluded.title, url = excluded.url,
        author_login = coalesce(forge_change.author_login, excluded.author_login),
        head_ref = coalesce(excluded.head_ref, forge_change.head_ref),
        head_sha = coalesce(excluded.head_sha, forge_change.head_sha),
        state = excluded.state, draft = excluded.draft,
        review = ${f.review === undefined ? tx`forge_change.review` : tx`excluded.review`},
        checks = case when excluded.head_sha is not null and forge_change.head_sha is distinct from excluded.head_sha
                      then null else forge_change.checks end,
        updated_at = now()
      returning id`
    const changeId = row!.id
    await tx`delete from forge_change_task where change_id = ${changeId} and not (task_id = any(${tasks.map((t) => t.id)}::uuid[]))`
    for (const t of tasks) {
      await tx`
        insert into forge_change_task (workspace_id, project_id, change_id, task_id, closes)
        values (${r.workspace_id}, ${r.project_id}, ${changeId}, ${t.id}, ${closes.includes(t.number)})
        on conflict (change_id, task_id) do update set closes = excluded.closes`
    }
    return tasks.map((t) => ({ ...t, closes: closes.includes(t.number) }))
  })
  /* An edit of its words is not news about the work. */
  if (!f.moves) return
  if (f.state === 'merged') {
    await moveForward(
      r,
      tasks.filter((t) => t.closes).map((t) => t.id),
      ['done'],
      r.host,
    )
  } else if (f.state === 'open') {
    await moveForward(
      r,
      tasks.map((t) => t.id),
      f.draft ? ['started', 'doing'] : ['review', 'doing'],
      r.host,
    )
  }
}

/** The checks on a commit: the changes whose head it is say so. A failure
    told by one of several reporters stays until the commit changes. */
async function checks(r: Routed, f: ChecksFact): Promise<void> {
  await asLinker(
    r,
    (tx) => tx`
    update forge_change set
      checks = case when ${f.sticky} and checks = 'failure' then 'failure' else ${f.state} end,
      updated_at = now()
    where link_id = ${r.link_id} and head_sha = ${f.sha}`,
  )
}

/**
 * A push: a new branch that names a task starts it, and a commit on the
 * default branch that says it closes one finishes it.
 */
async function push(r: Routed, f: PushFact): Promise<void> {
  if (f.created) {
    const { named } = handlesIn(f.branch, r.project_key)
    await moveForward(r, await taskIds(r, named.slice(0, 10)), ['started', 'doing'], r.host)
  }
  const main = f.defaultBranch ?? r.default_branch
  if (main && f.branch === main) {
    const closing = f.messages.flatMap((m) => handlesIn(m, r.project_key).closes)
    await moveForward(r, await taskIds(r, [...new Set(closing)].slice(0, 10)), ['done'], r.host)
  }
}
