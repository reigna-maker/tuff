import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Remover ${email}`,
  emailAddresses: 'Endereços de e-mail',
  emailsExample: 'nome@empresa.com, outro@empresa.com',
  notMailed: 'o convite foi criado, mas o e-mail não foi enviado. Crie um link para essa pessoa.',
  notSent: 'não enviado',
  theLink: 'O link',
  linkNotMade: 'não pôde ser criado. Tente novamente.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Convidar pessoas',
  inviteMore: 'Convidar mais',
  done: 'Concluído',
  linkInstead: 'Criar um link',
  sending: 'Enviando…',
  sendMany: (n: number) => `Enviar ${n} convites`,
  sendOne: 'Enviar convite',
  sentTo: (email: string) => `Enviado para ${email}.`,
  sentToMany: (n: number) => (one(n) ? `Enviado para ${n} pessoa.` : `Enviado para ${n} pessoas.`),
  expires: 'Cada convite expira após 7 dias. Você pode cancelá-lo em Pessoas e agentes até ele ser aceito.',
  people: 'Pessoas',
  peopleHint: 'Cada endereço recebe o próprio convite por e-mail, válido por 7 dias.',
  projects: 'Projetos',
  projectsHint: 'Se você não escolher nenhum, elas entram no espaço de trabalho e podem ser adicionadas a projetos depois.',
  findProject: 'Encontrar um projeto',
  noProjects: 'Nenhum projeto ainda.',
  permissions: 'Permissões',
  permissionsHint: 'Só quem gerencia estes projetos pode dar mais do que criar tarefas e canais.',
  inTheWorkspace: 'No espaço de trabalho',
  copy: 'Copiar',
  byHandTitle: 'Este servidor não consegue enviar e-mails',
  byHandHint:
    'Copie cada link e envie você mesmo para a pessoa. Um link funciona uma vez, só com esse endereço de e-mail, e expira em 7 dias.',
  copyLinkFor: (email: string) => `Copiar o link para ${email}`,
  /* The window's stage. */
  stageNobody: 'Quem você convidar aparece aqui.',
  stageMany: (n: number) => `${n} pessoas`,
}
