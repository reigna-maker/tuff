import type * as en from '../stats.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

/* A count stands after a colon wherever the word before it would have to
   agree with it: „Otwarte: 3”. */
export const STATS: Words<typeof en.STATS> = {
  stats: 'Statystyki',
  open: 'Otwarte',
  overdue: 'Zaległe',
  finishedFourWeeks: 'Ukończone (4 tygodnie)',
  nOpen: (n: number) => `Otwarte: ${count(n)}`,
  nOverdue: (n: number) => `Zaległe: ${count(n)}`,
  nFinishedFourWeeks: (n: number) => ` · ukończone (4 tyg.): ${count(n)}`,
  finishedByWeek: 'Ukończone według tygodni',
  inTwelveWeeks: (n: number) => `${count(n)} w ciągu 12 tygodni`,
  thisWeek: 'ten tydzień',
  chart: (title: string, said: string) => `${title}: ${said}`,
  hoursThirtyDays: 'Godziny z 30 dni',
  aTask: 'Zadanie',
  notOnATask: 'Bez zadania',
  activity: 'Aktywność',
  activeDays: (n: number) =>
    `${count(n)} ${plural(n, { one: 'aktywny dzień', few: 'aktywne dni', many: 'aktywnych dni', other: 'aktywnego dnia' })}`,
  actions: (n: number) => `${count(n)} ${plural(n, { one: 'działanie', few: 'działania', many: 'działań', other: 'działania' })}`,
  activityOver: (weeks: number, days: string, actions: string) =>
    `Aktywność w ciągu ${count(weeks)} ${plural(weeks, { one: 'tygodnia', few: 'tygodni', many: 'tygodni', other: 'tygodnia' })}: ${days}, ${actions}`,
  less: 'Mniej',
  more: 'Więcej',
}
