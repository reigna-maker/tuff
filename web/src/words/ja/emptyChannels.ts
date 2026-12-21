import type * as en from '../emptyChannels.js'
import type { Words } from '../../data/words.js'

export const EMPTY_CHANNELS: Words<typeof en.EMPTY_CHANNELS> = {
  head: '空のチャンネル',
  nobody: 'このチャンネルには誰もいません',
  open: 'プロジェクトに公開',
  remove: '削除',
  reveals: (project: string) => `${project}の全員が、このチャンネルのメッセージとファイルを見られるようになります。`,
  cancel: 'キャンセル',
  failed: 'チャンネルを変更できませんでした。もう一度お試しください。',
}
