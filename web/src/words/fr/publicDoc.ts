import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Thème',
  system: 'Système',
  light: 'Clair',
  dark: 'Sombre',
  notSharedTitle: 'Non partagé — Compound',
  notShared: 'Ce document n’est pas partagé.',
  notSharedBody: 'Le lien a peut-être été désactivé, ou le document supprimé.',
  updated: (date: string) => `Mis à jour le ${date}`,
  madeWith: 'Fait avec Compound',
}
