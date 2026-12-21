import type * as en from '../agentMessages.js'
import type { Words } from '../../data/words.js'

export const AGENT_MESSAGES: Words<typeof en.AGENT_MESSAGES> = {
  now: '今の作業に追加',
  nowHint: (name: string) => `${name}がステップの合間に読みます`,
  next: '次の実行',
  nextHint: (name: string) => `${name}がこの実行の終了時に読みます`,
  restart: 'やり直す',
  restartHint: 'この実行を止め、あなたのメッセージで最初からやり直します',
  notSent: (name: string) => `${name}には送信しない`,
  notSentHint: 'コメントとしてだけ残ります。メンションしない限りエージェントには届きません。',
  how: (name: string) => `${name}への届け方`,
  waitingFor: (name: string) => `${name}の次の実行を待っています`,
  sentWhenContinues: '再開時に送信されます',
  edit: '編集',
  remove: '削除',
  couldntRemove: '削除できませんでした。もう一度お試しください。',
  sent: (name: string) => `${name}に送信しました`,
  waits: (name: string) => `${name}の次の実行を待っています`,
  restarting: (name: string) => `${name}がこのメッセージでやり直します`,
  got: (name: string) => `${name}に届きました`,
  removed: (name: string) => `${name}の待ち行列から削除しました`,
}
