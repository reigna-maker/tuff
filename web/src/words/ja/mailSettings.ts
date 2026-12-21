import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'サーバー',
  hostPlaceholder: 'smtp.example.com',
  port: 'ポート',
  security: 'セキュリティ',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'なし',
  user: 'ユーザー名',
  userPlaceholder: '通常はメールアドレス',
  password: 'パスワード',
  key: 'APIキー',
  keyPlaceholder: 're_…',
  saved: '保存済み',
  sender: '送信元',
  senderPlaceholder: 'Tuff <tuff@example.com>',
  fromEnv: 'サーバーの環境変数で設定済み',
  fromEnvHint: '変更するには、.envのSMTP_URLまたはRESEND_API_KEYを編集してTuffを再起動してください。',
  via: (how: string, sender: string) => `${how}、送信元：${sender}`,
  couldntSave: '保存できませんでした。入力内容を確認して、もう一度お試しください。',
}
