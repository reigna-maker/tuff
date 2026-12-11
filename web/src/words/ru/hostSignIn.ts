import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Вход: ${name}`,
  email: 'Эл. почта',
  sendCode: 'Прислать код на почту',
  sentTo: (email: string) => `Мы отправили код на ${email}. Он действует десять минут.`,
  noCode: 'Письма нет? Проверьте адрес или попросите того, кто вас пригласил, добавить его.',
  code: 'Код из письма',
  signIn: 'Войти',
  otherAddress: 'Другой адрес эл. почты',
  newCode: 'Отправить новый код',
  appCode: 'Код из приложения или резервный код',
  wrongCode: 'Код не подошёл. Проверьте его или запросите новый.',
  tooMany: 'Слишком много попыток. Попробуйте через несколько минут.',
  couldNotSend: 'Не удалось отправить код. Попробуйте ещё раз.',
  tuffAccount: 'Войти через аккаунт Compound',
  notIn: (name: string) => `Этого аккаунта нет в рабочем пространстве «${name}».`,
  providerFailed: 'Здесь этот способ входа не сработал. Используйте код из письма.',
  expired: 'Сеанс истёк. Войдите снова.',
  security: 'Вход и безопасность',
  securityHint: 'Пароль, двухфакторная аутентификация, устройства и подключённые приложения меняются в Compound.',
  openTuff: 'Открыть',
}
