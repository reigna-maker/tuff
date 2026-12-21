import type { Report } from '@tracker/shared-schema'
import { useSyncExternalStore } from 'react'
import { ahead, known } from './ahead.js'

/**
 * How much is on each person, for the menu that gives a task to somebody.
 *
 * The author's ask of 14 December 2026: a manager hands work out looking at
 * who has room, so every assign menu says it beside each name — "10 open ·
 * 2 late". One small read, Reports' own (`/overview?view=load`), asked once
 * when the workspace opens and again when a menu opens, and kept: a menu
 * draws what was last read at once and never waits on it.
 *
 * Reports' answer, so only for somebody who may open Reports: how much is
 * on each colleague is what that right is about, and an owner who kept
 * Reports from somebody kept this from them too. Without it the menu is
 * names, as it always was, at the width it always had.
 */
export const LOAD = '/overview?view=load'

export type Load = { open: number; overdue: number }

let may = false
let where: string | null = null
let map: Map<string, Load> | null = null
let readAt = 0
let version = 0
const heard = new Set<() => void>()

function told() {
  version += 1
  for (const fn of heard) fn()
}

function keep(r: Report | null) {
  if (!r?.load) return
  map = new Map(r.load.map((l) => [l.actor_id, { open: l.open, overdue: l.overdue }]))
  told()
}

/** Whether this reader may read it, from `/api/me`'s `can`, said when the
    workspace opens: the last answer kept for it is drawn at once. Another
    workspace starts again — its people are not these. */
export function mayReadLoad(on: boolean, workspace: string): void {
  if (on === may && workspace === where) return
  may = on
  where = workspace
  readAt = 0
  map = on ? new Map() : null
  if (on) {
    keep(known<Report>(LOAD))
    readLoad(true)
  } else told()
}

/** Asked again — at most every ten seconds, unless `now`: a menu opening
    asks, and the answer moves the figures in place. */
export function readLoad(now = false): void {
  if (!may || (!now && Date.now() - readAt < 10_000)) return
  readAt = Date.now()
  void ahead<Report>(LOAD, true)
    .then((r) => may && keep(r))
    .catch(() => {})
}

/**
 * A task given to other people, said before the server answers: each person
 * taken off it has one fewer, each put on one more — late too when it is.
 * The next read settles it.
 */
export function moveLoad(was: readonly string[], next: readonly string[], late: boolean): void {
  if (!map) return
  const out = new Map(map)
  const step = (id: string, by: 1 | -1) => {
    const l = out.get(id) ?? { open: 0, overdue: 0 }
    out.set(id, { open: Math.max(0, l.open + by), overdue: Math.max(0, l.overdue + (late ? by : 0)) })
  }
  for (const id of was) if (!next.includes(id)) step(id, -1)
  for (const id of next) if (!was.includes(id)) step(id, 1)
  map = out
  told()
}

/** Everybody's load, or null where the reader may not read it. */
export function useLoad(): ReadonlyMap<string, Load> | null {
  useSyncExternalStore(
    (fn) => {
      heard.add(fn)
      return () => heard.delete(fn)
    },
    () => version,
  )
  return map
}
