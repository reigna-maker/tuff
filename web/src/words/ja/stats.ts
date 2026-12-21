import type * as en from '../stats.js'
import type { Words } from '../../data/words.js'

export const STATS: Words<typeof en.STATS> = {
  stats: '統計',
  open: '未完了',
  overdue: '期限切れ',
  finishedFourWeeks: '完了（4週間）',
  nOpen: (n: number) => `未完了${n}件`,
  nOverdue: (n: number) => `期限切れ${n}件`,
  nFinishedFourWeeks: (n: number) => ` · 4週間で${n}件完了`,
  finishedByWeek: '週ごとの完了',
  inTwelveWeeks: (n: number) => `12週間で${n}件`,
  thisWeek: '今週',
  chart: (title: string, said: string) => `${title}：${said}`,
  hoursThirtyDays: '時間（30日間）',
  aTask: 'タスク',
  notOnATask: 'タスク以外',
  activity: 'アクティビティ',
  activeDays: (n: number) => `活動日${n}日`,
  actions: (n: number) => `操作${n}件`,
  activityOver: (weeks: number, days: string, actions: string) => `${weeks}週間のアクティビティ：${days}、${actions}`,
  less: '少',
  more: '多',
}
