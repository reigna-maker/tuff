import type * as en from '../sidebar.js'
import type { Words } from '../../data/words.js'

export const SIDEBAR: Words<typeof en.SIDEBAR> = {
  direct: 'ダイレクト',
  chat: 'チャット',
  moreProjects: (n: number) => `ほか${n}件のプロジェクト`,
  moreChats: (n: number) => `ほか${n}件のチャット`,
  showInList: 'リストに表示',
  hide: '非表示',
  hidden: '非表示',
  leaveChannel: 'チャンネルから退出',
  leaveName: (room: string) => `#${room}から退出しますか？`,
  leaveChosen: (room: string) => `#${room}が表示されなくなります。参加中のメンバーが再追加できます。`,
  leaveOpen: (room: string) =>
    `#${room}はプロジェクトの全員に公開されたままです。「その他のチャット」に移動し、メンションされたときだけ通知されます。`,
  leave: '退出',
  leaving: '退出中…',
  cancel: 'キャンセル',
  couldntLeave: '退出できませんでした。もう一度お試しください。',
  showLess: '表示を減らす',
}
