import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Tema',
  system: 'Sistema',
  light: 'Claro',
  dark: 'Escuro',
  notSharedTitle: 'Não compartilhado — Compound',
  notShared: 'Este documento não está compartilhado.',
  notSharedBody: 'O link pode ter sido desativado ou o documento, excluído.',
  updated: (date: string) => `Atualizado em ${date}`,
  madeWith: 'Feito com Compound',
}
