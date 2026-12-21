import type * as en from '../taskCard.js'
import type { Words } from '../../data/words.js'

export const TASK_CARD: Words<typeof en.TASK_CARD> = {
  gone: 'このタスクは削除されたか、アクセス権がありません。',
  age: (n: number) => `${n}日`,
  created: (date: string) => `${date}に作成`,
  updated: (date: string) => `${date}に更新`,
}
