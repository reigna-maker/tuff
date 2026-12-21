import type * as en from '../project.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const PROJECT_SAID: Words<typeof en.PROJECT_SAID> = {
  tooLarge: (mb: number) => `Trop volumineux. Les fichiers peuvent faire jusqu’à ${mb} Mo.`,
  couldNotUpload: 'Impossible d’importer. Réessayez.',
  switchTab: 'Changer d’onglet',
  postsHint: 'Utilisez les annonces pour partager les nouvelles et les décisions.',
  postsWait: 'Quand quelqu’un publie une annonce, elle apparaît ici.',
  asked: (when: string) => ` · demandée ${when}`,
  replies: (n: number) => `${n} ${one(n) ? 'réponse' : 'réponses'}`,
  findInDocs: 'Rechercher un fichier',
  addToDocs: 'Ajouter aux fichiers',
  uploadFile: 'Importer un fichier',
  docsHint: 'Rédigez un document, importez un fichier ou ajoutez un lien.',
  docsWait: 'Quand quelqu’un ajoute un document, il apparaît ici.',
  noResults: (q: string) => `Aucun résultat pour « ${q} ».`,
  noDocuments: 'Aucun document ici pour l’instant.',
  noImages: 'Aucune image ici pour l’instant.',
  noLinks: 'Aucun lien ici pour l’instant. Collez un lien n’importe où sur cette page pour l’ajouter.',
  noFiles: 'Aucune importation ici pour l’instant.',
  noneMine: 'Rien de ce que vous avez ajouté ici pour l’instant.',
  noneShared: 'Rien des autres ici pour l’instant.',
  viewActivity: 'Voir l’activité',
  activeLately: 'Actifs ces 30 derniers jours',
  homeNoTasks: 'Aucune tâche pour l’instant.',
  homeNoMessages: 'Aucun message pour l’instant.',
  homeNoEvents: 'Rien de prévu.',
  homeNoFiles: 'Aucun fichier pour l’instant.',
  homeNoPosts: 'Aucune annonce pour l’instant.',
  homeAttachment: 'Pièce jointe',
  leaveProject: 'Quitter le projet',
  toolsToSidebar: 'Afficher dans la barre latérale',
  toolsToColumn: 'Afficher en colonne',
  leaveName: (name: string) => `Quitter ${name}\u00a0?`,
  leaveSays:
    'Vous ne verrez plus ses tâches, discussions, fichiers ni annonces. Une personne du projet ou le propriétaire de l’espace de travail peut vous rajouter.',
  leaveSaysOwner:
    'Vous ne figurerez plus parmi les personnes du projet. En tant que propriétaire de l’espace de travail, vous pouvez toujours l’ouvrir et vous y rajouter.',
  leave: 'Quitter',
  leaving: 'Départ…',
  couldntLeave: 'Impossible de quitter le projet. Réessayez.',
}
