import type * as en from '../importPlane.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const IMPORT_PLANE: Words<typeof en.IMPORT_PLANE> = {
  hint: 'Każdy projekt trafia tu z elementami pracy i ich numerami, stanami, etykietami, cyklami, modułami, komentarzami i załącznikami.',
  key: 'Przestrzeń robocza Plane i klucz API',
  where:
    'Utwórz klucz w Plane → Profile settings → Personal access tokens. Służy tylko do tego importu i zostanie usunięty, gdy import się skończy.',
  workspace: 'Przestrzeń robocza Plane',
  apiKey: 'Klucz API',
  next: 'Dalej',
  items: (n: number) =>
    `${count(n)} ${plural(n, { one: 'element pracy', few: 'elementy pracy', many: 'elementów pracy', other: 'elementu pracy' })}`,
}
