import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Link del calendario',
  about:
    'Un link privato alle tue attività con una data e agli eventi a cui partecipi in questo spazio di lavoro. Iscriviti da Google Calendar, Calendario di Apple o Outlook.',
  get: 'Ottieni link',
  onSince: (day: string) => `Attivo dal ${day}`,
  lastRead: (when: string) => `ultima lettura ${when}`,
  notReadYet: 'non ancora letto da un calendario',
  newLink: 'Ottieni nuovo link',
  turnOff: 'Disattiva',
  copyItNow: 'Copia questo link ora. Non lo vedrai più.',
  oldStopped: 'Il link precedente non funziona più.',
  anyone: 'Chiunque abbia questo link può vedere i titoli e le date di queste attività ed eventi.',
  copy: 'Copia',
  copied: 'Copiato',
  openInApp: 'Apri nell’app Calendario',
  googleHow: 'Google Calendar: accanto ad Altri calendari, scegli + › Da URL e incolla il link.',
  appleHow: 'Calendario di Apple: scegli Apri nell’app Calendario su iPhone o Mac.',
  failed: 'Impossibile modificare il link del calendario. Riprova.',
  securityOn: 'Link del calendario attivo',
  openSettings: 'Impostazioni del calendario',
  unreadStops: 'Un link che nessun calendario legge per 90 giorni smette di funzionare.',
  alsoTurnsOff: 'Uscire dagli altri dispositivi disattiva anche il tuo link del calendario.',
}
