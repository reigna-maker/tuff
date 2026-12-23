import { useSyncExternalStore } from 'react'

/**
 * Compound: the view each project opens on, and what its views are called
 * there — set in the project's Settings (`ui/compound/ViewSettings.tsx`),
 * kept on the project as `views` (server migration 484).
 *
 * Kept here, as `data/week.ts` keeps a project's week, because the screen
 * that picks the opening view and the switcher that names the views know
 * the project by its id and nothing else of it. Filled from every project
 * list the app reads, and moved at once when Settings changes it.
 */
export type ViewKey = 'list' | 'board' | 'timeline'
export type Views = { default?: ViewKey | null; names?: Partial<Record<ViewKey, string>> }

const known = new Map<string, Views>()
const heard = new Set<() => void>()
let version = 0

function told() {
  version += 1
  for (const fn of heard) fn()
}

/* What a server answered, made safe to read: anything else is no choice. */
function read(raw: unknown): Views {
  if (!raw || typeof raw !== 'object') return {}
  const r = raw as { default?: unknown; names?: unknown }
  const out: Views = {}
  if (r.default === 'board' || r.default === 'timeline' || r.default === 'list') out.default = r.default
  if (r.names && typeof r.names === 'object') {
    const names: Partial<Record<ViewKey, string>> = {}
    for (const k of ['list', 'board', 'timeline'] as const) {
      const v = (r.names as Record<string, unknown>)[k]
      if (typeof v === 'string' && v.trim()) names[k] = v.trim()
    }
    if (Object.keys(names).length) out.names = names
  }
  return out
}

/** A project's views, read from the project as the server answered it. */
export function viewsIn(project: { views?: unknown } | null | undefined): Views {
  return read(project?.views)
}

/** What the projects say, from a list the server answered. */
export function knowViews(projects: readonly { id: string }[]): void {
  let moved = false
  for (const p of projects) {
    const now = read((p as { views?: unknown }).views)
    if (JSON.stringify(known.get(p.id) ?? {}) !== JSON.stringify(now)) {
      known.set(p.id, now)
      moved = true
    }
  }
  if (moved) told()
}

/** One project's views, moved by Settings before the server answers. */
export function setViews(projectId: string, now: Views): void {
  known.set(projectId, read(now))
  told()
}

/** One project's views; nothing chosen when the project is not known yet. */
export function viewsOf(projectId: string | null | undefined): Views {
  return (projectId && known.get(projectId)) || {}
}

export function useViews(projectId: string | null | undefined): Views {
  useSyncExternalStore(
    (fn) => {
      heard.add(fn)
      return () => heard.delete(fn)
    },
    () => version,
  )
  return viewsOf(projectId)
}
