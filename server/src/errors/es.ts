import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Edición ${m[1]}: ` : '')

/* A number as Spain writes it: four digits together, more in groups of three. */
const number = (written: string) => {
  const digits = written.replace(/,/g, '')
  return digits.length > 4 ? written.replace(/,/g, ' ') : digits
}

/**
 * The Spanish for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order.
 */
export const ERRORS_ES: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Desarchiva este proyecto antes de compartir su tablero.',
    'Turn on Tasks before sharing the board.': 'Activa Tareas antes de compartir el tablero.',
    'Use a password of 8 to 200 characters.': 'Usa una contraseña de 8 a 200 caracteres.',
    'Share the board to the web first.': 'Primero comparte el tablero en la web.',
    'This board isn’t shared.': 'Este tablero no está compartido.',
    'Enter the password to see this board.': 'Introduce la contraseña para ver este tablero.',
    'Too many tries. Try again later.': 'Demasiados intentos. Inténtalo más tarde.',
    'Wrong password.': 'Contraseña incorrecta.',
    /* A whole workspace moved. */
    'An export is already being made.': 'Ya se está creando una exportación.',
    'Choose the .zip Tuff made.': 'Elige el archivo .zip que creó Tuff.',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'No se ha podido leer ese archivo. Elige el archivo .zip que creó Tuff.',
    'Only the owner can export the workspace.': 'Solo el propietario puede exportar el espacio de trabajo.',
    'Part of the archive is missing.': 'Falta una parte del archivo comprimido.',
    'That archive is too large to import here.': 'Ese archivo comprimido es demasiado grande para importarlo aquí.',
    'That isn’t a Tuff archive.': 'No es un archivo comprimido de Tuff.',
    'The file is still being read. Try again in a moment.': 'Todavía se está leyendo el archivo. Vuelve a intentarlo en un momento.',
    'There’s nothing in that archive to import.': 'No hay nada que importar en ese archivo comprimido.',
    'These people were already invited.': 'Ya se ha invitado a estas personas.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'Este archivo comprimido es de una versión más reciente de Tuff. Actualiza este servidor y vuelve a intentarlo.',
    'You can export three times a day. Try again tomorrow.': 'Puedes exportar tres veces al día. Vuelve a intentarlo mañana.',
    /* Mark all as read. */
    'One to five hundred room ids': 'Indica de 1 a 500 identificadores de conversación.',
    'A schedule’s time is set by a person, in Tuff.': 'La hora de una programación la fija una persona, en Tuff.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Aquí no se usan contraseñas. Inicia sesión con un código enviado a tu correo electrónico.',
    'Open Tuff at usetuff.com to change this.': 'Abre Tuff en usetuff.com para cambiar esto.',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Esta página no existe.',
    'This page is paused. Try again later.': 'Esta página está en pausa. Inténtalo de nuevo más tarde.',
    'Send your request from the page.': 'Envía tu solicitud desde la página.',
    'This page has had a lot of requests today. Try again tomorrow.':
      'Esta página ha recibido muchas solicitudes hoy. Inténtalo de nuevo mañana.',
    'Couldn’t check that you’re a person. Try again.': 'No se pudo comprobar que eres una persona. Inténtalo de nuevo.',
    'Enter your email address.': 'Escribe tu dirección de correo electrónico.',
    'Too many requests. Try again later.': 'Demasiadas solicitudes. Inténtalo de nuevo más tarde.',
    'Add a title for your request.': 'Añade un título a tu solicitud.',
    'Enter your email address to send this.': 'Escribe tu dirección de correo electrónico para enviarla.',
    'This link has expired or was already used.': 'Este enlace ha caducado o ya se ha usado.',
    'Couldn’t send your request. Try again.': 'No se pudo enviar tu solicitud. Inténtalo de nuevo.',
    'That address is taken.': 'Esa dirección ya está en uso.',
    'A page’s name and intro can’t contain web or email addresses.':
      'El nombre y la introducción de una página no pueden contener direcciones web ni de correo electrónico.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'La dirección anterior de esta página sigue llevando aquí durante 30 días. Después podrás volver a cambiarla.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Usa de 3 a 40 letras minúsculas, números y guiones.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Escribe un código de tu aplicación de autenticación.',
    'That didn’t send. Write to hello@usetuff.com.': 'No se pudo enviar. Escribe a hello@usetuff.com.',
    'Connected tools can’t import.': 'Las herramientas conectadas no pueden importar.',
    'That doesn’t look like a Linear API key.': 'Eso no parece una clave de API de Linear.',
    'Linear didn’t accept that key.': 'Linear no aceptó esa clave.',
    'Linear asked us to wait. Try again in a minute.': 'Linear nos pidió que esperáramos. Inténtalo de nuevo en un minuto.',
    'Couldn’t reach Linear. Try again.': 'No se pudo conectar con Linear. Inténtalo de nuevo.',
    /* An agent's run. */
    'This run is not running.': 'Esta ejecución no está en curso.',
    'This run has finished.': 'Esta ejecución ha terminado.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      'Solo se puede pausar una ejecución que trabaja en una tarea a través de un runner.',
    'This run is not paused.': 'Esta ejecución no está en pausa.',
    'This agent can’t work on this task now.': 'Este agente no puede trabajar en esta tarea ahora.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'Este agente tiene demasiado trabajo pendiente. Inténtalo de nuevo más tarde; sigue en pausa.',
    'The agent is paused on this task. Press Continue to let it go on.':
      'El agente está en pausa en esta tarea. Pulsa Continuar para que siga.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'El runner de este agente ya está esperando trabajo. Inténtalo de nuevo en un momento.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Indica el task_id o el conversation_id.',
    'This agent is reached by a runner: stop its run instead.': 'Este agente funciona con un runner: detén su ejecución.',
    'Enter your Jira site, like acme.atlassian.net.': 'Escribe tu sitio de Jira, como acme.atlassian.net.',
    'Enter the email and API token you use for Jira.': 'Escribe el correo electrónico y el token de API que usas en Jira.',
    'Jira didn’t accept that email and token.': 'Jira no aceptó ese correo electrónico y ese token.',
    'Jira couldn’t find that.': 'Jira no lo encontró.',
    'Jira asked us to wait. Try again in a minute.': 'Jira nos pidió que esperáramos. Inténtalo de nuevo en un minuto.',
    'Couldn’t reach Jira. Try again.': 'No se pudo conectar con Jira. Inténtalo de nuevo.',
    'That doesn’t look like an Asana token.': 'Eso no parece un token de Asana.',
    'Asana didn’t accept that token.': 'Asana no aceptó ese token.',
    'Asana couldn’t find that.': 'Asana no lo encontró.',
    'Asana asked us to wait. Try again in a minute.': 'Asana nos pidió que esperáramos. Inténtalo de nuevo en un minuto.',
    'Couldn’t reach Asana. Try again.': 'No se pudo conectar con Asana. Inténtalo de nuevo.',
    'That doesn’t look like a Plane API key.': 'Eso no parece una clave de API de Plane.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Escribe tu espacio de trabajo de Plane, como en app.plane.so/tu-espacio.',
    'Plane didn’t accept that key.': 'Plane no aceptó esa clave.',
    'Plane couldn’t find that workspace.': 'Plane no encontró ese espacio de trabajo.',
    'Plane asked us to wait. Try again in a minute.': 'Plane nos pidió que esperáramos. Inténtalo de nuevo en un minuto.',
    'Couldn’t reach Plane. Try again.': 'No se pudo conectar con Plane. Inténtalo de nuevo.',
    'That doesn’t look like a ClickUp API token.': 'Eso no parece un token de API de ClickUp.',
    'ClickUp didn’t accept that token.': 'ClickUp no aceptó ese token.',
    'ClickUp couldn’t find those lists.': 'ClickUp no encontró esas listas.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp nos pidió que esperáramos. Inténtalo de nuevo en un minuto.',
    'Couldn’t reach ClickUp. Try again.': 'No se pudo conectar con ClickUp. Inténtalo de nuevo.',
    'Choose between one and fifty lists.': 'Elige entre una y cincuenta listas.',
    'Choose at least one project.': 'Elige al menos un proyecto.',
    'Choose at least one team.': 'Elige al menos un equipo.',
    'An import is already running.': 'Ya hay una importación en curso.',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Elige personas de este espacio de trabajo.',
    'That isn’t the file this import started with.': 'Ese no es el archivo con el que empezó esta importación.',
    'Imports from a file are started from the web app.': 'Las importaciones desde un archivo se inician en la aplicación web.',
    'You don’t have permission to create projects.': 'No tienes permiso para crear proyectos.',
    'Only the workspace owner can import.': 'Solo el propietario del espacio de trabajo puede importar.',
    'Choose a time for the reminder.': 'Elige una hora para el recordatorio.',
    'That isn’t a valid time.': 'Esa hora no es válida.',
    'That time has passed.': 'Esa hora ya ha pasado.',
    'Only a muted room can come back on by itself.': 'Solo una conversación silenciada puede reactivarse sola.',
    'You have too many reminders set. Remove some first.': 'Tienes demasiados recordatorios. Quita algunos primero.',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Elige cuándo enviarlo.',
    'You have too many scheduled messages. Send or delete some first.':
      'Tienes demasiados mensajes programados. Envía o elimina algunos primero.',
    'You can’t send messages in that room.': 'No puedes enviar mensajes en esa conversación.',
    'The message it replies to was deleted.': 'Se eliminó el mensaje al que responde.',
    'This project is still being imported. Try again when it’s done.':
      'Este proyecto aún se está importando. Inténtalo de nuevo cuando termine.',
    'Some rows could not be read.': 'No se pudieron leer algunas filas.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': 'Es demasiado para importar de una vez. Importa menos cada vez.',
    'This text is too complex to read. Simplify it and try again.':
      'Este texto es demasiado complejo para leerlo. Simplifícalo e inténtalo de nuevo.',
    'Too much is being read right now. Try again in a moment.':
      'Se están leyendo demasiadas cosas ahora mismo. Inténtalo de nuevo en un momento.',
    'Too many requests. Try again tomorrow.': 'Demasiadas solicitudes. Inténtalo de nuevo mañana.',
    'Too many attempts. Try again in a few minutes.': 'Demasiados intentos. Inténtalo de nuevo en unos minutos.',
    'Too many attempts. Try again in a minute.': 'Demasiados intentos. Inténtalo de nuevo en un minuto.',
    'Too many requests. Try again in a minute.': 'Demasiadas solicitudes. Inténtalo de nuevo en un minuto.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Se están leyendo demasiados enlaces. Inténtalo de nuevo en un momento.',
    'Couldn’t create that workspace. Try again.': 'No se pudo crear ese espacio de trabajo. Inténtalo de nuevo.',
    'Enter the code from your authenticator app.': 'Escribe el código de tu aplicación de autenticación.',
    'That code didn’t match. Try again.': 'Ese código no es correcto. Inténtalo de nuevo.',
    'Confirm your email first. Check your inbox for the link.':
      'Confirma primero tu correo electrónico. Busca el enlace en tu bandeja de entrada.',
    'They haven’t confirmed their email yet.': 'Esta persona aún no ha confirmado su correo electrónico.',
    'That email address already has an account.': 'Ya hay una cuenta con esa dirección de correo electrónico.',
    'This link has already been used or has expired.': 'Este enlace ya se ha usado o ha caducado.',
    'This invitation is no longer valid.': 'Esta invitación ya no es válida.',
    'This link is no longer valid.': 'Este enlace ya no es válido.',
    'This invitation is for a different email address.': 'Esta invitación es para otra dirección de correo electrónico.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Acepta esta invitación desde el enlace de su correo electrónico.',
    'That email already has an account. Use its password to join.':
      'Ya hay una cuenta con ese correo electrónico. Usa su contraseña para unirte.',
    'Your password needs at least 12 characters.': 'Tu contraseña debe tener al menos 12 caracteres.',
    'Connected tools can’t join workspaces.': 'Las herramientas conectadas no pueden unirse a espacios de trabajo.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Escribe tu nombre.',
    'Connected tools can’t change your password.': 'Las herramientas conectadas no pueden cambiar tu contraseña.',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Solo puedes gestionar tu enlace del calendario desde Tuff, con la sesión iniciada.',
    'Fill in both passwords.': 'Escribe las dos contraseñas.',
    'Use at least 12 characters.': 'Usa al menos 12 caracteres.',
    'Your account doesn’t have a password yet.': 'Tu cuenta aún no tiene contraseña.',
    'That didn’t match. Try again.': 'No coincide. Inténtalo de nuevo.',
    'Connected tools can’t change your email address.': 'Las herramientas conectadas no pueden cambiar tu dirección de correo electrónico.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Solo el propietario, o alguien a quien el propietario se lo permita, puede conectar un agente.',
    'No workspace at that address.': 'No hay ningún espacio de trabajo en esa dirección.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Solo se responde a una pregunta con opciones.',
    'No such choice.': 'Esa opción no existe.',
    'Someone already answered this question.': 'Alguien ya ha respondido a esta pregunta.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Este agente solo acepta respuestas escritas de las personas de las que acepta trabajo. Elige una de sus respuestas.',
    'An approval is answered with a choice.': 'Una aprobación se responde con una opción.',
    'A board keeps no templates.': 'Un tablero no guarda plantillas.',
    'Only an agent asks a question with choices.': 'Solo un agente hace preguntas con opciones.',
    'No one who can see this task can be asked.': 'No se puede preguntar a nadie que vea esta tarea.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Se esperan what (de 1 a 200 caracteres), kind (como github.merge) y ref.',
    'Only an agent asks for approval.': 'Solo un agente pide aprobación.',
    'No one who may approve this can see this task.': 'Nadie que pueda aprobar esto ve esta tarea.',
    'Only the agent that asked closes its question.': 'Solo el agente que hizo la pregunta puede cerrarla.',
    'This question is closed already.': 'Esta pregunta ya está cerrada.',
    'An approval keeps the words it was asked with.': 'Una aprobación conserva las palabras con las que se pidió.',
    'This question was closed without an answer.': 'Esta pregunta se cerró sin respuesta.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Di lo que estás haciendo, o null para dejar de mostrarlo.',
    'A thread needs its conversation_id.': 'Un hilo necesita su conversation_id.',
    'Its owner’s account is gone, so there is nobody to give it back to.':
      'La cuenta de su propietario ya no existe, así que no hay nadie a quien devolverlo.',
    'The workspace wasn’t deleted. Try again.': 'No se eliminó el espacio de trabajo. Inténtalo de nuevo.',
    'It isn’t deleted, or its thirty days are over.': 'No está eliminado, o ya han pasado sus treinta días.',
    'Only the owner can delete the workspace.': 'Solo el propietario puede eliminar el espacio de trabajo.',
    'Type the workspace’s name as it’s written.': 'Escribe el nombre del espacio de trabajo tal como está escrito.',
    'An agent’s webhook needs a public https URL.': 'El webhook de un agente necesita una URL https pública.',
    'An agent can only join projects the person who connected it is on.':
      'Un agente solo puede unirse a los proyectos de la persona que lo conectó.',
    'Choose projects you are on.': 'Elige proyectos de los que formes parte.',
    'They’re no longer in this workspace.': 'Esta persona ya no está en este espacio de trabajo.',
    'You are no longer in this workspace.': 'Ya no estás en este espacio de trabajo.',
    'Connected tools can’t change how you sign in.': 'Las herramientas conectadas no pueden cambiar cómo inicias sesión.',
    'This sign-in method isn’t set up.': 'Este método de inicio de sesión no está configurado.',
    'Only the Tuff app can do this.': 'Solo la aplicación de Tuff puede hacer esto.',
    'Start again.': 'Empieza de nuevo.',
    'This took too long. Try again.': 'Ha tardado demasiado. Inténtalo de nuevo.',
    'That account already signs in to another Tuff account.': 'Esa cuenta ya se usa para iniciar sesión en otra cuenta de Tuff.',
    'This is how you sign in. Set a password before removing it.': 'Así es como inicias sesión. Crea una contraseña antes de quitarlo.',
    'Enter a valid email address.': 'Escribe una dirección de correo electrónico válida.',
    'That’s already your email address.': 'Esa ya es tu dirección de correo electrónico.',
    'Too many links sent this hour. Try again later.': 'Se han enviado demasiados enlaces en esta hora. Inténtalo de nuevo más tarde.',
    'There’s no pending email change.': 'No hay ningún cambio de correo electrónico pendiente.',
    'Your password is what’s asked for.': 'Lo que se pide es tu contraseña.',
    'There is no second factor to turn off.': 'No hay ningún segundo paso que desactivar.',
    'Too many codes sent this hour. Try again later.': 'Se han enviado demasiados códigos en esta hora. Inténtalo de nuevo más tarde.',
    'Two-factor authentication is already on.': 'La autenticación en dos pasos ya está activada.',
    'Enter your password.': 'Escribe tu contraseña.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Configura la autenticación en dos pasos desde Cuenta en tu navegador, o actualiza la aplicación.',
    'Enter the code we emailed you.': 'Escribe el código que te enviamos por correo electrónico.',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Desactiva primero la autenticación en dos pasos. Necesitarás tu contraseña.',
    'Choose a valid time zone.': 'Elige una zona horaria válida.',
    'You’ve just downloaded your data. Try again in an hour.': 'Acabas de descargar tus datos. Inténtalo de nuevo dentro de una hora.',
    'You’re the last owner of this server. Add another owner first.':
      'Eres el último propietario de este servidor. Añade primero otro propietario.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'El registro está cerrado en este servidor. Pide una invitación a alguien que lo use.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Si eliminas este espacio de trabajo, el servidor se quedará sin ningún propietario que pueda iniciar sesión. Añade primero otro propietario en Configuración del servidor.',
    'That account hasn’t confirmed its email yet.': 'Esa cuenta aún no ha confirmado su correo electrónico.',
    'No account has that email.': 'No hay ninguna cuenta con ese correo electrónico.',
    'The server needs at least one owner.': 'El servidor necesita al menos un propietario.',
    'Your account has no email.': 'Tu cuenta no tiene correo electrónico.',
    'Hand over the workspaces you own first.': 'Transfiere primero los espacios de trabajo de los que eres propietario.',
    /* Leaving. */
    'You’re not in any workspace.': 'No estás en ningún espacio de trabajo.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Aún no estás en ningún espacio de trabajo. Inicia sesión en la web para crear uno o aceptar una invitación.',
    'You can’t leave a direct message, but you can hide it.': 'No puedes salir de un mensaje directo, pero puedes ocultarlo.',
    'You’re the only one in this channel. Delete it instead.': 'Eres la única persona en este canal. Elimínalo.',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Eres el propietario de este espacio de trabajo. Transfiérelo a otra persona antes de salir.',
    'This workspace isn’t waiting for an answer.': 'Este espacio de trabajo no está esperando una respuesta.',
    'Say join or leave.': 'Indica join o leave.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Eres el propietario de este espacio de trabajo, así que no puedes salir de él. Únete para transferirlo.',
    'Connected tools can’t turn on notifications.': 'Las herramientas conectadas no pueden activar las notificaciones.',
    'Connected tools can’t send notifications.': 'Las herramientas conectadas no pueden enviar notificaciones.',
    'Connected tools can’t turn off notifications.': 'Las herramientas conectadas no pueden desactivar las notificaciones.',
    'Connected tools can add people to a channel but not take anyone out.':
      'Las herramientas conectadas pueden añadir personas a un canal, pero no quitar a nadie.',
    'Sign in again to turn on notifications on this device.':
      'Vuelve a iniciar sesión para activar las notificaciones en este dispositivo.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Demasiados espacios de trabajo nuevos hoy. Inténtalo de nuevo mañana.',
    'That address was just taken. Try another one.': 'Esa dirección se acaba de ocupar. Prueba con otra.',
    'That can’t be used as an address.': 'Eso no se puede usar como dirección.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'Un espacio de trabajo tiene un solo propietario. Transfiérelo en la configuración del espacio de trabajo.',
    'You can’t change your own role or permissions.': 'No puedes cambiar tu propio rol ni tus permisos.',
    'You can’t remove yourself.': 'No puedes quitarte a ti mismo.',
    'Connected tools can’t invite people.': 'Las herramientas conectadas no pueden invitar a personas.',
    'You don’t have permission to invite people.': 'No tienes permiso para invitar a personas.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'Un espacio de trabajo tiene un solo propietario. Invita a esta persona como miembro y luego transfiérele el espacio de trabajo en su configuración.',
    'Choose at least one project for these permissions.': 'Elige al menos un proyecto para estos permisos.',
    'You can only give these permissions on projects you manage.': 'Solo puedes dar estos permisos en proyectos que gestionas.',
    'Only the owner can set what someone may do in the workspace.':
      'Solo el propietario puede decidir qué puede hacer alguien en el espacio de trabajo.',
    'Only the owner can hand the workspace over.': 'Solo el propietario puede transferir el espacio de trabajo.',
    'Choose who to hand it to.': 'Elige a quién transferirlo.',
    'You’re the owner already.': 'Ya eres el propietario.',
    'They aren’t in this workspace any more.': 'Esta persona ya no está en este espacio de trabajo.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Solo tú puedes conectar un agente, con tu sesión iniciada aquí.',
    'You don’t have permission to connect agents.': 'No tienes permiso para conectar agentes.',
    'This connection link isn’t valid.': 'Este enlace de conexión no es válido.',
    'You don’t manage this agent.': 'No gestionas este agente.',
    'Connected tools can’t manage tokens.': 'Las herramientas conectadas no pueden gestionar tokens.',
    'You don’t have permission to manage tokens.': 'No tienes permiso para gestionar tokens.',
    'Tokens for specific projects aren’t available yet.': 'Los tokens para proyectos concretos aún no están disponibles.',
    'Connected tools can’t revoke tokens.': 'Las herramientas conectadas no pueden revocar tokens.',
    'Webhooks need a public https URL.': 'Los webhooks necesitan una URL https pública.',
    'Give the webhook a name.': 'Ponle un nombre al webhook.',
    'A room can have 20 webhooks.': 'Una conversación puede tener 20 webhooks.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Elige qué le envía datos y una lista.',
    'Only a project’s channel can have a webhook that creates tasks.':
      'Solo el canal de un proyecto puede tener un webhook que crea tareas.',
    'Use a signing secret of 16 characters or more.': 'Usa un secreto de firma de 16 caracteres o más.',
    'Choose a list of this project that doesn’t finish tasks.': 'Elige una lista de este proyecto que no complete las tareas.',
    'This webhook doesn’t take a signing secret.': 'Este webhook no admite un secreto de firma.',
    'Paste the secret the tool shows you.': 'Pega el secreto que te muestra la herramienta.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Este cursor no es válido.',
    'You can’t change your own permissions.': 'No puedes cambiar tus propios permisos.',
    'Owners already have every permission.': 'Los propietarios ya tienen todos los permisos.',
    'A subtask can’t have subtasks.': 'Una subtarea no puede tener subtareas.',
    'A task with subtasks can’t be a subtask.': 'Una tarea con subtareas no puede ser una subtarea.',
    'A subtask repeats with its task.': 'Una subtarea se repite con su tarea.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Para tener una hora, la tarea debe repetirse en días fijos, no contando desde que se completa.',
    'This task doesn’t run at a time.': 'Esta tarea no se ejecuta a una hora fija.',
    'No agent is on this task.': 'No hay ningún agente en esta tarea.',
    'A trial run can’t be paused. Stop it instead.': 'Una prueba no se puede pausar. Detenla.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Ningún agente puede hacer una prueba ahora. Puede que alguno ya esté trabajando en esta tarea, o que su runner no pueda hacer pruebas.',
    'An agent can run at most 20 tasks at a time.': 'Un agente puede ejecutar como máximo 20 tareas a una hora fija.',
    'A workspace can have at most 200 tasks that run at a time.':
      'Un espacio de trabajo puede tener como máximo 200 tareas que se ejecutan a una hora fija.',
    'It ran less than 15 minutes ago. Try again in a few minutes.':
      'Se ejecutó hace menos de 15 minutos. Inténtalo de nuevo en unos minutos.',
    'That label belongs to another project.': 'Esa etiqueta pertenece a otro proyecto.',
    'Slack isn’t set up on this server.': 'Slack no está configurado en este servidor.',
    'That link has run out. Connect Slack again.': 'Ese enlace ha caducado. Vuelve a conectar Slack.',
    'Slack didn’t confirm it. Try again.': 'Slack no lo confirmó. Inténtalo de nuevo.',
    'That Slack workspace is connected to another Tuff workspace.':
      'Ese espacio de trabajo de Slack está conectado a otro espacio de trabajo de Tuff.',
    'Slack didn’t answer. Try again in a moment.': 'Slack no respondió. Inténtalo de nuevo en un momento.',
    'Connect Slack in the workspace’s settings first.': 'Conecta primero Slack en la configuración del espacio de trabajo.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack ha dejado de aceptar Tuff. El propietario debe volver a conectarlo en Configuración.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff no puede publicar en ese canal. En un canal privado, añade primero la aplicación.',
    'GitHub isn’t set up on this server.': 'GitHub no está configurado en este servidor.',
    'That link has run out. Connect GitHub again.': 'Ese enlace ha caducado. Vuelve a conectar GitHub.',
    'That installation isn’t one this workspace started.': 'Esa instalación no se inició desde este espacio de trabajo.',
    'That GitHub account is connected to another workspace.': 'Esa cuenta de GitHub está conectada a otro espacio de trabajo.',
    'Connect GitHub in the workspace’s settings first.': 'Conecta primero GitHub en la configuración del espacio de trabajo.',
    'The Tuff app can’t see that repository.': 'La aplicación de Tuff no tiene acceso a ese repositorio.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Escribe el nombre completo del repositorio para confirmar: es público, y también lo será todo lo que se sincronice con él.',
    'GitHub didn’t confirm it. Try again.': 'GitHub no lo confirmó. Inténtalo de nuevo.',
    'That GitHub account is linked to somebody else.': 'Esa cuenta de GitHub está vinculada a otra persona.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Conecta primero tu propia cuenta de GitHub en la configuración de Cuenta, para que Tuff vea que esta instalación es tuya.',
    'Connect your own GitHub with access to that repository to link it.':
      'Conecta tu propia cuenta de GitHub con acceso a ese repositorio para vincularlo.',
    'Waiting for GitHub. Try again in a moment.': 'Esperando a GitHub. Inténtalo de nuevo en un momento.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Solo tú puedes fusionar, con tu sesión iniciada aquí.',
    'Connect your GitHub to merge from Tuff.': 'Conecta tu cuenta de GitHub para fusionar desde Tuff.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Indica merge: true, un método (squash, merge o rebase) y el commit de cabecera.',
    'This can’t be merged now.': 'No se puede fusionar ahora.',
    'New commits were pushed. Look again before merging.': 'Se han subido commits nuevos. Revísalo de nuevo antes de fusionar.',
    'This repository doesn’t allow that way of merging.': 'Este repositorio no permite ese método de fusión.',
    'Couldn’t reach GitHub. Try again.': 'No se pudo conectar con GitHub. Inténtalo de nuevo.',
    'GitHub refused the merge.': 'GitHub rechazó la fusión.',
    'GitHub didn’t merge it.': 'GitHub no la fusionó.',
    'Your GitHub can’t see this repository.': 'Tu cuenta de GitHub no tiene acceso a este repositorio.',
    'This isn’t the project’s repository.': 'Este no es el repositorio del proyecto.',
    'Your GitHub can’t merge into this repository.': 'Tu cuenta de GitHub no puede fusionar en este repositorio.',
    'GitHub doesn’t have this pull request.': 'GitHub no tiene esta pull request.',
    'This pull request isn’t into the project’s repository.': 'Esta pull request no va al repositorio del proyecto.',
    'This pull request is already merged.': 'Esta pull request ya está fusionada.',
    'This pull request is closed.': 'Esta pull request está cerrada.',
    'This pull request is a draft.': 'Esta pull request es un borrador.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Esta pull request viene de un fork. Fusiónala en GitHub si es lo que quieres.',
    'This pull request has conflicts. Resolve them on GitHub first.': 'Esta pull request tiene conflictos. Resuélvelos primero en GitHub.',
    'Checks failed on this pull request.': 'Las comprobaciones de esta pull request han fallado.',
    'Checks are still running on this pull request.': 'Las comprobaciones de esta pull request aún están en curso.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub aún está comprobando si esta pull request tiene conflictos. Inténtalo de nuevo en un momento.',
    'This branch is behind its base. Update it on GitHub first.': 'Esta rama va por detrás de su base. Actualízala primero en GitHub.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'La protección de rama de GitHub aún no permite fusionarla.',
    'Only whoever installed the app on GitHub can connect it.': 'Solo quien instaló la aplicación en GitHub puede conectarla.',
    'That repository is linked to another project.': 'Ese repositorio está vinculado a otro proyecto.',
    'A sample project can’t be linked to a repository.': 'Un proyecto de ejemplo no se puede vincular a un repositorio.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Elige GitLab o Gitea e indica la dirección del repositorio y un token de acceso.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'Esa no es la dirección de un repositorio. Usa una como https://gitlab.com/group/project.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff no puede acceder a direcciones de una red privada desde aquí.',
    'Use an https address.': 'Usa una dirección https.',
    'Couldn’t reach that server. Check the address and try again.':
      'No se pudo conectar con ese servidor. Revisa la dirección e inténtalo de nuevo.',
    'That token wasn’t accepted.': 'Ese token no se aceptó.',
    'Couldn’t find that repository with this token.': 'No se encontró ese repositorio con este token.',
    'That server didn’t accept the request. Try again.': 'Ese servidor no aceptó la solicitud. Inténtalo de nuevo.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'El token necesita el rol Maintainer (permisos de administrador en Gitea) para añadir un webhook.',
    'This project is linked to a GitHub repository. Unlink it first.':
      'Este proyecto está vinculado a un repositorio de GitHub. Desvincúlalo primero.',
    'This project already has a repository. Disconnect it first.': 'Este proyecto ya tiene un repositorio. Desconéctalo primero.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Este proyecto está vinculado a un repositorio de GitLab o Gitea. Desconéctalo primero.',
    'Somebody you chose isn’t on this project.': 'Alguien que elegiste no está en este proyecto.',
    'A project needs at least one tool.': 'Un proyecto necesita al menos una herramienta.',
    'A link starts with http:// or https://.': 'Un enlace empieza por http:// o https://.',
    'An agent can’t be on an event.': 'Un agente no puede estar en un evento.',
    'An all-day event has days, not times.': 'Un evento de todo el día tiene días, no horas.',
    'An all-day event needs its first day.': 'Un evento de todo el día necesita su primer día.',
    'An event is never done: it repeats from its first day.': 'Un evento nunca se completa: se repite desde su primer día.',
    'An event lasts a year at most.': 'Un evento dura como máximo un año.',
    'Choose dates within 25 years of today.': 'Elige fechas a menos de 25 años de hoy.',
    'A repeating event has to end before it starts again.': 'Un evento que se repite tiene que terminar antes de volver a empezar.',
    'An event needs its start and its end.': 'Un evento necesita su inicio y su fin.',
    'An event with times has no days of its own.': 'Un evento con horas no tiene días propios.',
    'Not a reminder this event can have.': 'Este evento no admite ese recordatorio.',
    'Not a time zone.': 'Esa no es una zona horaria.',
    'This event can’t be saved as it is.': 'Este evento no se puede guardar tal como está.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'Este evento cambió después de que lo leyeras. Vuelve a leerlo y escribe sus notas o sus personas sobre lo que dice ahora.',
    'You can put up to 20 reactions on a task.': 'Puedes poner hasta 20 reacciones en una tarea.',
    'The end is before the start.': 'El fin es anterior al inicio.',
    'That sprint belongs to another project.': 'Ese sprint pertenece a otro proyecto.',
    'A task can’t wait on itself.': 'Una tarea no puede esperarse a sí misma.',
    'That would make a loop: it already waits on this task.': 'Eso crearía un bucle: ya espera a esta tarea.',
    'A task can wait on fifty things at most.': 'Una tarea puede esperar a cincuenta cosas como máximo.',
    'That project is archived.': 'Ese proyecto está archivado.',
    'That list belongs to another project.': 'Esa lista pertenece a otro proyecto.',
    'A subtask is copied with its task.': 'Una subtarea se copia con su tarea.',
    'Couldn’t move the task there. Try again.': 'No se pudo mover la tarea ahí. Inténtalo de nuevo.',
    'Couldn’t put the task there. Try again.': 'No se pudo poner la tarea ahí. Inténtalo de nuevo.',
    'The end date can’t be before the start date.': 'La fecha de fin no puede ser anterior a la fecha de inicio.',
    'A copied comment keeps the words it was copied with.': 'Un comentario copiado conserva las palabras con las que se copió.',
    'A task with more than 1,000 comments can’t be copied with them.':
      'Una tarea con más de 1000 comentarios no se puede copiar con ellos.',
    'Choose another list to move the tasks to.': 'Elige otra lista a la que mover las tareas.',
    'Choose where to move this list’s tasks.': 'Elige adónde mover las tareas de esta lista.',
    'Import isn’t available yet.': 'La importación aún no está disponible.',
    'Unknown source': 'Origen desconocido.',
    'Couldn’t read that export. Check the file and try again.':
      'No se pudo leer esa exportación. Comprueba el archivo e inténtalo de nuevo.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.':
      'No puedes eliminar una conversación directa, pero puedes salir de ella.',
    'You can only import into an empty chat.': 'Solo puedes importar en un chat vacío.',
    'Only files from Slack can be imported.': 'Solo se pueden importar archivos de Slack.',
    'Couldn’t get that file from Slack.': 'No se pudo obtener ese archivo de Slack.',
    'That id is taken': 'Ese identificador ya está en uso.',
    'One emoji': 'Un solo emoji.',
    'Only messages in a project can become tasks or posts.': 'Solo los mensajes de un proyecto pueden convertirse en tareas o anuncios.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Demasiadas imágenes subidas. Inténtalo de nuevo más tarde.',
    /* An agent renamed. */
    'Give it a name.': 'Ponle un nombre.',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Elige eventos de la lista.',
    'Turn the webhook on to send a test.': 'Activa el webhook para enviar una prueba.',
    'Too many tests. Try again later.': 'Demasiadas pruebas. Inténtalo de nuevo más tarde.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'Un espacio de trabajo puede tener hasta 20 webhooks. Elimina primero uno que ya no uses.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'El encabezado Authorization debe ser una línea de texto sin formato, de 1 KB como máximo.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'La URL de una rutina es https://api.anthropic.com/v1/claude_code/routines/…/fire.',
    'A Claude Code routine needs its token.': 'Una rutina de Claude Code necesita su token.',
    'This agent has no webhook.': 'Este agente no tiene webhook.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Solo un enlace tiene una dirección que cambiar.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Se han enviado demasiadas invitaciones hoy. Inténtalo de nuevo mañana.',
    'Couldn’t send the invitation. Try again.': 'No se pudo enviar la invitación. Inténtalo de nuevo.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'La dirección de correo electrónico de esta invitación no es válida. Revócala y vuelve a invitar.',
    'You can only invite people onto projects you are on.': 'Solo puedes invitar a personas a proyectos de los que formas parte.',
    'Use a PNG, JPEG, GIF or WebP image.': 'Usa una imagen PNG, JPEG, GIF o WebP.',
    'Pick one of the faces.': 'Elige una de las caras.',
    'Images can be up to 2 MB.': 'Las imágenes pueden ocupar hasta 2 MB.',
    'Only this server’s owners can create workspaces.': 'Solo los propietarios de este servidor pueden crear espacios de trabajo.',
    'Choose at least one person on this project.': 'Elige al menos una persona de este proyecto.',
    'This is too long to send. Make it shorter or split it up.': 'Es demasiado largo para enviarlo. Acórtalo o divídelo.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'Es demasiado largo para guardarlo. Acórtalo o pasa una parte a un documento.',
    'This workspace is full.': 'Este espacio de trabajo está completo.',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      'Algo ha cambiado mientras tanto. No se ha eliminado nada. Inténtalo de nuevo.',
    'This workspace is out of storage.': 'Este espacio de trabajo no tiene más almacenamiento.',
    'No file': 'No hay ningún archivo.',
    'The display version can be up to 2 MB.': 'La versión para mostrar puede ocupar hasta 2 MB.',
    'Use a JPEG or WebP image.': 'Usa una imagen JPEG o WebP.',
    'Only images can have a display version.': 'Solo las imágenes pueden tener una versión para mostrar.',
    'Give 1 to 100 file ids, separated by commas.': 'Indica de 1 a 100 identificadores de archivo, separados por comas.',
    'This is a document, not an uploaded file. Read it with read_doc.': 'Es un documento, no un archivo subido. Léelo con read_doc.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Indica un proyecto o una conversación, y de 1 a 50 identificadores de tarea como ACM-41, separados por comas.',
    'Only a written document can be shared to the web.': 'Solo un documento escrito se puede compartir en la web.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Un borrador no se puede programar.',
    'Publish it before anyone can reply.': 'Publícalo antes de que alguien pueda responder.',
    /* Seen by. */
    'Only a written document says who saw it.': 'Solo un documento escrito indica quién lo ha visto.',
    'A draft isn’t seen by anyone yet.': 'Nadie más ve todavía un borrador.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Publica este documento para todas las personas del proyecto antes de compartirlo en la web.',
    'Only a written document can be kept to some people.': 'Solo un documento escrito se puede reservar a algunas personas.',
    'Choose people who are on this project.': 'Elige personas que estén en este proyecto.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'Solo un documento escrito puede limitar quién lo edita.',
    'Choose people who can see this document.': 'Elige personas que puedan ver este documento.',
    // A list an agent takes.
    'Choose an agent on this project.': 'Elige un agente de este proyecto.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Elige quién puede darle trabajo.',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Elige hasta 100 personas.',
    'Choose a CLI from the list.': 'Elige una CLI de la lista.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'El ID de un modelo solo puede tener letras, dígitos, puntos, guiones, dos puntos, barras y guiones bajos.',
    'Choose how hard it thinks.': 'Elige cuánto razona.',
    'Choose from 1 to 8 at once.': 'Elige de 1 a 8 a la vez.',
    'Keep the description under 255 characters.': 'La descripción debe tener menos de 255 caracteres.',
    'Keep the instructions under 4,000 characters.': 'Las instrucciones deben tener menos de 4000 caracteres.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Este agente ya está ejecutando todas las tareas que admite a la vez. Inténtalo de nuevo en un momento.',
    'A list that finishes tasks can’t have an agent.': 'Una lista que completa las tareas no puede tener un agente.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Este enlace es para otra cuenta. Inicia sesión en la cuenta que pidió el cambio y luego confírmalo.',
    'Open this link in a browser and confirm the change there.': 'Abre este enlace en un navegador y confirma el cambio allí.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Abre este enlace en un navegador con la sesión iniciada en la cuenta que pidió el cambio y confírmalo allí.',
    'Open this link in a browser and approve the change there.': 'Abre este enlace en un navegador y aprueba el cambio allí.',
    'Open the link from the email and press Confirm.': 'Abre el enlace del correo electrónico y pulsa Confirmar.',
    'a list is taken only by an agent of its workspace': 'Solo un agente de este espacio de trabajo puede encargarse de una lista.',
    'Only a written document holds pictures and files.': 'Solo un documento escrito puede contener imágenes y archivos.',
    'Only a written document can be a template.': 'Solo un documento escrito puede ser una plantilla.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.':
      'Solo un documento escrito puede contener las instrucciones para agentes.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Publica primero este documento para todas las personas del proyecto. Los agentes solo leen lo que puede leer todo el proyecto.',
    'Not yours to say what agents read here.': 'No te corresponde decidir qué leen los agentes aquí.',
    'A project can have up to 20 documents for agents.': 'Un proyecto puede tener hasta 20 documentos para agentes.',
    'Only a written document has a colour and an icon.': 'Solo un documento escrito tiene un color y un icono.',
    'A folder takes a colour, not an icon.': 'Una carpeta admite un color, no un icono.',
    'Say which file is to go for good.': 'Indica qué archivo eliminar definitivamente.',
    'No such template.': 'Esa plantilla no existe.',
    'This document isn’t shared.': 'Este documento no está compartido.',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Ese texto ya no está en el documento.',
    'Choose some words to comment on.': 'Selecciona el texto que quieres comentar.',
    'Only a comment on words in a document is resolved.': 'Solo se puede resolver un comentario sobre un texto de un documento.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Este documento ha cambiado desde que se leyó. Vuelve a leerlo y luego haz el cambio.',
    'This document is too large to add more. Remove something first.':
      'Este documento es demasiado grande para añadir más. Quita algo primero.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Envía un contenido o ediciones, no ambos.',
    'Only a written document’s words can be edited.': 'Solo se puede editar el texto de un documento escrito.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'Este edit_id se usó para otras ediciones en los últimos diez minutos. Dales un edit_id nuevo a estas ediciones.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'Esta tarea ha cambiado desde que la leíste. Vuelve a leerla y escribe la descripción sobre lo que dice ahora.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'Este anuncio ha cambiado desde que lo leíste. Vuelve a leerlo y escribe el contenido sobre lo que dice ahora.',
    'Send the whole set or what to add and take off, not both.': 'Envía el conjunto completo o lo que hay que añadir y quitar, no ambos.',
    'Read the document first and send its rev as base_rev.': 'Lee primero el documento y envía su rev como base_rev.',
    'Couldn’t move it there. Try again.': 'No se pudo mover ahí. Inténtalo de nuevo.',
    'No preview for that link.': 'No hay vista previa para ese enlace.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'Una tarea de este proyecto solo puede tener un responsable. Para añadir más, activa Varias personas en una tarea en la configuración del proyecto.',
    /* A client older than the server. */
    'Update the server': 'Actualiza el servidor.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'Esa lista pertenece a otro proyecto.',
    'a sprint from another project': 'Ese sprint pertenece a otro proyecto.',
    'a task from another project': 'Esa tarea pertenece a otro proyecto.',
    'a folder from another project': 'Esa carpeta pertenece a otro proyecto.',
    'Say on: true or false.': 'Indica on: true o false.',
    'Only an agent with a runner can do this.': 'Solo un agente con runner puede hacer esto.',
    'Only whoever connected this agent or the owner can change this.':
      'Solo quien conectó este agente o el propietario puede cambiar esto.',
    'a copied comment keeps the words it was copied with': 'Un comentario copiado conserva las palabras con las que se copió.',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'Eso no es una carpeta.',
    'a deleted folder': 'Esa carpeta se ha eliminado.',
    'a folder inside itself': 'Una carpeta no puede estar dentro de sí misma.',
    'folders nested too deep': 'Las carpetas pueden tener como máximo cuatro niveles.',
    'A folder can’t go inside itself or a folder in it.': 'Una carpeta no puede ir dentro de sí misma ni de una carpeta que contenga.',
    'Folders go four levels deep at most.': 'Las carpetas pueden tener como máximo cuatro niveles.',
    'That isn’t a folder.': 'Eso no es una carpeta.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Pide format=md o format=html.',
    'This is an uploaded file. Download it as it is.': 'Es un archivo subido. Descárgalo tal como está.',
    'A link has nothing to download.': 'Un enlace no tiene nada que descargar.',
    'A folder can’t be downloaded.': 'Una carpeta no se puede descargar.',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Acabas de descargar mucho. Inténtalo de nuevo dentro de una hora.',
    'Another download is still being made. Try again in a moment.':
      'Aún se está preparando otra descarga. Inténtalo de nuevo en un momento.',
    'A folder holds files, not words.': 'Una carpeta contiene archivos, no texto.',
    'a message from another room': 'Ese mensaje pertenece a otra conversación.',
    'a comment on something else': 'Ese comentario es sobre otra cosa.',
    'not said yet': 'Un mensaje no puede tener una fecha futura.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Este enlace de configuración no funciona. Usa el enlace del registro del servidor o de setup.sh.',
    'This server already has an owner. Sign in.': 'Este servidor ya tiene un propietario. Inicia sesión.',
    'Fill in every field.': 'Rellena todos los campos.',
    'Enter an email address to send it to.': 'Escribe la dirección de correo electrónico a la que enviarlo.',
    'Enter your name, your email and a password of at least 12 characters.':
      'Escribe tu nombre, tu correo electrónico y una contraseña de al menos 12 caracteres.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Este servidor está configurado para otro correo electrónico. Usa el de OWNER_EMAIL.',
    'That’s the development account. Use your own email.': 'Esa es la cuenta de desarrollo. Usa tu propio correo electrónico.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Escribe el remitente como tuff@example.com o Tuff <tuff@example.com>.',
    'That isn’t a Resend API key.': 'Esa no es una clave de API de Resend.',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Escribe el servidor como smtp.example.com, sin smtp:// ni puerto.',
    'Use port 465, 587, 25 or 2525.': 'Usa el puerto 465, 587, 25 o 2525.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Sin TLS, Tuff solo envía a través de un servidor en esta máquina o en su propia red, sin usuario ni contraseña.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'El correo lo define el entorno del servidor. Cambia allí SMTP_URL o RESEND_API_KEY.',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Escribe la contraseña. Se vuelve a pedir cuando cambia el servidor o el usuario.',
    'Enter the API key.': 'Escribe la clave de API.',
    'Couldn’t find that server. Check its name.': 'No se encontró ese servidor. Comprueba su nombre.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Ese servidor está en una red privada. Tuff solo envía a servidores de correo públicos, salvo que SMTP_ALLOW_PRIVATE=1 esté definido en el servidor.',
    'Not allowed.': 'No está permitido.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'Solo quien conectó este agente puede darle acceso completo.',
    'This connection can only read. Whoever connected it can give it full access.':
      'Esta conexión solo puede leer. Quien la conectó puede darle acceso completo.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Una sesión no puede empezar por “run:”. Esas líneas las escribe el runner.',
    'One report can say at most 1,000,000,000 tokens and $10,000.':
      'Un informe puede indicar como máximo 1 000 000 000 de tokens y 10 000 $.',
    'Give tokens, dollars or both, or null to take the budget off.': 'Indica tokens, dólares o ambos, o null para quitar el presupuesto.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Solo un agente guarda una memoria, con su propio token.',
    'Say what to remember.': 'Di qué hay que recordar.',
    'Only someone who can stop this agent here can restart it.': 'Solo quien puede detener este agente aquí puede reiniciarlo.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `Ese archivo es demasiado grande. Los archivos pueden ocupar hasta ${m[1]!.replace('.', ',')} MB.`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `Puedes tener ${m[1]} tokens a la vez. Revoca uno que no uses para crear otro.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `Un proyecto puede tener hasta ${m[1]} listas. Quita una que no uses para añadir otra.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `Un proyecto puede tener hasta ${m[1]} etiquetas. Quita una que no uses para añadir otra.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `Una herramienta conectada puede copiar ${m[1]} proyectos por hora. Inténtalo de nuevo más tarde.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `Tu memoria está llena: admite hasta ${number(m[1]!)} caracteres. Reescríbela más corta con update_doc, conservando lo que aún importa, y vuelve a recordar.`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Cada línea debe tener menos de ${number(m[1]!)} caracteres.`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `No se pudo conectar con ${m[1]}. Inténtalo de nuevo más tarde.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `Este agente solo acepta trabajo de ${m[1]} y ${m[2] === '1' ? 'de una persona más' : `de ${m[2]} personas más`}.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Este agente solo acepta trabajo de ${m[1]}.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [
      /^(?:Edit (\d+): )?old is empty: give the words to replace\.$/,
      (m) => `${edit(m)}old está vacío: indica las palabras que hay que reemplazar.`,
    ],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old y new tienen como máximo ${m[2]} caracteres cada uno. Para más, escribe el contenido completo.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} ocupa más de un párrafo, encabezado, elemento de lista o celda. Cambia un bloque cada vez: una edición para cada uno, o el contenido completo.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} no está en el contenido. old se compara con las palabras tal como se leen, exactamente — incluidos espacios y mayúsculas, sin Markdown (sin **, acentos graves, # ni direcciones de enlaces). Vuelve a leerlo y copia las palabras.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} aparece ${m[3]} veces en el contenido. Incluye más palabras de alrededor para que se encuentre una sola vez, o pasa all: true para reemplazarlas todas.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}Esto reemplazaría ${m[2]} fragmentos; una llamada reemplaza como máximo ${m[3]}.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'El contenido sería demasiado grande para guardarlo. Cambia menos fragmentos, o con menos palabras.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () =>
        'Dos de los fragmentos cortan la misma mención o tarea. Incluye las palabras de alrededor de cada uno para que se encuentren por separado.',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `Como máximo ${m[1]} ediciones a la vez.`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} El documento ha cambiado desde que se leyó: vuelve a leerlo.`,
    ],
  ],
}
