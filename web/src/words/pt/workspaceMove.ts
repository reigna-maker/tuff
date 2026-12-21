import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, one } from './grammar.js'

const n = (k: number, a: string, b: string) => `${count(k)} ${one(k) ? a : b}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Exportar espaço de trabalho',
  hint: 'Baixe tudo em um único arquivo .zip. O Tuff pode importá-lo aqui ou no seu próprio servidor.',
  exportEllipsis: 'Exportar…',
  title: 'Exportar espaço de trabalho',
  what: (projects: number, people: number) =>
    `O arquivo tem ${one(projects) ? 'o projeto' : `os ${count(projects)} projetos`} com suas tarefas, comentários, documentos, arquivos, eventos, anúncios e conversas, e o nome e o e-mail de ${n(people, 'pessoa', 'pessoas')}.`,
  notIn: 'Mensagens diretas, senhas, dados de login, tokens, agentes, webhooks, integrações e o que está na lixeira não são incluídos.',
  whoSees: 'Qualquer pessoa com o arquivo pode ler tudo. Guarde-o em um lugar seguro.',
  go: 'Exportar',
  starting: 'Iniciando…',
  making: 'Criando o arquivo…',
  ready: (size: string, until: string) => `Pronto · ${size} · disponível até ${until}`,
  download: 'Baixar',
  leftOut: (k: number) => `${n(k, 'arquivo era grande demais para ser incluído', 'arquivos eram grandes demais para serem incluídos')}.`,
  failed: 'A exportação parou. Tente de novo.',
  expired: 'Expirou. Exporte de novo para obter um novo arquivo.',
  couldNotStart: 'Não foi possível iniciar a exportação. Tente de novo.',
  couldNotDownload: 'Não foi possível baixar o arquivo. Tente de novo.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Exportação do Tuff',
  where: 'Escolha o arquivo .zip que o Tuff criou quando o espaço de trabalho foi exportado. Nada é importado até você clicar em Importar.',
  hint: 'Cada projeto vem com suas tarefas, documentos, arquivos, eventos, anúncios e conversas, nos mesmos endereços e com os mesmos números.',
  choose: 'Escolher arquivo',
  uploading: 'Enviando…',
  reading: 'Lendo o arquivo…',
  couldNotSend: 'Não foi possível enviar o arquivo. Tente de novo.',
  tooLarge: 'Esse arquivo compactado é grande demais para importar aqui.',
  from: (name: string) => `De ${name}`,
  sameAddress: (slug: string) => `Links para /${slug}/… abrem aqui.`,
  otherAddress: (slug: string) => `Links para /${slug}/… só abrirão aqui se o endereço deste espaço de trabalho for ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [
      n(tasks, 'tarefa', 'tarefas'),
      n(docs, 'arquivo', 'arquivos'),
      n(events, 'evento', 'eventos'),
      n(messages, 'mensagem', 'mensagens'),
    ].join(' · '),
  newAddress: 'um novo endereço',
  exists: 'Já está aqui por causa deste arquivo compactado. Só o que falta é adicionado.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'pode ver',
  nobodyAdded: 'Ninguém daqui é adicionado a ele.',
  notHere: (k: number, names: string) =>
    `${n(k, 'pessoa do arquivo compactado não está', 'pessoas do arquivo compactado não estão')} neste espaço de trabalho: ${names}. O nome delas fica no que escreveram. Você pode convidá-las depois da importação.`,
  partial: 'O arquivo compactado é grande, então esta lista pode não incluir todo mundo.',
  notBrought: (parts: string[]) => `Não importado: ${andList(parts)}. Configure de novo nas Configurações.`,
  agents: (k: number) => n(k, 'agente', 'agentes'),
  webhooks: (k: number) => n(k, 'webhook', 'webhooks'),
  integrations: (k: number) => n(k, 'integração', 'integrações'),
  roomHooks: (k: number) => n(k, 'webhook de canal', 'webhooks de canal'),
  feedbackPages: (k: number) => n(k, 'página de feedback', 'páginas de feedback'),
  publicLinks: (k: number) => n(k, 'link compartilhado', 'links compartilhados'),
  timeEntries: (k: number) => n(k, 'registro de tempo', 'registros de tempo'),
  import: 'Importar',
  cancel: 'Cancelar',
  importing: (done: number, of: number) => `Importando… ${count(done)} de ${count(of)} projetos`,
  imported: 'Importado.',
  stopped: 'A importação parou.',
  nProjects: (k: number) => n(k, 'projeto', 'projetos'),
  nEvents: (k: number) => n(k, 'evento', 'eventos'),
  nMessages: (k: number) => n(k, 'mensagem', 'mensagens'),
  nPosts: (k: number) => n(k, 'anúncio', 'anúncios'),
  noRoom: (k: number) => n(k, 'arquivo para o qual não havia espaço', 'arquivos para os quais não havia espaço'),
  notInArchive: (k: number) => n(k, 'arquivo que não está no arquivo compactado', 'arquivos que não estão no arquivo compactado'),
  numbersTaken: (k: number) =>
    n(k, 'item cujo número já existia, que recebeu o seguinte', 'itens cujo número já existia, que receberam o seguinte'),
  draftsLeft: (k: number) => n(k, 'rascunho de anúncio', 'rascunhos de anúncio'),
  eventsLeft: (k: number) => n(k, 'evento que não pôde ser lido', 'eventos que não puderam ser lidos'),
  invite: (k: number) => `Convidar ${n(k, 'pessoa', 'pessoas')}`,
  inviteWho: 'Cada uma recebe um e-mail com o convite para os projetos em que estava, com as permissões que tinha neles.',
  inviting: 'Convidando…',
  invited: (k: number) => `${n(k, 'pessoa convidada', 'pessoas convidadas')}.`,
  notSent: (k: number) => `${n(k, 'convite não enviado', 'convites não enviados')}. Envie de novo em Pessoas e agentes.`,
  couldNotInvite: 'Não foi possível enviar os convites. Tente de novo.',
}
