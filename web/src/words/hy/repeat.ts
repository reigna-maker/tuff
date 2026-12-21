import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Կրկնել',
  never: 'Չի կրկնվում',
  repeatOf: (what: string) => `Կրկնություն՝ ${what}`,
  every: (_unit: Repeat['every']) => 'Յուրաքանչյուր',
  fewer: 'Պակաս',
  more: 'Ավելի',
  days: 'Օր',
  weeks: 'Շաբաթ',
  months: 'Ամիս',
  years: 'Տարի',
  onDay: (d: number) => `Ամսի ${d}-ին`,
  lastDay: 'Վերջին օրը',
  onDate: (date: string) => `${date}`,
  fromDone: 'Հաշվել կատարելու պահից',
  onItsDate: 'Ստեղծել իր օրը',
  onItsDateSaid: 'Հաջորդը կստեղծվի իր օրը, նույնիսկ եթե այս մեկը կատարված չէ',
  /* As Google Calendar says it in Armenian: *Ամեն ուրբաթ*, *2 շաբաթը մեկ՝
     երկուշաբթի օրը*. A noun after a number stays singular. *Շաբաթ* is both
     a week and Saturday, so Saturday is *շաբաթ օր*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: 'օր', week: 'շաբաթ', month: 'ամիս', year: 'տարի' }[rule.every]
      return `Կատարելուց ${n} ${unit} հետո`
    }
    if (rule.every === 'day') return n === 1 ? 'Ամեն օր' : `${n} օրը մեկ`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Աշխատանքային օրերին'
      if (n === 1 && days.length === 7) return 'Ամեն օր'
      if (n === 1 && days.length === 1) return days[0] === 6 ? 'Ամեն շաբաթ օր' : `Ամեն ${on.weekdayLong(days[0]!)}`
      const lead = n === 1 ? 'Ամեն շաբաթ' : `${n} շաբաթը մեկ`
      if (days.length === 1) return `${lead}՝ ${on.weekdayLong(days[0]!)} օրը`
      return `${lead}՝ ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      if (n === 1) return day === -1 ? 'Ամեն ամսի վերջին օրը' : `Ամեն ամսի ${day}-ին`
      return day === -1 ? `${n} ամիսը մեկ՝ ամսի վերջին օրը` : `${n} ամիսը մեկ՝ ամսի ${day}-ին`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Ամեն տարի' : `${n} տարին մեկ`}՝ ${date}`
  },
}
