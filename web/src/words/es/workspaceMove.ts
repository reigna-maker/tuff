import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, one } from './grammar.js'

const n = (k: number, a: string, b: string) => `${count(k)} ${one(k) ? a : b}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Exportar espacio de trabajo',
  hint: 'Descarga todo en un solo archivo .zip. Tuff puede importarlo aquí o en tu propio servidor.',
  exportEllipsis: 'Exportar…',
  title: 'Exportar espacio de trabajo',
  what: (projects: number, people: number) =>
    `El archivo contiene ${one(projects) ? 'el proyecto' : `los ${count(projects)} proyectos`} con sus tareas, comentarios, documentos, archivos, eventos, anuncios y conversaciones, y el nombre y el correo de ${n(people, 'persona', 'personas')}.`,
  notIn:
    'No se incluyen los mensajes directos, las contraseñas, los datos de inicio de sesión, los tokens, los agentes, los webhooks, las integraciones ni lo que está en la papelera.',
  whoSees: 'Cualquiera que tenga el archivo puede leerlo todo. Guárdalo en un lugar seguro.',
  go: 'Exportar',
  starting: 'Iniciando…',
  making: 'Creando el archivo…',
  ready: (size: string, until: string) => `Listo · ${size} · disponible hasta el ${until}`,
  download: 'Descargar',
  leftOut: (k: number) => `${n(k, 'archivo era demasiado grande para incluirlo', 'archivos eran demasiado grandes para incluirlos')}.`,
  failed: 'La exportación se ha detenido. Vuelve a intentarlo.',
  expired: 'Ha caducado. Vuelve a exportar para obtener un archivo nuevo.',
  couldNotStart: 'No se ha podido iniciar la exportación. Vuelve a intentarlo.',
  couldNotDownload: 'No se ha podido descargar el archivo. Vuelve a intentarlo.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Exportación de Tuff',
  where: 'Elige el archivo .zip que creó Tuff al exportar el espacio de trabajo. No se importa nada hasta que pulses Importar.',
  hint: 'Cada proyecto llega con sus tareas, documentos, archivos, eventos, anuncios y conversaciones, en las mismas direcciones y con los mismos números.',
  choose: 'Elegir archivo',
  uploading: 'Subiendo…',
  reading: 'Leyendo el archivo…',
  couldNotSend: 'No se ha podido subir el archivo. Vuelve a intentarlo.',
  tooLarge: 'Ese archivo comprimido es demasiado grande para importarlo aquí.',
  from: (name: string) => `De ${name}`,
  sameAddress: (slug: string) => `Los enlaces a /${slug}/… se abren aquí.`,
  otherAddress: (slug: string) => `Los enlaces a /${slug}/… solo se abrirán aquí si la dirección de este espacio de trabajo es ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [n(tasks, 'tarea', 'tareas'), n(docs, 'archivo', 'archivos'), n(events, 'evento', 'eventos'), n(messages, 'mensaje', 'mensajes')].join(
      ' · ',
    ),
  newAddress: 'una dirección nueva',
  exists: 'Ya está aquí por este archivo comprimido. Solo se añade lo que falta.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'puede ver',
  nobodyAdded: 'No se añade a nadie de aquí.',
  notHere: (k: number, names: string) =>
    `${n(k, 'persona del archivo comprimido no está', 'personas del archivo comprimido no están')} en este espacio de trabajo: ${names}. Su nombre se mantiene en lo que escribieron. Puedes invitarlas después de la importación.`,
  partial: 'El archivo comprimido es grande, así que puede que esta lista no incluya a todo el mundo.',
  notBrought: (parts: string[]) => `No importado: ${andList(parts)}. Vuelve a configurarlos en Ajustes.`,
  agents: (k: number) => n(k, 'agente', 'agentes'),
  webhooks: (k: number) => n(k, 'webhook', 'webhooks'),
  integrations: (k: number) => n(k, 'integración', 'integraciones'),
  roomHooks: (k: number) => n(k, 'webhook de canal', 'webhooks de canal'),
  feedbackPages: (k: number) => n(k, 'página de comentarios', 'páginas de comentarios'),
  publicLinks: (k: number) => n(k, 'enlace compartido', 'enlaces compartidos'),
  timeEntries: (k: number) => n(k, 'registro de tiempo', 'registros de tiempo'),
  import: 'Importar',
  cancel: 'Cancelar',
  importing: (done: number, of: number) => `Importando… ${count(done)} de ${count(of)} proyectos`,
  imported: 'Importado.',
  stopped: 'La importación se ha detenido.',
  nProjects: (k: number) => n(k, 'proyecto', 'proyectos'),
  nEvents: (k: number) => n(k, 'evento', 'eventos'),
  nMessages: (k: number) => n(k, 'mensaje', 'mensajes'),
  nPosts: (k: number) => n(k, 'anuncio', 'anuncios'),
  noRoom: (k: number) => n(k, 'archivo para el que no había espacio', 'archivos para los que no había espacio'),
  notInArchive: (k: number) => n(k, 'archivo que no estaba en el archivo comprimido', 'archivos que no estaban en el archivo comprimido'),
  numbersTaken: (k: number) =>
    n(k, 'elemento cuyo número ya existía, que recibió el siguiente', 'elementos cuyo número ya existía, que recibieron el siguiente'),
  draftsLeft: (k: number) => n(k, 'borrador de anuncio', 'borradores de anuncio'),
  eventsLeft: (k: number) => n(k, 'evento que no se pudo leer', 'eventos que no se pudieron leer'),
  invite: (k: number) => `Invitar a ${n(k, 'persona', 'personas')}`,
  inviteWho: 'Cada una recibe un correo que la invita a los proyectos en los que estaba, con los permisos que tenía en ellos.',
  inviting: 'Invitando…',
  invited: (k: number) => `${n(k, 'persona invitada', 'personas invitadas')}.`,
  notSent: (k: number) => `${n(k, 'invitación no enviada', 'invitaciones no enviadas')}. Vuelve a enviarlas desde Personas y agentes.`,
  couldNotInvite: 'No se han podido enviar las invitaciones. Vuelve a intentarlo.',
}
