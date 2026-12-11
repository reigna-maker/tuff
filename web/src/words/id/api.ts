import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Papan tidak dapat melakukan itu.',
  notAnswering: 'Compound sedang tidak merespons. Coba lagi sebentar lagi.',
  couldNotSignIn: 'Tidak dapat masuk',
  couldNotJoin: 'Tidak dapat bergabung. Coba lagi.',
}
