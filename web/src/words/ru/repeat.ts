import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'
import { plural } from './grammar.js'

/* A weekday after каждый and в, by ISO number, Monday first: the locale
   gives the nominative, and these take the accusative. */
const EVERY_DAY = [
  '',
  'Каждый понедельник',
  'Каждый вторник',
  'Каждую среду',
  'Каждый четверг',
  'Каждую пятницу',
  'Каждую субботу',
  'Каждое воскресенье',
]
const ON_DAY = ['', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу', 'в воскресенье']

type Unit = { one: string; few: string; many: string }

/** «Каждый 21 день», «Каждые 2 дня», «Каждые 5 дней». */
const everyN = (n: number, u: Unit) =>
  plural(n, { one: `Каждый ${n} ${u.one}`, few: `Каждые ${n} ${u.few}`, many: `Каждые ${n} ${u.many}`, other: `Каждые ${n} ${u.few}` })

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Повторять',
  never: 'Не повторяется',
  repeatOf: (what: string) => `Повтор: ${what}`,
  /* The stepper's lead, before a number and a unit in the nominative:
     «Интервал [2] [Недели]» reads whatever the number. */
  every: (_unit: Repeat['every']) => 'Интервал',
  fewer: 'Меньше',
  more: 'Больше',
  days: 'Дни',
  weeks: 'Недели',
  months: 'Месяцы',
  years: 'Годы',
  onDay: (d: number) => `${d}-го числа`,
  lastDay: 'Последний день',
  onDate: (date: string) => date,
  fromDone: 'Считать от выполнения',
  onItsDate: 'Создавать в свой день',
  onItsDateSaid: 'Следующая появится в свой день, даже если эта не выполнена',
  /* As Google Calendar says it in Russian: *Каждую пятницу*, *Каждые 2 недели в понедельник*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    /* Every one, or every n: a rule, not a count. */
    const each = n === 1
    if (rule.from === 'done') {
      const unit = {
        day: { one: 'день', few: 'дня', many: 'дней', other: 'дня' },
        week: { one: 'неделю', few: 'недели', many: 'недель', other: 'недели' },
        month: { one: 'месяц', few: 'месяца', many: 'месяцев', other: 'месяца' },
        year: { one: 'год', few: 'года', many: 'лет', other: 'года' },
      }[rule.every]
      return `Через ${each ? unit.one : `${n} ${plural(n, unit)}`} после выполнения`
    }
    if (rule.every === 'day') return each ? 'Каждый день' : everyN(n, { one: 'день', few: 'дня', many: 'дней' })
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (each && on.workweek(days)) return 'По будням'
      if (each && days.length === 7) return 'Каждый день'
      if (each && days.length === 1) return EVERY_DAY[days[0]!] ?? 'Каждую неделю'
      const lead = each
        ? 'Каждую неделю'
        : plural(n, { one: `Каждую ${n} неделю`, few: `Каждые ${n} недели`, many: `Каждые ${n} недель`, other: `Каждые ${n} недели` })
      if (days.length === 1) return `${lead} ${ON_DAY[days[0]!] ?? ''}`.trim()
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = each ? 'Каждый месяц' : everyN(n, { one: 'месяц', few: 'месяца', many: 'месяцев' })
      return day === -1 ? `${lead} в последний день` : `${lead}, ${day}-го числа`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${each ? 'Каждый год' : everyN(n, { one: 'год', few: 'года', many: 'лет' })}, ${date}`
  },
}
