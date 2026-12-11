import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Serveur',
  hostPlaceholder: 'smtp.exemple.com',
  port: 'Port',
  security: 'Sécurité',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Aucune',
  user: 'Nom d’utilisateur',
  userPlaceholder: 'Souvent votre adresse e-mail',
  password: 'Mot de passe',
  key: 'Clé API',
  keyPlaceholder: 're_…',
  saved: 'Enregistré',
  sender: 'Expéditeur',
  senderPlaceholder: 'Compound <tuff@exemple.com>',
  fromEnv: 'Défini par l’environnement du serveur',
  fromEnvHint: 'Pour le modifier, changez SMTP_URL ou RESEND_API_KEY dans .env et redémarrez Compound.',
  via: (how: string, sender: string) => `${how}, expéditeur ${sender}`,
  couldntSave: 'Impossible d’enregistrer. Vérifiez les champs et réessayez.',
}
