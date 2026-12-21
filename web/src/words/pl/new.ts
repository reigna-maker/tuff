import type * as en from '../new.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const NEW: Words<typeof en.NEW> = {
  projectName: 'Nazwa projektu',
  waitingForUpload: 'Czekanie na zakończenie przesyłania…',
  toCreate: '⌘↵, aby utworzyć',
  theNewTask: 'nowe zadanie',
  taskTitle: 'Tytuł zadania',
  noList: 'Bez listy',
  noOne: 'Nikt',
  labels: (n: number) => `${count(n)} ${plural(n, { one: 'etykieta', few: 'etykiety', many: 'etykiet', other: 'etykiety' })}`,
  dueOfNewTask: 'Termin nowego zadania',
  startOfNewTask: 'Początek nowego zadania',
  postTitle: 'Tytuł ogłoszenia',
  writePost: 'Napisz ogłoszenie…',
  post: 'Opublikuj',
  saveDraft: 'Zapisz wersję roboczą',
  toPost: '⌘↵, aby opublikować',
  createMore: 'Utwórz kolejne',
  taskCreated: 'Utworzono zadanie',
  openIt: 'Otwórz',
  startFrom: 'Zacznij od szablonu',
  noTemplates: 'Nie ma jeszcze szablonów',
  noTemplatesHint: 'Zapisz zadanie jako szablon w jego menu ⋯.',
  templateOptions: (name: string) => `Opcje szablonu „${name}”`,
  templateName: 'Nazwa szablonu',
  rename: 'Zmień nazwę',
  deleteTemplate: 'Usuń szablon',
  addsSubtasks: (n: number) =>
    `Doda ${count(n)} ${plural(n, { one: 'podzadanie', few: 'podzadania', many: 'podzadań', other: 'podzadania' })}`,
}
