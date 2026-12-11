import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

/* An agent's name stands after "агента", so the name itself is never declined. */
export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Підключити агента — Compound',
  badLink: 'Це посилання для підключення недійсне. Почніть знову зі свого агента.',
  didntWork: 'Не вийшло. Спробуйте ще раз.',
  connectAnAgent: 'Підключити агента',
  signInFirst: 'Спершу увійдіть у Compound, а потім поверніться сюди, щоб дозволити доступ.',
  signIn: 'Увійти',
  connectNamed: (agent: string) => `Підключити ${agent}`,
  wants: (agent: ReactNode) => <>{agent} хоче працювати в Compound від вашого імені.</>,
  goesTo: (host: ReactNode) => <>Якщо ви дозволите, вас буде перенаправлено на {host}. Якщо ця адреса вам незнайома, скасуйте.</>,
  workspace: 'Робочий простір',
  canChange: 'Може читати й змінювати ваші проєкти, завдання, документи й чати так само, як ви.',
  cantDelete: 'Не може нічого видаляти чи змінювати налаштування робочого простору.',
  underYourName: 'Усе, що він робить, буде підписано вашим ім’ям. Відключити його можна будь-коли в розділі «Токени» вашого акаунта.',
  signInAs: 'Увійти як',
  you: (name: string) => `${name} (ви)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} хоче працювати в Compound як {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Працює лише в проєктах агента ${agent} і з його правами.`,
  agentUnderName: (agent: string) =>
    `Усе, що він робить, буде підписано іменем агента ${agent}. Відключити його можна будь-коли на сторінці агента ${agent} у розділі «Люди та агенти».`,
  access: 'Доступ',
  fullAccess: 'Повний доступ',
  readOnly: 'Лише читання',
  canOnlyRead: 'Може читати ваші проєкти, завдання, документи й чати так само, як ви. Нічого змінювати не може.',
  agentCanRead: (agent: string) => `Читає лише в проєктах агента ${agent}. Нічого змінювати не може.`,
  agentOnlyReads: (agent: string) => `${agent} може лише читати. Той, хто його підключив, може змінити це на його сторінці.`,
  allow: 'Дозволити',
  cancel: 'Скасувати',
}
