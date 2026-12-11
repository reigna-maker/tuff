import type * as en from '../access.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'
import { one } from './grammar.js'

export const ACCESS: Words<typeof en.ACCESS> = {
  password: 'Contraseña',
  hidePassword: 'Ocultar contraseña',
  showPassword: 'Mostrar contraseña',
  longEnough: 'Suficientemente larga',
  atLeastForNew: 'Al menos 12 caracteres para una cuenta nueva',
  atLeast: 'Al menos 12 caracteres',
  moreCharacters: (n: number) => `${one(n) ? 'Falta' : 'Faltan'} ${n} ${one(n) ? 'carácter' : 'caracteres'}`,
  weSentTo: (email: ReactNode) => (
    <>Hemos enviado un enlace a {email}. Ábrelo para confirmar tu correo electrónico y elegir una contraseña.</>
  ),
  linkWorks: 'El enlace es válido durante 24 horas. ¿No lo encuentras? Mira en la carpeta de spam o pide otro.',
  openInbox: (name: string) => `Abrir ${name}`,
  sending: 'Enviando…',
  sentSendAnotherIn: (s: number) => `Enviado. Puedes pedir otro en ${s} s`,
  sendAnotherIn: (s: number) => `Enviar otro en ${s} s`,
  sendAnother: 'Enviar otro',
  couldntSend: 'No se pudo enviar. Espera un momento e inténtalo de nuevo.',
  confirmingTitle: 'Confirmando tu correo electrónico — Compound',
  confirming: 'Confirmando…',
  confirmed: 'Correo electrónico confirmado.',
  changed: 'Correo electrónico cambiado.',
  approved: 'Cambio aprobado.',
  taken: 'El correo electrónico no ha cambiado.',
  gone: 'Este enlace ya no es válido.',
  failed: 'No ha funcionado.',
  saidConfirmed: 'Tu correo electrónico está confirmado. Inicia sesión para continuar.',
  saidChanged: (email: string) => `A partir de ahora, inicias sesión con ${email} y los correos de Compound llegan ahí.`,
  saidApproved: (email: string) => `Hemos enviado un enlace a ${email}. Ábrelo para terminar el cambio.`,
  saidTaken: 'Ese correo electrónico ya pertenece a otra cuenta.',
  saidGoneMoving: 'Ya se usó o se canceló, o tiene más de un día. Pide uno nuevo en Cuenta.',
  saidGone: 'Ya se usó o tiene más de un día. Vuelve a registrarte con el mismo correo electrónico para recibir uno nuevo.',
  saidFailed: 'No se pudo contactar con Compound. Comprueba tu conexión y vuelve a abrir el enlace.',
  openTuff: 'Abrir Compound',
  signIn: 'Iniciar sesión',
  askConfirm: 'Confirma tu nuevo correo electrónico.',
  saidAskConfirm: (email: string, name: string, now: string) =>
    `${email} será el correo electrónico de tu cuenta de Compound, ${name} (${now}). A partir de ahora iniciarás sesión con él.`,
  saidAskConfirmNew: (email: string, name: string, now: string) =>
    `${email} será el correo electrónico de la cuenta de Compound ${name} (${now}). Cuando lo confirmes, se cerrará la sesión de todos los que la tengan iniciada en ella y te enviaremos un enlace para elegir una contraseña.`,
  saidChangedChoose: (email: string) =>
    `Hemos enviado un enlace a ${email}. Ábrelo para elegir una contraseña y después inicia sesión con ${email}.`,
  confirm: 'Confirmar',
  askApprove: 'Aprueba el nuevo correo electrónico.',
  saidAskApprove: (email: string, name: string, now: string) =>
    `Alguien con la sesión iniciada en la cuenta de Compound ${name} (${now}) ha pedido cambiar su correo electrónico a ${email}. Si lo apruebas, enviaremos un enlace a esa dirección para terminar.`,
  approve: 'Aprobar',
  approving: 'Aprobando…',
  signInToConfirm: 'Inicia sesión para confirmar.',
  saidSignInToConfirm: (email: string, name: string, now: string) =>
    `Este enlace cambia el correo electrónico de la cuenta de Compound ${name} (${now}) a ${email}. Para confirmarlo, inicia sesión en esa cuenta.`,
  saidOtherAccount: (email: string, name: string, now: string) =>
    `Has iniciado sesión en otra cuenta. Este enlace cambia el correo electrónico de la cuenta de Compound ${name} (${now}) a ${email}. Para confirmarlo, inicia sesión en esa cuenta.`,
  signInToAnother: 'Iniciar sesión en otra cuenta',
  ignoreIfNotYou: 'Si no has pedido este cambio, ignora el correo. No cambiará nada.',
  withGoogle: 'Continuar con Google',
  withApple: 'Continuar con Apple',
  withGithub: 'Continuar con GitHub',
  withOwn: (name: string) => `Continuar con ${name}`,
  orWithEmail: 'o con tu correo electrónico',
  troubleConflict:
    'Ya existe una cuenta con ese correo electrónico y el proveedor no ha confirmado que sea tuya. Inicia sesión con tu contraseña.',
  troubleGithub: 'Ya existe una cuenta con ese correo electrónico. Inicia sesión como lo haces normalmente.',
  troubleNoEmail:
    'Tu cuenta de GitHub no tiene ningún correo electrónico verificado. Añade uno en GitHub o regístrate con tu correo electrónico.',
  troubleUnreachable: (name: string) => `No se pudo contactar con ${name}. Inténtalo de nuevo en unos minutos.`,
  troubleNoAddress: (name: string) =>
    `Tu cuenta de ${name} no tiene dirección de correo electrónico. Pide a quien la gestiona que añada una.`,
  troubleExpired: 'Ha tardado demasiado. Inténtalo de nuevo.',
  troubleOff: 'Este método de inicio de sesión no está configurado.',
  troubleFailed: 'No se pudo iniciar sesión. Inténtalo de nuevo o inicia sesión con tu correo electrónico.',
  closedTitle: 'El registro está cerrado.',
  troubleClosed: 'El registro está cerrado en este servidor. Pide una invitación a alguien que lo use.',
  troubleElsewhere:
    'Esta invitación es para otra dirección de correo electrónico. Continúa con la cuenta de esa dirección o regístrate con ella más abajo.',
  forgotTitle: '¿Has olvidado tu contraseña? — Compound',
  forgot: '¿Has olvidado tu contraseña?',
  forgotSent: (email: string) =>
    `Si hay una cuenta para ${email}, hemos enviado un enlace para establecer una contraseña nueva. Es válido durante una hora.`,
  forgotAsk: 'Escribe tu correo electrónico y te enviaremos un enlace para establecer una contraseña nueva.',
  email: 'Correo electrónico',
  sendLink: 'Enviar enlace',
  forgotNoMail:
    'Este servidor aún no puede enviar correos, así que no puede enviarte un enlace para restablecer tu contraseña. Pide al propietario del servidor que configure el correo en la configuración del servidor.',
  unconfirmedTitle: 'Tu correo electrónico no está confirmado.',
  unconfirmedNoMail:
    'Este servidor aún no puede enviar correos, así que no puede enviarte el enlace para confirmarlo. Pide al propietario del servidor que configure el correo o que vuelva a invitarte.',
  backToSignIn: 'Volver a iniciar sesión',
  resetTitle: 'Establecer una contraseña nueva — Compound',
  reset: 'Establece una contraseña nueva.',
  resetDone: 'Contraseña cambiada. Se cerró la sesión en todos los dispositivos que la tenían iniciada con la contraseña anterior.',
  resetGone: (askAgain: ReactNode) => <>Este enlace ya se usó o ha caducado. {askAgain}.</>,
  askNew: 'Pide uno nuevo',
  newPassword: 'Nueva contraseña',
  couldntSet: 'No se pudo establecer la contraseña. Inténtalo de nuevo.',
  setPassword: 'Establecer contraseña',
  chooseTitle: 'Elegir una contraseña — Compound',
  choose: 'Elige una contraseña.',
  saidChoose: 'Elige una contraseña para terminar de registrarte. La usarás con tu correo electrónico para iniciar sesión.',
  chooseDone: 'Contraseña establecida. Inicia sesión para continuar.',
}
