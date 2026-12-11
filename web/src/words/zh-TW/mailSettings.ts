import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: '伺服器',
  hostPlaceholder: 'smtp.example.com',
  port: '連接埠',
  security: '安全性',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: '無',
  user: '使用者名稱',
  userPlaceholder: '通常是你的電子郵件地址',
  password: '密碼',
  key: 'API 金鑰',
  keyPlaceholder: 're_…',
  saved: '已儲存',
  sender: '寄件者',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: '由伺服器的環境變數設定',
  fromEnvHint: '如要變更，請在 .env 中編輯 SMTP_URL 或 RESEND_API_KEY，然後重新啟動 Compound。',
  via: (how: string, sender: string) => `${how}，寄件者 ${sender}`,
  couldntSave: '無法儲存。請檢查各欄位後再試一次。',
}
