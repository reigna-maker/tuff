import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Créer des tâches',
  deleteTasks: 'Supprimer des tâches',
  createChannels: 'Créer des canaux',
  deleteChannels: 'Supprimer des canaux',
  editOthers: 'Modifier les tâches des autres',
  changeSettings: 'Modifier les paramètres',
  editOthersHint: 'Ainsi que leurs annonces, documents et commentaires',
  deleteTasksHint: 'Ainsi que les documents, fichiers et liens des autres',
  createTasksLine: 'Peut ajouter des tâches au projet.',
  deleteTasksLine: 'Peut supprimer les tâches, documents, fichiers et liens des autres.',
  createChannelsLine: 'Peut créer des canaux dans la discussion du projet.',
  deleteChannelsLine: 'Peut supprimer les canaux du projet.',
  editOthersLine: 'Peut modifier les tâches, annonces, documents et commentaires des autres.',
  changeSettingsLine: 'Peut modifier les outils du projet et qui en fait partie, et l’archiver ou le supprimer.',
}
