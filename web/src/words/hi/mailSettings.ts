import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'सर्वर',
  hostPlaceholder: 'smtp.example.com',
  port: 'पोर्ट',
  security: 'सुरक्षा',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'कोई नहीं',
  user: 'यूज़रनेम',
  userPlaceholder: 'आम तौर पर आपका ईमेल पता',
  password: 'पासवर्ड',
  key: 'API कुंजी',
  keyPlaceholder: 're_…',
  saved: 'सेव है',
  sender: 'भेजने वाला',
  senderPlaceholder: 'Tuff <tuff@example.com>',
  fromEnv: 'सर्वर के एनवायरनमेंट से सेट है',
  fromEnvHint: 'इसे बदलने के लिए .env में SMTP_URL या RESEND_API_KEY बदलें और Tuff को रीस्टार्ट करें।',
  via: (how: string, sender: string) => `${how}, ${sender} से`,
  couldntSave: 'सेव नहीं हो सका। फ़ील्ड जांचें और फिर से कोशिश करें।',
}
