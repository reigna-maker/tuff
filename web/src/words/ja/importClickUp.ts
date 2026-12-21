import type * as en from '../importClickUp.js'
import type { Words } from '../../data/words.js'

export const IMPORT_CLICKUP: Words<typeof en.IMPORT_CLICKUP> = {
  hint: 'リストごとにプロジェクトになり、タスク、ステータス、タグ、サブタスク、チェックリスト、コメントも一緒にインポートします。',
  key: 'ClickUpのAPIトークン',
  where: 'ClickUp → Settings → Apps → API Tokenで作成してください。このインポートにだけ使い、終わると削除します。',
  token: 'APIトークン',
  findLists: 'リストを探す',
  next: '次へ',
  chooseAll: (name: string) => `${name}のリストをすべて選択`,
  tooMany: '選べるリストは50個までです。',
  pace: 'ClickUpの下位プランでは、1時間に約2,000件のタスクをインポートできます。',
}
