import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Inicia sesión en ${name}`,
  email: 'Correo electrónico',
  sendCode: 'Enviarme un código por correo',
  sentTo: (email: string) => `Hemos enviado un código a ${email}. Es válido durante diez minutos.`,
  noCode: '¿No te ha llegado? Comprueba la dirección o pide a la persona que te invitó que la añada.',
  code: 'Código del correo',
  signIn: 'Iniciar sesión',
  otherAddress: 'Usar otro correo electrónico',
  newCode: 'Enviar un código nuevo',
  appCode: 'Código de tu aplicación o un código de recuperación',
  wrongCode: 'Ese código no ha funcionado. Compruébalo o pide uno nuevo.',
  tooMany: 'Demasiados intentos. Inténtalo de nuevo dentro de unos minutos.',
  couldNotSend: 'No se pudo enviar el código. Inténtalo de nuevo.',
  tuffAccount: 'Usar tu cuenta de Compound',
  notIn: (name: string) => `Esta cuenta no está en ${name}.`,
  providerFailed: 'Iniciar sesión de esa forma no ha funcionado aquí. Usa un código de tu correo electrónico.',
  expired: 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
  security: 'Inicio de sesión y seguridad',
  securityHint: 'Tu contraseña, la autenticación en dos pasos, tus dispositivos y las aplicaciones conectadas se cambian en Compound.',
  openTuff: 'Abrir',
}
