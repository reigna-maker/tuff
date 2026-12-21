import type * as en from '../timeLog.js'
import type { Words } from '../../data/words.js'

export const TIME_LOG: Words<typeof en.TIME_LOG> = {
  open: 'Otwórz rejestr czasu',
  back: 'Ustawienia',
  title: 'Rejestr czasu',
  when: 'Daty',
  thisWeek: 'Ten tydzień',
  lastWeek: 'Poprzedni tydzień',
  thisMonth: 'Ten miesiąc',
  lastMonth: 'Poprzedni miesiąc',
  custom: 'Własny zakres',
  from: 'Od',
  to: 'Do',
  total: 'Razem',
  people: 'Osoby',
  everyone: 'Wszyscy',
  noTask: 'Bez zadania',
  deletedTask: 'Usunięte zadanie',
  someone: 'Ktoś',
  nothing: 'W tych dniach nie zarejestrowano czasu.',
  nothingTheirs: (name: string) => `${name}: w tych dniach nie zarejestrowano czasu.`,
  more: 'Pokaż więcej',
  couldNotLoad: 'Nie udało się wczytać rejestru czasu. Spróbuj ponownie.',
  onlyTheirs: (name: string) => `Pokaż tylko czas: ${name}`,
}
