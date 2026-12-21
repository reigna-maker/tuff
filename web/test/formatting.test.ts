import { test } from 'node:test'
import assert from 'node:assert/strict'
import { grammarOf, type Spelled } from '../src/data/grammar.js'
import { LOCALES, TONGUE_CODES, type Tongue } from '../src/data/tongues.js'
import { SPELLED } from '../src/words/hy/grammar.js'

/*
 * Every date, time and number a screen writes goes through
 * `data/grammar.ts` — `docs/specs/languages.md`, "Grammar". Moving the
 * screens there changed nothing they say in a locale the runtime has:
 * each function against the call it replaced, written out here as the
 * screens wrote it, in all sixteen languages, over a year of days at
 * three times of day. Node carries the full ICU, so Armenian is compared
 * too — and is handed a table of nonsense, which a runtime that has the
 * locale never reads.
 */

const NONSENSE: Spelled = JSON.parse(JSON.stringify(SPELLED), (_k, v) => (typeof v === 'string' ? '✗' : v))

/* Every month of a year, the first at three times of day and the nineteenth in the afternoon, and the turn of the years either side. */
const DAYS: Date[] = [new Date(2025, 11, 31, 23, 59), new Date(2027, 0, 1, 9, 4)]
for (let m = 0; m < 12; m++) {
  for (const [h, min] of [
    [0, 5],
    [9, 4],
    [13, 3],
  ] as const)
    DAYS.push(new Date(2026, m, 1, h, min))
  DAYS.push(new Date(2026, m, 19, 13, 3))
}

const NUMBERS = [0, 1, 2, 5, 7.25, 21, 999, 1000, 1234, 12_345.5, 99_999, 850_000, 1_234_567, 3_400_000_000, 0.004, 0.01, 4.8, 1234.5]
const NAMES = [[], ['Ana'], ['Ana', 'Bea'], ['Ana', 'Bea', 'Cy'], ['Ana', 'Bea', 'Cy', 'Dee']]

