import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: '创建任务',
  deleteTasks: '删除任务',
  createChannels: '创建频道',
  deleteChannels: '删除频道',
  editOthers: '编辑他人的任务',
  changeSettings: '更改设置',
  editOthersHint: '也包括他人的公告、文档和评论',
  deleteTasksHint: '也包括他人的文档、文件和链接',
  createTasksLine: '可以向项目添加任务。',
  deleteTasksLine: '可以删除他人的任务、文档、文件和链接。',
  createChannelsLine: '可以在项目聊天中创建频道。',
  deleteChannelsLine: '可以删除项目的频道。',
  editOthersLine: '可以编辑他人的任务、公告、文档和评论。',
  changeSettingsLine: '可以更改项目的工具和成员，并归档或删除项目。',
}
