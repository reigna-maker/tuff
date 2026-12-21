import type * as en from '../importFrom.js'
import type { Words } from '../../data/words.js'
import { andList, count, plural } from './grammar.js'

/* A counted word in its four forms: 1 zadanie, 2 zadania, 5 zadań, 1,5 zadania. */
const counted = (n: number, one: string, few: string, many: string, other: string) => `${count(n)} ${plural(n, { one, few, many, other })}`

export const IMPORT_FROM: Words<typeof en.IMPORT_FROM> = {
  head: 'Import',
  linearHint: 'Każdy zespół staje się projektem — z zadaniami, numerami, statusami, etykietami, sprintami i komentarzami.',
  jiraHint:
    'Każdy projekt jest przenoszony z zadaniami i ich numerami, statusami, epikami, podzadaniami, sprintami, komentarzami i załącznikami.',
  asanaHint: 'Każdy projekt jest przenoszony z sekcjami, zadaniami, podzadaniami, tagami, komentarzami i załącznikami.',
  linearKey: 'Klucz API Linear',
  linearWhere: 'Utwórz go w Linear → Settings → Security & access. Służy tylko do tego importu i zostanie usunięty po jego zakończeniu.',
  jiraKey: 'Witryna Jira, e-mail i token API',
  jiraWhere:
    'Utwórz token na id.atlassian.com → Security → API tokens. Służy tylko do tego importu i zostanie usunięty po jego zakończeniu.',
  jiraSite: 'Witryna Jira',
  jiraEmail: 'E-mail',
  jiraToken: 'Token API',
  asanaKey: 'Osobisty token dostępu Asana',
  asanaWhere:
    'Utwórz go w Asana → My settings → Apps → Developer apps. Służy tylko do tego importu i zostanie usunięty po jego zakończeniu.',
  makeKey: 'Utwórz klucz',
  makeToken: 'Utwórz token',
  howToKey: 'Jak utworzyć klucz',
  findTeams: 'Znajdź zespoły',
  findProjects: 'Znajdź projekty',
  issues: (n: number) => counted(n, 'zadanie', 'zadania', 'zadań', 'zadania'),
  tasks: (n: number) => counted(n, 'zadanie', 'zadania', 'zadań', 'zadania'),
  start: 'Importuj',
  running: 'Importowanie…',
  brought: (n: number) => `Przeniesiono: ${count(n)}`,
  done: 'Gotowe',
  failed: 'Zatrzymano',
  stop: 'Zatrzymaj import',
  source: 'Importuj z',
  attachments: 'Przenieś załączniki',
  attachmentsHint: 'Bez nich jest szybciej. Pliki zostaną tylko wymienione z nazwy.',
  goOn: 'Kontynuuj',
  goOnHint: 'Wpisz klucz ponownie, aby kontynuować od miejsca, w którym import się zatrzymał.',
  paused: 'Wstrzymano — wybierz ten sam plik, aby kontynuować.',
  whosWho: 'Kto jest kim',
  whosWhoHint:
    'Wybierz, kim jest tutaj każda osoba. Jej zadania zostaną do niej przypisane. Nikt nie zostanie dodany do przestrzeni roboczej.',
  nobody: 'Nikt — zachowaj imię',
  whoIs: (name: string) => `Kim jest tutaj ${name}`,
  broughtAll: (parts: string[]) => `Przeniesiono: ${andList(parts)}.`,
  nTasks: (n: number) => counted(n, 'zadanie', 'zadania', 'zadań', 'zadania'),
  nComments: (n: number) => counted(n, 'komentarz', 'komentarze', 'komentarzy', 'komentarza'),
  nFiles: (n: number) => counted(n, 'plik', 'pliki', 'plików', 'pliku'),
  nDocuments: (n: number) => counted(n, 'dokument', 'dokumenty', 'dokumentów', 'dokumentu'),
  nFolders: (n: number) => counted(n, 'folder', 'foldery', 'folderów', 'folderu'),
  leftBehind: 'Nie przeniesiono:',
  filesBig: (n: number) => `pliki ponad 10 MB: ${count(n)}`,
  filesWithheld: (n: number, from: string) => `pliki niedostarczone przez ${from}: ${count(n)}`,
  filesNamed: (n: number) => `pliki tylko wymienione z nazwy: ${count(n)}`,
  commentsCapped: (n: number) => `komentarze ponad to, co mieści zadanie: ${count(n)}`,
  commentsOlder: (from: string) => `starsze komentarze, których nie ma w eksporcie z ${from}`,
  flattened: (n: number) => `strony głębiej niż cztery foldery (są w czwartym): ${count(n)}`,
  named: (n: number) => `zadania, w których osoby zostały tylko jako imiona: ${count(n)}`,
  numbersTaken: (numbers: string) => `zadania, których numery były tu już zajęte (${numbers})`,
  partsLeft: (n: number) => `podzadania, których zadanie nie zostało przeniesione: ${count(n)}`,
  itemsPartial: (n: number, from: string) => `zadania z komentarzami lub plikami niedostarczonymi przez ${from}: ${count(n)}`,
  someoneElses: 'Rozpoczęty przez kogoś innego',
  goOnFile: 'Wybierz ten sam plik, aby kontynuować.',
  several: (from: string) => `Jedno zadanie może mieć kilka przypisanych osób, jak w ${from}.`,
}
