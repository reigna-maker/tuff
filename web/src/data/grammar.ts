import { LOCALES, type Tongue } from './tongues.js'

/**
 * What every language's words lean on, and every date, time and number a
 * screen writes: counting, lists, numbers, durations, days, months, the
 * clock — `docs/specs/languages.md`, "Grammar". Each from `Intl`, in the
 * language's own locale, so no language writes its own rule for a plural,
 * a list or a date, and no screen calls `Intl` or `toLocale…String`
 * itself.
 *
 * Except where the browser has no data for the locale. Chromium — Chrome,
 * Edge, and Electron with them, which is the desktop app — is built with a
 * cut-down ICU that has no Armenian and no Georgian: there
 * `Intl.DateTimeFormat.supportedLocalesOf(['hy-AM'])` is empty, and every
 * `Intl` call for `hy-AM` quietly answers in American English. A language
 * like that keeps CLDR's own words for it, a `Spelled` table beside its
 * words (`web/src/words/<code>/grammar.ts`), and each function below spells
 * from the table when, and only when, the browser says the locale is
 * missing. Safari, Firefox and Node carry the full data and never read it.
 *
 * A leaf, like `tongues.ts`: a language's words read it while
 * `data/words.ts` is still waiting for them, and anything that reaches
 * `data/words.ts` from here would wait for itself.
 */

/** The forms a counted word takes, by CLDR's categories; `other` always. */
export type Forms<T = string> = { zero?: T; one?: T; two?: T; few?: T; many?: T; other: T }

type Twelve = readonly [string, string, string, string, string, string, string, string, string, string, string, string]
type Seven = readonly [string, string, string, string, string, string, string]

/**
 * What `Intl` would say in a locale, for a browser built without it — CLDR's
 * data for the language, copied value for value from `common/main/<code>.xml`
 * in the unicode-org/cldr repository, never from memory.
 *
 * Patterns are CLDR's own: `d` the day, `dd` padded, `MM` the month's
 * number, `MMM` and `MMMM` its short and long name beside a day, `LLL`
 * and `LLLL` the same alone, `y` the year, `EEE`, `EEEE` and `EEEEE` the
 * weekday short, long and narrow, `H` and `HH` the hour of twenty-four,
 * `mm` the minute; anything else is written as it stands, and `'…'`
 * quotes letters meant as letters. Each date pattern is keyed by the
 * skeleton `Intl` matches the options to, so the table says exactly what
 * the locale would.
 *
 * Only the twenty-four-hour clock: a language whose locale reads twelve
 * hours has full data in every browser so far. A language that needs one
 * adds its day periods here first.
 *
 * Georgian (`ka`) is missing from Chromium too, and fills one of these the
 * same way when it is written — `ka.xml`, the same fields.
 */
