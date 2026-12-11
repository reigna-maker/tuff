import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Сервер',
  hostPlaceholder: 'smtp.example.com',
  port: 'Порт',
  security: 'Безпека',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Немає',
  user: 'Ім’я користувача',
  userPlaceholder: 'Зазвичай ваша адреса електронної пошти',
  password: 'Пароль',
  key: 'Ключ API',
  keyPlaceholder: 're_…',
  saved: 'Збережено',
  sender: 'Відправник',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: 'Задано в середовищі сервера',
  fromEnvHint: 'Щоб змінити, відредагуйте SMTP_URL або RESEND_API_KEY у .env і перезапустіть Compound.',
  via: (how: string, sender: string) => `${how}, від ${sender}`,
  couldntSave: 'Не вдалося зберегти. Перевірте поля і спробуйте ще раз.',
}
