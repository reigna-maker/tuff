import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Non condivisa — Tuff',
  notShared: 'Questa bacheca non è condivisa.',
  notSharedBody: 'Il link potrebbe essere stato disattivato, oppure il progetto archiviato o eliminato.',
  lockedTitle: 'Password richiesta — Tuff',
  locked: 'Inserisci la password',
  lockedBody: 'Chiedi la password a chi ti ha mandato questo link.',
  password: 'Password',
  unlock: 'Vedi la bacheca',
  wrongPassword: 'Password errata.',
  tooMany: 'Troppi tentativi. Riprova più tardi.',
  couldntLoad: 'Impossibile caricare la bacheca. Riprova.',
  viewOnly: 'Sola lettura',
  steps: 'Passaggi',
  close: 'Chiudi',
  taskGone: 'Questa attività non è più sulla bacheca.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Condividi la bacheca sul web',
  on: 'Condividi la bacheca sul web',
  hint: 'Chiunque abbia il link può vedere la bacheca e aprirne le attività senza accedere. Non può modificare nulla.',
  managersOnly: 'Solo chi gestisce questo progetto può modificarla.',
  archived: 'Ripristina il progetto dall’archivio per condividerne la bacheca.',
  link: 'Link',
  copy: 'Copia',
  copied: 'Copiato',
  open: 'Apri',
  password: 'Password',
  noPassword: 'Nessuna. Chiunque abbia il link può vedere la bacheca.',
  hasPassword: 'Impostata. La bacheca la chiede prima.',
  setPassword: 'Imposta password',
  change: 'Cambia',
  remove: 'Rimuovi',
  newPassword: 'Nuova password',
  save: 'Salva',
  cancel: 'Annulla',
  tooShort: 'Usa almeno 8 caratteri.',
  couldntSave: 'Impossibile salvare. Riprova.',
  shared: 'Bacheca condivisa sul web',
}
