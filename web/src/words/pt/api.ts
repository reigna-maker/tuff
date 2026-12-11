import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Um quadro não pode fazer isso.',
  notAnswering: 'O Compound não está respondendo agora. Tente novamente em instantes.',
  couldNotSignIn: 'Não foi possível entrar',
  couldNotJoin: 'Não foi possível entrar no espaço de trabalho. Tente novamente.',
}
