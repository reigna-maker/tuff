import { askedOf, type Asked } from './newTaskLink.js'
import { useCallback, useEffect, useState } from 'react'
import { leaveFor } from './host.js'

/**
 * The sections of Settings.
 *
 * One screen, a column of sections down its side in two groups: the
 * person's own, which everybody has, and the workspace's, which only
 * somebody who may change something on it is offered. Each section is an
 * address of its own, `/:ws/settings/<section>`; the words are what a
 * person reads in the address, never translated.
 *
 * Said once here, so the column, the doors to it, the palette and the
 * address agree on what there is and who has it.
 */
export const SETTINGS_SECTIONS = [
  'profile',
  'preferences',
  'notifications',
  /* Your calendar by link. */
  'calendar',
  'security',
  'tokens',
  'leave',
  /* The plan first where there is one: what the workspace is on is the
     first thing its owner looks for. */
  'plan',
  'general',
  'permissions',
  'integrations',
  'import',
  'export',
  'audit',
] as const
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number]

export const isSettingsSection = (s: string | undefined): s is SettingsSection => (SETTINGS_SECTIONS as readonly string[]).includes(s ?? '')

/**
 * Where you are, in the address bar.
 *
 * The design lists a stable URL among the properties every object has, next to
 * its author and its subscribers — and there was no routing at all: the whole
 * app was state in one component, so nothing could be linked to, the back
 * button did nothing, and a reload put you on the first screen.
 *
 * Hand-written rather than a router package. What is needed is parse, format
 * and a listener for `popstate`; a dependency for that is a dependency to
 * keep, and the chosen stack does not name one.
 *
 * **The address speaks names and the app speaks ids**.
 * Everything else in the product passes the keys
 * the database uses; only these two functions know that a project is also
 * called `website-redesign` and a task in it is also called 41, and they
 * translate through the table below.
 */
export type Route =
  | {
      view: 'my'
      /** How the work is mine. Assigned when absent. */
      tab?: string
      /** `calendar` for its calendar. The list when absent. */
      mode?: string
      /** `/new?title=…`: the new-task window, filled in, over this screen.
          Read once and settled with `replace`. */
      making?: Asked
    }
  | { view: 'search'; q?: string }
  | { view: 'notifications' }
  /**
   * Reports — the dashboard of everybody's work across every project, and
   * under its numbers the list a press opened; the reports spec.
   * The dashboard alone when `lens` is absent; `who` — a person's id, or
   * `nobody` — narrows any list but Unassigned and a day's; `on` is the
   * day a day's list is of, and nothing anywhere else. `person` is the
   * workload's row opened into that person's tasks, on the dashboard only
   * — "Handing work out".
   */
  | { view: 'reports'; lens?: ReportLens; who?: string; on?: string; person?: string }
  | {
      view: 'members'
      actorId?: string
      agents?: true
      /** An agent's tab — `settings` or `capabilities`; Overview when absent. */
      tab?: string
    }
  /**
   * Settings, the person's and the workspace's in one screen of sections.
   * No section is the screen itself: a phone's
   * list of them, and wider than that the first one this person has.
   */
  | {
      view: 'settings'
      section?: SettingsSection
      /** The audit log narrowed by kind and by person. */
      type?: string
      who?: string
    }
  /** A phone's More tab. */
  | { view: 'more' }
  /**
   * The screen of the people who run the product, where the edition has
   * one. The rest of its address is handed over as
   * it came and the edition reads it: what is under it is the service's,
   * not the core's.
   */
  | { view: 'admin'; path?: string }
  /** Your own server's owner screen. Not on the service. */
  | { view: 'instance' }
  | { view: 'projects-all' }
  /**
   * A room, and in it a message to open at — a reply under the message its
   * thread started from.
   */
  | {
      view: 'chat'
      roomId?: string
      messageId?: string
      threadId?: string
      /** What was shared in the room, beside it — `/chat/:room/shared?kind=`, */
      shared?: SharedKind
    }
  | {
      view: 'projects'
      projectId?: string
      /**
       * What the address said, when nothing here can turn it into an id yet.
       *
       * A cold link is a slug arriving before the list it resolves against.
       * The screen waits rather than guessing: a link to a project somebody
       * cannot see must not quietly open a different one.
       */
      unknown?: string
      /** Which of the five tabs. */
      tool?: string
      /** The task or document open inside it. */
      objectId?: string
      /** Its number, while the id behind it is still being looked up. */
      at?: number
      /**
       * Which of Files' places is open — a folder (`folder:12`, from
       * `/files/folder/12`) or Recently Deleted — or absent for the top
       * level. One of the kinds' old addresses (`/files/images`) is read as
       * its kind, which the screen settles on `?type=` with `replace`.
       */
      kind?: string
      /** Files' Type filter — `?type=images` — over the place that is open. */
      type?: string
      /** What was shared in the Chat tab's room, beside it —
          `/messages/:room/shared?kind=`. */
      shared?: SharedKind
      /** List, board or calendar — a way of looking, so it lives in the query. */
      mode?: string
      /*
       * The rest of how the list is being looked at.
       *
       * In the address because they change what is on the screen, and a
       * screen somebody can see is a screen they can send: "grouped by
       * person, mine, by due date" is a sentence worth passing on. What a
       * row *shows* is not here, because that is how somebody likes it
       * drawn rather than what they are looking at, and it stays on their
       * machine.
       */
      group?: string
      sort?: string
      dir?: string
      who?: string
      /** Which labels, by id, comma-separated; absent is any. */
      labels?: string
      /** The calendar's statuses — which lists' tasks it shows, by id,
          comma-separated; absent is every list. */
      status?: string
      /**
       * Which one list is on the screen, or absent for all of them.
       *
       * It was state and nothing else, so the answer went the moment anybody
       * pressed Board, reloaded, or came back to the project — and it is the
       * same kind of answer as the five above, which have been in the
       * address since the day it was written. Narrowing to Doing and sending
       * somebody the link should show them Doing.
       */
      list?: string
      /**
       * The project's time log, a page under its settings — and which days
       * and whose it is narrowed to.
       */
      timeLog?: TimeSpan
      /** `/tasks/new?title=…`: the new-task window, filled in, over the
          project's tasks. Read once and
          settled with `replace`; `format` never writes it. */
      making?: Asked
    }

