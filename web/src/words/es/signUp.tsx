import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Empezar — Compound',
  tooMany: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  couldntCreate: 'No se pudo crear tu cuenta. Revisa los campos e inténtalo de nuevo.',
  couldntReach: 'No se pudo conectar con Compound. Comprueba tu conexión e inténtalo de nuevo.',
  checkEmail: 'Revisa tu correo electrónico.',
  differentEmail: 'Usar otro correo electrónico',
  start: 'Crea un espacio de trabajo.',
  yourName: 'Tu nombre',
  email: 'Correo electrónico',
  notAnEmail: 'Eso no parece una dirección de correo electrónico.',
  creating: 'Enviando…',
  create: 'Continuar',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Te enviaremos un enlace para confirmar tu correo electrónico y elegir una contraseña. Al continuar, aceptas las {terms} y la {privacy}
      .
    </>
  ),
  terms: 'condiciones de uso',
  privacy: 'política de privacidad',
  haveAccount: '¿Ya tienes una cuenta?',
  signIn: 'Iniciar sesión',
  noMailTitle: 'El correo electrónico no está configurado.',
  noMail:
    'Este servidor aún no puede enviar correos, así que no puede enviarte el enlace que necesitas para registrarte. Pide a alguien de aquí que te invite.',
  closedTitle: 'El registro está cerrado.',
  closed: 'En este servidor solo se puede entrar con invitación. Pide a alguien de aquí que te invite.',
}