export type Spelled = {
  /** The CLDR release the values were read from: `48`. */
  cldr: string
  months: {
    /** Beside a day — the genitive where the language declines it: `դեկտեմբերի 19`. */
    wide: Twelve
    /** Alone, a month's heading — the nominative: `դեկտեմբեր`. */
    alone: Twelve
    short: Twelve
  }
  /** Sunday first, as `Date.getDay` counts. */
  weekdays: { wide: Seven; short: Seven; narrow: Seven }
  dates: {
    /** `{ day, month: 'short' }` */
    MMMd: string
    /** `{ day, month: 'short', year }` */
    yMMMd: string
    /** `{ day, month: 'long' }` */
    MMMMd: string
    /** `{ day, month: 'long', year }` */
    yMMMMd: string
    /** `{ weekday: 'long', day, month: 'long' }` */
    MMMMEEEEd: string
    /** `{ weekday: 'long', day, month: 'long', year }` */
    yMMMMEEEEd: string
    /** `{ month: 'long', year }` */
    yMMMM: string
    /** `{ month: 'short', year }` */
    yMMM: string
    /** `{ day, month: 'numeric' }` */
    Md: string
    /** A date and a time together: `{1}` the date, `{0}` the time. */
    dateTime: string
  }
  time: {
    /** `{ hour: 'numeric', minute }` */
    Hm: string
    /** `{ hour: '2-digit', minute }` */
    HHmm: string
    /** Two times on one day, `{0}` and `{1}` in `Hm`: `9:04–15:05`. */
    sameDay: string
    /** Two moments on different days, each a date and a time. */
    apart: string
  }
  /** How names are joined: two, or the last two of many, and the rest. */
  lists: { and: string; or: string; middle: string; units: string }
  /**
   * How long ago or until, as `Intl.RelativeTimeFormat` with
   * `numeric: 'auto'` says it: the words for a few values (yesterday,
   * this minute), then the counted pattern.
   */
  relative: Record<RelativeUnit, { said: Record<number, string>; past: Forms; future: Forms }>
  /** A duration's short units: `{0} ժ`. */
  units: { hour: Forms; minute: Forms }
  numbers: {
    decimal: string
    group: string
    /** How many digits the highest group needs before the number is grouped at all: 2 writes 1234 and 12 345. */
    minimumGrouping: number
    /** A short compact number by its power of a thousand. */
    compact: { thousand: string; million: string; billion: string; trillion: string }
    /** A sum of money: `{0}` the number, `¤` the currency's sign. */
    currency: string
  }
}

export type RelativeUnit = 'minute' | 'hour' | 'day'

/** A day and month: the year with it when asked, and the day in another zone (`UTC` for a day kept as midnight there). */
export type DayOptions = { year?: boolean; zone?: string }

export type TimeOptions = {
  /** `9:04` (the default) or `09:04`. */
  hour?: 'numeric' | '2-digit'
  /** The clock in another zone — the reader's account's, or the person's on a card. */
  zone?: string
  /**
   * Without the half of the day: `04:57` where the clock would say
   * `04:57 PM`. For the chat's gutter, which holds the minutes and no more.
   */
  bare?: boolean
  /**
   * The page's locale even in English, where it is `en-GB` and twenty-four
   * hours. Without it English leaves the clock to the machine, which knows
   * whether its person reads `14:05` or `2:05 PM`; every other language
   * writes its own locale's hours either way.
   */
  page?: boolean
}

export type NumberOptions = { min?: number; max?: number; grouping?: boolean }

type Fields = { y: number; M: number; d: number; wd: number; H: number; m: number }

/* A formatter costs; a screen writing seven hundred days asks for the same few again and again. */
const KEPT = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat | Intl.ListFormat | Intl.RelativeTimeFormat>()
function kept<T extends Intl.DateTimeFormat | Intl.NumberFormat | Intl.ListFormat | Intl.RelativeTimeFormat>(
  kind: string,
  locale: string | undefined,
  options: object,
  make: () => T,
): T {
  const key = `${kind}|${locale ?? ''}|${JSON.stringify(options)}`
  let f = KEPT.get(key) as T | undefined
  if (!f) {
    f = make()
    KEPT.set(key, f)
  }
  return f
}
/* A moment that is no moment reads as `toLocaleDateString` writes it, rather
   than throwing as `Intl.DateTimeFormat` does: a screen half-way through a
   drag can ask for one, and the call it replaced said so and went on. */
const INVALID = 'Invalid Date'
const invalid = (at: Date | number) => Number.isNaN(+at)

const dates = (locale: string | undefined, o: Intl.DateTimeFormatOptions) => kept('d', locale, o, () => new Intl.DateTimeFormat(locale, o))
const numbers = (locale: string | undefined, o: Intl.NumberFormatOptions) => kept('n', locale, o, () => new Intl.NumberFormat(locale, o))

/* The day, the month, the hour of a moment — on this machine's clock, or in a zone, read through
   English, which every browser carries — for a table to spell. */
