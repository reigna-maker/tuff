import { asWorker } from './db.js'
import { openSecret } from './github.js'
import { finish, type Claimed } from './importKit.js'
import type { Source } from './importing.js'
import { linearTurn } from './linearWork.js'
import { jiraTurn } from './jiraWork.js'
import { asanaTurn } from './asanaWork.js'
import type { JiraKey } from './jira.js'
import { planeTurn } from './planeWork.js'
import type { PlaneKey } from './plane.js'
import { clickupTurn } from './clickupWork.js'
import { TOKEN as CLICKUP_TOKEN } from './clickup.js'
import { prepareWork, sweepCopies, tuffTurn } from './tuffWork.js'

/**
 * The next import's turn, whichever product it reads.
 *
 * Each source that the worker reads is a line here: its turn, given the
 * claimed import and its key as sealed. An import read from a file has no
 * line — its pages come from its starter's browser, and the claim never
 * hands one over.
 */
type Turn = (job: Claimed, key: string) => Promise<number>

export const TURNS: Partial<Record<Source, Turn>> = {
  linear: linearTurn,
  jira: (job, key) => {
    let k: JiraKey | null = null
    try {
      k = JSON.parse(key) as JiraKey
    } catch {
      // Not what was sealed.
    }
    if (!k?.site || !k.email || !k.token) return unread(job)
    return jiraTurn(job, k)
  },
  asana: asanaTurn,
  plane: (job, key) => {
    let k: PlaneKey | null = null
    try {
      k = JSON.parse(key) as PlaneKey
    } catch {
      // Not what was sealed.
    }
    if (typeof k?.key !== 'string' || typeof k.slug !== 'string' || !k.key || !k.slug) return unread(job)
    return planeTurn(job, key)
  },
  clickup: (job, key) => (CLICKUP_TOKEN.test(key) ? clickupTurn(job, key) : unread(job)),
  /* A Tuff archive: the key is where the upload is kept — `workspace-move.md`. */
  tuff: tuffTurn,
}

async function unread(job: Claimed): Promise<number> {
  await finish(job.id, 'The key could not be read.')
  return 0
}

export async function importWork(): Promise<number> {
  /* Copies of archives whose imports ended, off this machine's disk. */
  await sweepCopies().catch((e: unknown) => console.error('worker: sweeping archive copies failed', e))
  /* A Tuff archive waiting to be read for what it adds, before the press. */
  await prepareWork().catch((e: unknown) => console.error('worker: preparing an archive failed', e))
  const [job] = await asWorker((tx) => tx<Claimed[]>`select * from linear_import_claim()`)
  if (!job) return 0
  const key = openSecret(job.key_enc)
  if (!key) return unread(job)
  const turn = TURNS[job.source]
  /* A source the worker does not read — a file's, or one not built here. */
  if (!turn) {
    await finish(job.id, 'This import can’t run here.')
    return 0
  }
  return turn(job, key)
}
