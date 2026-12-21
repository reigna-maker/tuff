import type * as en from '../versionHistory.js'
import type { Words } from '../../data/words.js'

export const VERSION_HISTORY: Words<typeof en.VERSION_HISTORY> = {
  title: 'Historia wersji',
  current: 'Bieżąca wersja',
  earliest: 'Najwcześniejsza zapisana wersja',
  restoredFrom: (n: number) => `Przywrócono z wersji ${n}`,
  restore: 'Przywróć tę wersję',
  restoring: 'Przywracanie…',
  restored: 'Przywrócono wersję',
  couldNotRestore: 'Nie udało się przywrócić tej wersji. Spróbuj ponownie.',
  couldNotLoad: 'Nie udało się wczytać historii wersji. Spróbuj ponownie.',
  empty: 'Nie ma jeszcze wcześniejszych wersji. Wersje są zapisywane podczas edycji dokumentu.',
  emptyBody: 'Ta wersja jest pusta.',
}
