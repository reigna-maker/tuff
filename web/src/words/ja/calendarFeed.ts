import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'カレンダーのリンク',
  about:
    'このワークスペースで日付のあるあなたのタスクと、あなたが参加する予定を載せた非公開リンクです。Googleカレンダー、Appleカレンダー、Outlookで購読できます。',
  get: 'リンクを取得',
  onSince: (day: string) => `${day}から有効`,
  lastRead: (when: string) => `最終読み込み：${when}`,
  notReadYet: 'まだカレンダーに読み込まれていません',
  newLink: '新しいリンクを取得',
  turnOff: 'オフにする',
  copyItNow: '今すぐこのリンクをコピーしてください。もう一度表示することはできません。',
  oldStopped: '以前のリンクは使えなくなりました。',
  anyone: 'このリンクを知っている人は誰でも、これらのタスクと予定のタイトルと日付を見られます。',
  copy: 'コピー',
  copied: 'コピーしました',
  openInApp: 'カレンダーアプリで開く',
  googleHow: 'Googleカレンダー：「他のカレンダー」の横の「+」›「URLで追加」を選び、リンクを貼り付けます。',
  appleHow: 'Appleカレンダー：iPhoneまたはMacで「カレンダーアプリで開く」を選びます。',
  failed: 'カレンダーのリンクを変更できませんでした。もう一度お試しください。',
  securityOn: 'カレンダーのリンクがオン',
  openSettings: 'カレンダーの設定',
  unreadStops: '90日間どのカレンダーにも読み込まれなかったリンクは使えなくなります。',
  alsoTurnsOff: 'ほかのデバイスからログアウトすると、カレンダーのリンクもオフになります。',
}