function fieldsOf(at: Date | number, zone?: string): Fields {
  const d = typeof at === 'number' ? new Date(at) : at
  if (!zone) return { y: d.getFullYear(), M: d.getMonth() + 1, d: d.getDate(), wd: d.getDay(), H: d.getHours(), m: d.getMinutes() }
  const parts = dates('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(d)
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const y = n('year')
  const M = n('month')
  const day = n('day')
  return { y, M, d: day, wd: new Date(Date.UTC(y, M - 1, day)).getUTCDay(), H: n('hour') % 24, m: n('minute') }
}

const pad = (n: number) => String(n).padStart(2, '0')

/* A CLDR pattern with a moment's fields in it. */
function spell(pattern: string, f: Fields, t: Spelled): string {
  return pattern.replace(/'([^']*)'|([A-Za-z])\2*/g, (whole, quoted: string | undefined) => {
    if (quoted !== undefined) return quoted === '' ? "'" : quoted
    switch (whole) {
      case 'd':
        return String(f.d)
      case 'dd':
        return pad(f.d)
      case 'M':
        return String(f.M)
      case 'MM':
        return pad(f.M)
      case 'MMM':
      case 'LLL':
        return t.months.short[f.M - 1]!
      case 'MMMM':
        return t.months.wide[f.M - 1]!
      case 'LLLL':
        return t.months.alone[f.M - 1]!
      case 'y':
        return String(f.y)
      case 'E':
      case 'EE':
      case 'EEE':
      case 'ccc':
        return t.weekdays.short[f.wd]!
      case 'EEEE':
      case 'cccc':
        return t.weekdays.wide[f.wd]!
      case 'EEEEE':
      case 'ccccc':
        return t.weekdays.narrow[f.wd]!
      case 'H':
        return String(f.H)
      case 'HH':
        return pad(f.H)
      case 'mm':
        return pad(f.m)
      default:
        throw new Error(`No field ${whole} in a spelled pattern`)
    }
  })
}

/*
 * A number as the table writes it: formatted in American English, which
 * every browser has, and its parts spelled again — the decimal mark, the
 * grouping, a compact number's word, the currency's place.
 */
function respell(parts: Intl.NumberFormatPart[], t: Spelled['numbers'], grouping: boolean): string {
  const digits = parts.filter((p) => p.type === 'integer').reduce((n, p) => n + p.value.length, 0)
  const grouped = grouping && digits >= 3 + t.minimumGrouping
  let compact: string | null = null
  let currency: string | null = null
  let said = ''
  for (const p of parts) {
    if (p.type === 'group') said += grouped ? t.group : ''
    else if (p.type === 'decimal') said += t.decimal
    else if (p.type === 'compact') compact = p.value
    else if (p.type === 'currency') currency = p.value
    else if (p.type === 'literal') continue
    else said += p.value
  }
  if (compact) {
    const word = { K: t.compact.thousand, M: t.compact.million, B: t.compact.billion, T: t.compact.trillion }[compact]
    if (word) said = word.replace('{0}', said)
  }
  return currency ? t.currency.replace('{0}', said).replace('¤', currency) : said
}

/* Names joined by a table's patterns, as CLDR joins a list: the middle ones by `middle`, the last two by `last`. */
function joined(names: readonly string[], last: string, middle: string): string {
  if (names.length < 2) return names.join('')
  let said = last.replace('{0}', names[names.length - 2]!).replace('{1}', names[names.length - 1]!)
  for (let i = names.length - 3; i >= 0; i--) said = middle.replace('{0}', names[i]!).replace('{1}', said)
  return said
}

type Supported = { supportedLocalesOf(locales: string[]): string[] }

