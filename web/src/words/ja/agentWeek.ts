import type * as en from '../agentWeek.js'
import type { Words } from '../../data/words.js'

export const AGENT_WEEK: Words<typeof en.AGENT_WEEK> = {
  thisWeek: '今週',
  thisMonth: '今月',
  week: '週',
  month: '月',
  took: '引き受けた',
  finished: '完了',
  open: '進行中',
  questions: '質問',
  nAnswered: (n: number) => `${n}件回答済み`,
  tokens: 'トークン',
  noPrice: '価格なし',
  latest: '最近',
  nothingThisWeek: '今週はありません。',
  nothingThisMonth: '今月はありません。',
  noTasks: 'タスクはありません。',
  showMore: 'さらに表示',
  nQuestions: (n: number) => `質問${n}件`,
  tile: (label: string, n: string) => `${label}：${n}`,
}
