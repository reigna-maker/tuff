/**
 * Plane Cloud's API, read with somebody's API key.
 *
 * The key goes to `api.plane.so` and nothing else, in `X-API-Key`. No
 * redirect is followed with it: a `3xx` from the API is a refusal, except
 * where Plane hands a file over by one — and then the address it names is
 * fetched without the key, only when it is Plane's file store exactly.
 *
 * What was read from Plane's own code (`makeplane/plane`, `apps/api`), not
 * only its reference pages: the work item list is offset-paged by a cursor
 * `per_page:page:0` with `next_page_results`; `order_by=sequence_id` is on
 * its allow-list; `expand` gives the people (`UserLiteSerializer`, with
 * email), the parent (`id`, `sequence_id`, `project_id`) and the estimate
 * (`value`); comments are `comment_html` by `actor`, newest first whatever
 * is asked; an attachment is downloaded by a redirect to a presigned
 * address, and a picture in a description by `/assets/:id/`, which answers
 * one as `asset_url`; sixty requests a minute a key, said in
 * `X-RateLimit-Remaining` and `X-RateLimit-Reset`, and `429` with
 * `Retry-After` past it. Archived and draft work items are not listed.
 */
import { Later, MAX_FILE, Refused } from './importing.js'

const API = 'https://api.plane.so/api/v1'

/**
 * Plane Cloud's file store. Not checked against a real account: it is the
 * bucket Plane's own reference names in its upload example. A presigned
 * address anywhere else is not fetched — the file is named in the task
 * and counted as one Plane did not give (`more-imports.md`, "Security").
 */
export const FILE_ORIGIN = 'https://planefs-uploads.s3.amazonaws.com'

/** Waits in place, shortened by the tests. */
export const pace = { sleep: (ms: number) => new Promise<void>((r) => setTimeout(r, ms)) }

/* ------------------------------------------------------------- shapes */

/** A workspace's slug, as Plane makes them; or the one in a pasted address. */
export function slugOf(input: string): string | null {
  let s = input.trim()
  const m = /^https:\/\/app\.plane\.so\/([^/?#]+)/i.exec(s)
  if (m) s = m[1]!
  s = s.toLowerCase()
  return /^[a-z0-9_-]{1,48}$/.test(s) ? s : null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
export const isId = (id: unknown): id is string => typeof id === 'string' && UUID.test(id)
/* An id of Plane's in a path is its UUID and nothing else. */
const id = (v: string) => {
  if (!isId(v)) throw new Refused(400, 'Not a Plane id.')
  return v
}
/* Plane's cursor: a page size, a page and a direction, digits only. */
const cursorOf = (c: string | null) => (c && /^\d{1,4}:\d{1,7}:0$/.test(c) ? c : null)

/** The key and the workspace it reads, as sealed while the import runs. */
export type PlaneKey = { key: string; slug: string }

export type Person = { id: string; email: string | null; name: string | null }
type User = { id?: unknown; email?: unknown; first_name?: unknown; last_name?: unknown; display_name?: unknown }

/** Somebody Plane names, held to plain strings of bounded length. */
export function personOf(u: unknown): Person | null {
  if (!u || typeof u !== 'object') return null
  const x = u as User
  if (!isId(x.id)) return null
  const str = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null)
  const full = [str(x.first_name, 100), str(x.last_name, 100)].filter(Boolean).join(' ')
  return { id: x.id, email: str(x.email, 254), name: (full || str(x.display_name, 200)) ?? null }
}

/* ------------------------------------------------------------- asking */

const MAX_JSON = 24 * 1024 * 1024

async function readCapped(r: Response, max: number): Promise<Uint8Array | null> {
  if (!r.body) return new Uint8Array()
  const chunks: Uint8Array[] = []
  let size = 0
  const reader = r.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) {
      await reader.cancel().catch(() => {})
      return null
    }
    chunks.push(value)
  }
  const out = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.byteLength
  }
  return out
}

/**
 * One request to Plane's API with the key, and its answer.
 *
 * A short "too many" is waited out here, as a person would; a long one is
 * handed back (`Later`). Low on the minute's sixty, the next request waits
 * for the window to turn rather than spend the last of it and be refused.
 */
