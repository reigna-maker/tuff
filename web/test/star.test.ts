import { test } from 'node:test'
import assert from 'node:assert/strict'
import { starAsked, starDue } from '../src/data/star.js'

/*
 * When the sidebar asks for a star on a server of one's own:
 * a week after this browser first drew the
 * app, and never again once put away.
 */

const DAY = 24 * 60 * 60 * 1000
const T0 = Date.parse('2026-12-01T09:00:00Z')

function store(refuses = false) {
  const kept = new Map<string, string>()
  return {
    kept,
    getItem: (k: string) => {
      if (refuses) throw new Error('refused')
      return kept.get(k) ?? null
    },
    setItem: (k: string, v: string) => {
      if (refuses) throw new Error('refused')
      kept.set(k, v)
    },
  }
}

test('the first sight is written down and is not the day to ask', () => {
  const s = store()
  assert.equal(starDue(T0, s), false)
  assert.equal(s.kept.get('star-seen'), new Date(T0).toISOString())
  /* Asked again the same week, the first sight stays where it was. */
  assert.equal(starDue(T0 + 3 * DAY, s), false)
  assert.equal(s.kept.get('star-seen'), new Date(T0).toISOString())
})

test('due a week after the first sight, not a minute before', () => {
  const s = store()
  starDue(T0, s)
  assert.equal(starDue(T0 + 7 * DAY - 60_000, s), false)
  assert.equal(starDue(T0 + 7 * DAY, s), true)
  assert.equal(starDue(T0 + 90 * DAY, s), true)
})

test('put away, it is never due again on that browser', () => {
  const s = store()
  starDue(T0, s)
  starAsked(T0 + 8 * DAY, s)
  assert.equal(starDue(T0 + 8 * DAY, s), false)
  assert.equal(starDue(T0 + 400 * DAY, s), false)
})

test('a first sight that is not a date is written again, and a browser that keeps nothing is never asked', () => {
  const s = store()
  s.kept.set('star-seen', 'yesterday')
  assert.equal(starDue(T0, s), false)
  assert.equal(s.kept.get('star-seen'), new Date(T0).toISOString())

  const none = store(true)
  assert.equal(starDue(T0 + 30 * DAY, none), false)
  assert.doesNotThrow(() => starAsked(T0, none))
})
