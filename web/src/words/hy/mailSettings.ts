import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: 'Սերվեր',
  hostPlaceholder: 'smtp.example.com',
  port: 'Պորտ',
  security: 'Անվտանգություն',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: 'Չկա',
  user: 'Օգտանուն',
  userPlaceholder: 'Սովորաբար՝ Ձեր էլ. հասցեն',
  password: 'Գաղտնաբառ',
  key: 'API բանալի',
  keyPlaceholder: 're_…',
  saved: 'Պահված է',
  sender: 'Ուղարկող',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: 'Սահմանված է սերվերի միջավայրով',
  fromEnvHint: 'Փոխելու համար խմբագրեք SMTP_URL կամ RESEND_API_KEY փոփոխականը .env ֆայլում և վերագործարկեք Compound-ը։',
  via: (how: string, sender: string) => `${how}, ուղարկող՝ ${sender}`,
  couldntSave: 'Չհաջողվեց պահել։ Ստուգեք դաշտերը և նորից փորձեք։',
}
