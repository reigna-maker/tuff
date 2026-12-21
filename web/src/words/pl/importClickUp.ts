import type * as en from '../importClickUp.js'
import type { Words } from '../../data/words.js'

export const IMPORT_CLICKUP: Words<typeof en.IMPORT_CLICKUP> = {
  hint: 'Każda lista staje się projektem — z zadaniami, statusami, tagami, podzadaniami, listami kontrolnymi i komentarzami.',
  key: 'Token API ClickUp',
  where: 'Utwórz go w ClickUp → Settings → Apps → API Token. Służy tylko do tego importu i zostanie usunięty po jego zakończeniu.',
  token: 'Token API',
  findLists: 'Znajdź listy',
  next: 'Dalej',
  chooseAll: (name: string) => `Wybierz wszystkie listy w „${name}”`,
  tooMany: 'Wybierz najwyżej pięćdziesiąt list.',
  pace: 'Mniejsze plany ClickUp pozwalają na około 2000 zadań na godzinę.',
}
