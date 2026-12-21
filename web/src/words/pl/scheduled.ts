import type * as en from '../scheduled.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const SCHEDULED: Words<typeof en.SCHEDULED> = {
  schedule: 'Zaplanuj wiadomość',
  later: 'Zaplanuj na później',
  tomorrowAt: (time: string) => `Jutro o ${time}`,
  mondayAt: (time: string) => `W poniedziałek o ${time}`,
  custom: 'Niestandardowa godzina',
  set: 'Zaplanuj',
  heading: 'Zaplanowane',
  sends: (when: string) => `Wysyłka: ${when}`,
  sendNow: 'Wyślij teraz',
  edit: 'Edytuj',
  reschedule: 'Zmień godzinę',
  remove: 'Usuń',
  seeAll: (n: number) => `Pokaż wszystkie (${count(n)})`,
  notSent: 'Nie wysłano',
  roomLost: 'Nie możesz wysyłać wiadomości na tym czacie.',
  threadLost: 'Wiadomość, na którą odpowiada, została usunięta.',
  failed: 'Nie udało się jej wysłać.',
  goneRoom: 'Czat, do którego już nie należysz',
  inThread: 'Odpowiedź w wątku',
  past: 'Ta godzina już minęła.',
  couldNot: 'Nie udało się zaplanować wiadomości. Spróbuj ponownie.',
  couldNotSend: 'Nie udało się wysłać wiadomości. Spróbuj ponownie.',
}
