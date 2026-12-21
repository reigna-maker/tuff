import type * as en from '../emoji.js'
import type { Words } from '../../data/words.js'

export const EMOJI: Words<typeof en.EMOJI> = {
  search: 'Szukaj emoji',
  recent: 'Ostatnio używane',
  people: 'Buźki i ludzie',
  nature: 'Zwierzęta i natura',
  food: 'Jedzenie i napoje',
  activities: 'Aktywności',
  travel: 'Podróże i miejsca',
  objects: 'Obiekty',
  symbols: 'Symbole',
  flags: 'Flagi',
  skinTone: 'Odcień skóry',
  tones: ['Domyślny', 'Jasny', 'Średnio jasny', 'Średni', 'Średnio ciemny', 'Ciemny'],
  noneFound: (q: string) => `Brak emoji dla „${q}”`,
  pickOne: 'Wybierz emoji',
}
