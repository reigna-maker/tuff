import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'Un tableau ne peut pas faire cela.',
  notAnswering: 'Compound ne répond pas pour le moment. Réessayez dans un instant.',
  couldNotSignIn: 'Connexion impossible',
  couldNotJoin: 'Impossible de rejoindre l’espace de travail. Réessayez.',
}
