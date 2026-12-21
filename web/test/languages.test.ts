import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { english, type Dictionary } from '../src/data/words.js'
import { TONGUE_CODES, UNWRITTEN, tongueOf, type Tongue } from '../src/data/tongues.js'

/*
 * Every language holds every word the English has, and nothing it does not —
 * `docs/specs/languages.md`. The types already refuse a file that leaves a
 * key out or adds one; this holds the whole of each language to the whole
 * of the English, file by file and part by part, which the types cannot see:
 * a language missing a file of its words entirely.
 */

const WORDS = join(dirname(fileURLToPath(import.meta.url)), '../src/words')

/* Every file of English, read, so that each one's parts are known. */
for (const f of readdirSync(WORDS).filter((f) => /\.tsx?$/.test(f))) await import(pathToFileURL(join(WORDS, f)).href)
const EN = english()

async function dictionary(t: Exclude<Tongue, 'en'>): Promise<Dictionary> {
  return (await import(pathToFileURL(join(WORDS, t, 'index.ts')).href)).default as Dictionary
}

/** What is wrong with one language against the English: missing words, words the English has not, a word of another kind. */
function against(t: Tongue, words: Dictionary): { missing: string[]; extra: string[]; kind: string[] } {
  const missing: string[] = []
  const extra: string[] = []
  const kind: string[] = []
  for (const [file, parts] of Object.entries(EN)) {
    for (const [part, keys] of Object.entries(parts)) {
      const theirs = words[file]?.[part]
      for (const [key, en] of Object.entries(keys)) {
        if (!theirs || !(key in theirs)) missing.push(`${file}.${part}.${key}`)
        else if (typeof theirs[key] !== typeof en)
          kind.push(`${file}.${part}.${key}: ${typeof en} in English, ${typeof theirs[key]} in ${t}`)
        else if (
          typeof en === 'function' &&
          (theirs[key] as (...a: unknown[]) => unknown).length > (en as (...a: unknown[]) => unknown).length
        ) {
          kind.push(`${file}.${part}.${key}: takes more than the English gives it`)
        }
      }
    }
  }
  for (const [file, parts] of Object.entries(words)) {
    for (const [part, keys] of Object.entries(parts)) {
      for (const key of Object.keys(keys)) if (EN[file]?.[part]?.[key] === undefined) extra.push(`${file}.${part}.${key}`)
    }
  }
  return { missing, extra, kind }
}

const list = (what: string, keys: string[]) =>
  keys.length ? `${keys.length} ${what}:\n  ${keys.slice(0, 40).join('\n  ')}${keys.length > 40 ? '\n  …' : ''}` : ''

for (const t of TONGUE_CODES) {
  if (t === 'en') continue
  const waiting = UNWRITTEN.includes(t)
  test(
    waiting ? `${t}: not written yet, and nothing it has is a word the English lacks` : `${t}: every word the English has, and no other`,
    async () => {
      const { missing, extra, kind } = against(t, await dictionary(t))
      assert.equal(
        extra.length + kind.length,
        0,
        [list('words the English does not have', extra), list('of another kind', kind)].filter(Boolean).join('\n'),
      )
      if (waiting) {
        assert.notEqual(missing.length, 0, `${t} has every word: take it off UNWRITTEN in data/tongues.ts`)
        return
      }
      assert.equal(missing.length, 0, list(`words missing in ${t}`, missing))
    },
  )
}

/*
 * A language's words are read while `data/words.ts` waits for them. A file
 * of them that reached `data/words.ts`, or any file that reaches it, at run
 * time would wait for itself and the page would never draw — so a
 * language's files import types, and their own `grammar.ts`, and nothing else.
 */
test('a language’s words import nothing that waits for them', () => {
  const wrong: string[] = []
  for (const t of TONGUE_CODES) {
    if (t === 'en') continue
    for (const f of readdirSync(join(WORDS, t)).filter((f) => /\.tsx?$/.test(f))) {
      const text = readFileSync(join(WORDS, t, f), 'utf8')
      for (const m of text.matchAll(/^(?:import|export) (?!type\b)(.*?) from '([^']+)'/gms)) {
        const from = m[2]!
        const fine =
          f === 'index.ts' ? /^\.\/[\w-]+\.js$/.test(from) : f === 'grammar.ts' ? from === '../../data/grammar.js' : from === './grammar.js'
        if (!fine) wrong.push(`${t}/${f}: ${from}`)
      }
    }
  }
  assert.deepEqual(wrong, [])
})

/* The page reads its language's words — the dictionary fetched before any of them is read. */
test('a page in a written language reads its words, and English its own', () => {
  for (const t of TONGUE_CODES.filter((t) => !UNWRITTEN.includes(t))) {
    const said = execFileSync(
      process.execPath,
      [
        '--import',
        'tsx',
        '--input-type=module',
        '-e',
        `globalThis.__TONGUE__ = ${JSON.stringify(t)}
         const { BAR, now } = await import('./src/data/words.ts')
         const { TASK_CARD } = await import('./src/words/taskCard.ts')
         console.log(JSON.stringify({ now, search: BAR.search, gone: TASK_CARD.gone }))`,
      ],
      { cwd: join(WORDS, '../..'), encoding: 'utf8' },
    )
    const read = JSON.parse(said) as { now: string; search: string; gone: string }
    assert.equal(read.now, t)
    if (t === 'en') {
      assert.equal(read.search, 'Search')
      continue
    }
    const words = EN.common!.BAR!
    assert.ok(read.search && read.gone, t)
    /* Not the English, unless the language really says it the same way. */
    assert.ok(read.search !== words.search || read.gone !== EN.taskCard!.TASK_CARD!.gone, `${t} reads the English`)
  }
})

test('a machine’s language is one of ours by the language, and Chinese by its script or region', () => {
  assert.equal(tongueOf('es-419'), 'es')
  assert.equal(tongueOf('pt_PT'), 'pt')
  assert.equal(tongueOf('zh'), 'zh-CN')
  assert.equal(tongueOf('zh-Hans-SG'), 'zh-CN')
  assert.equal(tongueOf('zh-TW'), 'zh-TW')
  assert.equal(tongueOf('zh-Hant'), 'zh-TW')
  assert.equal(tongueOf('zh-HK'), 'zh-TW')
  assert.equal(tongueOf('uk-UA'), 'uk')
  assert.equal(tongueOf('hy-AM'), 'hy')
  assert.equal(tongueOf('pl-PL'), 'pl')
  assert.equal(tongueOf('hi-IN'), 'hi')
  assert.equal(tongueOf('ja-JP'), 'ja')
  assert.equal(tongueOf('de-DE'), null)
  assert.equal(tongueOf(undefined), null)
})
