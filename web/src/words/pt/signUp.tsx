import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Comece agora — Compound',
  tooMany: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  couldntCreate: 'Não foi possível criar sua conta. Confira os campos e tente novamente.',
  couldntReach: 'Não foi possível acessar o Compound. Verifique sua conexão e tente novamente.',
  checkEmail: 'Confira seu e-mail.',
  differentEmail: 'Usar outro e-mail',
  start: 'Crie um espaço de trabalho.',
  yourName: 'Seu nome',
  email: 'E-mail',
  notAnEmail: 'Isso não parece um endereço de e-mail.',
  creating: 'Enviando…',
  create: 'Continuar',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Vamos enviar um link por e-mail para você confirmar seu endereço e escolher uma senha. Ao continuar, você aceita os {terms} e a{' '}
      {privacy}.
    </>
  ),
  terms: 'termos de uso',
  privacy: 'política de privacidade',
  haveAccount: 'Já tem uma conta?',
  signIn: 'Entrar',
  noMailTitle: 'O envio de e-mails não está configurado.',
  noMail:
    'Este servidor ainda não consegue enviar e-mails, então não pode enviar o link de que você precisa para se cadastrar. Peça a alguém daqui para convidar você.',
  closedTitle: 'O cadastro está fechado.',
  closed: 'Este servidor só aceita pessoas por convite. Peça a alguém daqui para convidar você.',
}
