import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Servidor',
  hostPlaceholder: 'smtp.ejemplo.com',
  port: 'Puerto',
  security: 'Seguridad',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Ninguna',
  user: 'Nombre de usuario',
  userPlaceholder: 'Normalmente, tu dirección de correo',
  password: 'Contraseña',
  key: 'Clave de API',
  keyPlaceholder: 're_…',
  saved: 'Guardada',
  sender: 'Remitente',
  senderPlaceholder: 'Compound <tuff@ejemplo.com>',
  fromEnv: 'Definido por el entorno del servidor',
  fromEnvHint: 'Para cambiarlo, edita SMTP_URL o RESEND_API_KEY en .env y reinicia Compound.',
  via: (how: string, sender: string) => `${how}, desde ${sender}`,
  couldntSave: 'No se pudo guardar. Revisa los campos e inténtalo de nuevo.',
}
