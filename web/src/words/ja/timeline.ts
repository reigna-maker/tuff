import type * as en from '../timeline.js'
import type { Words } from '../../data/words.js'

export const TIMELINE: Words<typeof en.TIMELINE> = {
  timeline: 'タイムライン',
  scale: '表示単位',
  weeks: '週',
  months: '月',
  today: '今日',
  namesWidth: 'タスク名の幅',
  fold: (list: string) => `${list}を折りたたむ`,
  unfold: (list: string) => `${list}を展開`,
  span: (title: string, from: string, to: string) => `${title}、${from}〜${to}`,
  clearDates: '日付を削除',
  showDates: (day: string) => `日付を表示 · ${day}`,
  dueOnly: (title: string, day: string) => `${title}、期限 ${day}`,
  startOnly: (title: string, day: string) => `${title}、開始 ${day}`,
}
