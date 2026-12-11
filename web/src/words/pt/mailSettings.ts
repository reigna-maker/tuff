import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Servidor',
  hostPlaceholder: 'smtp.exemplo.com',
  port: 'Porta',
  security: 'Segurança',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Nenhuma',
  user: 'Nome de usuário',
  userPlaceholder: 'Normalmente, seu endereço de e-mail',
  password: 'Senha',
  key: 'Chave de API',
  keyPlaceholder: 're_…',
  saved: 'Salvo',
  sender: 'Remetente',
  senderPlaceholder: 'Compound <tuff@exemplo.com>',
  fromEnv: 'Definido pelo ambiente do servidor',
  fromEnvHint: 'Para alterar, edite SMTP_URL ou RESEND_API_KEY no .env e reinicie o Compound.',
  via: (how: string, sender: string) => `${how}, remetente ${sender}`,
  couldntSave: 'Não foi possível salvar. Confira os campos e tente novamente.',
}
