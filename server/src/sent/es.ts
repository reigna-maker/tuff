import type { Sent } from './en.js'
import { one } from './grammar.js'

/** What Tuff sends out, in Spanish — the English's keys, `en.ts`. */
export const SENT_ES: Sent = {
  letter: {
    colon: ':',
    noteColon: ':',
    fallback: 'Si el botón no funciona, abre este enlace:',
  },
  mailCode: {
    subject: (code: string) => `${code} es tu código de Tuff`,
    code: (code: string) => `Tu código es ${code}. Es válido durante diez minutos.`,
    whoTwofaOff:
      'Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido desactivar la autenticación en dos pasos. Si no has sido tú, no compartas el código y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    whoTwofa:
      'Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido activar la autenticación en dos pasos. Si no has sido tú, no compartas el código y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    whoWays:
      'Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido añadir o quitar una forma de iniciar sesión. Si no has sido tú, no compartas el código y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    whoMail:
      'Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido cambiar cómo envía correos este servidor. Si no has sido tú, no compartas el código y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    whoLeave:
      'Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido eliminarla o transferir un espacio de trabajo. Si no has sido tú, no compartas el código y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    whoExport:
      'Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido exportar un espacio de trabajo entero del que eres propietario. Si no has sido tú, no compartas el código y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    open: 'Abrir Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `Tu exportación de ${name} está lista`,
    ready: (mb: number) =>
      `Todo el espacio de trabajo está en un archivo de ${mb} MB. Puedes descargarlo desde Configuración durante 7 días.`,
    who: 'Si no lo has exportado tú, cambia tu contraseña y cierra la sesión en tus otros dispositivos desde tu cuenta.',
    open: 'Abrir Configuración',
  },
  factorOn: {
    subject: 'Autenticación en dos pasos activada en tu cuenta de Tuff',
    what: 'Ahora, para iniciar sesión en tu cuenta de Tuff se pide un código de una aplicación de autenticación.',
    then: 'Si no has sido tú, restablece tu contraseña desde la página de inicio de sesión en un plazo de siete días. Así se desactiva la autenticación en dos pasos y se cierra la sesión de todos.',
    open: 'Abrir Tuff',
  },
  wayIn: {
    addedSubject: (name: string) => `Ya puedes iniciar sesión en tu cuenta de Tuff con ${name}`,
    removedSubject: (name: string) => `Se ha quitado ${name} de tu cuenta de Tuff`,
    added: (who: string) => `Se ha añadido ${who} como forma de iniciar sesión en tu cuenta de Tuff.`,
    removed: (who: string) => `Ya no se puede iniciar sesión en tu cuenta de Tuff con ${who}.`,
    then: 'Si no has sido tú, cambia tu contraseña y cierra la sesión en tus otros dispositivos desde la configuración de tu cuenta.',
    open: 'Abrir Tuff',
  },
  emailTaken: {
    subject: 'Alguien ha intentado usar este correo en otra cuenta de Tuff',
    what: 'Alguien ha pedido cambiar el correo electrónico de una cuenta de Tuff a esta dirección. Esta dirección ya tiene una cuenta, así que no ha cambiado nada.',
    then: 'Si querías usar esta dirección, inicia sesión con ella. Si no has sido tú, no tienes que hacer nada.',
    signIn: 'Iniciar sesión',
  },
  emailConfirm: {
    subject: 'Confirma tu nuevo correo electrónico de Tuff',
    what: 'Alguien ha pedido cambiar el correo electrónico de una cuenta de Tuff a esta dirección.',
    then: 'Confirma el cambio para iniciar sesión con esta dirección a partir de ahora. El enlace caduca en 24 horas. Si no has sido tú, ignora este correo y no cambiará nada.',
    forward: 'No reenvíes este correo a nadie.',
    confirm: 'Confirmar el nuevo correo',
  },
  emailApprove: {
    subject: 'Aprueba un nuevo correo para tu cuenta de Tuff',
    what: (to: string) => `Alguien con la sesión iniciada en tu cuenta de Tuff ha pedido cambiar su correo electrónico a ${to}.`,
    then: 'Si has sido tú, aprueba el cambio y enviaremos un enlace a la nueva dirección para terminar. Si no has sido tú, ignora este correo y no cambiará nada. Después ve a Cuenta y cierra la sesión en los dispositivos que no sean tuyos.',
    approve: 'Aprobar el cambio',
  },
  emailChanged: {
    subject: 'Se ha cambiado el correo de tu cuenta de Tuff',
    what: (masked: string) => `El correo electrónico de tu cuenta de Tuff se ha cambiado a ${masked}.`,
    thenSupport: (support: string) =>
      `Si has sido tú, no tienes que hacer nada. Si no, escribe a ${support} desde esta dirección y lo restableceremos.`,
    thenOwner: 'Si has sido tú, no tienes que hacer nada. Si no, avisa al propietario de este servidor.',
    signIn: 'Iniciar sesión',
  },
  emailNowSignsIn: {
    subject: 'Este correo ahora da acceso a una cuenta de Tuff',
    what: (name: string) => `Esta dirección ahora da acceso a la cuenta de Tuff ${name}.`,
    thenSupport: (support: string) => `Si no has sido tú, no uses esa cuenta y escribe a ${support} desde esta dirección.`,
    thenOwner: 'Si no has sido tú, no uses esa cuenta y avisa al propietario de este servidor.',
    signIn: 'Iniciar sesión',
  },
  passwordChanged: {
    subject: 'Se ha cambiado la contraseña de tu cuenta de Tuff',
    what: 'La contraseña de tu cuenta de Tuff se acaba de cambiar y se ha cerrado la sesión en tus otros dispositivos.',
    then: 'Si no has sido tú, restablece tu contraseña ahora y revisa los dispositivos en Cuenta.',
    reset: 'Restablecer contraseña',
  },
  alreadyHere: {
    subject: 'Ya tienes una cuenta de Tuff',
    what: 'Alguien ha intentado registrarse en Tuff con esta dirección de correo, pero ya tiene una cuenta.',
    how: (origin: string) => `Inicia sesión con esta dirección. Si has olvidado tu contraseña, crea una nueva en ${origin}/forgot.`,
    then: 'Si no has sido tú, no ha cambiado nada y no tienes que hacer nada.',
    signIn: 'Iniciar sesión',
  },
  choosePassword: {
    subject: 'Confirma tu correo electrónico para Tuff',
    what: 'Te damos la bienvenida a Tuff. Confirma tu correo electrónico y elige una contraseña para terminar de registrarte.',
    then: 'El enlace caduca en 24 horas. Si no te has registrado en Tuff, ignora este correo. No pasa nada hasta que se usa el enlace.',
    confirm: 'Elegir una contraseña',
  },
  resetLink: {
    subject: 'Crea una nueva contraseña para Tuff',
    what: 'Alguien ha pedido crear una nueva contraseña para tu cuenta de Tuff.',
    then: 'El enlace caduca en 1 hora y solo se puede usar una vez. Si no has sido tú, ignora este correo y no cambiará nada.',
    set: 'Crear una nueva contraseña',
  },
  passwordReset: {
    subject: 'Se ha restablecido la contraseña de tu cuenta de Tuff',
    reset:
      'Se acaba de restablecer la contraseña de tu cuenta de Tuff. Se ha cerrado la sesión en todos los dispositivos y se han revocado los tokens de las herramientas conectadas.',
    set: 'Se acaba de establecer una contraseña para tu cuenta de Tuff. Se ha cerrado la sesión en todos los dispositivos.',
    thenSupport: (support: string) => `Si no has sido tú, vuelve a restablecer tu contraseña y escribe a ${support}.`,
    thenOwner: 'Si no has sido tú, vuelve a restablecer tu contraseña y avisa al propietario de este servidor.',
    again: 'Restablecer contraseña',
  },
  setupTest: {
    subject: 'Un correo de prueba de Tuff',
    line: 'El correo de tu servidor de Tuff funciona. Lo has enviado desde la pantalla de configuración.',
    open: 'Abrir Tuff',
  },
  instanceTest: {
    subject: 'Un correo de prueba de Tuff',
    line: 'El correo de tu servidor de Tuff funciona. Has pedido este correo en Configuración del servidor.',
    open: 'Abrir Tuff',
  },
  handOver: {
    open: 'Abrir Tuff',
    yours: 'tu espacio de trabajo',
    them: 'esa persona',
    gaveSubject: 'Has transferido un espacio de trabajo en Tuff',
    gave: (who: string, where: string) =>
      `Has transferido la propiedad de “${where}” a ${who}. Ahora eres miembro, en todos los proyectos que podías abrir.`,
    gaveThen: 'Si no has sido tú, pídele que te lo devuelva y cambia tu contraseña.',
    tookSubject: 'Se te ha transferido un espacio de trabajo en Tuff',
    took: (where: string) => `La propiedad de “${where}” es ahora tuya: sus miembros y todos sus proyectos.`,
  },
  workspaceDeleted: {
    open: 'Abrir Tuff',
    subject: 'Se ha eliminado un espacio de trabajo en Tuff',
    mineSubject: 'Has eliminado un espacio de trabajo en Tuff',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} ha eliminado el espacio de trabajo “${place}”. Sus proyectos, tareas, conversaciones y archivos se han eliminado con él.`
        : `Se ha eliminado el espacio de trabajo “${place}”. Sus proyectos, tareas, conversaciones y archivos se han eliminado con él.`,
    yoursStay: 'Tu cuenta y los demás espacios de trabajo en los que estás no se han visto afectados.',
    mine: (place: string) => `Has eliminado el espacio de trabajo “${place}”. Se ha avisado a todos sus miembros.`,
    backSupport: (support: string) =>
      `Lo conservamos durante 30 días. Para recuperarlo, escribe a ${support}. Si no has sido tú, escríbenos ahora y cambia tu contraseña.`,
    backOwner:
      'No se elimina definitivamente de inmediato. Para recuperarlo, pídeselo al propietario de este servidor. Si no has sido tú, avísale ahora y cambia tu contraseña.',
  },
  testPush: {
    reach: 'Las notificaciones llegan a este dispositivo.',
  },
  someone: {
    somebody: 'Alguien',
  },
  lines: {
    commented: (who: string) => `${who} ha comentado`,
    addedYou: (who: string) => `${who} te ha añadido`,
    sharedYou: (who: string) => `${who} ha compartido un documento contigo`,
    posted: (who: string) => `${who} ha publicado un anuncio`,
    replied: (who: string) => `${who} ha respondido en un hilo`,
    gaveYou: (who: string) => `${who} te la ha asignado`,
    hookGaveYou: (hook: string) => `El webhook ${hook} te la ha asignado`,
    finished: (who: string) => `${who} la ha completado`,
    reopened: (who: string) => `${who} la ha reabierto`,
    moved: (who: string, list: string) => `${who} la ha movido a ${list}`,
    gave: (who: string, to: string) => `${who} la ha asignado a ${to}`,
    tookOff: (who: string, off: string | null) =>
      off ? `${who} ha quitado a ${off} de la tarea` : `${who} ha quitado al responsable de la tarea`,
    dated: (who: string, day: string) => `${who} ha fijado la fecha de vencimiento para el ${day}`,
    undated: (who: string) => `${who} ha quitado la fecha de vencimiento`,
    wrote: (who: string) => `${who} ha escrito en la descripción`,
    dueTomorrow: 'Vence mañana',
    overdue: (day: string) => `Vencida desde el ${day}`,
    reminder: 'Recordatorio',
    unsent: 'No se ha enviado un mensaje programado',
    unblocked: (done: string, task: string) => `${done} está completada — ya puedes empezar ${task}`,
    deployFailed: (environment: string) => `Error en el despliegue a ${environment}`,
    deployFailedAgent: 'Ha fallado un despliegue de esta tarea',
    asked: (who: string) => `${who} ha hecho una pregunta`,
    askedYou: (who: string) => `${who} te ha hecho una pregunta`,
    answered: (who: string) => `${who} ha respondido a tu pregunta`,
    askedApproval: (who: string, what: string) => `${who} ha pedido aprobación: ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} te pide aprobación: ${what}`,
    approvalGitPush: 'le permite hacer push al remoto, una vez',
    approvalBranchDelete: 'le permite eliminar una rama del remoto, una vez',
    approvalGithubMerge: 'le permite fusionar una pull request, una vez',
    handedOff: 'Los agentes se han pasado esto 3 veces. Échale un vistazo.',
    addedToEvent: (who: string) => `${who} te ha añadido a un evento`,
    movedEvent: (who: string, day: string) => (day ? `${who} ha movido un evento al ${day}` : `${who} ha movido un evento`),
    cancelledEvent: (who: string) => `${who} ha cancelado un evento`,
    linkedEvent: (who: string) => `${who} ha cambiado el enlace de un evento`,
    startsNow: 'Empieza ahora',
    startsInMinutes: (n: number) => `Empieza en ${n} ${one(n, 'es') ? 'minuto' : 'minutos'}`,
    startsInHours: (n: number) => `Empieza en ${n} ${one(n, 'es') ? 'hora' : 'horas'}`,
    tomorrowAt: (time: string) => (/^0?1[:.]/.test(time) ? `Mañana a la ${time}` : `Mañana a las ${time}`),
    today: 'Hoy',
    tomorrow: 'Mañana',
    scheduledRun: 'Es la hora de su ejecución programada',
    handoffCap: 'Los agentes se han pasado trabajo 60 veces en la última hora, así que se han pausado. Échale un vistazo.',
    aiBudgetWarned: 'Se ha usado el 80 % del presupuesto de IA de este mes',
    aiBudgetReached:
      'Se ha agotado el presupuesto de IA de este mes. Los agentes no iniciarán nuevas ejecuciones hasta que se amplíe o termine el mes.',
  },
  why: {
    mentioned: 'Te ha mencionado',
    assigned: 'Asignada a ti',
    subscribed: 'Nueva actividad',
    messaged: 'Te ha enviado un mensaje',
    joined: 'Ha aceptado tu invitación',
    posted: 'Nuevo anuncio',
    replied: 'Ha respondido en un hilo',
    due: 'Vence pronto',
    added: 'Te ha añadido a un proyecto',
    shared: 'Ha compartido un documento contigo',
    reminder: 'Recordatorio',
    unblocked: 'Lista para empezar',
    asked: 'Te ha hecho una pregunta',
    unsent: 'Mensaje no enviado',
    deploy_failed: 'Error en el despliegue',
    signed_in: 'Nuevo inicio de sesión',
    calendar_link_made: 'Enlace del calendario creado',
    calendar_link_stopped: 'Enlace del calendario desactivado',
    aMessage: 'Un mensaje',
    something: 'Sin título',
  },
  signIn: {
    newSignIn: 'Nuevo inicio de sesión',
    unknownDevice: 'Dispositivo desconocido',
    app: 'Aplicación de Tuff',
    on: (browser: string, system: string) => `${browser} en ${system}`,
    subject: 'Nuevo inicio de sesión en tu cuenta de Tuff',
    what: (where: string, when: string) => `Se ha iniciado sesión en tu cuenta de Tuff en ${where}, ${when}.`,
    then: 'Si has sido tú, no tienes que hacer nada. Si no, cierra la sesión en ese dispositivo desde Cuenta y cambia tu contraseña.',
    review: 'Revisar dispositivos',
  },
  calendarLink: {
    madeLine: 'Se creó un enlace privado a tus tareas y eventos. ¿No fuiste tú? Desactívalo en Configuración › Calendario.',
    unreadLine: 'Ningún calendario lo leyó en 90 días, así que se desactivó. Obtén un enlace nuevo en Configuración › Calendario.',
    signedOutLine: 'Cerrar sesión en todos los dispositivos lo desactivó. Obtén un enlace nuevo en Configuración › Calendario.',
    madeSubject: 'Se creó un enlace de calendario para tu cuenta de Tuff',
    madeWhat:
      'Se acaba de crear un enlace de calendario privado a tus tareas y eventos de Tuff. Cualquier persona con el enlace puede ver sus títulos y fechas.',
    madeThen: 'Si no fuiste tú, desactívalo en Configuración › Calendario y cierra sesión en tus otros dispositivos.',
    stoppedSubject: 'Tu enlace de calendario de Tuff se desactivó',
    stoppedUnread:
      'Ningún calendario leyó tu enlace de calendario de Tuff en 90 días, así que se desactivó. Tu app de calendario ya no recibirá tareas ni eventos nuevos por él.',
    stoppedSignedOut:
      'Cerrar sesión en todos los dispositivos también desactivó tu enlace de calendario de Tuff. Tu app de calendario ya no recibirá tareas ni eventos nuevos por él.',
    stoppedThen: 'Para volver a verlos en tu calendario, obtén un enlace nuevo en Configuración › Calendario y suscríbete a él.',
    open: 'Abrir la configuración del calendario',
  },
  digest: {
    subject: (n: number) => (one(n, 'es') ? 'Una cosa te espera en Tuff' : `${n} cosas te esperan en Tuff`),
    subjectBranded: (n: number) => (one(n, 'es') ? 'Una cosa te espera' : `${n} cosas te esperan`),
    hi: (name: string) => `Hola, ${name}. Esto es lo que aún no has leído.`,
    more: (n: number, where: string) => `Y ${n} más en ${where}.`,
    stop: 'Dejar de recibir estos correos',
    colon: ':',
    daily: 'Un correo al día, con lo que no has leído.',
  },
  invite: {
    subject: 'Invitación para unirte a un espacio de trabajo en Tuff',
    subjectBranded: 'Invitación para unirte a un espacio de trabajo',
    someone: 'Alguien',
    theirs: 'su espacio de trabajo',
    invited: (sender: string, ws: string) => `${sender} te ha invitado a unirte a “${ws}” en Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} te ha invitado a unirte a “${ws}”.`,
    project: (names: string[]) =>
      names.length === 1
        ? `Tendrás acceso al proyecto “${names[0]}”.`
        : `Tendrás acceso a estos proyectos: ${names.map((n) => `“${n}”`).join(', ')}.`,
    expires: (n: number) => `La invitación caduca en ${n} ${one(n, 'es') ? 'día' : 'días'}.`,
    join: 'Aceptar la invitación',
    sentWith: 'Enviado con Tuff.',
  },
  feedback: {
    subject: 'Confirma tu solicitud',
    asked: (page: string) => `Alguien que usa esta dirección ha enviado una solicitud en la página de sugerencias de ${page}.`,
    why: 'Abre el enlace para verla y confirmarla, y así le llegará al equipo. El enlace es válido durante dos días.',
    button: 'Confirmar solicitud',
    notYou: 'Si no lo has pedido tú, ignora este correo.',
  },
  feedbackArrived: {
    line: 'Nueva solicitud desde la página de sugerencias',
  },
}
