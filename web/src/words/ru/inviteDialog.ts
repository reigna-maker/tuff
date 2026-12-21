import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Убрать ${email}`,
  emailAddresses: 'Адреса эл. почты',
  emailsExample: 'name@company.com, another@company.com',
  notMailed: 'приглашение создано, но письмо не отправлено. Создайте для этого человека ссылку.',
  notSent: 'не отправлено',
  theLink: 'Ссылка',
  linkNotMade: 'не удалось создать. Попробуйте ещё раз.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Пригласить людей',
  inviteMore: 'Пригласить ещё',
  done: 'Готово',
  linkInstead: 'Создать ссылку',
  sending: 'Отправка…',
  sendMany: (n: number) =>
    `Отправить ${count(n)} ${plural(n, { one: 'приглашение', few: 'приглашения', many: 'приглашений', other: 'приглашения' })}`,
  sendOne: 'Отправить приглашение',
  sentTo: (email: string) => `Отправлено на ${email}.`,
  sentToMany: (n: number) => `Отправлено приглашений: ${count(n)}.`,
  expires: 'Каждое приглашение действует 7 дней. Пока его не приняли, его можно отменить в разделе «Люди и агенты».',
  people: 'Люди',
  peopleHint: 'На каждый адрес придёт отдельное приглашение, действующее 7 дней.',
  projects: 'Проекты',
  projectsHint: 'Если ничего не выбрать, люди присоединятся к рабочему пространству, а в проекты их можно будет добавить позже.',
  findProject: 'Найти проект',
  noProjects: 'Проектов пока нет.',
  permissions: 'Права',
  permissionsHint: 'Дать больше, чем создание задач и каналов, может только тот, кто управляет этими проектами.',
  inTheWorkspace: 'В рабочем пространстве',
  copy: 'Копировать',
  byHandTitle: 'Этот сервер не может отправлять письма',
  byHandHint:
    'Скопируйте каждую ссылку и отправьте её человеку сами. Ссылка работает один раз, только с этим адресом эл. почты, и действует 7 дней.',
  copyLinkFor: (email: string) => `Копировать ссылку для ${email}`,
  /* The window's stage. */
  stageNobody: 'Здесь появятся те, кого вы приглашаете.',
  stageMany: (n: number) => `${count(n)} ${plural(n, { one: 'человек', few: 'человека', many: 'человек', other: 'человека' })}`,
}
