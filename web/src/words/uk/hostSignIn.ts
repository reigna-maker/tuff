import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Увійти в «${name}»`,
  email: 'Електронна пошта',
  sendCode: 'Надіслати мені код',
  sentTo: (email: string) => `Ми надіслали код на ${email}. Він дійсний десять хвилин.`,
  noCode: 'Лист не прийшов? Перевірте адресу або попросіть того, хто вас запросив, додати її.',
  code: 'Код з листа',
  signIn: 'Увійти',
  otherAddress: 'Використати іншу пошту',
  newCode: 'Надіслати новий код',
  appCode: 'Код із застосунку або резервний код',
  wrongCode: 'Цей код не підійшов. Перевірте його або попросіть новий.',
  tooMany: 'Забагато спроб. Спробуйте ще раз за кілька хвилин.',
  couldNotSend: 'Не вдалося надіслати код. Спробуйте ще раз.',
  tuffAccount: 'Увійти з акаунтом Compound',
  notIn: (name: string) => `Цього акаунта немає в «${name}».`,
  providerFailed: 'Тут не вдалося увійти цим способом. Скористайтеся кодом з електронної пошти.',
  expired: 'Сеанс завершився. Увійдіть знову.',
  security: 'Вхід і безпека',
  securityHint: 'Пароль, двофакторна автентифікація, пристрої та підключені застосунки змінюються в Compound.',
  openTuff: 'Відкрити',
}
