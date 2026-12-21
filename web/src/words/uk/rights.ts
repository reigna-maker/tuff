import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Створювати завдання',
  deleteTasks: 'Видаляти завдання',
  createChannels: 'Створювати канали',
  deleteChannels: 'Видаляти канали',
  editOthers: 'Редагувати чужі завдання',
  changeSettings: 'Змінювати налаштування',
  editOthersHint: 'А також чужі оголошення, документи й коментарі',
  deleteTasksHint: 'А також чужі документи, файли й посилання',
  createTasksLine: 'Може додавати завдання в проєкт.',
  deleteTasksLine: 'Може видаляти чужі завдання, документи, файли й посилання.',
  createChannelsLine: 'Може створювати канали в чаті проєкту.',
  deleteChannelsLine: 'Може видаляти канали проєкту.',
  editOthersLine: 'Може редагувати чужі завдання, оголошення, документи й коментарі.',
  changeSettingsLine: 'Може змінювати інструменти проєкту та його учасників, архівувати й видаляти його.',
}
