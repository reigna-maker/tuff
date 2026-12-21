import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Lien de calendrier',
  about:
    'Un lien privé vers vos tâches datées et les événements auxquels vous participez dans cet espace de travail. Abonnez-vous-y dans Google Agenda, Apple Calendrier ou Outlook.',
  get: 'Obtenir le lien',
  onSince: (day: string) => `Activé depuis le ${day}`,
  lastRead: (when: string) => `dernière lecture ${when}`,
  notReadYet: 'pas encore lu par un calendrier',
  newLink: 'Obtenir un nouveau lien',
  turnOff: 'Désactiver',
  copyItNow: 'Copiez ce lien maintenant. Vous ne le reverrez plus.',
  oldStopped: 'L’ancien lien ne fonctionne plus.',
  anyone: 'Toute personne disposant de ce lien peut voir les titres et les dates de ces tâches et événements.',
  copy: 'Copier',
  copied: 'Copié',
  openInApp: 'Ouvrir dans votre calendrier',
  googleHow: 'Google Agenda : à côté de Autres agendas, choisissez + › À partir de l’URL et collez le lien.',
  appleHow: 'Apple Calendrier : choisissez Ouvrir dans votre calendrier sur votre iPhone ou votre Mac.',
  failed: 'Impossible de modifier votre lien de calendrier. Réessayez.',
  securityOn: 'Lien de calendrier activé',
  openSettings: 'Paramètres du calendrier',
  unreadStops: 'Un lien qu’aucun calendrier ne lit pendant 90 jours cesse de fonctionner.',
  alsoTurnsOff: 'Déconnecter les autres appareils désactive aussi votre lien de calendrier.',
}
