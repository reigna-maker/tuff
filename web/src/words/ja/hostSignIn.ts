import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `${name}にログイン`,
  email: 'メールアドレス',
  sendCode: 'メールでコードを受け取る',
  sentTo: (email: string) => `${email}にコードを送りました。有効期間は10分です。`,
  noCode: 'メールが届きませんか？アドレスを確認するか、招待した人にこのアドレスを追加するよう依頼してください。',
  code: 'メールに届いたコード',
  signIn: 'ログイン',
  otherAddress: '別のメールアドレスを使う',
  newCode: '新しいコードを送信',
  appCode: 'アプリのコード、またはバックアップコード',
  wrongCode: 'コードが正しくありません。確認するか、新しいコードをリクエストしてください。',
  tooMany: '試行回数が多すぎます。数分後にもう一度お試しください。',
  couldNotSend: 'コードを送信できませんでした。もう一度お試しください。',
  tuffAccount: 'Tuffアカウントを使う',
  notIn: (name: string) => `このアカウントは${name}に参加していません。`,
  providerFailed: 'ここではその方法でログインできませんでした。代わりにメールに届いたコードを使ってください。',
  expired: 'ログインの有効期限が切れました。もう一度ログインしてください。',
  security: 'ログインとセキュリティ',
  securityHint: 'パスワード、2要素認証、デバイス、接続済みのアプリはTuffで変更します。',
  openTuff: '開く',
}
