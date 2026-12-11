import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Подключение агента — Compound',
  badLink: 'Эта ссылка для подключения недействительна. Начните заново в своём агенте.',
  didntWork: 'Не получилось. Попробуйте ещё раз.',
  connectAnAgent: 'Подключить агента',
  signInFirst: 'Сначала войдите в Compound, затем вы вернётесь сюда, чтобы разрешить доступ.',
  signIn: 'Войти',
  connectNamed: (agent: string) => `Подключить ${agent}`,
  wants: (agent: ReactNode) => <>{agent} хочет работать в Compound от вашего имени.</>,
  goesTo: (host: ReactNode) => <>После разрешения вы перейдёте на {host}. Если этот адрес вам незнаком, отмените.</>,
  workspace: 'Рабочее пространство',
  canChange: 'Сможет читать и изменять ваши проекты, задачи, документы и чаты — так же, как вы.',
  cantDelete: 'Не сможет ничего удалять или менять настройки рабочего пространства.',
  underYourName: 'Его действия будут видны под вашим именем. Отключить его можно в любой момент в разделе «Токены» вашего аккаунта.',
  signInAs: 'Войти как',
  you: (name: string) => `${name} (вы)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} хочет работать в Compound как {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Работает только в проектах агента ${agent} и с его правами.`,
  agentUnderName: (agent: string) =>
    `Его действия будут видны под именем агента ${agent}. Отключить его можно в любой момент на странице агента в разделе «Люди и агенты».`,
  access: 'Доступ',
  fullAccess: 'Полный доступ',
  readOnly: 'Только чтение',
  canOnlyRead: 'Сможет читать ваши проекты, задачи, документы и чаты — так же, как вы. Ничего изменить не сможет.',
  agentCanRead: (agent: string) => `Читает только в проектах агента ${agent}. Ничего изменить не может.`,
  agentOnlyReads: (agent: string) => `${agent} может только читать. Изменить это может тот, кто его подключил, на странице агента.`,
  allow: 'Разрешить',
  cancel: 'Отмена',
}
