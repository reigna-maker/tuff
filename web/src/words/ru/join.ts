import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

/* A workspace's name stands after the word, in quotes, so it never has to inflect;
   with no name, the word alone. */
const WS = 'рабочее пространство'
const named = (where: string) => (where === WS ? '' : ` «${where}»`)

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Присоединиться — Compound',
  docTitleIn: (workspace: string) => `Присоединиться — ${workspace}`,
  couldntJoin: 'Не удалось присоединиться. Попробуйте ещё раз.',
  enterAll: 'Введите имя, эл. почту и пароль.',
  codeMismatch: 'Код не совпадает.',
  confirmFirst: 'Сначала подтвердите эл. почту. Откройте ссылку из нашего письма, чтобы выбрать пароль, а затем присоединитесь.',
  confirmFirstNoMail:
    'Ваша эл. почта не подтверждена, а этот сервер пока не может отправлять письма. Попросите владельца сервера настроить почту или пригласить вас снова.',
  noLonger: 'Эта ссылка больше не действует',
  noLongerBody: 'Её уже использовали, срок её действия истёк или её отменили. Попросите новую у того, кто вас пригласил.',
  theWorkspace: WS,
  alreadyIn: (where: string) => `Вы уже в рабочем пространстве${named(where)}`,
  signedInAnd: (name: string, where: string) => `Вы вошли как ${name}, и рабочее пространство${named(where)} — одно из ваших.`,
  open: (where: string) => (where === WS ? 'Открыть рабочее пространство' : `Открыть «${where}»`),
  join: (where: string) => `Присоединиться к рабочему пространству${named(where)}`,
  signedInAs: (name: string, email: string) => `Вы вошли как ${name} (${email}).`,
  sentTo: (email: string) => `Это приглашение отправлено на ${email}.`,
  joining: 'Присоединение…',
  anotherAccount: 'Другой аккаунт',
  newOrNot: 'Впервые в Compound? Придумайте пароль. Уже есть аккаунт? Введите его эл. почту и пароль.',
  yourName: 'Ваше имя',
  email: 'Эл. почта',
  code: 'Код из приложения или резервный код',
  joinButton: 'Присоединиться',
}
