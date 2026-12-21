import type * as en from '../slackImport.js'
import type { Words } from '../../data/words.js'

export const SLACK_IMPORT: Words<typeof en.SLACK_IMPORT> = {
  noChannels: 'このエクスポートにはチャンネルがありません。',
  notAnExport:
    'このファイルをSlackのエクスポートとして読み込めませんでした。Slackの「データのインポート/エクスポート」から取得した.zipを使ってください。',
  stopped: 'インポートが途中で止まりました。届いたメッセージは残りますが、残りはここで追加できません。',
  attachedInSlack: (name: string) => `Slackで添付：${name}`,
  importFromSlack: 'Slackからインポート',
  howTo: 'Slackからエクスポートする方法',
  progress: (done: number, of: number, what: 'files' | 'messages') => `${what === 'files' ? 'ファイル' : 'メッセージ'} ${of}件中${done}件`,
  brings: 'スレッド、名前、時刻、ファイルをインポートします。',
  import: 'インポート',
  days: (n: number) => `${n}日`,
  gotIt: 'OK',
  freePlan:
    '標準のエクスポートに含まれるのはパブリックチャンネルだけです。プライベートチャンネルとダイレクトメッセージには、Slackの有料プランと、すべての会話のエクスポートに対するSlackの承認が必要です。Slackのフリープランでは、直近90日間のメッセージとファイルがエクスポートされます。',
  step1: 'ワークスペースの設定を開く',
  step1Said:
    'パソコンのSlackで、サイドバーの「管理者」をクリックし、「ワークスペースの設定」を選びます。これができるのはSlackワークスペースのオーナーと管理者だけです。',
  home: 'ホーム',
  dms: 'DM',
  admin: '管理者',
  manageMembers: 'メンバーを管理する',
  workspaceSettings: 'ワークスペースの設定',
  billing: '請求',
  step2: 'セキュリティ → データのインポート/エクスポート',
  step2Said: 'ブラウザでワークスペースの設定が開きます。「セキュリティ」タブを開き、「データのインポート/エクスポート」をクリックします。',
  settings: '設定',
  security: 'セキュリティ',
  permissions: '権限',
  authentication: '認証',
  importExport: 'データのインポート/エクスポート',
  step3: '期間を選んで「エクスポートを開始」をクリック',
  step3Said:
    '「エクスポート」タブで期間を選ぶか「全履歴」のままにして、「エクスポートを開始」をクリックします。Slackがバックグラウンドでファイルを作成します。',
  export: 'エクスポート',
  dateRange: 'エクスポートの期間：全履歴 ▾',
  startExport: 'エクスポートを開始',
  step4: '.zipをダウンロード',
  step4Said:
    '準備ができるとSlackからメールが届きます。メール内のリンクを開き、「ダウンロードの準備ができました」をクリックして.zipを保存します。',
  exportReady: '✉ Slackのエクスポートの準備ができました',
  workspaceExport: 'ワークスペースのエクスポート · .zip',
  readyForDownload: 'ダウンロードの準備ができました',
  step5: 'ここでインポート',
  step5Said: 'ここに戻って「Slackからインポート」をクリックし、.zipを選び、チャンネルを選択して「インポート」をクリックします。',
  exampleChannel: '◉ #general · 120日',
}
