import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack n’est pas configuré sur ce serveur.',
  connect: 'Connecter Slack',
  connectAgain: 'Reconnecter',
  connecting: 'Connexion…',
  disconnect: 'Déconnecter',
  connectedTo: (team: string) => `Connecté à ${team}`,
  connectHint: 'Chaque projet peut publier ses nouvelles dans un canal Slack.',
  disconnectHint: 'Les projets ne publient plus dans Slack, et Compound en est retiré.',
  broken: 'Slack n’accepte plus Compound. Reconnectez-le pour continuer.',
  previewsNeedAgain: 'Reconnectez Slack pour que les liens Compound collés dans le canal d’un projet affichent un aperçu.',
  ownerConnects: 'Le propriétaire de l’espace de travail connecte Slack dans les paramètres.',
  channel: 'Canal Slack',
  noChannel: 'Aucun canal',
  privateMark: 'privé',
  pickHint: 'Les canaux privés s’affichent ici une fois Compound ajouté : /invite @Compound.',
  willPost: (channel: string) =>
    `Les nouvelles tâches, les tâches terminées, les commentaires et les annonces de ce projet seront publiés dans ${channel}. Les liens vers ce projet collés dans ce canal afficheront un aperçu. Tous les membres de ce canal pourront les lire, même s’ils ne sont pas dans Compound.`,
  postHere: (channel: string) => `Publier dans ${channel}`,
  posting: (channel: string, who: string) => `Publication dans ${channel}, choisi par ${who}.`,
  stopped: (channel: string) => `Arrêté : Compound ne peut plus publier dans ${channel}. Choisissez à nouveau un canal.`,
  stop: 'Arrêter la publication',
  aPrivateChannel: 'un canal privé',
}
