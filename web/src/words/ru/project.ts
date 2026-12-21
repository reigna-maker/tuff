import type * as en from '../project.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const PROJECT_SAID: Words<typeof en.PROJECT_SAID> = {
  tooLarge: (mb: number) => `Слишком большой. Файлы — до ${count(mb)} МБ.`,
  couldNotUpload: 'Не удалось загрузить. Попробуйте ещё раз.',
  switchTab: 'Сменить вкладку',
  postsHint: 'Объявления — для новостей и решений.',
  postsWait: 'Когда кто-нибудь опубликует объявление, оно появится здесь.',
  asked: (when: string) => ` · опрос: ${when}`,
  replies: (n: number) => `${count(n)} ${plural(n, { one: 'ответ', few: 'ответа', many: 'ответов', other: 'ответа' })}`,
  findInDocs: 'Найти в файлах',
  addToDocs: 'Добавить в файлы',
  uploadFile: 'Загрузить файл',
  docsHint: 'Напишите документ, загрузите файл или добавьте ссылку.',
  docsWait: 'Когда кто-нибудь добавит документ, он появится здесь.',
  noResults: (q: string) => `По запросу «${q}» ничего не найдено.`,
  noDocuments: 'Документов пока нет.',
  noImages: 'Изображений пока нет.',
  noLinks: 'Ссылок пока нет. Вставьте ссылку в любом месте этой страницы, чтобы добавить её.',
  noFiles: 'Загруженных файлов пока нет.',
  noneMine: 'Вы здесь пока ничего не добавили.',
  noneShared: 'От других здесь пока ничего нет.',
  viewActivity: 'Вся активность',
  activeLately: 'Активны за последние 30 дней',
  homeNoTasks: 'Задач пока нет.',
  homeNoMessages: 'Сообщений пока нет.',
  homeNoEvents: 'Ничего не запланировано.',
  homeNoFiles: 'Файлов пока нет.',
  homeNoPosts: 'Объявлений пока нет.',
  homeAttachment: 'Вложение',
  leaveProject: 'Выйти из проекта',
  toolsToSidebar: 'В боковой панели',
  toolsToColumn: 'Отдельной колонкой',
  leaveName: (name: string) => `Выйти из проекта «${name}»?`,
  leaveSays:
    'Вы больше не увидите его задачи, чат, файлы и объявления. Вернуть вас может любой участник проекта или владелец рабочего пространства.',
  leaveSaysOwner:
    'Вас уберут из списка людей проекта. Как владелец рабочего пространства, вы по-прежнему сможете открыть его и добавить себя снова.',
  leave: 'Выйти',
  leaving: 'Выход…',
  couldntLeave: 'Не удалось выйти из проекта. Попробуйте ещё раз.',
}