/**
 * The days and the person a project's time log is narrowed to, as the
 * address says them. `range` is one of the
 * presets (This month when absent); `from` and `to` are a custom stretch,
 * both days counted; `who` one person's entries.
 */
export type TimeSpan = { range?: string; from?: string; to?: string; who?: string }
export const TIME_RANGES = ['this-week', 'last-week', 'this-month', 'last-month', 'custom'] as const
const A_DAY = /^\d{4}-\d{2}-\d{2}$/
const AN_ACTOR = /^[0-9a-f-]{36}$/i
/** What the address says of the time log, a day that is not one read as nothing said. */
function timeSpanOf(q: URLSearchParams): TimeSpan {
  const day = (k: string) => {
    const v = q.get(k) ?? ''
    return A_DAY.test(v) && !Number.isNaN(new Date(`${v}T00:00:00`).getTime()) ? v : undefined
  }
  const from = day('from')
  const to = day('to')
  const range = q.get('range') ?? ''
  const who = q.get('who') ?? ''
  const custom = from && to && from <= to
  return {
    ...(custom
      ? { from, to }
      : (TIME_RANGES as readonly string[]).includes(range) && range !== 'custom' && range !== 'this-month'
        ? { range }
        : {}),
    ...(AN_ACTOR.test(who) ? { who } : {}),
  }
}
/** The query the time log's address carries — nothing for This month and everyone. */
function timeSpanSaid(t: TimeSpan): string {
  const q = new URLSearchParams()
  if (t.from && t.to) {
    q.set('from', t.from)
    q.set('to', t.to)
  } else if (t.range && t.range !== 'this-month' && t.range !== 'custom') q.set('range', t.range)
  if (t.who) q.set('who', t.who)
  const said = q.toString()
  return said ? `?${said}` : ''
}

/**
 * The eleven names the app uses where a project's would go.
 *
 * `is_a_screen` in the database holds the same eleven and refuses them as
 * slugs, because the seed and the import write projects without going
 * through an endpoint. Neither list is allowed to grow alone.
 */
/**
 * Files' places after `/files/`: Recently Deleted, and the four kinds'
 * old addresses, still read so a link sent before one list still lands.
 * Words, so `/files/7` is still a file.
 */
export const FILE_PLACES = ['docs', 'images', 'uploads', 'links', 'deleted'] as const
/** Files' Type filter, in `?type=`. */
export const FILE_TYPES = ['docs', 'images', 'uploads', 'links'] as const

/**
 * What was shared in a room, by kind. A place
 * after the room's own address, `/shared`, and which kind in `?kind=`:
 * Media, the first, says nothing.
 */
export const SHARED_KINDS = ['media', 'files', 'links'] as const
export type SharedKind = (typeof SHARED_KINDS)[number]
const sharedOf = (q: URLSearchParams): SharedKind => {
  const k = q.get('kind')
  return (SHARED_KINDS as readonly string[]).includes(k ?? '') ? (k as SharedKind) : 'media'
}
const sharedSaid = (k: SharedKind) => `/shared${k === 'media' ? '' : `?kind=${k}`}`

/**
 * Reports' lists — what a press on the dashboard opens, the words in
 * `?view=`, never translated. The dashboard itself says nothing.
 */
export const REPORT_LENSES = ['open', 'overdue', 'week', 'later', 'undated', 'upcoming', 'unassigned', 'done', 'day'] as const
export type ReportLens = (typeof REPORT_LENSES)[number]
/** The lists that can be narrowed to one person's, or to nobody's. A
    day's is a column's list, and the column is everybody's. */
export const lensNarrows = (lens: ReportLens | undefined): boolean => lens !== undefined && lens !== 'unassigned' && lens !== 'day'
/** Whose a list is narrowed to: a person, or `nobody`. */
export const REPORT_NOBODY = 'nobody'

const SCREENS = ['notifications', 'members', 'chat', 'settings', 'search', 'projects', 'more', 'admin', 'account', 'instance', 'reports']
/** The new-task window's word in an address. */
const NEW = 'new'

