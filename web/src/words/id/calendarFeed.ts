import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Tautan kalender',
  about:
    'Tautan pribadi ke tugas Anda yang bertanggal dan acara yang Anda ikuti di ruang kerja ini. Berlangganan di Google Kalender, Kalender Apple, atau Outlook.',
  get: 'Dapatkan tautan',
  onSince: (day: string) => `Aktif sejak ${day}`,
  lastRead: (when: string) => `terakhir dibaca ${when}`,
  notReadYet: 'belum dibaca oleh kalender',
  newLink: 'Dapatkan tautan baru',
  turnOff: 'Nonaktifkan',
  copyItNow: 'Salin tautan ini sekarang. Anda tidak akan melihatnya lagi.',
  oldStopped: 'Tautan lama tidak berfungsi lagi.',
  anyone: 'Siapa pun yang memiliki tautan ini dapat melihat judul dan tanggal tugas dan acara ini.',
  copy: 'Salin',
  copied: 'Disalin',
  openInApp: 'Buka di aplikasi kalender',
  googleHow: 'Google Kalender: di samping Kalender lain, pilih + › Dari URL, lalu tempel tautannya.',
  appleHow: 'Kalender Apple: pilih Buka di aplikasi kalender di iPhone atau Mac Anda.',
  failed: 'Tidak dapat mengubah tautan kalender Anda. Coba lagi.',
  securityOn: 'Tautan kalender aktif',
  openSettings: 'Pengaturan kalender',
  unreadStops: 'Tautan yang tidak dibaca kalender mana pun selama 90 hari berhenti berfungsi.',
  alsoTurnsOff: 'Keluar dari perangkat lain juga menonaktifkan tautan kalender Anda.',
}
