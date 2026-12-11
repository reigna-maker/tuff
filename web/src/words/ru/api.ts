import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'На доске так сделать нельзя.',
  notAnswering: 'Compound сейчас не отвечает. Попробуйте ещё раз через минуту.',
  couldNotSignIn: 'Не удалось войти',
  couldNotJoin: 'Не удалось присоединиться. Попробуйте ещё раз.',
}
