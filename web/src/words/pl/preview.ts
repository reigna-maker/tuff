import type * as en from '../preview.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const PREVIEW: Words<typeof en.PREVIEW> = {
  tooBig: 'Plik jest za duży na podgląd. Pobierz go, aby otworzyć.',
  failed: 'Nie można wyświetlić podglądu tego pliku. Pobierz go, aby otworzyć.',
  firstRows: (shown: number, total: number | null) =>
    total === null
      ? `Pierwsze wiersze: ${count(shown)}`
      : `Pierwsze ${count(shown)} z ${count(total)} ${plural(total, { one: 'wiersza', few: 'wierszy', many: 'wierszy', other: 'wiersza' })}`,
  firstColumns: (shown: number, total: number) =>
    `pierwsze ${count(shown)} z ${count(total)} ${plural(total, { one: 'kolumny', few: 'kolumn', many: 'kolumn', other: 'kolumny' })}`,
  rows: (total: number) => `${count(total)} ${plural(total, { one: 'wiersz', few: 'wiersze', many: 'wierszy', other: 'wiersza' })}`,
  emptySheet: 'Ten arkusz jest pusty.',
  sheets: 'Arkusze',
  picturesLeftOut: 'Niektóre obrazy nie są tu pokazane. Pobierz plik, aby je zobaczyć.',
  emptyFile: 'Ten plik jest pusty.',
}
