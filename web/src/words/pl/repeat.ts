import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'
import { plural } from './grammar.js'

/* A weekday after każdy and w, by ISO number, Monday first: the locale
   gives the nominative, and these take the accusative. */
const EVERY_DAY = [
  '',
  'W każdy poniedziałek',
  'W każdy wtorek',
  'W każdą środę',
  'W każdy czwartek',
  'W każdy piątek',
  'W każdą sobotę',
  'W każdą niedzielę',
]
const ON_DAY = ['', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę', 'w niedzielę']

type Unit = { one: string; few: string; many: string; other: string }

const UNITS: Record<Repeat['every'], Unit> = {
  day: { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' },
  week: { one: 'tydzień', few: 'tygodnie', many: 'tygodni', other: 'tygodnia' },
  month: { one: 'miesiąc', few: 'miesiące', many: 'miesięcy', other: 'miesiąca' },
  year: { one: 'rok', few: 'lata', many: 'lat', other: 'roku' },
}

/** «Co 2 dni», «Co 3 tygodnie», «Co 5 miesięcy», «Co 2 lata». */
const everyN = (n: number, every: Repeat['every']) => `Co ${n} ${plural(n, UNITS[every])}`

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Powtarzaj',
  never: 'Nie powtarza się',
  repeatOf: (what: string) => `Powtarzanie: ${what}`,
  /* The stepper's lead, before a number and a unit in the nominative:
     «Odstęp [2] [Tygodnie]» reads whatever the number. */
  every: (_unit: Repeat['every']) => 'Odstęp',
  fewer: 'Mniej',
  more: 'Więcej',
  days: 'Dni',
  weeks: 'Tygodnie',
  months: 'Miesiące',
  years: 'Lata',
  onDay: (d: number) => `${d}. dnia`,
  lastDay: 'Ostatni dzień',
  onDate: (date: string) => date,
  fromDone: 'Licz od ukończenia',
  onItsDate: 'Twórz w wyznaczonym dniu',
  onItsDateSaid: 'Następne pojawi się w swoim dniu, nawet jeśli to nie jest ukończone',
  /* As Google Calendar says it in Polish: *W każdy piątek*, *Co 2 tygodnie w poniedziałek*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    /* Every one, or every n: a rule, not a count. */
    const each = n === 1
    if (rule.from === 'done') {
      const once = { day: 'Dzień', week: 'Tydzień', month: 'Miesiąc', year: 'Rok' }[rule.every]
      return `${each ? once : `${n} ${plural(n, UNITS[rule.every])}`} po ukończeniu`
    }
    if (rule.every === 'day') return each ? 'Codziennie' : everyN(n, 'day')
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (each && on.workweek(days)) return 'W dni robocze'
      if (each && days.length === 7) return 'Codziennie'
      if (each && days.length === 1) return EVERY_DAY[days[0]!] ?? 'Co tydzień'
      const lead = each ? 'Co tydzień' : everyN(n, 'week')
      if (days.length === 1) return `${lead} ${ON_DAY[days[0]!] ?? ''}`.trim()
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = each ? 'Co miesiąc' : everyN(n, 'month')
      return day === -1 ? `${lead}, ostatniego dnia` : `${lead}, ${day}. dnia`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${each ? 'Co roku' : everyN(n, 'year')}, ${date}`
  },
}