export function grammarOf(tongue: Tongue, table?: Spelled) {
  const LOCALE = LOCALES[tongue]
  /* Whether the browser lacks this locale for one kind of `Intl`, and the table should speak instead. */
  const lacks = (api: Supported): boolean => {
    if (!table) return false
    try {
      return api.supportedLocalesOf([LOCALE]).length === 0
    } catch {
      return false
    }
  }
  const spelled = {
    dates: lacks(Intl.DateTimeFormat) ? table : undefined,
    numbers: lacks(Intl.NumberFormat) ? table : undefined,
    lists: lacks(Intl.ListFormat) ? table : undefined,
    relative: lacks(Intl.RelativeTimeFormat) ? table : undefined,
  }
  /* English's clock is the machine's (`TimeOptions.page`); every other language's its own locale's. */
  const CLOCK = tongue === 'en' ? undefined : LOCALE
  /* American English for money and short numbers, not the British the dates use: `en-GB` writes
     `1.2m` and `US$4.80`, which no usage page does. Every other language in its own locale. */
  const MONEY = tongue === 'en' ? 'en-US' : LOCALE
  const rules = new Intl.PluralRules(LOCALE)
  const form = <T>(n: number, forms: Forms<T>): T => forms[rules.select(n)] ?? forms.other

  const number = (n: number, o: NumberOptions = {}): string => {
    const options: Intl.NumberFormatOptions = {
      ...(o.min !== undefined ? { minimumFractionDigits: o.min } : {}),
      ...(o.max !== undefined ? { maximumFractionDigits: o.max } : {}),
      ...(o.grouping === false ? { useGrouping: false } : {}),
    }
    const t = spelled.numbers
    if (t) return respell(numbers('en-US', options).formatToParts(n), t.numbers, o.grouping !== false)
    return numbers(LOCALE, options).format(n)
  }
  const count = (n: number): string => number(n)

  const listed = (names: readonly string[], type: 'conjunction' | 'disjunction' | 'unit'): string => {
    const t = spelled.lists
    if (t) {
      const last = type === 'conjunction' ? t.lists.and : type === 'disjunction' ? t.lists.or : t.lists.units
      return joined(names, last, type === 'unit' ? t.lists.units : t.lists.middle)
    }
    const o: Intl.ListFormatOptions = type === 'unit' ? { type, style: 'narrow' } : { type }
    return kept('l', LOCALE, o, () => new Intl.ListFormat(LOCALE, o)).format(names)
  }

  const unit = (n: number, which: 'hour' | 'minute'): string => {
    const t = spelled.numbers
    if (t) return form(n, t.units[which]).replace('{0}', count(n))
    return numbers(LOCALE, { style: 'unit', unit: which, unitDisplay: 'short' }).format(n)
  }

  /* A date in the locale, by its `Intl` options, or the table's pattern for the same skeleton. */
  const date = (at: Date | number, o: Intl.DateTimeFormatOptions, skeleton: keyof Spelled['dates'] | null, zone?: string): string => {
    if (invalid(at)) return INVALID
    const t = spelled.dates
    if (t && skeleton) return spell(t.dates[skeleton], fieldsOf(at, zone), t)
    return dates(LOCALE, zone ? { ...o, timeZone: zone } : o).format(at)
  }

  const time = (at: Date | number, o: TimeOptions = {}): string => {
    if (invalid(at)) return INVALID
    const hour = o.hour ?? 'numeric'
    const locale = o.page ? LOCALE : CLOCK
    const t = spelled.dates
    if (t && locale === LOCALE) return spell(hour === '2-digit' ? t.time.HHmm : t.time.Hm, fieldsOf(at, o.zone), t)
    const f = dates(locale, { hour, minute: '2-digit', ...(o.zone ? { timeZone: o.zone } : {}) })
    if (!o.bare) return f.format(at)
    return f
      .formatToParts(at)
      .filter((p) => p.type === 'hour' || p.type === 'minute' || /^[.:]$/.test(p.value))
      .map((p) => p.value)
      .join('')
  }

  const dayTimeOptions = (hour: 'numeric' | '2-digit'): Intl.DateTimeFormatOptions => ({
    day: 'numeric',
    month: 'short',
    hour,
    minute: '2-digit',
  })

  return {
    LOCALE,
    /**
     * Whether a count takes the singular: English one only; French and
     * Portuguese nothing and one; Chinese, Korean and Indonesian never.
     */
    one: (n: number): boolean => rules.select(n) === 'one',
    /**
     * The form a count takes, for a language with more than two:
     * `plural(n, { one: 'задача', few: 'задачи', many: 'задач', other: 'задачи' })`.
     * A category the language has and the forms leave out reads `other`.
     */
    plural: <T>(n: number, forms: Forms<T>): T => form(n, forms),
    /** A number as the reader writes it: 1,204 · 1 204 · 1.204. */
    count,
    /** A number with its decimals bounded, or written without grouping: `2,6`, `1.5`. */
    number,
    /** Tokens as a usage page writes them: `1.2M`, `850K`, `940`. */
    compact: (n: number): string => {
      const o: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 }
      const t = spelled.numbers
      if (t) return respell(numbers('en-US', o).formatToParts(n), t.numbers, true)
      return numbers(MONEY, o).format(n)
    },
    /** Dollars to the cent: `$4.80`, `4,80 $`. */
    dollars: (usd: number): string => {
      const o: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' }
      const t = spelled.numbers
      if (t) return respell(numbers('en-US', o).formatToParts(usd), t.numbers, true)
      return numbers(MONEY, o).format(usd)
    },
    /** `A, B or C` in the language's own words and commas. */
    orList: (names: readonly string[]): string => listed(names, 'disjunction'),
    /** `A, B and C`. */
    andList: (names: readonly string[]): string => listed(names, 'conjunction'),
    /** `1 h 30 min`, `45 min`, `2 h` — the locale's short units, as a duration is written there. */
    duration: (minutes: number): string => {
      const h = Math.floor(minutes / 60)
      const m = minutes % 60
      if (!h) return unit(m, 'minute')
      return m ? listed([unit(h, 'hour'), unit(m, 'minute')], 'unit') : unit(h, 'hour')
    },
    /**
     * A day and its short month as the locale writes them — `19 Dec`,
     * `19 déc.`, `12월 19일` — and the year when asked for. `Intl`'s own:
     * the product's hand-written `dayMonth` in `data/words.ts` is this for
     * every language after the first three.
     */
    shortDay: (at: Date | number, o: DayOptions = {}): string =>
      date(at, { day: 'numeric', month: 'short', ...(o.year ? { year: 'numeric' } : {}) }, o.year ? 'yMMMd' : 'MMMd', o.zone),
    /** A day and its month in full: `19 December`, `դեկտեմբերի 19`, and the year when asked for. */
    longDay: (at: Date | number, o: DayOptions = {}): string =>
      date(at, { day: 'numeric', month: 'long', ...(o.year ? { year: 'numeric' } : {}) }, o.year ? 'yMMMMd' : 'MMMMd', o.zone),
    /** A day as a heading says it, with its weekday: `Saturday 19 December`, `samedi 19 décembre`. */
    fullDay: (at: Date | number, o: DayOptions = {}): string =>
      date(
        at,
        { weekday: 'long', day: 'numeric', month: 'long', ...(o.year ? { year: 'numeric' } : {}) },
        o.year ? 'yMMMMEEEEd' : 'MMMMEEEEd',
        o.zone,
      ),
    /** A day's month as numbers, `19/12`, `12. 19.`, `12/19` — the order the locale writes them in. */
    numericDay: (at: Date | number): string => date(at, { day: 'numeric', month: 'numeric' }, 'Md'),
    /** Whether the locale writes the day before the month in numbers. */
    dayFirst: spelled.dates
      ? spelled.dates.dates.Md.trimStart().startsWith('d')
      : dates(LOCALE, { day: 'numeric', month: 'numeric' }).formatToParts(new Date(2026, 11, 19))[0]?.type === 'day',
    /** A weekday's name: `Saturday`, `Sat`, `S`. */
    weekday: (at: Date | number, width: 'long' | 'short' | 'narrow' = 'short', o: { zone?: string } = {}): string => {
      if (invalid(at)) return INVALID
      const t = spelled.dates
      if (t) return t.weekdays[width === 'long' ? 'wide' : width][fieldsOf(at, o.zone).wd]!
      return dates(LOCALE, { weekday: width, ...(o.zone ? { timeZone: o.zone } : {}) }).format(at)
    },
    /** A month's name alone, as a heading says it — `December`, `déc.` — and its year when asked for. */
    monthName: (at: Date | number, width: 'long' | 'short' = 'long', o: DayOptions = {}): string => {
      if (invalid(at)) return INVALID
      const t = spelled.dates
      if (t) {
        const f = fieldsOf(at, o.zone)
        if (o.year) return spell(width === 'long' ? t.dates.yMMMM : t.dates.yMMM, f, t)
        return (width === 'long' ? t.months.alone : t.months.short)[f.M - 1]!
      }
      return dates(LOCALE, { month: width, ...(o.year ? { year: 'numeric' } : {}), ...(o.zone ? { timeZone: o.zone } : {}) }).format(at)
    },
    /** The time of day: `13:03`, `1:03 PM`, `오후 1:03` — `TimeOptions`. */
    time,
    /** A day and the time on it: `19 Dec, 13:03`. Always the page's locale. */
    dayTime: (at: Date | number, o: { hour?: 'numeric' | '2-digit' } = {}): string => {
      if (invalid(at)) return INVALID
      const hour = o.hour ?? 'numeric'
      const t = spelled.dates
      if (t) {
        const f = fieldsOf(at)
        return t.dates.dateTime
          .replace('{1}', spell(t.dates.MMMd, f, t))
          .replace('{0}', spell(hour === '2-digit' ? t.time.HHmm : t.time.Hm, f, t))
      }
      return dates(LOCALE, dayTimeOptions(hour)).format(at)
    },
    /** From one moment to another, each a day and a time, the day said once when it is the same: `19 Dec, 09:04–15:05`. */
    dayTimeRange: (from: Date | number, to: Date | number): string => {
      const t = spelled.dates
      if (!t) return dates(LOCALE, dayTimeOptions('2-digit')).formatRange(from, to)
      const a = fieldsOf(from)
      const b = fieldsOf(to)
      /* Across a new year both sides say theirs, as ICU writes a range. */
      const day = a.y !== b.y ? t.dates.yMMMd : t.dates.MMMd
      const at = (f: Fields) => t.dates.dateTime.replace('{1}', spell(day, f, t)).replace('{0}', spell(t.time.HHmm, f, t))
      if (a.y !== b.y || a.M !== b.M || a.d !== b.d) return t.time.apart.replace('{0}', at(a)).replace('{1}', at(b))
      if (a.H === b.H && a.m === b.m) return at(a)
      return t.dates.dateTime
        .replace('{1}', spell(t.dates.MMMd, a, t))
        .replace('{0}', t.time.sameDay.replace('{0}', spell(t.time.Hm, a, t)).replace('{1}', spell(t.time.Hm, b, t)))
    },
    /**
     * How long ago, or until: `5 minutes ago`, `yesterday`, `this minute` —
     * `Intl.RelativeTimeFormat` with `numeric: 'auto'`, a negative value
     * for the past.
     */
    relative: (value: number, unit: RelativeUnit): string => {
      const t = spelled.relative
      if (!t)
        return kept('r', LOCALE, { numeric: 'auto' }, () => new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })).format(value, unit)
      const r = t.relative[unit]
      /* -0 is 0 here, as it is to `Intl`: "this minute". */
      const said = r.said[value]
      if (said !== undefined) return said
      const n = Math.abs(value)
      return form(n, value < 0 ? r.past : r.future).replace('{0}', count(n))
    },
  }
}

export type Grammar = ReturnType<typeof grammarOf>

/**
 * Whether the page is Compound's desktop app on Linux, as its bridge says:
 * there the app's words say this computer where the Mac's say this Mac.
 * Read once, as the words are; the
 * bridge is in the window before the page's first script runs.
 */
export const onLinuxApp = (): boolean =>
  typeof window !== 'undefined' && (window as Window & { tuffDesktop?: { platform?: unknown } }).tuffDesktop?.platform === 'linux'
