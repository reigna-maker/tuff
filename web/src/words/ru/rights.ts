import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Создавать задачи',
  deleteTasks: 'Удалять задачи',
  createChannels: 'Создавать каналы',
  deleteChannels: 'Удалять каналы',
  editOthers: 'Изменять чужие задачи',
  changeSettings: 'Менять настройки',
  editOthersHint: 'А также чужие объявления, документы и комментарии',
  deleteTasksHint: 'А также чужие документы, файлы и ссылки',
  createTasksLine: 'Может добавлять задачи в проект.',
  deleteTasksLine: 'Может удалять чужие задачи, документы, файлы и ссылки.',
  createChannelsLine: 'Может создавать каналы в чате проекта.',
  deleteChannelsLine: 'Может удалять каналы проекта.',
  editOthersLine: 'Может изменять чужие задачи, объявления, документы и комментарии.',
  changeSettingsLine: 'Может менять инструменты проекта и его участников, архивировать и удалять его.',
}
