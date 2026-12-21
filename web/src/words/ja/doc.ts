import type * as en from '../doc.js'
import type { Words } from '../../data/words.js'

export const DOC: Words<typeof en.DOC> = {
  previous: '前へ',
  next: '次へ',
  gone: (name: string) => `${name} — 利用できなくなりました`,
  privatePicture: '画像を表示できません',
  offline: (name: string) => `${name} — オフラインでは利用できません`,
  downloadName: (name: string) => `${name}をダウンロード`,
  download: 'ダウンロード',
  file: 'ファイル',
  couldNotShow: '表示できませんでした。',
  attachments: (n: number) => `添付ファイル${n}件`,
  downloadAll: 'すべてダウンロード',
  open: '開く',
}
