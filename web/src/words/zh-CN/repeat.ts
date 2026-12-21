import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: '重复',
  never: '不重复',
  repeatOf: (what: string) => `${what} 的重复`,
  every: (_unit: Repeat['every']) => '每',
  fewer: '减少',
  more: '增加',
  days: '天',
  weeks: '周',
  months: '个月',
  years: '年',
  onDay: (d: number) => `${d} 日`,
  lastDay: '最后一天',
  onDate: (date: string) => date,
  fromDone: '从完成时开始计算',
  onItsDate: '到日期时创建',
  onItsDateSaid: '即使这一项未完成，下一项也会在其日期创建',
  /* As Google Calendar says it in Chinese: *每周五*, *每 2 周的周一*, *每月最后一天*.
     The short weekday is *周五*, so one day a week reads *每周五*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: '天', week: '周', month: '个月', year: '年' }[rule.every]
      return `完成后 ${n} ${unit}`
    }
    if (rule.every === 'day') return n === 1 ? '每天' : `每 ${n} 天`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return '每个工作日'
      if (n === 1 && days.length === 7) return '每天'
      if (n === 1 && days.length === 1) return `每${on.weekdayShort(days[0]!)}`
      const lead = n === 1 ? '每周' : `每 ${n} 周`
      return `${lead}的${days.map(on.weekdayShort).join('、')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? '每月' : `每 ${n} 个月的`
      return day === -1 ? `${lead}最后一天` : `${lead} ${day} 日`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? '每年' : `每 ${n} 年的`} ${date}`
  },
}
