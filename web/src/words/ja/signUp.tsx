import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'はじめる — Tuff',
  tooMany: '試行回数が多すぎます。数分待ってから、もう一度お試しください。',
  couldntCreate: 'アカウントを作成できませんでした。入力内容を確認して、もう一度お試しください。',
  couldntReach: 'Tuffに接続できませんでした。接続を確認して、もう一度お試しください。',
  checkEmail: 'メールを確認してください。',
  differentEmail: '別のメールアドレスを使用',
  start: 'ワークスペースを始めましょう。',
  yourName: '名前',
  email: 'メールアドレス',
  notAnEmail: 'メールアドレスの形式ではないようです。',
  creating: '送信中…',
  create: '続行',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      メールアドレスの確認とパスワードの設定用リンクをメールでお送りします。続行すると、{terms}と{privacy}に同意したことになります。
    </>
  ),
  terms: '利用規約',
  privacy: 'プライバシーポリシー',
  haveAccount: 'アカウントをお持ちですか？',
  signIn: 'ログイン',
  noMailTitle: 'メールが設定されていません。',
  noMail: 'このサーバーはまだメールを送信できないため、新規登録に必要なリンクを送れません。ここにいる誰かに招待を依頼してください。',
  closedTitle: '新規登録は受け付けていません。',
  closed: 'このサーバーは招待された人だけが参加できます。ここにいる誰かに招待を依頼してください。',
}
