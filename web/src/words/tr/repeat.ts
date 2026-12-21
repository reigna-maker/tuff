import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Tekrarla',
  never: 'Tekrarlanmaz',
  repeatOf: (what: string) => `${what} için tekrar`,
  every: (_unit: Repeat['every']) => 'Her',
  fewer: 'Daha az',
  more: 'Daha fazla',
  days: 'Gün',
  weeks: 'Hafta',
  months: 'Ay',
  years: 'Yıl',
  onDay: (d: number) => `${d}. gün`,
  lastDay: 'Son gün',
  onDate: (date: string) => `${date} tarihinde`,
  fromDone: 'Tamamlandığı andan itibaren say',
  onItsDate: 'Tarihinde oluştur',
  onItsDateSaid: 'Bu tamamlanmasa da sonraki kendi tarihinde oluşturulur',
  /* As Google Calendar says it in Turkish: *Her gün*, *Hafta içi her gün*,
     *Her Cuma*, *2 haftada bir Pazartesi*. A count takes no plural, and
     the suffix is on the fixed word after the number (*2 günde bir*). */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: 'gün', week: 'hafta', month: 'ay', year: 'yıl' }[rule.every]
      return `Tamamlandıktan ${n} ${unit} sonra`
    }
    if (rule.every === 'day') return n === 1 ? 'Her gün' : `${n} günde bir`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Hafta içi her gün'
      if (n === 1 && days.length === 7) return 'Her gün'
      if (n === 1 && days.length === 1) return `Her ${on.weekdayLong(days[0]!)}`
      const lead = n === 1 ? 'Her hafta' : `${n} haftada bir`
      if (days.length === 1) return `${lead} ${on.weekdayLong(days[0]!)}`
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      /* Her ayın 15. günü; with an interval, 3 ayda bir, ayın 15. günü —
         a native speaker's reading (issue #21 on the public repository). */
      const lead = n === 1 ? 'Her ayın' : `${n} ayda bir, ayın`
      return day === -1 ? `${lead} son günü` : `${lead} ${day}. günü`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Her yıl' : `${n} yılda bir`} ${date}`
  },
}
