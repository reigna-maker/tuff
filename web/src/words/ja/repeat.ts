import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: '繰り返し',
  never: '繰り返さない',
  repeatOf: (what: string) => `${what}の繰り返し`,
  every: (_unit: Repeat['every']) => '間隔',
  fewer: '減らす',
  more: '増やす',
  days: '日',
  weeks: '週',
  months: 'か月',
  years: '年',
  onDay: (d: number) => `${d}日`,
  lastDay: '最終日',
  onDate: (date: string) => date,
  fromDone: '完了日から数える',
  onItsDate: '日付になったら開始',
  onItsDateSaid: 'このタスクが完了していなくても、次のタスクはその日付に始まります',
  /* As Google Calendar says it in Japanese: *毎週金曜日*, *2週間ごとの月曜日*, *毎月15日*, *毎年3月14日*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: '日', week: '週間', month: 'か月', year: '年' }[rule.every]
      return `完了から${n}${unit}後`
    }
    if (rule.every === 'day') return n === 1 ? '毎日' : `${n}日ごと`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return '平日（月〜金）'
      if (n === 1 && days.length === 7) return '毎日'
      const lead = n === 1 ? '毎週' : `${n}週間ごとの`
      if (days.length === 1) return `${lead}${on.weekdayLong(days[0]!)}`
      return `${lead}${days.map(on.weekdayShort).join('・')}曜日`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? '毎月' : `${n}か月ごとの`
      return day === -1 ? `${lead}最終日` : `${lead}${day}日`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? '毎年' : `${n}年ごとの`}${date}`
  },
}
