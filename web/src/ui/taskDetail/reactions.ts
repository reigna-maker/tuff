import type { Reaction } from '../Reactions.jsx'
import type { Full } from './model.js'

/** The plain 👍, which on a task is its vote. */
export const THUMB = '\u{1F44D}'

/** Whether an emoji is the vote: the plain 👍, with or without the colour selector. */
export const isVote = (emoji: string) => emoji.replace(/️/g, '') === THUMB

/**
 * The task's reactions as its screen draws them: the 👍 from its votes,
 * which are the vote's own truth and what the list behind moves with, in
 * its place among the others; every other emoji as the server read them.
 *
 * Opened from a list, the task has its votes and no reactions yet, so the
 * 👍 is drawn from the first frame and the rest join it when the read is
 * in — nothing already drawn moves.
 */
export function reactionsOn(t: Pick<Full, 'reactions' | 'voter_ids' | 'voter_names'>): Reaction[] {
  const read = t.reactions ?? []
  const others = read.filter((r) => r.emoji !== THUMB)
  const ids = t.voter_ids ?? []
  if (ids.length === 0) return others
  const thumb: Reaction = { emoji: THUMB, actors: ids, names: t.voter_names }
  const at = read.findIndex((r) => r.emoji === THUMB)
  if (at >= 0) return [...others.slice(0, at), thumb, ...others.slice(at)]
  return t.reactions ? [...others, thumb] : [thumb, ...others]
}
