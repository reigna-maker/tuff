import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: '参加 — Tuff',
  docTitleIn: (workspace: string) => `参加 — ${workspace}`,
  couldntJoin: '参加できませんでした。もう一度お試しください。',
  enterAll: '名前、メールアドレス、パスワードを入力してください。',
  codeMismatch: 'コードが一致しませんでした。',
  confirmFirst: '先にメールアドレスを確認してください。お送りしたリンクを開いてパスワードを設定してから参加してください。',
  confirmFirstNoMail:
    'メールアドレスが確認されておらず、このサーバーはまだメールを送信できません。サーバーのオーナーに、メールの設定か再招待を依頼してください。',
  noLonger: 'このリンクは無効になっています',
  noLongerBody: 'すでに使用されたか、期限切れか、取り消されています。招待した人に新しいリンクを依頼してください。',
  theWorkspace: 'ワークスペース',
  alreadyIn: (where: string) => `すでに${where}に参加しています`,
  signedInAnd: (name: string, where: string) => `${name}としてログインしています。${where}はあなたのワークスペースの1つです。`,
  open: (where: string) => `${where}を開く`,
  join: (where: string) => `${where}に参加`,
  signedInAs: (name: string, email: string) => `${name}（${email}）としてログインしています。`,
  sentTo: (email: string) => `この招待は${email}宛てに送信されました。`,
  joining: '参加中…',
  anotherAccount: '別のアカウントを使用',
  newOrNot:
    'Tuffは初めてですか？パスワードを設定してください。アカウントをお持ちの場合は、そのメールアドレスとパスワードを使用してください。',
  yourName: '名前',
  email: 'メールアドレス',
  code: 'アプリのコード、またはバックアップコード',
  joinButton: '参加',
}
