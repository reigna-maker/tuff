import type * as en from '../personCard.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const PERSON_CARD: Words<typeof en.PERSON_CARD> = {
  about: (name: string) => `O osobie: ${name}`,
  openTheirPage: 'Otwórz stronę w Osoby i agenci',
  couldNotLoad: 'Nie udało się wczytać profilu.',
  removed: 'Już nie należy do tej przestrzeni roboczej',
  removedSays: 'Wiadomości i zadania zostają na miejscu. Logowanie do tej przestrzeni roboczej nie jest już możliwe.',
  localTime: (clock: string) => `${clock} czasu lokalnego`,
  message: 'Napisz',
  projectsYouShare: 'Wspólne projekty',
  nOpen: (n: number) => `Otwarte: ${count(n)}`,
  nOverdue: (n: number) => `Zaległe: ${count(n)}`,
  nDone: (n: number) => `Ukończone w 30 dni: ${count(n)}`,
  assignedTo: (self: boolean, name: string, n: number) => `Przypisane do: ${self ? 'ciebie' : name} · otwarte: ${count(n)}`,
}
