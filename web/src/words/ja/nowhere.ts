import type * as en from '../nowhere.js'
import type { Words } from '../../data/words.js'

export const NOWHERE: Words<typeof en.NOWHERE> = {
  title: 'ワークスペースがありません',
  body: 'まだどのワークスペースにも参加していません。',
  create: 'ワークスペースを作成',
  cantCreate: 'ワークスペースに招待してもらうよう依頼してください。',
  invited: '招待',
  join: '参加',
  fromEmail: (host: string) => `メールのリンクを使用 · ${host}`,
  joining: '参加中…',
  couldntJoin: '参加できませんでした。もう一度お試しください。',
  signedInAs: (email: string) => `${email}でログイン中`,
  signOut: 'ログアウト',
  deleteAccount: 'アカウントを削除',
}
