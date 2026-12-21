import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ERRORS, ERRORS_FR, ERRORS_FR_LIKE, TONGUES, errorIn, tongueOf, type Tongue } from '../src/words.js'
import { edition } from '../src/edition.js'

/*
 * Every language since Portuguese answers an error in its own words —
 * `docs/specs/languages.md`. Its table is the French's, key for key and
 * pattern for pattern: `words.test.ts` already holds the French to every
 * message the code can send, so a table with the French's keys has them
 * all.
 */

const here = dirname(fileURLToPath(import.meta.url))

/** The languages the web offers — written there — read from its list, so the two cannot disagree. */
function writtenOnTheWeb(): Tongue[] {
  const text = readFileSync(join(here, '../../web/src/data/tongues.ts'), 'utf8')
  const unwritten = /export const UNWRITTEN: readonly Tongue\[\] = \[([^\]]*)\]/.exec(text)?.[1]
  assert.ok(unwritten !== undefined, 'UNWRITTEN in web/src/data/tongues.ts')
  const out = [...unwritten.matchAll(/'([^']+)'/g)].map((m) => m[1])
  return TONGUES.filter((t) => !out.includes(t))
}

test('the server knows every language the web does, and the column takes them', () => {
  const web = readFileSync(join(here, '../../web/src/data/tongues.ts'), 'utf8')
  const codes = /export const TONGUE_CODES = \[([^\]]*)\]/.exec(web)?.[1]
  assert.deepEqual(
    [...(codes ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]),
    [...TONGUES],
  )
  /* The newest constraint on the column: 478 took the twelve, 482 Armenian, 505 Polish, Hindi and Japanese. */
  const migration = readFileSync(join(here, '../migrations/505_a_person_reads_polish_hindi_and_japanese.sql'), 'utf8')
  for (const t of TONGUES) assert.ok(migration.includes(`'${t}'`), `${t} in migration 505`)
})

test('a language the web offers answers errors in its own words', () => {
  for (const t of writtenOnTheWeb()) {
    if (t === 'en' || t === 'fr' || t === 'pt') continue
    assert.ok(ERRORS[t], `${t} is written on the web and has no error table in server/src/errors/${t}.ts`)
  }
})

for (const t of TONGUES) {
  if (t === 'en' || t === 'fr' || t === 'pt') continue
  test(`${t}: its error table is the French's, key for key and pattern for pattern`, (c) => {
    const table = ERRORS[t]
    if (!table) return c.skip('not written yet')
    assert.deepEqual(Object.keys(table.exact).sort(), Object.keys(ERRORS_FR).sort())
    assert.deepEqual(
      table.like.map(([p]) => String(p)),
      ERRORS_FR_LIKE.map(([p]) => String(p)),
    )
    for (const [en, said] of Object.entries(table.exact)) assert.ok(said.trim() && said !== en, `${t}: “${en}” is not written`)
    /* The service's own, beside the French of them, where there are any. */
    if (Object.keys(edition.errorsFr).length) {
      const own = edition.errors[t]
      assert.ok(own, `${t}: the service's own errors (server/src/cloud/errors/${t}.ts)`)
      assert.deepEqual(Object.keys(own.exact).sort(), Object.keys(edition.errorsFr).sort())
      assert.deepEqual(
        own.like.map(([p]) => String(p)),
        edition.errorsFrLike.map(([p]) => String(p)),
      )
    }
  })
}

test('an error is looked up in the language asked, a message inside a message too', () => {
  const t = (Object.keys(ERRORS) as Tongue[])[0]
  if (!t || !Object.keys(ERRORS[t]!.exact).length) return
  assert.notEqual(errorIn('Enter your name.', t), 'Enter your name.')
  assert.equal(errorIn('Something nobody wrote.', t), 'Something nobody wrote.')
  const inner = 'old is empty: give the words to replace.'
  const outer = errorIn(`${inner} The document changed since it was read: read it again.`, t)
  assert.ok(outer.startsWith(errorIn(inner, t)), outer)
  assert.equal(errorIn('Enter your name.', 'en'), 'Enter your name.')
  /* Any language with no table yet — Italian while this was written. */
  const unwritten = (TONGUES as readonly Tongue[]).find((l) => l !== 'en' && l !== 'fr' && l !== 'pt' && !ERRORS[l])
  if (unwritten) assert.equal(errorIn('Enter your name.', unwritten), 'Enter your name.', 'a language not written answers in English')
})

test('a header names a language as the web does', () => {
  assert.equal(tongueOf('es'), 'es')
  assert.equal(tongueOf('zh-Hant-TW'), 'zh-TW')
  assert.equal(tongueOf('zh-CN'), 'zh-CN')
  assert.equal(tongueOf('hy-AM'), 'hy')
  assert.equal(tongueOf('pl-PL'), 'pl')
  assert.equal(tongueOf('hi-IN'), 'hi')
  assert.equal(tongueOf('ja-JP'), 'ja')
  assert.equal(tongueOf('de'), null)
})
