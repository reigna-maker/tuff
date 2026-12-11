import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack no está configurado en este servidor.',
  connect: 'Conectar Slack',
  connectAgain: 'Volver a conectar',
  connecting: 'Conectando…',
  disconnect: 'Desconectar',
  connectedTo: (team: string) => `Conectado a ${team}`,
  connectHint: 'Cada proyecto puede publicar sus novedades en un canal de Slack.',
  disconnectHint: 'Los proyectos dejan de publicar en Slack, y Compound se quita de él.',
  broken: 'Slack ha dejado de aceptar a Compound. Vuelve a conectarlo para continuar.',
  previewsNeedAgain: 'Vuelve a conectar Slack para que los enlaces a Compound pegados en el canal de un proyecto muestren una vista previa.',
  ownerConnects: 'El propietario del espacio de trabajo conecta Slack en Configuración.',
  channel: 'Canal de Slack',
  noChannel: 'Sin canal',
  privateMark: 'privado',
  pickHint: 'Los canales privados aparecen aquí cuando añades Compound a ellos: /invite @Compound.',
  willPost: (channel: string) =>
    `Las tareas nuevas, las tareas completadas, los comentarios y los anuncios de este proyecto se publicarán en ${channel}. Los enlaces a este proyecto que se peguen allí mostrarán una vista previa. Cualquiera en ese canal puede leerlos, aunque no esté en Compound.`,
  postHere: (channel: string) => `Publicar en ${channel}`,
  posting: (channel: string, who: string) => `Se publica en ${channel}, elegido por ${who}.`,
  stopped: (channel: string) => `Detenido: Compound ya no puede publicar en ${channel}. Vuelve a elegir un canal.`,
  stop: 'Dejar de publicar',
  aPrivateChannel: 'un canal privado',
}
