import type * as en from '../scheduled.js'
import type { Words } from '../../data/words.js'

export const SCHEDULED: Words<typeof en.SCHEDULED> = {
  schedule: 'メッセージを予約',
  later: 'あとで送信を予約',
  tomorrowAt: (time: string) => `明日 ${time}`,
  mondayAt: (time: string) => `月曜日 ${time}`,
  custom: 'カスタム日時',
  set: '予約',
  heading: '予約済み',
  sends: (when: string) => `${when}に送信`,
  sendNow: '今すぐ送信',
  edit: '編集',
  reschedule: '時刻を変更',
  remove: '削除',
  seeAll: (n: number) => `${n}件すべて表示`,
  notSent: '未送信',
  roomLost: 'そのチャットではメッセージを送信できません。',
  threadLost: '返信先のメッセージは削除されました。',
  failed: '送信できませんでした。',
  goneRoom: '参加していないチャット',
  inThread: 'スレッドで返信',
  past: 'その時刻はすでに過ぎています。',
  couldNot: 'メッセージを予約できませんでした。もう一度お試しください。',
  couldNotSend: 'メッセージを送信できませんでした。もう一度お試しください。',
}
