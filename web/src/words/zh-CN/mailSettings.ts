import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: '服务器',
  hostPlaceholder: 'smtp.example.com',
  port: '端口',
  security: '安全',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: '无',
  user: '用户名',
  userPlaceholder: '通常是你的邮箱地址',
  password: '密码',
  key: 'API 密钥',
  keyPlaceholder: 're_…',
  saved: '已保存',
  sender: '发件人',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: '由服务器环境变量设置',
  fromEnvHint: '如需更改，请在 .env 中编辑 SMTP_URL 或 RESEND_API_KEY，然后重启 Compound。',
  via: (how: string, sender: string) => `${how}，发件人 ${sender}`,
  couldntSave: '无法保存。请检查各项后重试。',
}
