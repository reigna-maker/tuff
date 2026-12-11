import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Pano bunu yapamaz.',
  notAnswering: 'Compound şu anda yanıt vermiyor. Birazdan tekrar deneyin.',
  couldNotSignIn: 'Giriş yapılamadı',
  couldNotJoin: 'Katılınamadı. Tekrar deneyin.',
}
