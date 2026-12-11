import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Una bacheca non può farlo.',
  notAnswering: 'Compound non risponde in questo momento. Riprova tra poco.',
  couldNotSignIn: 'Impossibile accedere',
  couldNotJoin: 'Impossibile unirsi. Riprova.',
}
