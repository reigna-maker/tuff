import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Тема',
  system: 'Как в системе',
  light: 'Светлая',
  dark: 'Тёмная',
  notSharedTitle: 'Нет доступа — Compound',
  notShared: 'Доступ к этому документу закрыт.',
  notSharedBody: 'Возможно, ссылку отключили или документ удалили.',
  updated: (date: string) => `Обновлён ${date}`,
  madeWith: 'Сделано в Compound',
}
