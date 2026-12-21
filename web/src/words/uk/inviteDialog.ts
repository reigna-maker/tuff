import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Прибрати ${email}`,
  emailAddresses: 'Адреси електронної пошти',
  emailsExample: 'name@company.com, another@company.com',
  notMailed: 'запрошення створено, але лист не надіслано. Створіть для цієї людини посилання.',
  notSent: 'не надіслано',
  theLink: 'Посилання',
  linkNotMade: 'не вдалося створити. Спробуйте ще раз.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Запросити людей',
  inviteMore: 'Запросити ще',
  done: 'Готово',
  linkInstead: 'Створити посилання',
  sending: 'Надсилання…',
  sendMany: (n: number) =>
    `Надіслати ${count(n)} ${plural(n, { one: 'запрошення', few: 'запрошення', many: 'запрошень', other: 'запрошення' })}`,
  sendOne: 'Надіслати запрошення',
  sentTo: (email: string) => `Надіслано на ${email}.`,
  sentToMany: (n: number) => `Надіслано: ${count(n)} ${plural(n, { one: 'особа', few: 'особи', many: 'осіб', other: 'особи' })}.`,
  expires: 'Кожне запрошення діє 7 днів. Доки його не прийнято, його можна скасувати в розділі «Люди та агенти».',
  people: 'Люди',
  peopleHint: 'Кожна адреса отримає окреме запрошення електронною поштою, дійсне 7 днів.',
  projects: 'Проєкти',
  projectsHint: 'Якщо нічого не вибрати, люди приєднаються до робочого простору, а до проєктів їх можна буде додати пізніше.',
  findProject: 'Знайти проєкт',
  noProjects: 'Проєктів поки немає.',
  permissions: 'Права',
  permissionsHint: 'Дати більше, ніж створення завдань і каналів, може лише той, хто керує цими проєктами.',
  inTheWorkspace: 'У робочому просторі',
  copy: 'Копіювати',
  byHandTitle: 'Цей сервер не може надсилати листи',
  byHandHint:
    'Скопіюйте кожне посилання й надішліть його цій людині самі. Посилання спрацьовує один раз, лише з цією адресою електронної пошти, і діє 7 днів.',
  copyLinkFor: (email: string) => `Копіювати посилання для ${email}`,
  /* The window's stage. */
  stageNobody: 'Тут з’являться ті, кого ви запрошуєте.',
  stageMany: (n: number) => `${count(n)} ${plural(n, { one: 'людина', few: 'людини', many: 'людей', other: 'людини' })}`,
}
