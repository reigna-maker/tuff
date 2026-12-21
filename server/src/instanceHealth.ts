import { asWorker, sql, withActor } from './db.js'
import { newestMigration } from './db/migrate.js'
import { edition } from './edition.js'
import { env } from './env.js'
import { probe, storageKind, type ProbeFailed } from './storage.js'

/*
 * Whether a server of one's own is working, for its owners.
 * Booleans, two times and
 * three words: no path, no bucket, no environment value, no address.
 */

/** `InstanceHealth` in shared-schema. */
export type Health = {
  worker: { seen_at: string | null; cleared_at: string | null; alive: boolean; clearing: boolean }
  storage: { kind: 'disk' | 'bucket'; failed: ProbeFailed }
  app_url: 'same' | 'other' | 'unset'
  database: { current: boolean }
}

/**
 * The worker's beat — a job of the community edition's (`edition.community.ts`),
 * once a minute. Only while the core's delivery loop has come round in the
 * last five minutes, as the service's own heartbeat (`cloud/jobs.ts`): a
 * worker that is up and stuck should not say it is fine. The clear-out's
 * time goes as seconds ago, so the database's clock writes both.
 */
export function workerBeat(w: { turned: () => number; cleared: () => number | null }) {
  return {
    every: 60_000,
    run: async (): Promise<void> => {
      if (!edition.instance || Date.now() - w.turned() > 5 * 60_000) return
      const at = w.cleared()
      const ago = at === null ? null : Math.max(0, Math.round((Date.now() - at) / 1000))
      try {
        await asWorker((tx) => tx`select instance_worker_beat(${ago}::integer)`)
      } catch (e) {
        console.error('worker: could not say it is alive', e)
      }
    },
  }
}

/**
 * `APP_URL` against the origin the page was opened from, by origin alone —
 * a path or a trailing slash on either is not a difference.
 */
export function sameAddress(appUrl: string, opened: string | undefined): Health['app_url'] {
  if (!appUrl) return 'unset'
  try {
    return opened && new URL(appUrl).origin === new URL(opened).origin ? 'same' : 'other'
  } catch {
    return 'other'
  }
}

/** Whether the newest migration this build carries has run — the rule the worker waits on. */
async function databaseCurrent(): Promise<boolean> {
  const wanted = newestMigration()
  if (!wanted) return true
  const [r] = await sql<{ name: string | null }[]>`select max(name) as name from schema_migration`
  return Boolean(r?.name && r.name >= wanted)
}

type WorkerRow = Health['worker']

/**
 * The whole answer, or null when the database says this is not an owner
 * (`instance_health` asks `is_instance_owner()` itself). The caller has
 * asked `can(…, 'instance')` first.
 */
export async function healthOf(actorId: string, workspaceId: string, opened: string | undefined): Promise<Health | null> {
  const [r] = await withActor(actorId, workspaceId, (tx) => tx<{ h: WorkerRow | null }[]>`select instance_health() as h`)
  if (!r?.h) return null
  const [failed, current] = await Promise.all([probe(), databaseCurrent().catch(() => false)])
  return {
    worker: {
      seen_at: r.h.seen_at ? new Date(r.h.seen_at).toISOString() : null,
      cleared_at: r.h.cleared_at ? new Date(r.h.cleared_at).toISOString() : null,
      alive: r.h.alive === true,
      clearing: r.h.clearing === true,
    },
    storage: { kind: storageKind(), failed },
    app_url: sameAddress(env.appUrl, opened),
    database: { current },
  }
}
