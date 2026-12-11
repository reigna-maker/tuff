import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Conectar um agente — Compound',
  badLink: 'Este link de conexão não é válido. Comece de novo pelo seu agente.',
  didntWork: 'Não funcionou. Tente novamente.',
  connectAnAgent: 'Conectar um agente',
  signInFirst: 'Entre no Compound primeiro e depois volte aqui para permitir.',
  signIn: 'Entrar',
  connectNamed: (agent: string) => `Conectar ${agent}`,
  wants: (agent: ReactNode) => <>{agent} quer trabalhar no Compound em seu nome.</>,
  goesTo: (host: ReactNode) => <>Ao permitir, você será levado para {host}. Se não conhece esse endereço, cancele.</>,
  workspace: 'Espaço de trabalho',
  canChange: 'Ele pode ler e alterar seus projetos, tarefas, documentos e conversas, como você.',
  cantDelete: 'Ele não pode excluir nada nem alterar as configurações do espaço de trabalho.',
  underYourName: 'O que ele faz aparece com o seu nome. Desconecte quando quiser em Tokens, na sua conta.',
  signInAs: 'Entrar como',
  you: (name: string) => `${name} (você)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} quer trabalhar no Compound como {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Ele trabalha só nos projetos de ${agent}, com os direitos de ${agent}.`,
  agentUnderName: (agent: string) =>
    `O que ele faz aparece com o nome de ${agent}. Desconecte quando quiser na página de ${agent}, em Pessoas e agentes.`,
  access: 'Acesso',
  fullAccess: 'Acesso total',
  readOnly: 'Somente leitura',
  canOnlyRead: 'Ele pode ler seus projetos, tarefas, documentos e conversas, como você. Ele não pode alterar nada.',
  agentCanRead: (agent: string) => `Ele só lê nos projetos de ${agent}. Ele não pode alterar nada.`,
  agentOnlyReads: (agent: string) => `${agent} só pode ler. Quem o conectou pode mudar isso na página dele.`,
  allow: 'Permitir',
  cancel: 'Cancelar',
}
