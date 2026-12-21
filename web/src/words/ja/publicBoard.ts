import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: '共有されていません — Tuff',
  notShared: 'このボードは共有されていません。',
  notSharedBody: 'リンクがオフにされたか、プロジェクトがアーカイブまたは削除された可能性があります。',
  lockedTitle: 'パスワードが必要です — Tuff',
  locked: 'パスワードを入力',
  lockedBody: 'このリンクを送った人にパスワードを聞いてください。',
  password: 'パスワード',
  unlock: 'ボードを見る',
  wrongPassword: 'パスワードが違います。',
  tooMany: '試行回数が多すぎます。しばらくしてからもう一度お試しください。',
  couldntLoad: 'ボードを読み込めませんでした。もう一度お試しください。',
  viewOnly: '閲覧のみ',
  steps: 'ステップ',
  close: '閉じる',
  taskGone: 'このタスクはもうボードにありません。',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'ボードをWebで共有',
  on: 'ボードをWebで共有',
  hint: 'リンクを知っている人は誰でも、サインインせずにボードを見てタスクを開けます。変更はできません。',
  managersOnly: 'このプロジェクトを管理する人だけが変更できます。',
  archived: 'ボードを共有するには、プロジェクトのアーカイブを解除してください。',
  link: 'リンク',
  copy: 'コピー',
  copied: 'コピーしました',
  open: '開く',
  password: 'パスワード',
  noPassword: 'なし。リンクを知っている人は誰でもボードを見られます。',
  hasPassword: '設定済み。ボードは最初にパスワードを求めます。',
  setPassword: 'パスワードを設定',
  change: '変更',
  remove: '削除',
  newPassword: '新しいパスワード',
  save: '保存',
  cancel: 'キャンセル',
  tooShort: '8文字以上にしてください。',
  couldntSave: '保存できませんでした。もう一度お試しください。',
  shared: 'Webで共有中のボード',
}
