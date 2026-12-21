import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Takvim bağlantısı',
  about:
    'Bu çalışma alanında tarihi olan görevlerinize ve katıldığınız etkinliklere özel bir bağlantı. Google Takvim, Apple Takvim veya Outlook’ta abone olun.',
  get: 'Bağlantı al',
  onSince: (day: string) => `${day} tarihinden beri açık`,
  lastRead: (when: string) => `son okuma ${when}`,
  notReadYet: 'henüz bir takvim okumadı',
  newLink: 'Yeni bağlantı al',
  turnOff: 'Kapat',
  copyItNow: 'Bu bağlantıyı şimdi kopyalayın. Bir daha göremeyeceksiniz.',
  oldStopped: 'Eski bağlantı artık çalışmıyor.',
  anyone: 'Bu bağlantıya sahip herkes bu görevlerin ve etkinliklerin başlıklarını ve tarihlerini görebilir.',
  copy: 'Kopyala',
  copied: 'Kopyalandı',
  openInApp: 'Takvim uygulamasında aç',
  googleHow: 'Google Takvim: Diğer takvimler’in yanında + › URL’den seçeneğini seçin ve bağlantıyı yapıştırın.',
  appleHow: 'Apple Takvim: iPhone veya Mac’inizde Takvim uygulamasında aç’ı seçin.',
  failed: 'Takvim bağlantınız değiştirilemedi. Tekrar deneyin.',
  securityOn: 'Takvim bağlantısı açık',
  openSettings: 'Takvim ayarları',
  unreadStops: '90 gün boyunca hiçbir takvimin okumadığı bir bağlantı çalışmayı durdurur.',
  alsoTurnsOff: 'Diğer cihazlarda oturumu kapatmak takvim bağlantınızı da kapatır.',
}