for (const t of TONGUE_CODES) {
  test(`the screens write what they wrote before, in ${t}`, () => {
    const L = LOCALES[t as Tongue]
    const CLOCK: string[] = t === 'en' ? [] : [L]
    const g = grammarOf(t, t === 'hy' ? NONSENSE : undefined)
    const year = (d: Date): Intl.DateTimeFormatOptions => (d.getFullYear() === 2026 ? {} : { year: 'numeric' })
    for (const d of DAYS) {
      const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
      const was = (o: Intl.DateTimeFormatOptions, at: Date = d) => at.toLocaleDateString(L, o)
      const same = (now: string, before: string, what: string) => assert.equal(now, before, `${t} ${what} ${d.toISOString()}`)

      same(g.shortDay(d), was({ day: 'numeric', month: 'short' }), 'shortDay')
      same(g.shortDay(d, { year: true }), was({ day: 'numeric', month: 'short', year: 'numeric' }), 'shortDay year')
      same(g.shortDay(d, { year: d.getFullYear() !== 2026 }), was({ day: 'numeric', month: 'short', ...year(d) }), 'writtenDay')
      same(g.shortDay(utc, { zone: 'UTC' }), was({ day: 'numeric', month: 'short', timeZone: 'UTC' }, utc), 'shortDay UTC')
      same(g.longDay(d), was({ day: 'numeric', month: 'long' }), 'longDay')
      same(g.longDay(d, { year: true }), was({ day: 'numeric', month: 'long', year: 'numeric' }), 'longDay year')
      same(g.fullDay(d), was({ weekday: 'long', day: 'numeric', month: 'long' }), 'fullDay')
      same(g.fullDay(d, { year: d.getFullYear() !== 2026 }), was({ weekday: 'long', day: 'numeric', month: 'long', ...year(d) }), 'dayHead')
      same(g.numericDay(d), new Intl.DateTimeFormat(L, { day: 'numeric', month: 'numeric' }).format(d), 'numericDay')
      for (const w of ['long', 'short', 'narrow'] as const) same(g.weekday(d, w), was({ weekday: w }), `weekday ${w}`)
      same(g.monthName(d, 'short'), was({ month: 'short' }), 'monthName short')
      same(g.monthName(d, 'long', { year: true }), was({ month: 'long', year: 'numeric' }), 'monthAndYear')
      same(g.monthName(utc, 'long', { zone: 'UTC' }), was({ month: 'long', timeZone: 'UTC' }, utc), 'month UTC')
      same(
        g.monthName(utc, 'long', { zone: 'UTC', year: utc.getUTCFullYear() !== 2026 }),
        was({ month: 'long', timeZone: 'UTC', ...(utc.getUTCFullYear() === 2026 ? {} : { year: 'numeric' }) }, utc),
        'calendar title',
      )
      same(
        g.monthName(utc, 'short', { zone: 'UTC', year: utc.getUTCFullYear() !== 2026 }),
        was({ month: 'short', timeZone: 'UTC', ...(utc.getUTCFullYear() === 2026 ? {} : { year: 'numeric' }) }, utc),
        'calendar title short',
      )
      same(g.monthName(utc, 'short', { zone: 'UTC' }), was({ month: 'short', timeZone: 'UTC' }, utc), 'month short UTC')
      /* The AI budget's month, which English wrote in American English: the same names. */
      same(
        g.monthName(utc, 'long', { zone: 'UTC' }),
        utc.toLocaleDateString(t === 'en' ? 'en-US' : L, { month: 'long', timeZone: 'UTC' }),
        'monthOf',
      )

      same(g.time(d), d.toLocaleTimeString(CLOCK, { hour: 'numeric', minute: '2-digit' }), 'time')
      same(
        g.time(d, { hour: '2-digit' }),
        new Intl.DateTimeFormat(CLOCK.length ? CLOCK : undefined, { hour: '2-digit', minute: '2-digit' }).format(d),
        'time 2-digit',
      )
      for (const zone of ['UTC', 'Asia/Yerevan', 'America/Los_Angeles'])
        same(g.time(d, { zone }), d.toLocaleTimeString(CLOCK, { hour: 'numeric', minute: '2-digit', timeZone: zone }), `time ${zone}`)
      same(g.time(d, { hour: '2-digit', page: true }), d.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' }), 'time page')
      same(
        g.time(d, { hour: '2-digit', bare: true }),
        new Intl.DateTimeFormat(CLOCK, { hour: '2-digit', minute: '2-digit' })
          .formatToParts(d)
          .filter((p) => p.type === 'hour' || p.type === 'minute' || /^[.:]$/.test(p.value))
          .map((p) => p.value)
          .join(''),
        'gutterClock',
      )
      same(g.dayTime(d), d.toLocaleString(L, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }), 'dayTime')
      same(
        g.dayTime(d, { hour: '2-digit' }),
        d.toLocaleString(L, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
        'dayTime 2-digit',
      )
      const range = new Intl.DateTimeFormat(L, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
      for (const later of [0, 41 * 60_000, 5 * 3_600_000, 3 * 86_400_000])
        same(g.dayTimeRange(d.getTime(), d.getTime() + later), range.formatRange(d.getTime(), d.getTime() + later), `range +${later}`)
    }
    assert.equal(
      g.dayFirst,
      new Intl.DateTimeFormat(L, { day: 'numeric', month: 'numeric' }).formatToParts(new Date(2026, 11, 19))[0]?.type === 'day',
      `${t} dayFirst`,
    )

    const rtf = new Intl.RelativeTimeFormat(L, { numeric: 'auto' })
    for (const unit of ['minute', 'hour', 'day'] as const)
      for (const v of [0, -0, -1, -2, -3, -5, -21, -59, 1, 2, 7])
        assert.equal(g.relative(v, unit), rtf.format(v, unit), `${t} relative ${v} ${unit}`)

    const MONEY = t === 'en' ? 'en-US' : L
    for (const n of NUMBERS) {
      assert.equal(g.count(n), n.toLocaleString(L), `${t} count ${n}`)
      assert.equal(
        g.number(n, { min: 1, max: 1, grouping: false }),
        n.toLocaleString(L, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }),
        `${t} size ${n}`,
      )
      assert.equal(g.number(n, { max: 2 }), n.toLocaleString(L, { maximumFractionDigits: 2 }), `${t} bytes ${n}`)
      assert.equal(
        g.number(n, { min: 1, max: 1 }),
        new Intl.NumberFormat(L, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n),
        `${t} tenths ${n}`,
      )
      assert.equal(
        g.compact(n),
        new Intl.NumberFormat(MONEY, { notation: 'compact', maximumFractionDigits: 1 }).format(n),
        `${t} tokens ${n}`,
      )
      assert.equal(g.dollars(n), new Intl.NumberFormat(MONEY, { style: 'currency', currency: 'USD' }).format(n), `${t} dollars ${n}`)
    }

    /* A day that is no day — a drag half-way through can ask for one —
       reads as `toLocaleDateString` wrote it, and throws nothing. */
    const none = new Date(Number.NaN)
    const said = none.toLocaleDateString(L, { day: 'numeric', month: 'short' })
    for (const f of [g.shortDay, g.longDay, g.fullDay, g.numericDay, g.weekday, g.monthName, g.time, g.dayTime])
      assert.equal(f(none), said, `${t} no day`)

    for (const names of NAMES) {
      assert.equal(g.andList(names), new Intl.ListFormat(L, { type: 'conjunction' }).format(names), `${t} and ${names}`)
      assert.equal(g.orList(names), new Intl.ListFormat(L, { type: 'disjunction' }).format(names), `${t} or ${names}`)
    }

    /* The duration as `grammarOf` wrote it before. */
    const units = new Intl.ListFormat(L, { type: 'unit', style: 'narrow' })
    const hour = new Intl.NumberFormat(L, { style: 'unit', unit: 'hour', unitDisplay: 'short' })
    const minute = new Intl.NumberFormat(L, { style: 'unit', unit: 'minute', unitDisplay: 'short' })
    for (const minutes of [0, 1, 5, 45, 60, 61, 90, 120, 135, 600, 1439]) {
      const h = Math.floor(minutes / 60)
      const m = minutes % 60
      const before = !h ? minute.format(m) : m ? units.format([hour.format(h), minute.format(m)]) : hour.format(h)
      assert.equal(g.duration(minutes), before, `${t} duration ${minutes}`)
    }
  })
}
