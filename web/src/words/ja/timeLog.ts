import type * as en from '../timeLog.js'
import type { Words } from '../../data/words.js'

export const TIME_LOG: Words<typeof en.TIME_LOG> = {
  open: '作業時間を開く',
  back: '設定',
  title: '作業時間',
  when: '期間',
  thisWeek: '今週',
  lastWeek: '先週',
  thisMonth: '今月',
  lastMonth: '先月',
  custom: 'カスタム',
  from: '開始',
  to: '終了',
  total: '合計',
  people: 'メンバー',
  everyone: '全員',
  noTask: 'タスクなし',
  deletedTask: '削除されたタスク',
  someone: '誰か',
  nothing: 'この期間に記録された時間はありません。',
  nothingTheirs: (name: string) => `${name}はこの期間に時間を記録していません。`,
  more: 'さらに表示',
  couldNotLoad: '作業時間を読み込めませんでした。もう一度お試しください。',
  onlyTheirs: (name: string) => `${name}の時間だけを表示`,
}
