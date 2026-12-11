import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Sunucu',
  hostPlaceholder: 'smtp.ornek.com',
  port: 'Bağlantı noktası',
  security: 'Güvenlik',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Yok',
  user: 'Kullanıcı adı',
  userPlaceholder: 'Genellikle e-posta adresiniz',
  password: 'Şifre',
  key: 'API anahtarı',
  keyPlaceholder: 're_…',
  saved: 'Kaydedildi',
  sender: 'Gönderen',
  senderPlaceholder: 'Compound <tuff@ornek.com>',
  fromEnv: 'Sunucunun ortamı tarafından ayarlandı',
  fromEnvHint: 'Değiştirmek için .env dosyasında SMTP_URL veya RESEND_API_KEY değerini düzenleyin ve Compound’ı yeniden başlatın.',
  via: (how: string, sender: string) => `${how}, gönderen: ${sender}`,
  couldntSave: 'Kaydedilemedi. Alanları kontrol edip tekrar deneyin.',
}