async function ask(k: PlaneKey, path: string, inPlace = true): Promise<Response> {
  /* The slug was held to its shape when it was typed; held again here, where it goes into the path. */
  if (!/^[a-z0-9_-]{1,48}$/.test(k.slug)) throw new Refused(400, 'Not a Plane workspace.')
  for (let tries = 0; ; tries++) {
    const r = await fetch(`${API}/workspaces/${k.slug}${path}`, {
      headers: { 'x-api-key': k.key, accept: 'application/json', 'user-agent': 'Compound' },
      redirect: 'manual',
      signal: AbortSignal.timeout(30_000),
    })
    if (r.status === 429) {
      const wait = Number(r.headers.get('retry-after')) || 60
      await r.body?.cancel().catch(() => {})
      if (!inPlace || tries >= 4 || wait > 60) throw new Later(Math.max(wait, 60))
      await pace.sleep(wait * 1000)
      continue
    }
    const left = r.headers.get('x-ratelimit-remaining')
    if (left !== null && Number(left) < 5) {
      const reset = Number(r.headers.get('x-ratelimit-reset'))
      const ms = Number.isFinite(reset) && reset > 0 ? reset * 1000 - Date.now() : 60_000
      /* A person waiting on a list is told, not kept a minute. */
      if (!inPlace) throw new Later(60)
      await pace.sleep(Math.min(Math.max(ms, 1000), 61_000))
    }
    return r
  }
}

async function plane<T>(k: PlaneKey, path: string, inPlace = true): Promise<T> {
  const r = await ask(k, path, inPlace)
  if (r.status === 401) throw new Refused(401, 'Plane didn’t accept that key.')
  /* A redirect from the API is not followed, with the key or without. */
  if (r.status >= 300 && r.status < 400) throw new Refused(502, `Plane answered ${r.status}`)
  if (!r.ok) {
    await r.body?.cancel().catch(() => {})
    throw new Refused(r.status, `Plane answered ${r.status}`)
  }
  const bytes = await readCapped(r, MAX_JSON)
  if (!bytes) throw new Refused(502, 'Plane’s answer was too large.')
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as T
  } catch {
    throw new Refused(502, 'Plane’s answer was not JSON.')
  }
}

type Paged<T> = { results?: T[]; next_cursor?: string; next_page_results?: boolean }

/**
 * A page of a list and the cursor after it, null at the end. An answer
 * that is not a page, says there is more without saying where, or gives
 * back a page already read is a refusal: read as the end, it ended an
 * import "done" with nothing brought, or read the same page for ever.
 */
function pageOf<T>(got: Paged<T> | null, at: string | null): { results: T[]; next: string | null } {
  if (!got || typeof got !== 'object' || !Array.isArray(got.results)) throw new Refused(502, 'Plane’s list was not in the shape expected.')
  if (got.next_page_results !== true) return { results: got.results, next: null }
  const next = cursorOf(got.next_cursor ?? null)
  if (!next) throw new Refused(502, 'Plane’s list was not in the shape expected.')
  const page = (c: string | null) => (c ? Number(c.split(':')[1]) : 0)
  if (page(next) <= page(at)) throw new Refused(502, 'Plane gave the same page again.')
  return { results: got.results, next }
}

/** Every page of a list, up to `pages` of a hundred. */
async function all<T>(k: PlaneKey, path: string, pages: number, inPlace = true): Promise<T[]> {
  const out: T[] = []
  let cursor: string | null = null
  const sep = path.includes('?') ? '&' : '?'
  for (let n = 0; n < pages; n++) {
    const got: { results: T[]; next: string | null } = pageOf(
      await plane<Paged<T>>(k, `${path}${sep}per_page=100${cursor ? `&cursor=${cursor}` : ''}`, inPlace),
      cursor,
    )
    out.push(...got.results)
    cursor = got.next
    if (!cursor) break
  }
  return out
}

/* ------------------------------------------------------------ reading */

export type Project = { id: string; key: string; name: string; issues: number }

/** The projects the key can see in the workspace, with how many work items each holds. */
export async function projectsOf(k: PlaneKey, count: (p: Project) => boolean = (_p) => true): Promise<Project[]> {
  const raw = await all<{ id?: unknown; identifier?: unknown; name?: unknown; archived_at?: unknown }>(k, '/projects/', 5, false)
  const out: Project[] = raw
    .filter((p) => isId(p.id) && !p.archived_at)
    .map((p) => ({
      id: p.id as string,
      key: typeof p.identifier === 'string' ? p.identifier.slice(0, 12) : '',
      name: (typeof p.name === 'string' && p.name.trim() ? p.name.trim() : 'Untitled project').slice(0, 200),
      issues: 0,
    }))
  /* Counts for the first twenty asked for: one request each, at sixty a
     minute, and a long list is chosen by its names. */
  for (const p of out.filter(count).slice(0, 20)) {
    const got = await plane<Paged<unknown> & { total_results?: unknown }>(
      k,
      `/projects/${id(p.id)}/work-items/?per_page=1&fields=id`,
      false,
    )
    p.issues = typeof got.total_results === 'number' && got.total_results >= 0 ? Math.min(got.total_results, 10_000_000) : 0
  }
  return out
}

