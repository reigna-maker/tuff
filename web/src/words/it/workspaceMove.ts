import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, one } from './grammar.js'

const n = (k: number, a: string, b: string) => `${count(k)} ${one(k) ? a : b}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Esporta l’area di lavoro',
  hint: 'Scarica tutto in un unico file .zip. Tuff può importarlo qui o sul tuo server.',
  exportEllipsis: 'Esporta…',
  title: 'Esporta l’area di lavoro',
  what: (projects: number, people: number) =>
    `Il file contiene ${one(projects) ? 'il progetto' : `tutti i ${count(projects)} progetti`} con attività, commenti, documenti, file, eventi, annunci e chat, e il nome e l’email di ${n(people, 'persona', 'persone')}.`,
  notIn:
    'Messaggi diretti, password, dati di accesso, token, agenti, webhook, integrazioni e tutto ciò che è nel cestino non sono inclusi.',
  whoSees: 'Chiunque abbia il file può leggerne tutto il contenuto. Conservalo in un posto sicuro.',
  go: 'Esporta',
  starting: 'Avvio…',
  making: 'Creazione del file…',
  ready: (size: string, until: string) => `Pronto · ${size} · disponibile fino al ${until}`,
  download: 'Scarica',
  leftOut: (k: number) => `${n(k, 'file era troppo grande per essere incluso', 'file erano troppo grandi per essere inclusi')}.`,
  failed: 'L’esportazione si è interrotta. Riprova.',
  expired: 'Scaduto. Esporta di nuovo per ottenere un nuovo file.',
  couldNotStart: 'Impossibile avviare l’esportazione. Riprova.',
  couldNotDownload: 'Impossibile scaricare il file. Riprova.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Esportazione di Tuff',
  where:
    'Scegli il file .zip creato da Tuff quando l’area di lavoro è stata esportata. Non viene importato nulla finché non premi Importa.',
  hint: 'Ogni progetto arriva con attività, documenti, file, eventi, annunci e chat, agli stessi indirizzi e con gli stessi numeri.',
  choose: 'Scegli file',
  uploading: 'Caricamento…',
  reading: 'Lettura del file…',
  couldNotSend: 'Impossibile caricare il file. Riprova.',
  tooLarge: 'Questo archivio è troppo grande per essere importato qui.',
  from: (name: string) => `Da ${name}`,
  sameAddress: (slug: string) => `I link a /${slug}/… si aprono qui.`,
  otherAddress: (slug: string) => `I link a /${slug}/… si apriranno qui solo se l’indirizzo di questa area di lavoro è ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [n(tasks, 'attività', 'attività'), n(docs, 'file', 'file'), n(events, 'evento', 'eventi'), n(messages, 'messaggio', 'messaggi')].join(
      ' · ',
    ),
  newAddress: 'un nuovo indirizzo',
  exists: 'Già qui da questo archivio. Viene aggiunto solo ciò che manca.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'può visualizzare',
  nobodyAdded: 'Nessuno di qui viene aggiunto.',
  notHere: (k: number, names: string) =>
    `${n(k, 'persona dell’archivio non è', 'persone dell’archivio non sono')} in questa area di lavoro: ${names}. Il loro nome resta su ciò che hanno scritto. Puoi invitarle dopo l’importazione.`,
  partial: 'L’archivio è grande, quindi questo elenco potrebbe non includere tutti.',
  notBrought: (parts: string[]) => `Non importato: ${andList(parts)}. Configurali di nuovo nelle Impostazioni.`,
  agents: (k: number) => n(k, 'agente', 'agenti'),
  webhooks: (k: number) => n(k, 'webhook', 'webhook'),
  integrations: (k: number) => n(k, 'integrazione', 'integrazioni'),
  roomHooks: (k: number) => n(k, 'webhook di canale', 'webhook di canale'),
  feedbackPages: (k: number) => n(k, 'pagina di feedback', 'pagine di feedback'),
  publicLinks: (k: number) => n(k, 'link condiviso', 'link condivisi'),
  timeEntries: (k: number) => n(k, 'registrazione del tempo', 'registrazioni del tempo'),
  import: 'Importa',
  cancel: 'Annulla',
  importing: (done: number, of: number) => `Importazione… ${count(done)} di ${count(of)} progetti`,
  imported: 'Importato.',
  stopped: 'L’importazione si è interrotta.',
  nProjects: (k: number) => n(k, 'progetto', 'progetti'),
  nEvents: (k: number) => n(k, 'evento', 'eventi'),
  nMessages: (k: number) => n(k, 'messaggio', 'messaggi'),
  nPosts: (k: number) => n(k, 'annuncio', 'annunci'),
  noRoom: (k: number) => n(k, 'file per cui non c’era spazio', 'file per cui non c’era spazio'),
  notInArchive: (k: number) => n(k, 'file assente dall’archivio', 'file assenti dall’archivio'),
  numbersTaken: (k: number) =>
    n(
      k,
      'elemento con il numero già usato, che ha ricevuto il successivo',
      'elementi con il numero già usato, che hanno ricevuto il successivo',
    ),
  draftsLeft: (k: number) => n(k, 'bozza di annuncio', 'bozze di annuncio'),
  eventsLeft: (k: number) => n(k, 'evento illeggibile', 'eventi illeggibili'),
  invite: (k: number) => `Invita ${n(k, 'persona', 'persone')}`,
  inviteWho: 'Ognuno riceve un’email che lo invita ai progetti in cui era, con i permessi che aveva.',
  inviting: 'Invito in corso…',
  invited: (k: number) => `${n(k, 'persona invitata', 'persone invitate')}.`,
  notSent: (k: number) => `${n(k, 'invito non inviato', 'inviti non inviati')}. Inviali di nuovo da Persone e agenti.`,
  couldNotInvite: 'Impossibile inviare gli inviti. Riprova.',
}
