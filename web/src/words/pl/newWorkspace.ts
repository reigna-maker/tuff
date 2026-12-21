import type * as en from '../newWorkspace.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const NEW_WORKSPACE: Words<typeof en.NEW_WORKSPACE> = {
  addressTaken: 'Ten adres właśnie został zajęty.',
  couldntCreate: 'Nie udało się utworzyć przestrzeni roboczej. Spróbuj ponownie.',
  onlyOwners: 'Tylko właściciele tego serwera mogą tworzyć przestrzenie robocze.',
  newWorkspace: 'Nowa przestrzeń robocza',
  creating: 'Tworzenie…',
  create: 'Utwórz przestrzeń roboczą',
  name: 'Nazwa',
  address: 'Adres',
  icon: 'Ikona',
  removePicture: 'Usuń obraz',
  symbol: 'Symbol',
  firstLetter: 'Pierwsza litera',
  colour: 'Kolor',
  uploadPicture: 'Prześlij obraz',
  available: 'Dostępny',
  shape: 'Użyj od 3 do 40 liter, cyfr i myślników.',
  taken: 'Zajęty.',
  isAvailable: (slug: string) => `${slug} jest dostępny`,
  goToWorkspace: 'Przejdź do przestrzeni roboczej',
  skip: 'Pomiń',
  sending: 'Wysyłanie…',
  sendMany: (n: number) =>
    `Wyślij ${count(n)} ${plural(n, { one: 'zaproszenie', few: 'zaproszenia', many: 'zaproszeń', other: 'zaproszenia' })}`,
  sendOne: 'Wyślij zaproszenie',
  isReady: (name: string) => `Przestrzeń robocza „${name}” jest gotowa. Kogo chcesz zaprosić?`,
  peopleHint: 'Na każdy adres przyjdzie zaproszenie e-mailem, ważne przez 7 dni.',
  notSentOne: 'To zaproszenie nie zostało wysłane.',
  notSentMany: (n: number) => `Niewysłane zaproszenia: ${count(n)}.`,
}
