import type * as en from '../postDetail.js'
import type { Words } from '../../data/words.js'

export const POST_DETAIL: Words<typeof en.POST_DETAIL> = {
  back: 'お知らせに戻る',
  subscribe: 'フォロー',
  subscribed: 'フォロー中',
  gone: 'このお知らせは表示できません。削除されたか、参加していないプロジェクトにあります。',
  unsaved: '保存できませんでした。もう一度お試しください。変更内容はそのまま残っています。',
  more: 'その他',
  linkCopied: 'リンクをコピーしました',
  couldNotCopy: 'リンクをコピーできませんでした',
  copyLink: 'リンクをコピー',
  deletePost: 'お知らせを削除',
  editPost: 'お知らせを編集',
  doneEditing: '完了',
  deleteTheirs: (who: string) => `${who}のお知らせを全員に対して削除しますか？直後なら元に戻せます。`,
  deleted: (title: string) => `「${title}」を削除しました`,
  keep: 'キャンセル',
  deleteIt: '削除',
  asked: (schedule: string) => ` · ${schedule}に質問`,
  whatAbout: '何についてのお知らせですか？',
  nothingWritten: 'まだ何も書かれていません。',
  draft: '下書き',
  publish: '公開',
  draftOnlyYou: 'この下書きはあなただけに表示されています',
  couldNotPublish: '公開できませんでした。もう一度お試しください。',
}
