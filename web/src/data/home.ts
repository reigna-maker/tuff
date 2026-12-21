import { daysAfter, today } from './calendar.js'
import { TOOL_ORDER } from './tools.js'

/**
 * A project's home. What its one read asks,
 * and where a project opened on no tab, or on one it lacks, settles.
 */

/**
 * The days the home asks about, on this device's calendar: the month on
 * the screen with a week either side for its grid, and at least the next
 * thirty days, for the events that are coming up. Inside the hundred days
 * the server takes in one read.
 */
export function homeDays(on: string = today()): { from: string; to: string } {
  const first = `${on.slice(0, 8)}01`
  const next = daysAfter(first, 32)
  const last = daysAfter(`${next.slice(0, 8)}01`, -1)
  const from = daysAfter(first, -7)
  const grid = daysAfter(last, 7)
  const ahead = daysAfter(on, 30)
  return { from, to: grid > ahead ? grid : ahead }
}

/** The home's read, by the days it asks about: one path a day, so its last
    answer is kept and read ahead under one name. */
export function homePath(projectId: string, on: string = today()): string {
  const { from, to } = homeDays(on)
  return `/projects/${projectId}/home?from=${from}&to=${to}`
}

/**
 * Which tab a project is drawn on, for the tab the address names.
 *
 * The home when the address asks for it, or names nothing, and the home is
 * on; a tool the project has, or the two that are not tools, as asked; the
 * Calendar for an event's address; anything else — no tab, a tool turned
 * off, `/home` with the home off — the home when it is on and the first of
 * the project's tools when it is not.
 */
export function settledTab(tool: string | null | undefined, o: { tools: readonly string[]; home: boolean; canSettings: boolean }): string {
  const has = (t: string) => o.tools.includes(t)
  if (tool === 'home' && o.home) return 'home'
  if ((tool === 'events' || tool === 'calendar') && has('calendar')) return 'calendar'
  if (
    tool &&
    ((tool === 'settings' && o.canSettings) || tool === 'activity' || ((TOOL_ORDER as readonly string[]).includes(tool) && has(tool)))
  )
    return tool
  if (o.home) return 'home'
  return o.tools[0] ?? 'tasks'
}
