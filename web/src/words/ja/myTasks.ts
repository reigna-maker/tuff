import type * as en from '../myTasks.js'
import type { Words } from '../../data/words.js'

export const MY_TASKS: Words<typeof en.MY_TASKS> = {
  assigned: '担当',
  created: '作成',
  subscribed: 'フォロー中',
  noneAssigned: '割り当てられたタスクはありません',
  noneAssignedBody: 'どのプロジェクトでも、あなたに割り当てられたタスクがここに表示されます。',
  noneCreated: '作成したタスクはありません',
  noneCreatedBody: 'どのプロジェクトでも、あなたが作成したタスクがここに表示されます。',
  noneSubscribed: 'フォロー中のタスクはありません',
  noneSubscribedBody: '作成したタスクやコメントしたタスクは自動でフォローされ、ここに表示されます。',
  noActivity: 'アクティビティはまだありません',
  noActivityBody: 'あなたが作成、変更、完了、コメントしたタスクが新しい順にここに表示されます。',
}