/**
 * What the address calls things, and what the app calls them.
 *
 * Filled as the app learns: the workspace from `/api/me`, the projects from
 * the list the sidebar draws anyway. Kept here rather than passed in,
 * because `format` is called from a hundred places and none of them should
 * have to carry a dictionary.
 */
let ws = ''
const idOf = new Map<string, string>()
const numberOf = new Map<string, number>()
const slugOf = new Map<string, string>()
const listeners = new Set<() => void>()

/*
 * Every move somebody makes, counted: a press that goes somewhere — even to
 * where they already are — Back and Forward, and the app saying the place
 * again when that changes the address. A press still waiting to go (a
 * room's, `pressRoom` in `ui/app/useAppPlace.ts`) reads it to know it was
 * overtaken, and does not push itself over where somebody went after it.
 */
let moves = 0
export const movesMade = (): number => moves

/*
 * The way a project's tasks were last looked at, on this device — list,
 * board or calendar — so a task opened from elsewhere (a notification, a
 * link, the Mac app's `tuff://open`) opens over the view the person was
 * using rather than over the list. Its address says no view, and the list
 * is what an address without one means. Kept as Docs keeps its kind:
 * the bare tab is the default, a task opened
 * into it takes the one last chosen.
 */
/* Not the calendar, a tab of its own since 1 December 2026: one kept from
   before would open a task over a drawing the Tasks tab no longer has. */
const MODES = new Set(['list', 'board', 'timeline'])
const modeKey = (projectId: string) => `tasks-mode:${projectId}`
type ProjectRoute = Extract<Route, { view: 'projects' }>
function noteMode(r: Route): void {
  if (r.view !== 'projects' || r.tool !== 'tasks' || !r.projectId || r.objectId) return
  try {
    localStorage.setItem(modeKey(r.projectId), (r as ProjectRoute).mode ?? 'list')
  } catch {
    /* Kept for this visit only. */
  }
}
function overKeptMode(r: Route): Route {
  if (r.view !== 'projects' || r.tool !== 'tasks' || !r.projectId || !r.objectId || (r as ProjectRoute).mode) return r
  try {
    const m = localStorage.getItem(modeKey(r.projectId))
    if (m && m !== 'list' && MODES.has(m)) return { ...r, mode: m } as Route
  } catch {
    /* No storage: the list. */
  }
  return r
}

/* The address a step was taken from, kept on the step: what `back` in
   `useRoute` reads to tell a close that is a step back from one that is not. */
const cameFrom = (): { from: string } => ({ from: location.pathname + location.search })

/**
 * Somewhere new, from outside the shell — what `go` does inside it, for the
 * one place that moves the screen without owning it: a task made in the
 * window opens itself, whichever button the window came from.
 */
export function goTo(to: Route): void {
  moves++
  const r = overKeptMode(to)
  const next = withBeside(format(r))
  if (next === location.pathname + location.search) return
  /* From a workspace's own domain, another workspace is usetuff.com's. */
  const away = leaveFor(next)
  if (away) return location.assign(away)
  history.pushState(cameFrom(), '', next)
  noteMode(parse(next))
  for (const said of listeners) said()
}

/**
 * A link to this product pressed in something somebody wrote — a quote's
 * *View message* (`docs/specs/chat-composer.md`), or a document of this
 * workspace, to one of its paragraphs or not:
 * opened here, as a step in the history, rather than in a new tab. Back
 * returns to where it was pressed. Answers whether it was ours.
 */
export function followHere(href: string): boolean {
  let at: URL
  try {
    at = new URL(href, location.href)
  } catch {
    return false
  }
  if (at.origin !== location.origin) return false
  moves++
  /* Only inside the app's own shell: a public document drawn with nobody
     routing would go nowhere. */
  if (listeners.size === 0) return false
  const r = parse(at.href)
  /* A message's address, or a document's in the workspace that is open —
     another workspace's is a new session, which a new tab asks for. */
  const doc = r.view === 'projects' && r.tool === 'files' && (r.at !== undefined || r.objectId !== undefined) && askedFor(at.href) === ws
  if (r.view !== 'chat' && !doc) return false
  const path = withBeside(at.pathname + at.search)
  const hash = doc ? at.hash : ''
  if (path + hash !== location.pathname + location.search + location.hash) history.pushState(doc ? cameFrom() : null, '', path + hash)
  for (const said of listeners) said()
  sayAnchor()
  return true
}

/**
 * An address of this workspace's own, from a link the shell did not draw —
 * an edition's way up to the plans, `/:ws/settings/plan?choose=team` —
 * opened as a step here, query and all, rather than as a new page load.
 * It was a plain link, and every press loaded the whole app again: half a
 * second on a built copy, over a second on the dev server, the screen
 * blank between. Answers whether it was ours to open; another
 * workspace's address is a new session, which a page load asks for.
 */
export function openHere(href: string): boolean {
  let at: URL
  try {
    at = new URL(href, location.href)
  } catch {
    return false
  }
  if (at.origin !== location.origin || listeners.size === 0 || askedFor(at.href) !== ws) return false
  moves++
  const next = withBeside(at.pathname + at.search)
  if (next !== location.pathname + location.search) history.pushState(cameFrom(), '', next)
  for (const said of listeners) said()
  return true
}

