import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SENT } from '../src/sent/en.js'
import { SENT_IN } from '../src/sent/index.js'
import { letter, note } from '../src/mail.js'
import { digestLetter } from '../src/digest.js'
import { HTML_LANG, TONGUES, type Tongue } from '../src/words.js'
import { momentIn } from '../src/newSignIn.js'
import { shortDay } from '../src/notify.js'

/*
 * What is sent out, in every language the product speaks —
 * `docs/specs/languages.md`, "Mail and pushes". The types hold each file to
 * the English's keys and arguments; this holds what the types cannot see:
 * that a language says every name, number, link and address the English
 * says, and says it in its own words rather than leaving the English.
 *
 * The service's own words are held the same way by
 * `test/cloud/sent-languages.test.ts`.
 */

type Group = Record<string, unknown>
const OTHERS = TONGUES.filter((t) => t !== 'en')

/** Arguments for a word that is a function: names are marks that cannot be mistaken for words. */
const SAMPLES: Record<string, unknown[][]> = {
  'digest.subject': [[1], [3], [7], [22]],
  'digest.subjectBranded': [[1], [3], [7], [22]],
  'digest.more': [[3, '⟦b⟧']],
  'invite.project': [[['⟦p1⟧']], [['⟦p1⟧', '⟦p2⟧', '⟦p3⟧']]],
  'invite.expires': [[1], [3], [7], [22]],
  'lines.startsInMinutes': [[1], [3], [15], [22]],
  'lines.startsInHours': [[1], [3], [24]],
  'lines.tookOff': [
    ['⟦a⟧', '⟦b⟧'],
    ['⟦a⟧', null],
  ],
  'lines.movedEvent': [
    ['⟦a⟧', '⟦b⟧'],
    ['⟦a⟧', ''],
  ],
  'workspaceDeleted.gone': [
    ['⟦a⟧', '⟦b⟧'],
    ['⟦a⟧', null],
  ],
}
const MARKS = ['⟦a⟧', '⟦b⟧', '⟦c⟧']
const argsOf = (key: string, f: (...a: never[]) => unknown) => SAMPLES[key] ?? [MARKS.slice(0, f.length)]

/** Each word with its arguments, written out: `[key, what it says]`. */
function written(words: Record<string, Group>, groupsOf: Record<string, Group>): [string, string][] {
  const out: [string, string][] = []
  for (const [g, group] of Object.entries(groupsOf)) {
    for (const [k, en] of Object.entries(group)) {
      const key = `${g}.${k}`
      const v = words[g]![k]
      if (typeof en === 'function') {
        for (const [i, args] of argsOf(key, en as never).entries()) {
          out.push([`${key}(${i})`, String((v as (...a: unknown[]) => unknown)(...args))])
        }
      } else out.push([key, String(v)])
    }
  }
  return out
}

