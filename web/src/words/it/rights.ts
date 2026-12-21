import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Creare attività',
  deleteTasks: 'Eliminare attività',
  createChannels: 'Creare canali',
  deleteChannels: 'Eliminare canali',
  editOthers: 'Modificare attività altrui',
  changeSettings: 'Modificare impostazioni',
  editOthersHint: 'Anche i loro annunci, documenti e commenti',
  deleteTasksHint: 'Anche documenti, file e link altrui',
  createTasksLine: 'Può aggiungere attività al progetto.',
  deleteTasksLine: 'Può eliminare attività, documenti, file e link altrui.',
  createChannelsLine: 'Può creare canali nella chat del progetto.',
  deleteChannelsLine: 'Può eliminare i canali del progetto.',
  editOthersLine: 'Può modificare attività, annunci, documenti e commenti altrui.',
  changeSettingsLine: 'Può cambiare gli strumenti del progetto e chi ne fa parte, e archiviarlo o eliminarlo.',
}
