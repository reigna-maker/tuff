import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'En-tête Authorization',
  hint: 'Pour un destinataire qui demande sa propre clé. Envoyé avec chaque envoi et jamais réaffiché.',
  set: 'Défini',
  notSet: 'Non défini',
  add: 'Ajouter',
  replace: 'Remplacer',
  remove: 'Retirer',
  save: 'Enregistrer',
  cancel: 'Annuler',
  placeholder: 'Bearer …',
  bad: 'Utilisez une ligne de texte simple, 1 Ko au plus.',
  couldnt: 'Impossible d’enregistrer l’en-tête. Réessayez.',
  routine: 'Routine Claude Code',
  routineUrl: 'URL de la routine',
  routineUrlHint: 'Depuis le déclencheur API de la routine sur claude.ai/code/routines.',
  routineRights:
    'Quand vous connectez le connecteur MCP de Compound pour la routine, connectez-vous en tant que cet agent. Elle travaille alors avec les droits et les projets de cet agent. Connectée en votre nom, elle a tous les vôtres.',
  routineToken: 'Jeton de la routine',
  routineTokenHint: 'Envoyé comme Authorization. 30 lancements par heure au plus ; Compound n’en envoie pas davantage.',
  routineBadUrl: 'Utilisez l’URL de la routine : https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: '30 lancements par heure au plus.',
  routineMade:
    'Copiez le jeton maintenant : il ne sera plus affiché. La routine lit et répond via le connecteur MCP de Compound, ou avec ce jeton.',
}
