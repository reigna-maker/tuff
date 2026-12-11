import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Tema',
  system: 'Sistem',
  light: 'Açık',
  dark: 'Koyu',
  notSharedTitle: 'Paylaşılmıyor — Compound',
  notShared: 'Bu belge paylaşılmıyor.',
  notSharedBody: 'Bağlantı kapatılmış veya belge silinmiş olabilir.',
  updated: (date: string) => `Güncelleme: ${date}`,
  madeWith: 'Compound ile yapıldı',
}
