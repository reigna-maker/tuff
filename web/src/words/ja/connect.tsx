import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'エージェントを接続 — Tuff',
  badLink: 'この接続リンクは無効です。エージェントからもう一度始めてください。',
  didntWork: 'うまくいきませんでした。もう一度お試しください。',
  connectAnAgent: 'エージェントを接続',
  signInFirst: '先にTuffにログインしてください。そのあとここに戻って許可できます。',
  signIn: 'ログイン',
  connectNamed: (agent: string) => `${agent}を接続`,
  wants: (agent: ReactNode) => <>{agent}があなたとしてTuffで作業しようとしています。</>,
  goesTo: (host: ReactNode) => <>許可すると{host}に移動します。知らないアドレスならキャンセルしてください。</>,
  workspace: 'ワークスペース',
  canChange: 'あなたと同じように、プロジェクト、タスク、ドキュメント、チャットを読んだり変更したりできます。',
  cantDelete: '何かを削除したり、ワークスペースの設定を変更したりはできません。',
  underYourName: '行ったことはあなたの名前で表示されます。アカウントの「トークン」からいつでも接続を解除できます。',
  signInAs: 'ログインするアカウント',
  you: (name: string) => `${name}（あなた）`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client}が{agent}としてTuffで作業しようとしています。
    </>
  ),
  agentCanChange: (agent: string) => `${agent}のプロジェクトでのみ、${agent}の権限で作業します。`,
  agentUnderName: (agent: string) =>
    `行ったことは${agent}の名前で表示されます。「メンバーとエージェント」の${agent}のページからいつでも接続を解除できます。`,
  access: 'アクセス',
  fullAccess: 'フルアクセス',
  readOnly: '閲覧のみ',
  canOnlyRead: 'あなたと同じように、プロジェクト、タスク、ドキュメント、チャットを読めます。変更はできません。',
  agentCanRead: (agent: string) => `${agent}のプロジェクトでのみ読み取ります。変更はできません。`,
  agentOnlyReads: (agent: string) => `${agent}は閲覧のみです。接続した人がそのページで変更できます。`,
  allow: '許可',
  cancel: 'キャンセル',
}
