import type * as en from '../activity.js'
import type { Words } from '../../data/words.js'

export const ACTIVITY: Words<typeof en.ACTIVITY> = {
  findIn: 'アクティビティ内を検索',
  all: 'すべて',
  noneMatch: (words: string) => `「${words}」に一致するアクティビティはありません。`,
  noneIn: (tab: string) => `${tab}のアクティビティはまだありません。`,
  emptyBody: 'このプロジェクトで起きたことが、誰がいつ行ったかとともにここに表示されます。',
  showMore: 'さらに表示',
}
