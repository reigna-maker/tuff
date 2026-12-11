import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Tema',
  system: 'Sistema',
  light: 'Chiaro',
  dark: 'Scuro',
  notSharedTitle: 'Non condiviso — Compound',
  notShared: 'Questo documento non è condiviso.',
  notSharedBody: 'Il link potrebbe essere stato disattivato o il documento eliminato.',
  updated: (date: string) => `Aggiornato ${date}`,
  madeWith: 'Creato con Compound',
}