/** Told the current workspace and the projects in it. */
export function known(next: { workspace?: string; projects?: { id: string; slug: string }[] }): void {
  let moved = false
  if (next.workspace && next.workspace !== ws) {
    ws = next.workspace
    moved = true
  }
  for (const p of next.projects ?? []) {
    if (idOf.get(p.slug) !== p.id) moved = true
    idOf.set(p.slug, p.id)
    slugOf.set(p.id, p.slug)
  }
  // The address may have been unreadable until this arrived, so whoever is
  // watching reads it again.
  if (moved) for (const said of listeners) said()
}

/**
 * Signing out forgets the names.
 *
 * They belonged to the session that just ended: the next person at this
 * browser may not be in that workspace at all, and an address still asking
 * for it is an address asking them to enter somewhere they cannot go.
 */
export function forget(): void {
  ws = ''
  idOf.clear()
  slugOf.clear()
  numberOf.clear()
  idAt.clear()
  for (const said of listeners) said()
}

/** The workspace the address is asking for, which may not be the open one. */
export function askedFor(url: string = location.href): string {
  const [, a] = new URL(url, location.origin).pathname.split('/')
  /* `/new` is the new-task window's, never a workspace: the database refuses
     it as one (`workspace_slug_allowed`). */
  return a && !SCREENS.includes(a) && a !== '' && a !== NEW ? a : ''
}

