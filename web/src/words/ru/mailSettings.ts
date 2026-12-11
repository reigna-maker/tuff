import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Сервер',
  hostPlaceholder: 'smtp.example.com',
  port: 'Порт',
  security: 'Защита',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Нет',
  user: 'Имя пользователя',
  userPlaceholder: 'Обычно ваш адрес эл. почты',
  password: 'Пароль',
  key: 'Ключ API',
  keyPlaceholder: 're_…',
  saved: 'Сохранено',
  sender: 'Отправитель',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: 'Задано в окружении сервера',
  fromEnvHint: 'Чтобы изменить, отредактируйте SMTP_URL или RESEND_API_KEY в .env и перезапустите Compound.',
  via: (how: string, sender: string) => `${how}, отправитель: ${sender}`,
  couldntSave: 'Не удалось сохранить. Проверьте поля и попробуйте ещё раз.',
}
