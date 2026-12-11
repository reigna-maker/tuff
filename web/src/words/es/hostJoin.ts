import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Unirse a ${where}`,
  yourName: 'Tu nombre',
  email: 'Correo electrónico',
  joinButton: 'Unirse',
  joining: 'Uniéndote…',
  enterBoth: 'Escribe tu nombre y tu correo electrónico.',
  enterName: 'Escribe tu nombre.',
  sentTo: (email: string) => `Hemos enviado un código a ${email}. Escríbelo para unirte. Es válido durante diez minutos.`,
  code: 'Código del correo',
  appCode: 'Código de tu aplicación o un código de recuperación',
  wrongCode: 'Ese código no ha funcionado. Compruébalo o pide uno nuevo.',
  otherAddress: 'Usar otro correo electrónico',
  newCode: 'Enviar un código nuevo',
  tooMany: 'Demasiados intentos. Inténtalo de nuevo dentro de unos minutos.',
  couldntJoin: 'No se pudo unir. Inténtalo de nuevo.',
  confirmFirst: 'Antes confirma tu correo electrónico. Abre el enlace que te hemos enviado y vuelve a esta invitación.',
  noLonger: 'Esta invitación ya no es válida. Pide una nueva a la persona que te invitó.',
  sameEmail: '¿Ya usas Compound? Usa el mismo correo electrónico.',
}
