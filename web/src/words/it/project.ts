import type * as en from '../project.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const PROJECT_SAID: Words<typeof en.PROJECT_SAID> = {
  tooLarge: (mb: number) => `Troppo grande. I file possono arrivare a ${mb} MB.`,
  couldNotUpload: 'Impossibile caricare. Riprova.',
  switchTab: 'Cambia scheda',
  postsHint: 'Usa gli annunci per novità e decisioni.',
  postsWait: 'Quando qualcuno pubblica un annuncio, compare qui.',
  asked: (when: string) => ` · richiesto ${when}`,
  replies: (n: number) => `${n} ${one(n) ? 'risposta' : 'risposte'}`,
  findInDocs: 'Cerca nei file',
  addToDocs: 'Aggiungi ai file',
  uploadFile: 'Carica file',
  docsHint: 'Scrivi un documento, carica un file o aggiungi un link.',
  docsWait: 'Quando qualcuno aggiunge un documento, compare qui.',
  noResults: (q: string) => `Nessun risultato per “${q}”.`,
  noDocuments: 'Ancora nessun documento qui.',
  noImages: 'Ancora nessuna immagine qui.',
  noLinks: 'Ancora nessun link qui. Incolla un link in un punto qualsiasi di questa pagina per aggiungerlo.',
  noFiles: 'Ancora nessun file caricato qui.',
  noneMine: 'Ancora niente aggiunto da te qui.',
  noneShared: 'Ancora niente dagli altri qui.',
  viewActivity: 'Vedi cronologia',
  activeLately: 'Attivi negli ultimi 30 giorni',
  homeNoTasks: 'Ancora nessuna attività.',
  homeNoMessages: 'Ancora nessun messaggio.',
  homeNoEvents: 'Niente in programma.',
  homeNoFiles: 'Ancora nessun file.',
  homeNoPosts: 'Ancora nessun annuncio.',
  homeAttachment: 'Allegato',
  leaveProject: 'Esci dal progetto',
  toolsToSidebar: 'Mostra nella barra laterale',
  toolsToColumn: 'Mostra come colonna',
  leaveName: (name: string) => `Uscire da ${name}?`,
  leaveSays:
    'Non vedrai più le sue attività, chat, file o annunci. Chiunque nel progetto o il proprietario dell’area di lavoro può aggiungerti di nuovo.',
  leaveSaysOwner:
    'Verrai tolto dall’elenco delle sue persone. Come proprietario dell’area di lavoro, puoi comunque aprirlo e aggiungerti di nuovo.',
  leave: 'Esci',
  leaving: 'Uscita in corso…',
  couldntLeave: 'Impossibile uscire dal progetto. Riprova.',
}
