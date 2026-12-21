import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'
import { plural } from './grammar.js'

/* The weekday as Google Calendar says it in Ukrainian: *Щоп’ятниці*, *Кожні
   2 тижні в п’ятницю*. The locale hands the nominative (*пʼятниця*), and
   neither form is built from it, so both are here by ISO number, Monday first. */
const EVERY = ['', 'Щопонеділка', 'Щовівторка', 'Щосереди', 'Щочетверга', 'Щоп’ятниці', 'Щосуботи', 'Щонеділі']
const ON = ['', 'понеділок', 'вівторок', 'середу', 'четвер', 'п’ятницю', 'суботу', 'неділю']
/* "в" after a vowel, "у" after a consonant. */
const at = (lead: string, w: number) => `${lead} ${/[аеєиіїоуюя]$/i.test(lead) ? 'в' : 'у'} ${ON[w]}`

/* "Кожен 21 день", "Кожні 2 дні", "Кожні 5 днів". */
const every = (n: number, forms: { one: string; few: string; many: string }) =>
  plural(n, {
    one: `Кожен ${n} ${forms.one}`,
    few: `Кожні ${n} ${forms.few}`,
    many: `Кожні ${n} ${forms.many}`,
    other: `Кожні ${n} ${forms.few}`,
  })
const DAYS = { one: 'день', few: 'дні', many: 'днів' }
const WEEKS = { one: 'тиждень', few: 'тижні', many: 'тижнів' }
const MONTHS = { one: 'місяць', few: 'місяці', many: 'місяців' }
const YEARS = { one: 'рік', few: 'роки', many: 'років' }

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Повторювати',
  never: 'Не повторюється',
  repeatOf: (what: string) => `Повторення: ${what}`,
  every: (_unit: Repeat['every']) => 'Кожні',
  fewer: 'Менше',
  more: 'Більше',
  days: 'Дні',
  weeks: 'Тижні',
  months: 'Місяці',
  years: 'Роки',
  onDay: (d: number) => `${d}-го числа`,
  lastDay: 'Останній день',
  onDate: (date: string) => date,
  fromDone: 'Рахувати від виконання',
  onItsDate: 'Створювати у свій день',
  onItsDateSaid: 'Наступна з’явиться у свій день, навіть якщо ця не виконана',
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    const single = n <= 1
    if (rule.from === 'done') {
      const once = { day: 'день', week: 'тиждень', month: 'місяць', year: 'рік' }[rule.every]
      const forms = { day: DAYS, week: WEEKS, month: MONTHS, year: YEARS }[rule.every]
      const span = single ? once : `${n} ${plural(n, { one: forms.one, few: forms.few, many: forms.many, other: forms.few })}`
      return `Через ${span} після виконання`
    }
    if (rule.every === 'day') return single ? 'Щодня' : every(n, DAYS)
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (single && on.workweek(days)) return 'У робочі дні'
      if (single && days.length === 7) return 'Щодня'
      if (single && days.length === 1) return EVERY[days[0]!]!
      const lead = single ? 'Щотижня' : every(n, WEEKS)
      if (days.length === 1) return at(lead, days[0]!)
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = single ? 'Щомісяця' : every(n, MONTHS)
      return day === -1 ? `${lead} в останній день` : `${lead} ${day}-го числа`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${single ? 'Щороку' : every(n, YEARS)}, ${date}`
  },
}
