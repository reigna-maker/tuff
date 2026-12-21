import type * as en from '../offlineBand.js'
import type { Words } from '../../data/words.js'

export const OFFLINE_BAND: Words<typeof en.OFFLINE_BAND> = {
  backOnline: 'オンラインに戻りました',
  offline: 'オフラインです。このデバイスで最後に読み込んだ内容を表示しています。再接続するまで変更は保存できません。',
  offlineShort: 'オフラインです。変更は保存できません。',
}
