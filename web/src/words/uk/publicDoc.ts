import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Тема',
  system: 'Як у системі',
  light: 'Світла',
  dark: 'Темна',
  notSharedTitle: 'Немає спільного доступу — Compound',
  notShared: 'Цим документом не поділилися.',
  notSharedBody: 'Можливо, посилання вимкнули або документ видалили.',
  updated: (date: string) => `Оновлено ${date}`,
  madeWith: 'Створено в Compound',
}
