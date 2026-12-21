import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Criar tarefas',
  deleteTasks: 'Excluir tarefas',
  createChannels: 'Criar canais',
  deleteChannels: 'Excluir canais',
  editOthers: 'Editar tarefas dos outros',
  changeSettings: 'Alterar configurações',
  editOthersHint: 'Também os comunicados, documentos e comentários deles',
  deleteTasksHint: 'Também documentos, arquivos e links dos outros',
  createTasksLine: 'Pode adicionar tarefas ao projeto.',
  deleteTasksLine: 'Pode excluir tarefas, documentos, arquivos e links dos outros.',
  createChannelsLine: 'Pode criar canais no chat do projeto.',
  deleteChannelsLine: 'Pode excluir os canais do projeto.',
  editOthersLine: 'Pode editar tarefas, comunicados, documentos e comentários dos outros.',
  changeSettingsLine: 'Pode alterar as ferramentas do projeto e quem participa dele, e arquivá-lo ou excluí-lo.',
}
