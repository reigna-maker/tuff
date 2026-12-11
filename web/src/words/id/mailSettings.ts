import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Server',
  hostPlaceholder: 'smtp.example.com',
  port: 'Port',
  security: 'Keamanan',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Tidak ada',
  user: 'Nama pengguna',
  userPlaceholder: 'Biasanya alamat email Anda',
  password: 'Kata sandi',
  key: 'Kunci API',
  keyPlaceholder: 're_…',
  saved: 'Tersimpan',
  sender: 'Kirim dari',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: 'Diatur oleh environment server',
  fromEnvHint: 'Untuk mengubahnya, edit SMTP_URL atau RESEND_API_KEY di .env lalu mulai ulang Compound.',
  via: (how: string, sender: string) => `${how}, dari ${sender}`,
  couldntSave: 'Tidak dapat menyimpan. Periksa isian lalu coba lagi.',
}
