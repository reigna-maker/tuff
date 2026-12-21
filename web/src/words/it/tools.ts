import type * as en from '../tools.js'
import type { Words } from '../../data/words.js'

/* A task is «attività», so the project's feed is «Cronologia». */
export const TOOLS: Words<typeof en.TOOLS> = {
  tasks: 'Attività',
  calendar: 'Calendario',
  posts: 'Annunci',
  messages: 'Chat',
  files: 'File',
  home: 'Home',
  activity: 'Cronologia',
  settings: 'Impostazioni',
}
