import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: '반복',
  never: '반복 안함',
  repeatOf: (what: string) => `${what}의 반복`,
  every: (_unit: Repeat['every']) => '매',
  fewer: '줄이기',
  more: '늘리기',
  days: '일',
  weeks: '주',
  months: '개월',
  years: '년',
  onDay: (d: number) => `${d}일`,
  lastDay: '마지막 날',
  onDate: (date: string) => date,
  fromDone: '완료한 날부터 계산',
  onItsDate: '날짜가 되면 생성',
  onItsDateSaid: '이 작업을 완료하지 않아도 다음 작업이 해당 날짜에 생성됩니다',
  /* As Google Calendar says it in Korean: *매주 금요일*, *2주마다 월요일*, *매월 15일*, *매년 3월 14일*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    const unit = { day: '일', week: '주', month: '개월', year: '년' }[rule.every]
    if (rule.from === 'done') return `완료 후 ${n}${unit}`
    const lead = n > 1 ? `${n}${unit}마다` : { day: '매일', week: '매주', month: '매월', year: '매년' }[rule.every]
    if (rule.every === 'day') return lead
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n < 2 && on.workweek(days)) return '매주 평일'
      if (n < 2 && days.length === 7) return '매일'
      if (days.length === 1) return `${lead} ${on.weekdayLong(days[0]!)}`
      return `${lead} ${days.map(on.weekdayShort).join(', ')}요일`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      return day === -1 ? `${lead} 마지막 날` : `${lead} ${day}일`
    }
    return `${lead} ${on.monthDay(rule.month ?? 1, rule.day ?? 1)}`
  },
}
