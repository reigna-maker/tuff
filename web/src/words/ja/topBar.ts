import type * as en from '../topBar.js'
import type { Words } from '../../data/words.js'

/* A role by the name a person reads. */
const ROLES: Record<string, string> = {
  owner: 'オーナー',
  admin: '管理者',
  member: 'メンバー',
  guest: 'ゲスト',
  client: 'クライアント',
}

export const TOP_BAR: Words<typeof en.TOP_BAR> = {
  back: '戻る',
  notifications: '通知',
  unread: (n: number) => `通知、未読${n}件`,
  newElsewhere: '別のワークスペースに新しい通知があります',
  newThere: '新しい通知',
  domainStopped: 'ドメインが機能しなくなりました',
  yourAccount: 'あなたのアカウント',
  active: 'アクティブ',
  away: '離席中',
  busy: '通知を一時停止',
  help: 'ヘルプ',
  opensAt: (where: string) => `${where}を新しいタブで開きます`,
  role: (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
}
