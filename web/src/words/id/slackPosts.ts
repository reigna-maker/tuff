import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack belum disiapkan di server ini.',
  connect: 'Hubungkan Slack',
  connectAgain: 'Hubungkan lagi',
  connecting: 'Menghubungkan…',
  disconnect: 'Putuskan',
  connectedTo: (team: string) => `Terhubung ke ${team}`,
  connectHint: 'Setiap proyek dapat memposting kabarnya ke saluran Slack.',
  disconnectHint: 'Proyek berhenti memposting ke Slack, dan Tuff dihapus dari Slack.',
  broken: 'Slack berhenti menerima Tuff. Hubungkan lagi untuk melanjutkan.',
  previewsNeedAgain: 'Hubungkan lagi agar tautan Tuff yang ditempel di saluran proyek menampilkan pratinjau.',
  ownerConnects: 'Pemilik ruang kerja menghubungkan Slack di Pengaturan.',
  channel: 'Saluran Slack',
  noChannel: 'Tidak ada saluran',
  privateMark: 'pribadi',
  pickHint: 'Saluran pribadi muncul di sini setelah Anda menambahkan Tuff ke saluran itu: /invite @Tuff.',
  willPost: (channel: string) =>
    `Tugas baru, tugas yang selesai, komentar, dan pengumuman di proyek ini akan diposting di ${channel}. Tautan ke proyek ini yang ditempel di sana menampilkan pratinjau. Siapa pun di saluran itu dapat membacanya, meskipun mereka tidak ada di Tuff.`,
  postHere: (channel: string) => `Posting ke ${channel}`,
  posting: (channel: string, who: string) => `Memposting ke ${channel}, diatur oleh ${who}.`,
  stopped: (channel: string) => `Berhenti: Tuff tidak dapat lagi memposting di ${channel}. Pilih saluran lagi.`,
  stop: 'Berhenti memposting',
  aPrivateChannel: 'saluran pribadi',
}
