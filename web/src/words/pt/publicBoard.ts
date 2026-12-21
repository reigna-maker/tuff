import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Não compartilhado — Tuff',
  notShared: 'Este quadro não está compartilhado.',
  notSharedBody: 'O link pode ter sido desativado, ou o projeto arquivado ou excluído.',
  lockedTitle: 'Senha necessária — Tuff',
  locked: 'Digite a senha',
  lockedBody: 'Peça a senha a quem enviou este link.',
  password: 'Senha',
  unlock: 'Ver quadro',
  wrongPassword: 'Senha incorreta.',
  tooMany: 'Muitas tentativas. Tente novamente mais tarde.',
  couldntLoad: 'Não foi possível carregar o quadro. Tente novamente.',
  viewOnly: 'Somente leitura',
  steps: 'Etapas',
  close: 'Fechar',
  taskGone: 'Esta tarefa não está mais no quadro.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Compartilhar quadro na web',
  on: 'Compartilhar quadro na web',
  hint: 'Qualquer pessoa com o link pode ver o quadro e abrir as tarefas sem entrar. Ela não pode alterar nada.',
  managersOnly: 'Só quem gerencia este projeto pode alterar isto.',
  archived: 'Desarquive o projeto para compartilhar o quadro.',
  link: 'Link',
  copy: 'Copiar',
  copied: 'Copiado',
  open: 'Abrir',
  password: 'Senha',
  noPassword: 'Nenhuma. Qualquer pessoa com o link pode ver o quadro.',
  hasPassword: 'Definida. O quadro pede a senha primeiro.',
  setPassword: 'Definir senha',
  change: 'Alterar',
  remove: 'Remover',
  newPassword: 'Nova senha',
  save: 'Salvar',
  cancel: 'Cancelar',
  tooShort: 'Use pelo menos 8 caracteres.',
  couldntSave: 'Não foi possível salvar. Tente novamente.',
  shared: 'Quadro compartilhado na web',
}