/** One place that knows the shapes, so parse and format cannot disagree. */
export function parse(url: string): Route {
  const u = new URL(url, location.origin)
  /*
   * The workspace is the first segment and is not read here: which one is
   * open is the session's answer, and the app enters the one the address
   * asks for before anything is drawn.
   *
   * Unless the first segment is one of the app's own screens, in which case
   * there is no workspace in front of it: `/search?q=` is a link somebody
   * sent before there was one, and it still means the search screen.
   */
  const [, one, two, three, four, five] = u.pathname.split('/')
  const q = u.searchParams
  /* A new task from a link with no project.
     First and alone, where no workspace can be called `new`; after a
     workspace it would be a project's name, which `new` may be. */
  if (one === NEW && !two) return { view: 'my', making: askedOf(q) }
  /* A link from before `reports` was a screen, into a project that was
     called that: migration 496 moved it to `reports-2`, and Reports has no
     path under it, so anything after `/reports/` is that project's. */
  if (one && !SCREENS.includes(one) && one !== NEW && two === 'reports' && three)
    return parse(`/${one}/reports-2/${u.pathname.split('/').slice(3).join('/')}${u.search}${u.hash}`)
  const [a, b, c, d] = SCREENS.includes(one ?? '') ? [one, two, three, four] : [two, three, four, five]

  if (a === 'search') return { view: 'search', ...(q.get('q') ? { q: q.get('q')! } : {}) }
  if (a === 'notifications') return { view: 'notifications' }
  /* A list that is not one is the dashboard, and a person only where the
     list can be narrowed to them: a parameter that means nothing where it
     lands is not carried. Everything open on nobody is Unassigned, one
     address for one list. */
  if (a === 'reports') {
    const asked = q.get('view') ?? ''
    const known = (REPORT_LENSES as readonly string[]).includes(asked) ? (asked as ReportLens) : undefined
    const on = q.get('on') ?? ''
    /* A day's list without its day is the dashboard. */
    const lens = known === 'day' && !A_DAY.test(on) ? undefined : known
    const who = q.get('who') ?? ''
    if (lens === 'day') return { view: 'reports', lens, on }
    if (lens === 'open' && who === REPORT_NOBODY) return { view: 'reports', lens: 'unassigned' }
    const person = q.get('person') ?? ''
    if (!lens && AN_ACTOR.test(person)) return { view: 'reports', person }
    return {
      view: 'reports',
      ...(lens ? { lens } : {}),
      ...(lensNarrows(lens) && (AN_ACTOR.test(who) || who === REPORT_NOBODY) ? { who } : {}),
    }
  }
  /* The agents' tab; an agent opened has the address a person has. */
  if (a === 'members' && b === 'agents') return { view: 'members', agents: true }
  /* `?tab=` belongs to the one opened, and travels nowhere else. */
  if (a === 'members') return { view: 'members', ...(b ? { actorId: b, ...(q.get('tab') ? { tab: q.get('tab')! } : {}) } : {}) }
  if (a === 'settings' && b === 'audit') {
    return {
      view: 'settings',
      section: 'audit',
      ...(q.get('type') ? { type: q.get('type')! } : {}),
      ...(q.get('who') ? { who: q.get('who')! } : {}),
    }
  }
  if (a === 'settings' && isSettingsSection(b)) return { view: 'settings', section: b }
  /* The two settings there were, and where each comes to rest now — the
     screen settles the address on it with `replace`, keeping what the way
     back from GitHub, Slack, a provider or the plans put after it. */
  if (a === 'settings') {
    const back = q.has('slack') || q.has('github') ? 'integrations' : q.has('choose') || q.has('paid') ? 'plan' : null
    return { view: 'settings', ...(back ? { section: back } : {}) }
  }
  /* Every link the product writes to the account with nothing more is about
     signing in — the new sign-in's push and letter, a workspace's own
     domain sending somebody to their account's security — so it rests on
     Security; GitHub's way back says so, and rests on Profile. */
  if (a === 'account') return { view: 'settings', section: q.has('github') ? 'profile' : 'security' }
  if (a === 'more') return { view: 'more' }
  if (a === 'instance') return { view: 'instance' }
  if (a === 'admin') {
    /* Up to two more segments, each a plain word or an id, or none at all. */
    const rest = [b, c].filter((s): s is string => !!s)
    const path = rest.every((s) => /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(s)) ? rest.join('/') : ''
    return { view: 'admin', ...(path ? { path } : {}) }
  }
  if (a === 'projects') return { view: 'projects-all' }
  if (a === 'chat') {
    const id = (s?: string) => (s && /^[0-9a-f-]{36}$/i.test(s) ? s : undefined)
    const room = id(b)
    if (!room) return { view: 'chat' }
    if (c === 'shared') return { view: 'chat', roomId: room, shared: sharedOf(q) }
    /* `/chat/:room/:message`, or `/chat/:room/:thread/:message` for a reply. */
    const [first, second] = [id(c), id(d)]
    if (first && second) return { view: 'chat', roomId: room, threadId: first, messageId: second }
    return { view: 'chat', roomId: room, ...(first ? { messageId: first } : {}) }
  }
  /* And into a project: its tasks, with the window over them. `new` is
     never a task's number, so it is read here and nowhere else. */
  if (a && b === 'tasks' && c === NEW && !d) {
    const id = idOf.get(a)
    return { view: 'projects', ...(id ? { projectId: id } : { unknown: a }), tool: 'tasks', making: askedOf(q) }
  }
  if (a && b === 'settings' && c === 'time') {
    const id = idOf.get(a)
    return { view: 'projects', ...(id ? { projectId: id } : { unknown: a }), tool: 'settings', timeLog: timeSpanOf(q) }
  }
  if (a) {
    const id = idOf.get(a)
    const number = c && /^\d+$/.test(c) ? Number(c) : undefined
    /* A folder is a place too — `/files/folder/12`, the folders spec —
       said to the app as `folder:12`, so it travels as a kind does. */
    const place =
      b === 'files' && c === 'folder' && d && /^\d+$/.test(d)
        ? `folder:${Number(d)}`
        : b === 'files' && (FILE_PLACES as readonly string[]).includes(c ?? '')
          ? c
          : undefined
    return {
      view: 'projects',
      ...(id ? { projectId: id } : { unknown: a }),
      ...(b ? { tool: b } : {}),
      ...(place ? { kind: place } : number ? { at: number } : c ? { objectId: c } : {}),
      ...(b === 'messages' && c && d === 'shared' ? { shared: sharedOf(q) } : {}),
      ...(b === 'files' && (FILE_TYPES as readonly string[]).includes(q.get('type') ?? '') && (!place || place.startsWith('folder:'))
        ? { type: q.get('type')! }
        : {}),
      ...(q.get('view') ? { mode: q.get('view')! } : {}),
      ...(q.get('group') ? { group: q.get('group')! } : {}),
      ...(q.get('sort') ? { sort: q.get('sort')! } : {}),
      ...(q.get('dir') ? { dir: q.get('dir')! } : {}),
      ...(q.get('who') ? { who: q.get('who')! } : {}),
      ...(q.get('labels') ? { labels: q.get('labels')! } : {}),
      ...(q.get('status') ? { status: q.get('status')! } : {}),
      ...(q.get('list') ? { list: q.get('list')! } : {}),
    }
  }
  // `?tab=` means something only on the workspace's own root: an unknown
  // address falls back here and should not bring a stray parameter with it.
  /* And `?view=calendar`, My Tasks' calendar:
     the same answer the tasks tab gives it, on the one other screen that
     is a list of tasks. */
  if (q.get('tab') || q.get('view') === 'calendar')
    return { view: 'my', ...(q.get('tab') ? { tab: q.get('tab')! } : {}), ...(q.get('view') === 'calendar' ? { mode: 'calendar' } : {}) }
  return { view: 'my' }
}

/**
 * What number an object is, so a link can say it.
 *
 * Filled by the screens as they draw — the tasks list, the index of posts,
 * the docs — because they are holding the rows anyway. An object nobody has
 * drawn yet has no number here, and its address falls back to its id, which
 * is ugly and works.
 */
/**
 * Which counter a number came off. Tasks count on their own; posts and files
 * share the project's — so 41 can be a task and a
 * document both, and the way back from a number has to know which.
 */
/* An event is off the counter posts and files share. */
export type Numbered = 'task' | 'post' | 'file' | 'event'
const counter = (kind: Numbered) => (kind === 'task' ? 'task' : 'other')

