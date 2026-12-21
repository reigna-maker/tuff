import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorizationヘッダー',
  hint: '独自のキーを求める受信側向けです。毎回の配信で送信され、二度と表示されません。',
  set: '設定済み',
  notSet: '未設定',
  add: '追加',
  replace: '置き換え',
  remove: '削除',
  save: '保存',
  cancel: 'キャンセル',
  placeholder: 'Bearer …',
  bad: '1行のプレーンテキストで、1KBまでにしてください。',
  couldnt: 'ヘッダーを保存できませんでした。もう一度お試しください。',
  routine: 'Claude Codeルーティン',
  routineUrl: 'ルーティンのURL',
  routineUrlHint: 'claude.ai/code/routinesのルーティンのAPIトリガーから取得します。',
  routineRights:
    'ルーティン用にTuffのMCPコネクタを接続するときは、このエージェントとしてログインしてください。そうすると、このエージェントの権限とプロジェクトで動作します。あなたとしてログインすると、あなたの権限すべてを持ちます。',
  routineToken: 'ルーティンのトークン',
  routineTokenHint: 'Authorizationとして送信されます。1時間に30回まで実行され、それ以上はTuffから送信しません。',
  routineBadUrl: 'ルーティンのURLを使ってください：https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: '1時間に30回まで実行します。',
  routineMade:
    'トークンを今すぐコピーしてください。二度と表示されません。ルーティンはTuffのMCPコネクタ、またはこのトークンを使って読み取りと返信をします。',
}
