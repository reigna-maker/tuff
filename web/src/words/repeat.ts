import type { Repeat } from '@tracker/shared-schema'
import { dayMonth, say, weekday } from '../data/words.js'

/**
 * How a task repeats, said. On the card, the row's
 * label, the task's screen and the picker: "Every Friday", "Tous les
 * vendredis". Short and plain, the way Google Calendar and Todoist say it.
 */
export const REPEAT = say('repeat', 'REPEAT', {
  repeat: 'Repeat',
  never: 'Doesn’t repeat',
  repeatOf: (what: string) => `Repeat for ${what}`,
  /* The stepper's lead: "Every 2 weeks", "Toutes les 2 semaines". */
  every: (_unit: Repeat['every']) => 'Every',
  fewer: 'Fewer',
  more: 'More',
  days: 'Days',
  weeks: 'Weeks',
  months: 'Months',
  years: 'Years',
  onDay: (d: number) => `On the ${ordinal(d)}`,
  lastDay: 'Last day',
  onDate: (date: string) => `On ${date}`,
  fromDone: 'Count from when it’s done',
  /* Whether the next one opens on its date, done or not — the switch,
     and what it does, in its title. */
  onItsDate: 'Open on its date',
  onItsDateSaid: 'The next one opens on its date, even if this one isn’t done',
  /* The rule in words: "Every Friday", "Every month on the last day",
     "3 days after it's done". Each language builds its own sentence, from
     the weekdays and dates `repeatSaid` hands it in its locale. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: ['A day', 'days'], week: ['A week', 'weeks'], month: ['A month', 'months'], year: ['A year', 'years'] }[
        rule.every
      ]
      return `${n === 1 ? unit[0] : `${n} ${unit[1]}`} after it’s done`
    }
    if (rule.every === 'day') return n === 1 ? 'Every day' : `Every ${n} days`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Every weekday'
      if (n === 1 && days.length === 7) return 'Every day'
      if (n === 1 && days.length === 1) return `Every ${on.weekdayLong(days[0]!)}`
      const lead = n === 1 ? 'Every week' : `Every ${n} weeks`
      if (days.length === 1) return `${lead} on ${on.weekdayLong(days[0]!)}`
      return `${lead} on ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? 'Every month' : `Every ${n} months`
      return day === -1 ? `${lead} on the last day` : `${lead} on the ${ordinal(day)}`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Every year' : `Every ${n} years`} on ${date}`
  },
})

/** What a language's `REPEAT.said` is handed: the rule's weekdays and dates, in its own locale. */
export type RuleWords = {
  /** The rule's weekdays, ISO numbered, Monday first. */
  weekdays: (rule: Repeat) => number[]
  /** Whether they are Monday to Friday. */
  workweek: (days: number[]) => boolean
  weekdayLong: (w: number) => string
  weekdayShort: (w: number) => string
  monthDay: (month: number, day: number) => string
}

/** 1st, 2nd, 3rd, 4th … 11th, 12th, 13th, 21st. */
export function ordinal(n: number): string {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

/* 1 January 2024 was a Monday: ISO weekday `w` is the (w-1)th day after it. */
const onWeekday = (w: number) => new Date(2024, 0, w, 12)
/** `Friday`, `vendredi`. */
export const weekdayLong = (w: number) => weekday(onWeekday(w), 'long')
/** `Fri`, `ven.`. */
export const weekdayShort = (w: number) => weekday(onWeekday(w), 'short')
/** `F`, `V` — the picker's seven chips. */
export const weekdayNarrow = (w: number) => weekday(onWeekday(w), 'narrow')

/** `14 Nov`, `14 nov.` — a month and a day, in no year. */
export const monthDay = (month: number, day: number) => dayMonth(new Date(2024, month - 1, day === -1 ? 28 : day, 12))

const WEEKDAYS = [1, 2, 3, 4, 5]
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i])

const RULE_WORDS: RuleWords = {
  weekdays: (rule) => [...(rule.weekdays ?? [])].sort((a, b) => a - b),
  workweek: (days) => same(days, WEEKDAYS),
  weekdayLong,
  weekdayShort,
  monthDay,
}

/** The rule in words, in the page's language — `REPEAT.said`. */
export const repeatSaid = (rule: Repeat): string => REPEAT.said(rule, RULE_WORDS)
