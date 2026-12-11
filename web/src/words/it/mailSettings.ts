import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Server',
  hostPlaceholder: 'smtp.example.com',
  port: 'Porta',
  security: 'Sicurezza',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Nessuna',
  user: 'Nome utente',
  userPlaceholder: 'Di solito il tuo indirizzo email',
  password: 'Password',
  key: 'Chiave API',
  keyPlaceholder: 're_…',
  saved: 'Salvata',
  sender: 'Mittente',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: 'Impostato dall’ambiente del server',
  fromEnvHint: 'Per cambiarlo, modifica SMTP_URL o RESEND_API_KEY in .env e riavvia Compound.',
  via: (how: string, sender: string) => `${how}, da ${sender}`,
  couldntSave: 'Impossibile salvare. Controlla i campi e riprova.',
}
