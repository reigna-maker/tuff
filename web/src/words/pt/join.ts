import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Entrar — Compound',
  docTitleIn: (workspace: string) => `Entrar — ${workspace}`,
  couldntJoin: 'Não foi possível entrar no espaço de trabalho. Tente novamente.',
  enterAll: 'Digite seu nome, e-mail e senha.',
  codeMismatch: 'Esse código não confere.',
  confirmFirst: 'Confirme seu e-mail primeiro. Abra o link que enviamos para escolher uma senha e depois entre.',
  confirmFirstNoMail:
    'Seu e-mail não está confirmado, e este servidor ainda não consegue enviar e-mails. Peça ao proprietário do servidor para configurar o envio de e-mails ou para convidar você de novo.',
  noLonger: 'Este link não é mais válido',
  noLongerBody: 'Ele já foi usado, expirou ou foi cancelado. Peça um novo a quem convidou você.',
  theWorkspace: 'o espaço de trabalho',
  alreadyIn: (where: string) => `Você já está em ${where}`,
  signedInAnd: (name: string, where: string) => `Você entrou como ${name}, e ${where} é um dos seus espaços de trabalho.`,
  open: (where: string) => `Abrir ${where}`,
  join: (where: string) => `Entrar em ${where}`,
  signedInAs: (name: string, email: string) => `Você entrou como ${name} (${email}).`,
  sentTo: (email: string) => `Este convite foi enviado para ${email}.`,
  joining: 'Entrando…',
  anotherAccount: 'Usar outra conta',
  newOrNot: 'Novo no Compound? Escolha uma senha. Já tem uma conta? Use o e-mail e a senha dela.',
  yourName: 'Seu nome',
  email: 'E-mail',
  code: 'Código do seu app ou um código de backup',
  joinButton: 'Entrar',
}
