import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Entrar em ${where}`,
  yourName: 'Seu nome',
  email: 'E-mail',
  joinButton: 'Entrar',
  joining: 'Entrando…',
  enterBoth: 'Digite seu nome e e-mail.',
  enterName: 'Digite seu nome.',
  sentTo: (email: string) => `Enviamos um código para ${email}. Digite-o para entrar. Ele vale por dez minutos.`,
  code: 'Código do e-mail',
  appCode: 'Código do seu app ou um código de backup',
  wrongCode: 'Esse código não funcionou. Confira ou peça um novo.',
  otherAddress: 'Usar outro e-mail',
  newCode: 'Enviar um novo código',
  tooMany: 'Muitas tentativas. Tente novamente em alguns minutos.',
  couldntJoin: 'Não foi possível entrar. Tente novamente.',
  confirmFirst: 'Confirme seu e-mail primeiro. Abra o link que enviamos e volte para este convite.',
  noLonger: 'Este convite não é mais válido. Peça um novo a quem convidou você.',
  sameEmail: 'Já usa o Compound? Use o mesmo e-mail.',
}
