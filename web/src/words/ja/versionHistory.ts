import type * as en from '../versionHistory.js'
import type { Words } from '../../data/words.js'

export const VERSION_HISTORY: Words<typeof en.VERSION_HISTORY> = {
  title: '変更履歴',
  current: '現在のバージョン',
  earliest: '最初に保存されたバージョン',
  restoredFrom: (n: number) => `バージョン${n}から復元`,
  restore: 'この版を復元',
  restoring: '復元中…',
  restored: 'バージョンを復元しました',
  couldNotRestore: 'このバージョンを復元できませんでした。もう一度お試しください。',
  couldNotLoad: '変更履歴を読み込めませんでした。もう一度お試しください。',
  empty: '以前のバージョンはまだありません。ドキュメントを編集するとバージョンが保存されます。',
  emptyBody: 'このバージョンは空です。',
}