/** The workspace's people, by id — or, for a key that may not list them, the projects'. */
export async function peopleOf(k: PlaneKey, projects: string[], inPlace = true): Promise<Map<string, Person>> {
  const out = new Map<string, Person>()
  const add = (list: unknown) => {
    for (const u of Array.isArray(list) ? list.slice(0, 5000) : []) {
      const p = personOf(u)
      if (p) out.set(p.id, p)
    }
  }
  try {
    add(await plane<unknown>(k, '/members/', inPlace))
  } catch (e) {
    /* A guest's key: the workspace's list is an admin's or a member's. */
    if (!(e instanceof Refused && e.status === 403)) throw e
    for (const p of projects.slice(0, 20)) add(await plane<unknown>(k, `/projects/${id(p)}/members/`, inPlace))
  }
  return out
}

export type State = { id: string; name: string; group: string; sequence: number }
export type Label = { id: string; name: string; parent: string | null }
export type Cycle = { id: string; name: string; start: string | null; end: string | null }

/**
 * A project's states, labels, cycles and modules, and which work item is
 * in which cycle and module: Plane keeps those as their own lists, not on
 * the work item.
 */
export async function shapeOf(
  k: PlaneKey,
  project: string,
): Promise<{
  states: State[]
  labels: Map<string, Label>
  cycles: Cycle[]
  cycleOf: Map<string, string>
  moduleOf: Map<string, string[]>
}> {
  const p = id(project)
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '')
  const states = (await all<Record<string, unknown>>(k, `/projects/${p}/states/`, 3))
    .filter((s) => isId(s.id))
    .map((s) => ({
      id: s.id as string,
      name: str(s.name, 200).trim() || 'Untitled',
      group: str(s.group, 20),
      sequence: typeof s.sequence === 'number' ? s.sequence : 0,
    }))
  const labels = new Map<string, Label>()
  for (const l of await all<Record<string, unknown>>(k, `/projects/${p}/labels/`, 5)) {
    if (isId(l.id)) labels.set(l.id, { id: l.id, name: str(l.name, 200).trim(), parent: isId(l.parent) ? l.parent : null })
  }
  const cycles = (await all<Record<string, unknown>>(k, `/projects/${p}/cycles/`, 3))
    .filter((c) => isId(c.id))
    .map((c) => ({
      id: c.id as string,
      name: str(c.name, 200).trim() || 'Cycle',
      start: typeof c.start_date === 'string' ? c.start_date.slice(0, 40) : null,
      end: typeof c.end_date === 'string' ? c.end_date.slice(0, 40) : null,
    }))
  const modules = (await all<Record<string, unknown>>(k, `/projects/${p}/modules/`, 3))
    .filter((m) => isId(m.id))
    .map((m) => ({ id: m.id as string, name: str(m.name, 200).trim() || 'Module' }))
  /* Which work item is in which: a request a hundred, two hundred at
     most, so a project of a thousand cycles costs the import minutes, not
     hours. Past it, the rest come without their cycle. */
  let budget = 200
  const cycleOf = new Map<string, string>()
  for (const c of cycles) {
    if (budget <= 0) break
    const pages = Math.min(20, budget)
    const items = await all<{ id?: unknown }>(k, `/projects/${p}/cycles/${id(c.id)}/cycle-issues/?fields=id`, pages)
    budget -= Math.max(1, Math.ceil(items.length / 100))
    for (const i of items) if (isId(i.id)) cycleOf.set(i.id, c.id)
  }
  const moduleOf = new Map<string, string[]>()
  for (const m of modules) {
    if (budget <= 0) break
    const pages = Math.min(20, budget)
    const items = await all<{ id?: unknown }>(k, `/projects/${p}/modules/${id(m.id)}/module-issues/?fields=id`, pages)
    budget -= Math.max(1, Math.ceil(items.length / 100))
    for (const i of items) if (isId(i.id)) moduleOf.set(i.id, [...(moduleOf.get(i.id) ?? []), m.name])
  }
  return { states, labels, cycles, cycleOf, moduleOf }
}

