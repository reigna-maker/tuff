import { say } from '../data/words.js'

/** Setting up email — `ui/MailSettings.tsx`, on the setup screen and in Server settings. */
export const MAIL_SETTINGS = say('mailSettings', 'MAIL_SETTINGS', {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Server',
  hostPlaceholder: 'smtp.example.com',
  port: 'Port',
  security: 'Security',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'None',
  user: 'Username',
  userPlaceholder: 'Usually your email address',
  password: 'Password',
  key: 'API key',
  keyPlaceholder: 're_…',
  saved: 'Saved',
  sender: 'Send from',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: 'Set by the server’s environment',
  fromEnvHint: 'To change it, edit SMTP_URL or RESEND_API_KEY in .env and restart Compound.',
  via: (how: string, sender: string) => `${how}, from ${sender}`,
  couldntSave: 'Couldn’t save. Check the fields and try again.',
})
