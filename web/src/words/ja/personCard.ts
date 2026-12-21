import type * as en from '../personCard.js'
import type { Words } from '../../data/words.js'

export const PERSON_CARD: Words<typeof en.PERSON_CARD> = {
  about: (name: string) => `${name}について`,
  openTheirPage: '「メンバーとエージェント」でページを開く',
  couldNotLoad: 'このプロフィールを読み込めませんでした。',
  removed: 'このワークスペースから外れています',
  removedSays: 'メッセージとタスクはそのまま残ります。このワークスペースにはログインできません。',
  localTime: (clock: string) => `現地時間 ${clock}`,
  message: 'メッセージ',
  projectsYouShare: '共通のプロジェクト',
  nOpen: (n: number) => `未完了${n}件`,
  nOverdue: (n: number) => `期限切れ${n}件`,
  nDone: (n: number) => `30日間で${n}件完了`,
  assignedTo: (self: boolean, name: string, n: number) => `担当：${self ? 'あなた' : name} · 未完了${n}件`,
}
