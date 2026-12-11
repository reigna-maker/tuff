import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Un tablero no puede hacer eso.',
  notAnswering: 'Compound no responde ahora mismo. Inténtalo de nuevo en un momento.',
  couldNotSignIn: 'No se pudo iniciar sesión',
  couldNotJoin: 'No se pudo entrar en el espacio de trabajo. Inténtalo de nuevo.',
}
