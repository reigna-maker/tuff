import type * as en from '../importTrello.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const IMPORT_TRELLO: Words<typeof en.IMPORT_TRELLO> = {
  title: 'Eksport tablicy Trello',
  where: 'W Trello otwórz menu tablicy → Udostępnij → Eksportuj jako JSON, a potem wybierz tu plik. Jest odczytywany w tej przeglądarce.',
  choose: 'Wybierz plik',
  reading: 'Odczytywanie…',
  notBoard: 'To nie jest eksport tablicy Trello.',
  tooBig: 'Ten plik ma ponad 200 MB.',
  tooMany: 'Ta tablica ma ponad 20 000 kart.',
  board: (cards: number, comments: number) =>
    `${count(cards)} ${plural(cards, { one: 'karta', few: 'karty', many: 'kart', other: 'karty' })}, ${count(comments)} ${plural(comments, { one: 'komentarz', few: 'komentarze', many: 'komentarzy', other: 'komentarza' })}`,
  archived: 'Przenieś zarchiwizowane karty',
  archivedHint: (n: number) => `Zarchiwizowane karty (${count(n)}) trafią na listę Archived.`,
  loses:
    'Przesłane pliki pojawią się jako nazwy z linkiem do karty. Komentarze starsze niż ostatnie 1000 działań w Trello zostaną w Trello.',
  hint: 'Tablica staje się projektem, z listami, kartami i ich numerami, etykietami, datami, listami kontrolnymi i komentarzami.',
  sending: (n: number, of: number) => `Importowanie… ${count(n)} z ${count(of)}`,
  keepOpen: 'Nie zamykaj tej strony, dopóki import się nie skończy.',
}
