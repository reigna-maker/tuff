import type * as en from '../project.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const PROJECT_SAID: Words<typeof en.PROJECT_SAID> = {
  tooLarge: (mb: number) => `Завеликий файл. Розмір файлу — до ${mb} МБ.`,
  couldNotUpload: 'Не вдалося завантажити. Спробуйте ще раз.',
  switchTab: 'Перейти на вкладку',
  postsHint: 'Публікуйте оголошення про новини та рішення.',
  postsWait: 'Коли хтось опублікує оголошення, воно з’явиться тут.',
  asked: (when: string) => ` · запитання: ${when}`,
  replies: (n: number) => `${count(n)} ${plural(n, { one: 'відповідь', few: 'відповіді', many: 'відповідей', other: 'відповіді' })}`,
  findInDocs: 'Знайти у файлах',
  addToDocs: 'Додати у файли',
  uploadFile: 'Завантажити файл',
  docsHint: 'Напишіть документ, завантажте файл або додайте посилання.',
  docsWait: 'Коли хтось додасть документ, він з’явиться тут.',
  noResults: (q: string) => `Нічого не знайдено за запитом «${q}».`,
  noDocuments: 'Документів поки немає.',
  noImages: 'Зображень поки немає.',
  noLinks: 'Посилань поки немає. Вставте посилання будь-де на цій сторінці, щоб додати його.',
  noFiles: 'Завантажених файлів поки немає.',
  noneMine: 'Ви ще нічого тут не додали.',
  noneShared: 'Від інших тут поки нічого немає.',
  viewActivity: 'Уся активність',
  activeLately: 'Активні за останні 30 днів',
  homeNoTasks: 'Завдань поки немає.',
  homeNoMessages: 'Повідомлень поки немає.',
  homeNoEvents: 'Нічого не заплановано.',
  homeNoFiles: 'Файлів поки немає.',
  homeNoPosts: 'Оголошень поки немає.',
  homeAttachment: 'Вкладення',
  leaveProject: 'Вийти з проєкту',
  toolsToSidebar: 'Показати на бічній панелі',
  toolsToColumn: 'Показати колонкою',
  leaveName: (name: string) => `Вийти з проєкту «${name}»?`,
  leaveSays:
    'Ви більше не бачитимете його завдань, чату, файлів і оголошень. Будь-хто з проєкту або власник робочого простору може додати вас знову.',
  leaveSaysOwner:
    'Вас буде прибрано зі списку людей. Як власник робочого простору ви й надалі зможете відкрити проєкт і додати себе знову.',
  leave: 'Вийти',
  leaving: 'Вихід…',
  couldntLeave: 'Не вдалося вийти з проєкту. Спробуйте ще раз.',
}
