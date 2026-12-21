import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Retirer ${email}`,
  emailAddresses: 'Adresses e-mail',
  emailsExample: 'nom@entreprise.com, autre@entreprise.com',
  notMailed: 'l’invitation a été créée, mais l’e-mail n’a pas été envoyé. Créez plutôt un lien pour cette personne.',
  notSent: 'non envoyée',
  theLink: 'Le lien',
  linkNotMade: 'impossible de le créer. Réessayez.',
  refusedLine: (email: string, why: string) => `${email} : ${why}`,
  invitePeople: 'Inviter des personnes',
  inviteMore: 'Inviter d’autres personnes',
  done: 'Terminé',
  linkInstead: 'Créer plutôt un lien',
  sending: 'Envoi…',
  sendMany: (n: number) => `Envoyer ${n} invitations`,
  sendOne: 'Envoyer l’invitation',
  sentTo: (email: string) => `Envoyée à ${email}.`,
  sentToMany: (n: number) => (one(n) ? `Envoyée à ${n} personne.` : `Envoyées à ${n} personnes.`),
  expires: 'Chaque invitation expire au bout de 7 jours. Vous pouvez l’annuler dans Personnes et agents tant qu’elle n’est pas acceptée.',
  people: 'Personnes',
  peopleHint: 'Chaque adresse reçoit sa propre invitation par e-mail, valable 7 jours.',
  projects: 'Projets',
  projectsHint:
    'Si vous n’en choisissez aucun, ces personnes rejoignent l’espace de travail et pourront être ajoutées à des projets plus tard.',
  findProject: 'Trouver un projet',
  noProjects: 'Aucun projet pour l’instant.',
  permissions: 'Autorisations',
  permissionsHint: 'Seule une personne qui gère ces projets peut accorder plus que la création de tâches et de canaux.',
  inTheWorkspace: 'Dans l’espace de travail',
  copy: 'Copier',
  byHandTitle: 'Ce serveur ne peut pas envoyer d’e-mails',
  byHandHint:
    'Copiez chaque lien et envoyez-le vous-même à la personne concernée. Un lien ne fonctionne qu’une fois, uniquement avec cette adresse e-mail, et expire au bout de 7 jours.',
  copyLinkFor: (email: string) => `Copier le lien pour ${email}`,
  /* The window's stage. */
  stageNobody: 'Les personnes invitées s’affichent ici.',
  stageMany: (n: number) => `${n} personnes`,
}
