import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'На дошці так зробити не можна.',
  notAnswering: 'Compound зараз не відповідає. Спробуйте ще раз за мить.',
  couldNotSignIn: 'Не вдалося увійти',
  couldNotJoin: 'Не вдалося приєднатися. Спробуйте ще раз.',
}
