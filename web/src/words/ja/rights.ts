import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'タスクを作成',
  deleteTasks: 'タスクを削除',
  createChannels: 'チャンネルを作成',
  deleteChannels: 'チャンネルを削除',
  editOthers: 'ほかの人のタスクを編集',
  changeSettings: '設定を変更',
  editOthersHint: 'お知らせ、ドキュメント、コメントも含む',
  deleteTasksHint: 'ほかの人のドキュメント、ファイル、リンクも含む',
  createTasksLine: 'プロジェクトにタスクを追加できます。',
  deleteTasksLine: 'ほかの人のタスク、ドキュメント、ファイル、リンクを削除できます。',
  createChannelsLine: 'プロジェクトのチャットでチャンネルを作成できます。',
  deleteChannelsLine: 'プロジェクトのチャンネルを削除できます。',
  editOthersLine: 'ほかの人のタスク、お知らせ、ドキュメント、コメントを編集できます。',
  changeSettingsLine: 'プロジェクトのツールとメンバーを変更し、アーカイブや削除ができます。',
}
