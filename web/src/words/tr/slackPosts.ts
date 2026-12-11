import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Bu sunucuda Slack ayarlanmamış.',
  connect: 'Slack’i bağla',
  connectAgain: 'Yeniden bağla',
  connecting: 'Bağlanıyor…',
  disconnect: 'Bağlantıyı kes',
  connectedTo: (team: string) => `Bağlı: ${team}`,
  connectHint: 'Her proje kendi haberlerini bir Slack kanalında paylaşabilir.',
  disconnectHint: 'Projeler Slack’te paylaşım yapmayı bırakır ve Compound Slack’ten kaldırılır.',
  broken: 'Slack, Compound’ı kabul etmeyi bıraktı. Devam etmek için yeniden bağlayın.',
  previewsNeedAgain: 'Bir projenin kanalına yapıştırılan Compound bağlantılarının önizleme göstermesi için yeniden bağlayın.',
  ownerConnects: 'Slack’i çalışma alanı sahibi Ayarlar bölümünden bağlar.',
  channel: 'Slack kanalı',
  noChannel: 'Kanal yok',
  privateMark: 'özel',
  pickHint: 'Özel kanallar, Compound’ı onlara eklediğinizde burada görünür: /invite @Compound.',
  willPost: (channel: string) =>
    `Bu projedeki yeni görevler, tamamlanan görevler, yorumlar ve duyurular şu kanalda paylaşılacak: ${channel}. Oraya yapıştırılan bu projenin bağlantıları önizleme gösterir. O kanaldaki herkes, Compound’ta olmasa bile bunları okuyabilir.`,
  postHere: (channel: string) => `Şurada paylaş: ${channel}`,
  posting: (channel: string, who: string) => `Paylaşılan kanal: ${channel}. Ayarlayan: ${who}.`,
  stopped: (channel: string) => `Durduruldu: Compound artık şurada paylaşım yapamıyor: ${channel}. Yeniden bir kanal seçin.`,
  stop: 'Paylaşımı durdur',
  aPrivateChannel: 'özel bir kanal',
}
