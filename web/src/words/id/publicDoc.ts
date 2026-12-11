import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Tema',
  system: 'Sistem',
  light: 'Terang',
  dark: 'Gelap',
  notSharedTitle: 'Tidak dibagikan — Compound',
  notShared: 'Dokumen ini tidak dibagikan.',
  notSharedBody: 'Tautannya mungkin sudah dinonaktifkan, atau dokumennya sudah dihapus.',
  updated: (date: string) => `Diperbarui ${date}`,
  madeWith: 'Dibuat dengan Compound',
}