export function numbered(
  rows: { id: string; number?: number | null; project_id?: string | null; type?: Numbered }[],
  project?: string,
  kind?: Numbered,
): void {
  for (const r of rows) {
    if (!r.number) continue
    numberOf.set(r.id, r.number)
    const of = r.type ?? kind
    if (!of) continue
    /* And the way back, when the row says which project it is in.
     *
     * An address carries the number, so opening something from a list
     * formats its id to a number and then had to ask the server what that
     * number was — a round trip for a fact the list had just handed over,
     * and a screen that renders twice: once with nothing, once with the
     * task. */
    const inside = project ?? r.project_id
    if (inside) idAt.set(`${inside}:${counter(of)}:${r.number}`, r.id)
  }
  keep()
}

/** What carries that number in that project, if a list has said. */
export function carrying(project: string, number: number, kind: Numbered): string | null {
  return idAt.get(`${project}:${counter(kind)}:${number}`) ?? null
}

/*
 * Kept on this device between loads. A task open at its address and the
 * page reloaded asked the server what number 41 was before it could open
 * anything, and the board was drawn for that round trip and then replaced
 * by the task — the screen under it for a blink, every reload. The way from
 * a number to an id never changes, so the last two thousand are kept; only
 * ids, nothing anybody wrote.
 */
const KEPT = 'tracker:numbers'
const idAt: Map<string, string> = (() => {
  try {
    return new Map(JSON.parse(localStorage.getItem(KEPT) ?? '[]') as [string, string][])
  } catch {
    return new Map()
  }
})()
let keeping: ReturnType<typeof setTimeout> | 0 = 0
function keep(): void {
  if (keeping) return
  keeping = setTimeout(() => {
    keeping = 0
    try {
      localStorage.setItem(KEPT, JSON.stringify([...idAt].slice(-2000)))
    } catch {
      // Private window or full storage: the server is asked, as before.
    }
  }, 500)
}

export function format(r: Route): string {
  const here = ws ? `/${ws}` : ''
  switch (r.view) {
    case 'search':
      return r.q ? `${here}/search?q=${encodeURIComponent(r.q)}` : `${here}/search`
    case 'notifications':
      return `${here}/notifications`
    case 'reports': {
      const q = new URLSearchParams()
      const nobodys = r.lens === 'open' && r.who === REPORT_NOBODY
      if (r.lens) q.set('view', nobodys ? 'unassigned' : r.lens)
      if (r.who && lensNarrows(r.lens) && !nobodys) q.set('who', r.who)
      if (r.lens === 'day' && r.on) q.set('on', r.on)
      if (!r.lens && r.person) q.set('person', r.person)
      const said = q.toString()
      return `${here}/reports${said ? `?${said}` : ''}`
    }
    case 'members':
      /* An agent's tab, and only one that is not the default. */
      if (r.actorId) return `${here}/members/${r.actorId}${r.tab && r.tab !== 'overview' ? `?tab=${encodeURIComponent(r.tab)}` : ''}`
      return r.agents ? `${here}/members/agents` : `${here}/members`
    case 'settings': {
      if (!r.section) return `${here}/settings`
      if (r.section !== 'audit') return `${here}/settings/${r.section}`
      const q = new URLSearchParams()
      if (r.type) q.set('type', r.type)
      if (r.who) q.set('who', r.who)
      const said = q.toString()
      return `${here}/settings/audit${said ? `?${said}` : ''}`
    }
    case 'more':
      return `${here}/more`
    case 'instance':
      return `${here}/instance`
    case 'admin':
      return `${here}/admin${r.path ? `/${r.path}` : ''}`
    case 'projects-all':
      return `${here}/projects`
    case 'chat':
      if (!r.roomId) return `${here}/chat`
      if (r.shared) return `${here}/chat/${r.roomId}${sharedSaid(r.shared)}`
      return [`${here}/chat/${r.roomId}`, r.messageId && r.threadId, r.messageId].filter(Boolean).join('/')
    case 'projects': {
      const project = r.projectId ? slugOf.get(r.projectId) : r.unknown
      if (!project) return here || '/'
      /* A file open wins over the place it was opened from: `/files/7`,
         and back returns to `/files?type=images`. */
      const object =
        r.at ??
        (r.objectId
          ? (numberOf.get(r.objectId) ?? r.objectId)
          : r.tool === 'files' && r.kind
            ? r.kind.replace(/^folder:(\d+)$/, 'folder/$1')
            : undefined)
      /* The time log, under the project's settings. */
      if (r.tool === 'settings' && r.timeLog) return `${[here, project, 'settings', 'time'].join('/')}${timeSpanSaid(r.timeLog)}`
      const path = [here, project, r.tool, object].filter(Boolean).join('/')
      if (r.tool === 'messages' && r.objectId && r.shared) return `${path}${sharedSaid(r.shared)}`
      /* Files' Type filter, over the top level or a folder — not over a
         file open, which wins, nor over the bin, which holds every type. */
      if (r.tool === 'files') {
        const typed =
          r.type && !r.at && !r.objectId && (!r.kind || r.kind.startsWith('folder:')) && (FILE_TYPES as readonly string[]).includes(r.type)
        return typed ? `${path}?type=${r.type}` : path
      }
      /*
       * How the list is being looked at belongs to the tasks tab and to
       * nothing else. Carrying `?view=board` into Docs is a parameter that
       * means nothing where it lands, and it comes back when you return by
       * the back button.
       *
       * And only what is not the default: an address carrying every answer
       * whether or not it was chosen is one nobody can read, and one that
       * changes the day a default does.
       */
      /* The Calendar tab narrows by whose, which labels and which lists as
         the tasks do — but it is a drawing of its own, so no `?view=`. */
      if (r.tool !== 'tasks' && r.tool !== 'calendar') return path
      const q = new URLSearchParams()
      for (const [key, value, fallback] of [
        ['view', r.tool === 'calendar' ? undefined : r.mode, 'list'],
        ['group', r.group, 'list'],
        ['sort', r.sort, 'manual'],
        ['dir', r.dir, 'asc'],
        ['who', r.who, 'all'],
        ['labels', r.labels, ''],
        ['status', r.status, ''],
        // No fallback it is ever equal to: absent is "all of them", and the
        // id of a list is never the word.
        ['list', r.list, ''],
      ] as const) {
        if (value && value !== fallback) q.set(key, value)
      }
      const said = q.toString()
      return said ? `${path}?${said}` : path
    }
    case 'my': {
      const q = new URLSearchParams()
      if (r.tab && r.tab !== 'assigned') q.set('tab', r.tab)
      if (r.mode === 'calendar') q.set('view', 'calendar')
      const said = q.toString()
      return said ? `${here}/?${said}` : here || '/'
    }
    default:
      return here || '/'
  }
}

