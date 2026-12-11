import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Tema',
  system: 'Sistema',
  light: 'Claro',
  dark: 'Oscuro',
  notSharedTitle: 'No compartido — Compound',
  notShared: 'Este documento no está compartido.',
  notSharedBody: 'Puede que se haya desactivado el enlace o que se haya eliminado el documento.',
  updated: (date: string) => `Actualizado el ${date}`,
  madeWith: 'Hecho con Compound',
}
