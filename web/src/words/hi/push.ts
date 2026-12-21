import type * as en from '../push.js'
import type { Words } from '../../data/words.js'

export const PUSH: Words<typeof en.PUSH> = {
  unknownSystem: 'कोई अनजान सिस्टम',
  aBrowser: 'एक ब्राउज़र',
  browserOn: (what: string, where: string) => `${where} पर ${what}`,
  probeTitle: 'सूचनाएं चालू हैं',
  probeBody: 'यह एक टेस्ट सूचना है।',
}
