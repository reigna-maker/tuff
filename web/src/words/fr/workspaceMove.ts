import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, one } from './grammar.js'

const n = (k: number, a: string, b: string) => `${count(k)} ${one(k) ? a : b}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Exporter l’espace de travail',
  hint: 'Téléchargez tout dans un seul fichier .zip. Tuff peut l’importer ici ou sur votre propre serveur.',
  exportEllipsis: 'Exporter…',
  title: 'Exporter l’espace de travail',
  what: (projects: number, people: number) =>
    `Le fichier contient ${one(projects) ? 'le projet' : `les ${count(projects)} projets`} avec leurs tâches, commentaires, documents, fichiers, événements, annonces et discussions, ainsi que le nom et l’e-mail de ${n(people, 'personne', 'personnes')}.`,
  notIn:
    'Les messages directs, les mots de passe, les informations de connexion, les jetons, les agents, les webhooks, les intégrations et le contenu de la corbeille ne sont pas inclus.',
  whoSees: 'Toute personne qui a le fichier peut tout lire. Conservez-le en lieu sûr.',
  go: 'Exporter',
  starting: 'Démarrage…',
  making: 'Création du fichier…',
  ready: (size: string, until: string) => `Prêt · ${size} · disponible jusqu’au ${until}`,
  download: 'Télécharger',
  leftOut: (k: number) => `${n(k, 'fichier était trop volumineux pour être inclus', 'fichiers étaient trop volumineux pour être inclus')}.`,
  failed: 'L’exportation s’est arrêtée. Réessayez.',
  expired: 'Expiré. Exportez à nouveau pour obtenir un nouveau fichier.',
  couldNotStart: 'Impossible de lancer l’exportation. Réessayez.',
  couldNotDownload: 'Impossible de télécharger le fichier. Réessayez.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Exportation Tuff',
  where:
    'Choisissez le fichier .zip créé par Tuff lors de l’exportation de l’espace de travail. Rien n’est importé avant que vous appuyiez sur Importer.',
  hint: 'Chaque projet arrive avec ses tâches, documents, fichiers, événements, annonces et discussions, aux mêmes adresses et avec les mêmes numéros.',
  choose: 'Choisir un fichier',
  uploading: 'Envoi…',
  reading: 'Lecture du fichier…',
  couldNotSend: 'Impossible d’envoyer le fichier. Réessayez.',
  tooLarge: 'Cette archive est trop volumineuse pour être importée ici.',
  from: (name: string) => `De ${name}`,
  sameAddress: (slug: string) => `Les liens vers /${slug}/… s’ouvrent ici.`,
  otherAddress: (slug: string) => `Les liens vers /${slug}/… ne s’ouvriront ici que si l’adresse de cet espace de travail est ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [
      n(tasks, 'tâche', 'tâches'),
      n(docs, 'fichier', 'fichiers'),
      n(events, 'événement', 'événements'),
      n(messages, 'message', 'messages'),
    ].join(' · '),
  newAddress: 'une nouvelle adresse',
  exists: 'Déjà ici depuis cette archive. Seul ce qui manque est ajouté.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'peut consulter',
  nobodyAdded: 'Personne d’ici n’y est ajouté.',
  notHere: (k: number, names: string) =>
    `${n(k, 'personne de l’archive n’est pas', 'personnes de l’archive ne sont pas')} dans cet espace de travail : ${names}. Leur nom reste sur ce qu’elles ont écrit. Vous pourrez les inviter après l’importation.`,
  partial: 'L’archive est volumineuse : cette liste ne nomme peut-être pas tout le monde.',
  notBrought: (parts: string[]) => `Non importé : ${andList(parts)}. Configurez-les à nouveau dans les paramètres.`,
  agents: (k: number) => n(k, 'agent', 'agents'),
  webhooks: (k: number) => n(k, 'webhook', 'webhooks'),
  integrations: (k: number) => n(k, 'intégration', 'intégrations'),
  roomHooks: (k: number) => n(k, 'webhook de canal', 'webhooks de canal'),
  feedbackPages: (k: number) => n(k, 'page de retours', 'pages de retours'),
  publicLinks: (k: number) => n(k, 'lien partagé', 'liens partagés'),
  timeEntries: (k: number) => n(k, 'saisie de temps', 'saisies de temps'),
  import: 'Importer',
  cancel: 'Annuler',
  importing: (done: number, of: number) => `Importation… ${count(done)} sur ${count(of)} projets`,
  imported: 'Importé.',
  stopped: 'L’importation s’est arrêtée.',
  nProjects: (k: number) => n(k, 'projet', 'projets'),
  nEvents: (k: number) => n(k, 'événement', 'événements'),
  nMessages: (k: number) => n(k, 'message', 'messages'),
  nPosts: (k: number) => n(k, 'annonce', 'annonces'),
  noRoom: (k: number) => n(k, 'fichier pour lequel il n’y avait pas de place', 'fichiers pour lesquels il n’y avait pas de place'),
  notInArchive: (k: number) => n(k, 'fichier absent de l’archive', 'fichiers absents de l’archive'),
  numbersTaken: (k: number) =>
    n(k, 'élément dont le numéro était pris, qui a reçu le suivant', 'éléments dont le numéro était pris, qui ont reçu le suivant'),
  draftsLeft: (k: number) => n(k, 'brouillon d’annonce', 'brouillons d’annonce'),
  eventsLeft: (k: number) => n(k, 'événement illisible', 'événements illisibles'),
  invite: (k: number) => `Inviter ${n(k, 'personne', 'personnes')}`,
  inviteWho: 'Chacune reçoit un e-mail l’invitant dans les projets où elle était, avec les droits qu’elle y avait.',
  inviting: 'Envoi des invitations…',
  invited: (k: number) => `${n(k, 'personne invitée', 'personnes invitées')}.`,
  notSent: (k: number) => `${n(k, 'invitation non envoyée', 'invitations non envoyées')}. Renvoyez-les depuis Personnes et agents.`,
  couldNotInvite: 'Impossible d’envoyer les invitations. Réessayez.',
}