/**
 * Who is on each work item, read light — ids and people only — before the
 * project is made: whether any had several, so the project lets several
 * (`one-assignee.md`), and how many each person has, for Who's who.
 */
export async function assignedIn(
  k: PlaneKey,
  project: string,
  pages: number,
  inPlace = true,
): Promise<{ several: boolean; counts: Map<string, number>; pages: number }> {
  const counts = new Map<string, number>()
  let several = false
  let cursor: string | null = null
  let n = 0
  for (; n < pages; n++) {
    const got: { results: { assignees?: unknown }[]; next: string | null } = pageOf(
      await plane<Paged<{ assignees?: unknown }>>(
        k,
        `/projects/${id(project)}/work-items/?per_page=100&fields=id,assignees${cursor ? `&cursor=${cursor}` : ''}`,
        inPlace,
      ),
      cursor,
    )
    for (const i of got.results) {
      const on = (Array.isArray(i?.assignees) ? i.assignees : []).filter(isId)
      if (on.length > 1) several = true
      for (const a of on) counts.set(a, (counts.get(a) ?? 0) + 1)
    }
    cursor = got.next
    if (!cursor) return { several, counts, pages: n + 1 }
  }
  return { several, counts, pages: n }
}

export type Item = {
  id: string
  sequence_id: number
  name: string
  description_html: string
  priority: string
  start_date: string | null
  target_date: string | null
  created_at: string
  completed_at: string | null
  archived_at: string | null
  is_draft: boolean
  state: string | null
  labels: string[]
  assignees: Person[]
  created_by: Person | null
  parent: { id: string; sequence_id: number; project_id: string } | null
  estimate: string | null
}

/** A work item as Plane answers it, held to what it should be; null if it is not one. */
export function itemOf(x: Record<string, unknown>): Item | null {
  if (!isId(x.id) || typeof x.sequence_id !== 'number' || !Number.isInteger(x.sequence_id) || x.sequence_id < 1) return null
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : null)
  const parent = x.parent as Record<string, unknown> | null | undefined
  const estimate = x.estimate_point as Record<string, unknown> | null | undefined
  const value = estimate && typeof estimate === 'object' ? estimate.value : null
  return {
    id: x.id,
    sequence_id: Math.min(x.sequence_id, 10_000_000),
    name: (str(x.name, 1000) ?? '').trim(),
    description_html: str(x.description_html, 400_000) ?? '',
    priority: str(x.priority, 20) ?? 'none',
    start_date: str(x.start_date, 40),
    target_date: str(x.target_date, 40),
    created_at: str(x.created_at, 40) ?? new Date().toISOString(),
    completed_at: str(x.completed_at, 40),
    archived_at: str(x.archived_at, 40),
    is_draft: x.is_draft === true,
    state: isId(x.state)
      ? x.state
      : x.state && typeof x.state === 'object' && isId((x.state as { id?: unknown }).id)
        ? (x.state as { id: string }).id
        : null,
    labels: (Array.isArray(x.labels) ? x.labels : [])
      .map((l) => (isId(l) ? l : l && typeof l === 'object' && isId((l as { id?: unknown }).id) ? (l as { id: string }).id : null))
      .filter((l): l is string => l !== null)
      .slice(0, 60),
    assignees: (Array.isArray(x.assignees) ? x.assignees : [])
      .map(personOf)
      .filter((p): p is Person => p !== null)
      .slice(0, 50),
    created_by: personOf(x.created_by),
    parent:
      parent && typeof parent === 'object' && isId(parent.id) && typeof parent.sequence_id === 'number' && isId(parent.project_id)
        ? { id: parent.id, sequence_id: parent.sequence_id, project_id: parent.project_id }
        : null,
    /* A number of points or a size like `L`; Plane holds it to twenty characters. */
    estimate: (typeof value === 'string' || typeof value === 'number') && String(value).trim() ? String(value).trim().slice(0, 20) : null,
  }
}

/** A page of a project's work items, by their numbers. */
export async function itemsOf(k: PlaneKey, project: string, cursor: string | null): Promise<{ items: Item[]; next: string | null }> {
  const at = cursorOf(cursor)
  const got = pageOf(
    await plane<Paged<Record<string, unknown>>>(
      k,
      `/projects/${id(project)}/work-items/?per_page=100&order_by=sequence_id&expand=assignees,created_by,parent,estimate_point${
        at ? `&cursor=${at}` : ''
      }`,
    ),
    at,
  )
  const raw = got.results
  const items = raw.map((x) => (x && typeof x === 'object' ? itemOf(x) : null)).filter((i): i is Item => i !== null)
  /* A page none of which reads as a work item is Plane answering in a shape
     not known here: the import stops and says so, rather than ending done
     with nothing brought. */
  if (raw.length && !items.length) throw new Refused(502, 'Plane’s work items were not in the shape expected.')
  return { items, next: got.next }
}

