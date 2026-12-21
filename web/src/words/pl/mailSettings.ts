import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Serwer',
  hostPlaceholder: 'smtp.example.com',
  port: 'Port',
  security: 'Zabezpieczenia',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Brak',
  user: 'Nazwa użytkownika',
  userPlaceholder: 'Zwykle twój adres e-mail',
  password: 'Hasło',
  key: 'Klucz API',
  keyPlaceholder: 're_…',
  saved: 'Zapisano',
  sender: 'Nadawca',
  senderPlaceholder: 'Tuff <tuff@example.com>',
  fromEnv: 'Ustawione w środowisku serwera',
  fromEnvHint: 'Aby to zmienić, edytuj SMTP_URL lub RESEND_API_KEY w .env i uruchom ponownie Tuff.',
  via: (how: string, sender: string) => `${how}, nadawca: ${sender}`,
  couldntSave: 'Nie udało się zapisać. Sprawdź pola i spróbuj ponownie.',
}
