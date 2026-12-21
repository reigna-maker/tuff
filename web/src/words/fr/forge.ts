import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab et Gitea',
  host: 'Hébergeur de code',
  address: 'Adresse du dépôt',
  token: 'Jeton d’accès',
  tokenHintGitlab: 'Un jeton d’accès de projet avec le rôle Maintainer et la portée api.',
  tokenHintGitea: 'Un jeton avec les droits d’administration sur le dépôt et la portée write:repository.',
  connectHint:
    'Tuff ajoute un webhook au dépôt et garde le jeton pour le retirer plus tard. Les merge requests et les branches qui nomment une tâche, comme RED-12, s’affichent sur elle et la font avancer.',
  connect: 'Connecter',
  connecting: 'Connexion…',
  linkedBy: (who: string) => `Connecté par ${who}. Les changements venus du dépôt sont faits en son nom.`,
  stopped: (who: string) => `Arrêté : ${who} ne peut plus modifier ce projet. Déconnectez-le et connectez-le à nouveau.`,
  disconnect: 'Déconnecter',
  disconnecting: 'Déconnexion…',
  githubFirst: 'Ce projet est lié à un dépôt GitHub. Dissociez-le pour utiliser GitLab ou Gitea.',
  onGitlab: 'Sur GitLab',
  onGitea: 'Sur Gitea',
}