/* What must come through a translation as it is: the marks, numbers, links, addresses and the product's name. */
const KEPT = /⟦[a-z0-9]+⟧|https?:\/\/[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+|usetuff\.com|\/forgot|\bTuff\b|\b\d+\b/g

const english = new Map(written(SENT as never, SENT as never))

test('every language has a file with every key of the English, and nothing else', () => {
  for (const t of TONGUES) {
    const words = SENT_IN[t] as unknown as Record<string, Group>
    assert.ok(words, `${t}: server/src/sent/${t}.ts, in SENT_IN`)
    assert.deepEqual(Object.keys(words), Object.keys(SENT), `${t}: its groups`)
    for (const g of Object.keys(SENT)) {
      assert.deepEqual(Object.keys(words[g]!), Object.keys((SENT as never as Record<string, Group>)[g]!), `${t}: ${g}`)
      for (const [k, v] of Object.entries((SENT as never as Record<string, Group>)[g]!)) {
        assert.equal(typeof words[g]![k], typeof v, `${t}: ${g}.${k} is a ${typeof v}`)
      }
    }
  }
})

for (const t of OTHERS) {
  test(`${t}: every name, number, link and address the English says, it says`, () => {
    for (const [key, said] of written(SENT_IN[t] as never, SENT as never)) {
      const en = english.get(key)!
      /* One may be said as a word — "a day", "一天" — and is not looked for. */
      for (const x of new Set((en.match(KEPT) ?? []).filter((x) => x !== '1'))) {
        assert.ok(said.includes(x), `${t} ${key}: “${x}” is missing from “${said}”`)
      }
    }
  })

  test(`${t}: nothing is left in English`, () => {
    for (const [key, said] of written(SENT_IN[t] as never, SENT as never)) {
      const en = english.get(key)!
      if (en.replace(KEPT, '').replace(/[^\p{L}]/gu, '').length < 3) continue
      assert.notEqual(said, en, `${t} ${key} is the English`)
    }
  })
}

/* Brand and technical names that a language may keep in Latin letters,
   as the web's own words do. */
const LATIN = new Set([
  'Tuff',
  'Google',
  'Apple',
  'GitHub',
  'Chrome',
  'Firefox',
  'Safari',
  'Edge',
  'Opera',
  'Samsung',
  'Internet',
  'Mac',
  'Windows',
  'Linux',
  'Android',
  'iPhone',
  'iPad',
  'ChromeOS',
  'AI',
  'webhook',
  'Webhook',
  'pull',
  'request',
  'push',
  'remote',
  'deploy',
  'com',
  'usetuff',
])

for (const t of ['ru', 'uk', 'ko', 'zh-CN', 'zh-TW', 'hy', 'hi', 'ja'] as const) {
  test(`${t}: no Latin words but names`, () => {
    for (const [key, said] of written(SENT_IN[t] as never, SENT as never)) {
      const words = said.replace(KEPT, ' ').match(/[A-Za-z]{2,}/g) ?? []
      const stray = words.filter((w) => !LATIN.has(w))
      assert.deepEqual(stray, [], `${t} ${key}: “${said}”`)
    }
  })
}

test('a letter is marked with its language, its HTML and its text saying the same', () => {
  for (const t of TONGUES) {
    const w = SENT_IN[t]
    const l = letter([w.factorOn.what, w.factorOn.then], { label: w.factorOn.open, url: 'https://usetuff.com/' }, t)
    const n = note(
      [w.invite.invited('⟦a⟧', '⟦b⟧')],
      { label: w.invite.join, url: 'https://usetuff.com/invite/x' },
      [w.invite.expires(7)],
      t,
    )
    const d = digestLetter(
      '⟦a⟧',
      [{ workspace: 'Acme', title: '⟦t⟧', line: '⟦l⟧', url: 'https://usetuff.com/x' }],
      0,
      'https://usetuff.com/off',
      t,
    )
    for (const m of [l, n, d]) {
      if (t === 'en') assert.match(m.html, /^<!doctype html><html>/)
      else assert.match(m.html, new RegExp(`^<!doctype html><html lang="${HTML_LANG[t]}">`))
    }
    /* What the HTML says, the text says: each line, the label and the link. */
    for (const s of [w.factorOn.what, w.factorOn.then, w.factorOn.open, w.letter.fallback.replace(/\s*\S$/, '')]) {
      const html = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
      assert.ok(l.html.includes(html), `${t}: the HTML has “${s}”`)
      if (s !== w.letter.fallback.replace(/\s*\S$/, '')) assert.ok(l.text.includes(s), `${t}: the text has “${s}”`)
    }
    assert.ok(n.text.includes(w.invite.join) && n.html.includes('https://usetuff.com/invite/x'), `${t}: the note's link`)
    assert.ok(d.text.includes(w.digest.stop) && d.html.includes('⟦t⟧'), `${t}: the digest`)
  }
})

test('a subject stays short in every language', () => {
  const subjects = (words: Record<string, Group>) =>
    written(words, SENT as never).filter(([k]) => /\.(subject|\w+Subject)(\(\d+\))?$/.test(k))
  const longest = Math.max(...subjects(SENT as never).map(([, s]) => s.length))
  /* French and Portuguese are held as they were sent before by `sent-snapshot.test.ts`. */
  for (const t of OTHERS.filter((t) => t !== 'fr' && t !== 'pt')) {
    for (const [key, s] of subjects(SENT_IN[t] as never)) {
      assert.ok(s.length <= Math.max(64, longest), `${t} ${key} is ${s.length} characters: “${s}”`)
    }
  }
})

test('the language a person chose is the one their mail is in', () => {
  const pick = (t: Tongue) => SENT_IN[t].passwordChanged.subject
  assert.equal(new Set(TONGUES.map(pick)).size, TONGUES.length, 'sixteen subjects, each different')
})

test('a letter’s dates are in its reader’s language and zone, Armenian and Korean too', () => {
  const at = new Date('2026-12-10T14:03:00Z')
  assert.match(momentIn(at, 'Asia/Yerevan', 'hy'), /^10 դեկտեմբերի, 2026 թ\., 18:03/)
  const ko = momentIn(at, 'Asia/Seoul', 'ko')
  assert.match(ko, /^2026년 12월 10일 23:03/)
  assert.doesNotMatch(ko, /[AP]M/, 'a Korean letter keeps no English hour')
  assert.match(momentIn(at, 'Europe/Moscow', 'ru'), /^10 декабря 2026 г\. в 17:03/)
  assert.equal(shortDay('2026-12-10', 'hy'), '10 դեկ')
  assert.equal(shortDay('2026-12-10', 'ko'), '12월 10일')
  assert.equal(shortDay('2026-12-10', 'zh-TW'), '12月10日')
})
