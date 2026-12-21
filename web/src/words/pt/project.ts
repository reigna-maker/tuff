import type * as en from '../project.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const PROJECT_SAID: Words<typeof en.PROJECT_SAID> = {
  tooLarge: (mb: number) => `Grande demais. Os arquivos podem ter até ${mb} MB.`,
  couldNotUpload: 'Não foi possível fazer o upload. Tente novamente.',
  switchTab: 'Mudar de aba',
  postsHint: 'Use os comunicados para notícias e decisões.',
  postsWait: 'Quando alguém publicar um comunicado, ele aparece aqui.',
  asked: (when: string) => ` · perguntado ${when}`,
  replies: (n: number) => `${n} ${one(n) ? 'resposta' : 'respostas'}`,
  findInDocs: 'Pesquisar nos arquivos',
  addToDocs: 'Adicionar aos arquivos',
  uploadFile: 'Fazer upload de arquivo',
  docsHint: 'Escreva um documento, faça upload de um arquivo ou adicione um link.',
  docsWait: 'Quando alguém adicionar um documento, ele aparece aqui.',
  noResults: (q: string) => `Nenhum resultado para “${q}”.`,
  noDocuments: 'Nenhum documento aqui ainda.',
  noImages: 'Nenhuma imagem aqui ainda.',
  noLinks: 'Nenhum link aqui ainda. Cole um link em qualquer lugar desta página para adicioná-lo.',
  noFiles: 'Nenhum upload aqui ainda.',
  noneMine: 'Nada adicionado por você aqui ainda.',
  noneShared: 'Nada dos outros aqui ainda.',
  viewActivity: 'Ver atividade',
  activeLately: 'Ativos nos últimos 30 dias',
  homeNoTasks: 'Nenhuma tarefa ainda.',
  homeNoMessages: 'Nenhuma mensagem ainda.',
  homeNoEvents: 'Nada programado.',
  homeNoFiles: 'Nenhum arquivo ainda.',
  homeNoPosts: 'Nenhum comunicado ainda.',
  homeAttachment: 'Anexo',
  leaveProject: 'Sair do projeto',
  toolsToSidebar: 'Mostrar na barra lateral',
  toolsToColumn: 'Mostrar como coluna',
  leaveName: (name: string) => `Sair de ${name}?`,
  leaveSays:
    'Você não vai mais ver as tarefas, o chat, os arquivos nem os comunicados dele. Qualquer pessoa do projeto ou o proprietário do espaço de trabalho pode adicionar você de novo.',
  leaveSaysOwner:
    'Você vai sair da lista de pessoas dele. Como proprietário do espaço de trabalho, você ainda pode abri-lo e se adicionar de novo.',
  leave: 'Sair',
  leaving: 'Saindo…',
  couldntLeave: 'Não foi possível sair do projeto. Tente novamente.',
}
