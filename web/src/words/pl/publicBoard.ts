import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Nieudostępniona — Tuff',
  notShared: 'Ta tablica nie jest udostępniona.',
  notSharedBody: 'Link mógł zostać wyłączony, a projekt zarchiwizowany lub usunięty.',
  lockedTitle: 'Wymagane hasło — Tuff',
  locked: 'Wpisz hasło',
  lockedBody: 'Poproś o hasło osobę, która wysłała Ci ten link.',
  password: 'Hasło',
  unlock: 'Pokaż tablicę',
  wrongPassword: 'Nieprawidłowe hasło.',
  tooMany: 'Zbyt wiele prób. Spróbuj później.',
  couldntLoad: 'Nie udało się wczytać tablicy. Spróbuj ponownie.',
  viewOnly: 'Tylko do wglądu',
  steps: 'Kroki',
  close: 'Zamknij',
  taskGone: 'Tego zadania nie ma już na tablicy.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Udostępnij tablicę w internecie',
  on: 'Udostępnij tablicę w internecie',
  hint: 'Każdy, kto ma link, może bez logowania zobaczyć tablicę i otworzyć jej zadania. Nie może niczego zmienić.',
  managersOnly: 'Zmienić to mogą tylko osoby, które zarządzają tym projektem.',
  archived: 'Przywróć projekt z archiwum, aby udostępnić jego tablicę.',
  link: 'Link',
  copy: 'Kopiuj',
  copied: 'Skopiowano',
  open: 'Otwórz',
  password: 'Hasło',
  noPassword: 'Brak. Każdy, kto ma link, może zobaczyć tablicę.',
  hasPassword: 'Ustawione. Tablica najpierw o nie prosi.',
  setPassword: 'Ustaw hasło',
  change: 'Zmień',
  remove: 'Usuń',
  newPassword: 'Nowe hasło',
  save: 'Zapisz',
  cancel: 'Anuluj',
  tooShort: 'Użyj co najmniej 8 znaków.',
  couldntSave: 'Nie udało się zapisać. Spróbuj ponownie.',
  shared: 'Tablica udostępniona w internecie',
}
