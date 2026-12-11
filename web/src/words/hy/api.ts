import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Տախտակը չի կարող դա անել։',
  notAnswering: 'Compound-ն այս պահին չի պատասխանում։ Մի փոքր հետո նորից փորձեք։',
  couldNotSignIn: 'Չհաջողվեց մուտք գործել',
  couldNotJoin: 'Չհաջողվեց մտնել աշխատանքային տարածք։ Նորից փորձեք։',
}
