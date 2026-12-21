import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Motyw',
  system: 'Systemowy',
  light: 'Jasny',
  dark: 'Ciemny',
  notSharedTitle: 'Nieudostępniony — Tuff',
  notShared: 'Ten dokument nie jest udostępniony.',
  notSharedBody: 'Link mógł zostać wyłączony albo dokument usunięty.',
  updated: (date: string) => `Zaktualizowano ${date}`,
  madeWith: 'Utworzono w Tuff',
}
