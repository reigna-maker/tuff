import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Entrar em ${name}`,
  email: 'E-mail',
  sendCode: 'Enviar um código por e-mail',
  sentTo: (email: string) => `Enviamos um código para ${email}. Ele vale por dez minutos.`,
  noCode: 'Não recebeu o e-mail? Confira o endereço ou peça a quem convidou você para adicioná-lo.',
  code: 'Código do e-mail',
  signIn: 'Entrar',
  otherAddress: 'Usar outro e-mail',
  newCode: 'Enviar um novo código',
  appCode: 'Código do seu app ou um código de backup',
  wrongCode: 'Esse código não funcionou. Confira ou peça um novo.',
  tooMany: 'Muitas tentativas. Tente novamente em alguns minutos.',
  couldNotSend: 'Não foi possível enviar o código. Tente novamente.',
  tuffAccount: 'Use sua conta do Compound',
  notIn: (name: string) => `Esta conta não faz parte de ${name}.`,
  providerFailed: 'Esse modo de entrar não funcionou aqui. Use um código enviado para o seu e-mail.',
  expired: 'Sua sessão expirou. Entre de novo.',
  security: 'Acesso e segurança',
  securityHint: 'Sua senha, a autenticação de dois fatores, os dispositivos e os apps conectados são alterados no Compound.',
  openTuff: 'Abrir',
}
