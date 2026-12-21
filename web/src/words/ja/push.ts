import type * as en from '../push.js'
import type { Words } from '../../data/words.js'

export const PUSH: Words<typeof en.PUSH> = {
  unknownSystem: '不明なシステム',
  aBrowser: 'ブラウザ',
  browserOn: (what: string, where: string) => `${where}の${what}`,
  probeTitle: '通知がオンになりました',
  probeBody: 'これはテスト通知です。',
}