/**
 * The route, and the two ways to change it.
 *
 * `go` is a new entry in the history — what a click on a link does. `replace`
 * is the same place said more precisely, for when the app resolves a default:
 * opening a project settles on its first tool, and that should not be a step
 * the back button has to walk through.
 */
export function useRoute(): {
  route: Route
  go: (r: Route) => void
  replace: (r: Route, carry?: boolean) => void
  back: (r: Route) => void
} {
  const [route, setRoute] = useState<Route>(() => {
    const r = parse(location.href)
    noteMode(r)
    return r
  })

  useEffect(() => {
    /* The same place said again keeps the route it had: Back off a run's
       window (`?run=`, which `parse` does not read) is the task it was over,
       and a new route object would draw that screen again under the reader. */
    const again = () => {
      const r = parse(location.href)
      noteMode(r)
      setRoute((was) => (JSON.stringify(was) === JSON.stringify(r) ? was : r))
    }
    /* Back and Forward are moves; a name becoming readable is not. */
    const back = () => {
      moves++
      again()
    }
    window.addEventListener('popstate', back)
    /* And when a name the address used becomes readable. The address does
       not change; what it means does. */
    listeners.add(again)
    return () => {
      window.removeEventListener('popstate', back)
      listeners.delete(again)
    }
  }, [])

  /*
   * Going where you already are is nothing at all.
   *
   * Both of these guarded the history entry and then set the route anyway —
   * a new object every time, so every screen keyed on it tore itself down,
   * refetched and drew again. Pressing the sidebar item you are already on,
   * or the tab you are already reading, reloaded the screen under you. It
   * looked like a bug in the screen and was a bug in the address: the app
   * was told it had moved when it had not.
   *
   * The address is the single source of truth for where you are, so the
   * test is the address and not the object that was passed in.
   */
  const go = useCallback((to: Route) => {
    moves++
    const next = withBeside(format(overKeptMode(to)))
    if (next === location.pathname + location.search) return
    /* A path into another workspace from a workspace's own domain is a full
       navigation to the same path at usetuff.com. */
    const away = leaveFor(next)
    if (away) return location.assign(away)
    history.pushState(cameFrom(), '', next)
    const r = parse(next)
    noteMode(r)
    setRoute(r)
  }, [])

  /*
   * Closing something — a task back to its list — is a step back when the
   * list is the step it was opened from. It was a step forward to the
   * list, so Back after it opened the task again, and the history read
   * list, task, list (issue 3 on the public repository). Opened from
   * anywhere else — a link, a notification, the next task — it is a step
   * to the list, as before.
   */
  const back = useCallback(
    (to: Route) => {
      const next = withBeside(format(overKeptMode(to)))
      if ((history.state as { from?: string } | null)?.from === next) {
        history.back()
        return
      }
      go(to)
    },
    [go],
  )

  /* `carry`: keep what the address had after it — an old address settling
     on its new one with the way back from somewhere still on it. */
  const replace = useCallback((r: Route, carry = false) => {
    const said = format(r)
    const next = withRun(withBeside(carry && !said.includes('?') ? said + location.search : said))
    if (next === location.pathname + location.search) return
    moves++
    /* The same place said more precisely keeps the paragraph it was
       opened at — `/files/<id>#k3j9x2ab` settling on `/files/7#k3j9x2ab`. */
    history.replaceState(null, '', next + location.hash)
    const now = parse(next)
    noteMode(now)
    setRoute(now)
  }, [])

  return { route, go, replace, back }
}

/*
 * A conversation open beside the work.
 *
 * `?beside=` is about the window and not the screen, so unlike `?view=` it
 * travels: every move inside the app carries it from the address it leaves
 * to the one it makes. `format` does not know it, so a link somebody copies
 * is still only the thing it points at.
 */
