import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLabとGitea',
  host: 'コードホスト',
  address: 'リポジトリのアドレス',
  token: 'アクセストークン',
  tokenHintGitlab: 'Maintainerロールとapiスコープを持つプロジェクトアクセストークン。',
  tokenHintGitea: 'リポジトリの管理者権限とwrite:repositoryスコープを持つトークン。',
  connectHint:
    'Tuffはリポジトリにwebhookを追加し、あとで削除できるようトークンを保管します。RED-12のようにタスクを含むマージリクエストとブランチは、そのタスクに表示され、タスクを進めます。',
  connect: '接続',
  connecting: '接続中…',
  linkedBy: (who: string) => `${who}が接続しました。リポジトリからの変更はこの人として行われます。`,
  stopped: (who: string) => `停止中：${who}はこのプロジェクトを変更できなくなりました。接続を解除して、もう一度接続してください。`,
  disconnect: '接続を解除',
  disconnecting: '接続を解除しています…',
  githubFirst: 'このプロジェクトはGitHubのリポジトリに連携しています。GitLabかGiteaを使うには、そちらの連携を解除してください。',
  onGitlab: 'GitLabで見る',
  onGitea: 'Giteaで見る',
}
