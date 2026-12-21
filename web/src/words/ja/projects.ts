import type * as en from '../projects.js'
import type { Words } from '../../data/words.js'

export const PROJECTS_SAID: Words<typeof en.PROJECTS_SAID> = {
  noProjectsYet: 'プロジェクトはまだありません。',
  whatAProjectIs: 'プロジェクトには、タスク、チャット、ドキュメント、お知らせがまとまります。',
  archive: 'アーカイブ',
  more: 'その他',
  moveToBin: 'ゴミ箱に移動',
  unarchive: 'アーカイブを解除',
  restore: '復元',
  deletePermanently: '完全に削除',
  pressAgain: 'もう一度押してください',
  archivedOn: (day: string) => `${day}にアーカイブ`,
  deletedOn: (day: string, left: string) => `${day}に削除 · ${left}`,
  lessThanADay: '残り1日未満',
  daysLeft: (n: number) => `残り${n}日`,
}
