import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

/* `where` is a workspace's name, or `theWorkspace` when the name is not known:
   a name goes in quotes after the noun, so it is never declined. */
const THE = 'робочий простір'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Приєднатися — Compound',
  docTitleIn: (workspace: string) => `Приєднатися — ${workspace}`,
  couldntJoin: 'Не вдалося приєднатися. Спробуйте ще раз.',
  enterAll: 'Введіть своє ім’я, електронну пошту й пароль.',
  codeMismatch: 'Цей код не збігається.',
  confirmFirst: 'Спершу підтвердьте електронну пошту. Відкрийте посилання, яке ми надіслали, виберіть пароль, а потім приєднуйтеся.',
  confirmFirstNoMail:
    'Вашу електронну пошту не підтверджено, а цей сервер поки не може надсилати листи. Попросіть власника сервера налаштувати пошту або запросити вас знову.',
  noLonger: 'Це посилання більше не дійсне',
  noLongerBody: 'Його вже використали, термін його дії минув або його скасували. Попросіть нове в того, хто вас запросив.',
  theWorkspace: THE,
  alreadyIn: (where: string) => (where === THE ? 'Ви вже в цьому робочому просторі' : `Ви вже в робочому просторі «${where}»`),
  signedInAnd: (name: string, where: string) =>
    where === THE
      ? `Ви ввійшли як ${name}, і цей робочий простір — один із ваших.`
      : `Ви ввійшли як ${name}, і «${where}» — один із ваших робочих просторів.`,
  open: (where: string) => (where === THE ? 'Відкрити робочий простір' : `Відкрити «${where}»`),
  join: (where: string) => (where === THE ? 'Приєднатися до робочого простору' : `Приєднатися до «${where}»`),
  signedInAs: (name: string, email: string) => `Ви ввійшли як ${name} (${email}).`,
  sentTo: (email: string) => `Це запрошення надіслано на ${email}.`,
  joining: 'Приєднання…',
  anotherAccount: 'Використати інший акаунт',
  newOrNot: 'Уперше в Compound? Виберіть пароль. Уже маєте акаунт? Вкажіть його електронну пошту й пароль.',
  yourName: 'Ваше ім’я',
  email: 'Електронна пошта',
  code: 'Код із застосунку або резервний код',
  joinButton: 'Приєднатися',
}
