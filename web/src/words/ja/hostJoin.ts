import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `${where}に参加`,
  yourName: '名前',
  email: 'メールアドレス',
  joinButton: '参加',
  joining: '参加しています…',
  enterBoth: '名前とメールアドレスを入力してください。',
  enterName: '名前を入力してください。',
  sentTo: (email: string) => `${email}にコードを送りました。参加するにはコードを入力してください。有効期間は10分です。`,
  code: 'メールに届いたコード',
  appCode: 'アプリのコード、またはバックアップコード',
  wrongCode: 'コードが正しくありません。確認するか、新しいコードをリクエストしてください。',
  otherAddress: '別のメールアドレスを使う',
  newCode: '新しいコードを送信',
  tooMany: '試行回数が多すぎます。数分後にもう一度お試しください。',
  couldntJoin: '参加できませんでした。もう一度お試しください。',
  confirmFirst: '先にメールアドレスを確認してください。送ったリンクを開いてから、この招待に戻ってください。',
  noLonger: 'この招待は無効になりました。招待した人に新しい招待をリクエストしてください。',
  sameEmail: 'すでにTuffをお使いですか？同じメールアドレスを使ってください。',
}