export type Comment = { html: string; created_at: string; actor: Person | null; actorId: string | null }

/** A work item's comments, oldest first; two thousand at most. */
export async function commentsOf(k: PlaneKey, project: string, item: string): Promise<Comment[]> {
  const raw = await all<Record<string, unknown>>(k, `/projects/${id(project)}/work-items/${id(item)}/comments/?expand=actor`, 20)
  return raw
    .filter((c) => !c.deleted_at)
    .map((c) => ({
      html: typeof c.comment_html === 'string' ? c.comment_html.slice(0, 400_000) : '',
      created_at: typeof c.created_at === 'string' ? c.created_at.slice(0, 40) : new Date().toISOString(),
      actor: personOf(c.actor),
      actorId: isId(c.actor) ? c.actor : null,
    }))
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export type Attachment = { id: string; name: string; size: number | null }

/** A work item's attachments, uploaded ones only — Plane lists no others. */
export async function attachmentsOf(k: PlaneKey, project: string, item: string): Promise<Attachment[]> {
  const raw = await plane<unknown>(k, `/projects/${id(project)}/work-items/${id(item)}/attachments/`)
  return (Array.isArray(raw) ? raw : [])
    .filter((a): a is Record<string, unknown> => Boolean(a) && typeof a === 'object' && isId((a as { id?: unknown }).id))
    .map((a) => {
      const at = (a.attributes ?? {}) as Record<string, unknown>
      const name = typeof at.name === 'string' && at.name.trim() ? at.name.trim() : 'File'
      const size = typeof at.size === 'number' ? at.size : typeof a.size === 'number' ? a.size : null
      return { id: a.id as string, name: name.slice(0, 200), size }
    })
    .slice(0, 50)
}

export type Got = { bytes: ArrayBuffer; type: string } | 'big' | 'withheld'

/**
 * A presigned address of Plane's, fetched without the key — only on the
 * file store exactly, https, its default port, no redirect, ten megabytes
 * as it streams.
 */
export async function fromStore(url: unknown): Promise<Got> {
  if (typeof url !== 'string' || url.length > 4000) return 'withheld'
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return 'withheld'
  }
  if (u.origin !== FILE_ORIGIN || u.username || u.password) return 'withheld'
  const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(60_000) }).catch(() => null)
  if (!r || !r.ok) {
    await r?.body?.cancel().catch(() => {})
    return 'withheld'
  }
  const said = Number(r.headers.get('content-length'))
  if (Number.isFinite(said) && said > MAX_FILE) {
    await r.body?.cancel().catch(() => {})
    return 'big'
  }
  const bytes = await readCapped(r, MAX_FILE)
  if (!bytes) return 'big'
  const type = (r.headers.get('content-type') ?? 'application/octet-stream').split(';')[0]!.trim()
  return { bytes: bytes.buffer as ArrayBuffer, type }
}

/** An attachment: Plane answers its download with a redirect to the store. */
export async function download(k: PlaneKey, project: string, item: string, a: Attachment): Promise<Got> {
  if (a.size !== null && a.size > MAX_FILE) return 'big'
  const r = await ask(k, `/projects/${id(project)}/work-items/${id(item)}/attachments/${id(a.id)}/`)
  if (r.status === 401) throw new Refused(401, 'Plane didn’t accept that key.')
  await r.body?.cancel().catch(() => {})
  if (r.status < 300 || r.status >= 400) return 'withheld'
  return fromStore(r.headers.get('location'))
}

/** A picture in a description, by its asset id: Plane answers where it is. */
export async function asset(k: PlaneKey, assetId: string): Promise<Got> {
  if (!isId(assetId)) return 'withheld'
  let got: { asset_url?: unknown }
  try {
    got = await plane<{ asset_url?: unknown }>(k, `/assets/${assetId}/`)
  } catch (e) {
    if (e instanceof Refused && e.status === 401) throw e
    if (e instanceof Later) throw e
    return 'withheld'
  }
  return fromStore(got.asset_url)
}
