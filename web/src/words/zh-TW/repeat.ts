import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: '重複',
  never: '不重複',
  repeatOf: (what: string) => `${what} 的重複設定`,
  every: (_unit: Repeat['every']) => '每',
  fewer: '減少',
  more: '增加',
  days: '天',
  weeks: '週',
  months: '個月',
  years: '年',
  onDay: (d: number) => `${d} 日`,
  lastDay: '最後一天',
  onDate: (date: string) => date,
  fromDone: '從完成時開始計算',
  onItsDate: '到日期時建立',
  onItsDateSaid: '即使這一項未完成，下一項也會在其日期建立',
  /* As Google Calendar says it in Taiwan: *每週五*, *每 2 週的週一*, *每月最後一天*.
     The short weekday in zh-TW is *週五*, so one day a week reads *每週五*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: '天', week: '週', month: '個月', year: '年' }[rule.every]
      return `完成後 ${n} ${unit}`
    }
    if (rule.every === 'day') return n === 1 ? '每天' : `每 ${n} 天`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return '每個工作日'
      if (n === 1 && days.length === 7) return '每天'
      if (n === 1 && days.length === 1) return `每${on.weekdayShort(days[0]!)}`
      const lead = n === 1 ? '每週' : `每 ${n} 週`
      return `${lead}的${days.map(on.weekdayShort).join('、')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? '每月' : `每 ${n} 個月的`
      return day === -1 ? `${lead}最後一天` : `${lead} ${day} 日`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? '每年' : `每 ${n} 年的`} ${date}`
  },
}
