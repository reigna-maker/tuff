import type * as en from '../doc.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const DOC: Words<typeof en.DOC> = {
  previous: 'Poprzedni',
  next: 'Następny',
  gone: (name: string) => `${name} — już niedostępny`,
  privatePicture: 'Obraz niedostępny',
  offline: (name: string) => `${name} — niedostępny offline`,
  downloadName: (name: string) => `Pobierz: ${name}`,
  download: 'Pobierz',
  file: 'Plik',
  couldNotShow: 'Nie udało się tego wyświetlić.',
  attachments: (n: number) => `${count(n)} ${plural(n, { one: 'załącznik', few: 'załączniki', many: 'załączników', other: 'załącznika' })}`,
  downloadAll: 'Pobierz wszystko',
  open: 'Otwórz',
}
