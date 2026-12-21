import type * as en from '../push.js'
import type { Words } from '../../data/words.js'

export const PUSH: Words<typeof en.PUSH> = {
  unknownSystem: 'nieznany system',
  aBrowser: 'Przeglądarka',
  browserOn: (what: string, where: string) => `${what}, ${where}`,
  probeTitle: 'Powiadomienia są włączone',
  probeBody: 'To jest powiadomienie testowe.',
}
