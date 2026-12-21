import type * as en from '../runWindow.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

/* Of the task: „zadanie” is neuter, so „Przeniesione”, „Odblokowane”. */
export const RUN_WINDOW: Words<typeof en.RUN_WINDOW> = {
  open: (name: string) => `Otwórz uruchomienie: ${name}`,
  title: (name: string) => `Uruchomienie: ${name}`,
  close: 'Zamknij',
  passedBy: (name: string) => `Przeniesione na listę agenta · ${name}`,
  unblockedBy: (name: string) => `Odblokowane · ${name}`,
  messageFrom: (name: string) => `Wiadomość · ${name}`,
  startedAt: (when: string) => `Rozpoczęto ${when}`,
  took: (time: string) => `Trwało ${time}`,
  going: (time: string) => `Pracuje już ${time}`,
  on: (machine: string) => `na ${machine}`,
  files: (n: number) => `Zmieniono ${count(n)} ${plural(n, { one: 'plik', few: 'pliki', many: 'plików', other: 'pliku' })}`,
  commands: (n: number) => `${count(n)} ${plural(n, { one: 'polecenie', few: 'polecenia', many: 'poleceń', other: 'polecenia' })}`,
  showFiles: 'Pokaż zmienione pliki',
  showCommands: 'Pokaż uruchomione polecenia',
  model: 'Model',
  tools: 'Narzędzia',
  show: 'Pokaż',
  all: 'Wszystko',
  messages: 'Wiadomości',
  toolsFilter: 'Narzędzia',
  filesFilter: 'Pliki',
  commandsFilter: 'Polecenia',
  errors: 'Błędy',
  find: 'Szukaj w tym uruchomieniu',
  someOf: (n: number, of: number) =>
    `${count(n)} z ${count(of)} ${plural(of, { one: 'kroku', few: 'kroków', many: 'kroków', other: 'kroku' })}`,
  noMatch: 'Brak pasujących kroków.',
  showAll: (n: number) => `Pokaż wszystkie wiersze (${count(n)})`,
  showLess: 'Pokaż mniej',
}