const ROOM_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const besideHeard = new Set<() => void>()

/** The conversation the address holds beside the work, if any. */
export function besideOf(url: string = location.href): string | null {
  const id = new URL(url, location.origin).searchParams.get('beside')
  return id && ROOM_ID.test(id) ? id : null
}

/** An address the app is about to make, with the panel the window has. */
function withBeside(path: string): string {
  const id = besideOf()
  if (!id) return path
  const u = new URL(path, location.origin)
  u.searchParams.set('beside', id)
  return u.pathname + u.search
}

/**
 * Open a conversation beside the work, or close it with null.
 *
 * In place, not a step: the panel is not a place, and Back walking through
 * it being opened and shut is bookkeeping pressed on the reader.
 */
export function setBeside(id: string | null): void {
  if (besideOf() === id) return
  const u = new URL(location.href)
  if (id) u.searchParams.set('beside', id)
  else u.searchParams.delete('beside')
  history.replaceState(history.state, '', u.pathname + u.search + u.hash)
  for (const said of besideHeard) said()
}

/** What is beside the work now, read again whenever the address moves. */
export function useBeside(): string | null {
  const [id, setId] = useState(() => besideOf())
  useEffect(() => {
    const again = () => setId(besideOf())
    window.addEventListener('popstate', again)
    besideHeard.add(again)
    listeners.add(again)
    return () => {
      window.removeEventListener('popstate', again)
      besideHeard.delete(again)
      listeners.delete(again)
    }
  }, [])
  return id
}

/*
 * A run over its task.
 *
 * `?run=<runId>` is about the screen, not the window: opening it is a step
 * in the history, so Back closes it, and it does not travel — a move made
 * with `go` drops it. Only `replace`, the same place said more precisely,
 * keeps it. Like `?beside=`, `format` does not know it; these do.
 */
const runHeard = new Set<() => void>()
const sayRun = () => {
  for (const said of runHeard) said()
}

/** The run the address holds open over its task, if any. */
export function runOf(url: string = location.href): string | null {
  const id = new URL(url, location.origin).searchParams.get('run')
  return id && ROOM_ID.test(id) ? id.toLowerCase() : null
}

/** An address the app settles on in place, with the run still over it when it is the same path. */
function withRun(path: string): string {
  const id = runOf()
  if (!id) return path
  const u = new URL(path, location.origin)
  if (u.pathname !== location.pathname) return path
  u.searchParams.set('run', id)
  return u.pathname + u.search
}

/** Open a run over the task on the screen: a step in the history. */
export function openRun(id: string): void {
  if (runOf() === id) return
  const u = new URL(location.href)
  u.searchParams.set('run', id)
  history.pushState({ run: id }, '', u.pathname + u.search + u.hash)
  sayRun()
}

/**
 * Close it: back, when it was opened here — so the history holds no step
 * forward into it — or in place, when the address arrived with it.
 */
export function closeRun(): void {
  const id = runOf()
  if (!id) return
  if ((history.state as { run?: string } | null)?.run === id) {
    history.back()
    return
  }
  const u = new URL(location.href)
  u.searchParams.delete('run')
  history.replaceState(history.state, '', u.pathname + u.search + u.hash)
  sayRun()
}

/** The run open over the task, read again whenever the address moves. */
export function useRunOpen(): string | null {
  const [id, setId] = useState(() => runOf())
  useEffect(() => {
    const again = () => setId(runOf())
    window.addEventListener('popstate', again)
    runHeard.add(again)
    listeners.add(again)
    return () => {
      window.removeEventListener('popstate', again)
      runHeard.delete(again)
      listeners.delete(again)
    }
  }, [])
  return id
}

/*
 * The paragraph of a document an address points at — `#k3j9x2ab` after a
 * document's address.
 *
 * Not part of the route: `parse` and `format` never read it, so a document
 * is the same place with or without one, a move made with `go` drops it as
 * it drops `?run=`, and `replace` keeps it. The screen that draws the
 * document reads it here and scrolls to the block it names.
 */
const anchorHeard = new Set<() => void>()
const sayAnchor = () => {
  for (const said of anchorHeard) said()
}

/**
 * The `#…` of the address, and how many times it was arrived at: a link
 * followed twice to the same paragraph is two arrivals, each scrolled to.
 */
export function useAnchorFollowed(): { hash: string; arrival: number } {
  const [now, setNow] = useState(() => ({ hash: location.hash, arrival: 0 }))
  useEffect(() => {
    /* A link followed is an arrival even to the anchor already there; a
       step back or forward only when it moves the anchor — Back from a
       picture opened over the document is not a reason to scroll it. */
    const again = (followed: boolean) =>
      setNow((was) => (followed || location.hash !== was.hash ? { hash: location.hash, arrival: was.arrival + 1 } : was))
    const moved = () => again(false)
    const followed = () => again(true)
    window.addEventListener('popstate', moved)
    window.addEventListener('hashchange', moved)
    anchorHeard.add(followed)
    return () => {
      window.removeEventListener('popstate', moved)
      window.removeEventListener('hashchange', moved)
      anchorHeard.delete(followed)
    }
  }, [])
  return now
}
