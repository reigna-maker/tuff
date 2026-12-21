import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Non partagé — Tuff',
  notShared: 'Ce tableau n’est pas partagé.',
  notSharedBody: 'Le lien a peut-être été désactivé, ou le projet archivé ou supprimé.',
  lockedTitle: 'Mot de passe requis — Tuff',
  locked: 'Saisissez le mot de passe',
  lockedBody: 'Demandez le mot de passe à la personne qui vous a envoyé ce lien.',
  password: 'Mot de passe',
  unlock: 'Voir le tableau',
  wrongPassword: 'Mot de passe incorrect.',
  tooMany: 'Trop de tentatives. Réessayez plus tard.',
  couldntLoad: 'Impossible de charger le tableau. Réessayez.',
  viewOnly: 'Lecture seule',
  steps: 'Étapes',
  close: 'Fermer',
  taskGone: 'Cette tâche n’est plus sur le tableau.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Partager le tableau sur le web',
  on: 'Partager le tableau sur le web',
  hint: 'Toute personne disposant du lien peut voir le tableau et ouvrir ses tâches sans se connecter. Elle ne peut rien modifier.',
  managersOnly: 'Seules les personnes qui gèrent ce projet peuvent modifier ceci.',
  archived: 'Désarchivez le projet pour partager son tableau.',
  link: 'Lien',
  copy: 'Copier',
  copied: 'Copié',
  open: 'Ouvrir',
  password: 'Mot de passe',
  noPassword: 'Aucun. Toute personne disposant du lien peut voir le tableau.',
  hasPassword: 'Défini. Le tableau le demande d’abord.',
  setPassword: 'Définir un mot de passe',
  change: 'Modifier',
  remove: 'Supprimer',
  newPassword: 'Nouveau mot de passe',
  save: 'Enregistrer',
  cancel: 'Annuler',
  tooShort: 'Utilisez au moins 8 caractères.',
  couldntSave: 'Impossible d’enregistrer. Réessayez.',
  shared: 'Tableau partagé sur le web',
}
