import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Na tablicy nie da się tego zrobić.',
  notAnswering: 'Tuff nie odpowiada. Spróbuj ponownie za chwilę.',
  couldNotSignIn: 'Nie udało się zalogować',
  couldNotJoin: 'Nie udało się dołączyć. Spróbuj ponownie.',
}
