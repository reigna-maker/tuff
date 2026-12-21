import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Crear tareas',
  deleteTasks: 'Eliminar tareas',
  createChannels: 'Crear canales',
  deleteChannels: 'Eliminar canales',
  editOthers: 'Editar tareas de otros',
  changeSettings: 'Cambiar la configuración',
  editOthersHint: 'También sus anuncios, documentos y comentarios',
  deleteTasksHint: 'También documentos, archivos y enlaces de otros',
  createTasksLine: 'Puede añadir tareas al proyecto.',
  deleteTasksLine: 'Puede eliminar tareas, documentos, archivos y enlaces de otros.',
  createChannelsLine: 'Puede crear canales en el chat del proyecto.',
  deleteChannelsLine: 'Puede eliminar los canales del proyecto.',
  editOthersLine: 'Puede editar tareas, anuncios, documentos y comentarios de otros.',
  changeSettingsLine: 'Puede cambiar las herramientas del proyecto y quién está en él, y archivarlo o eliminarlo.',
}
