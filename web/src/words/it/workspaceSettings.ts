import type * as en from '../workspaceSettings.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const WORKSPACE_SETTINGS: Words<typeof en.WORKSPACE_SETTINGS> = {
  couldNotSave: 'Impossibile salvare. Riprova.',
  couldNotUpload: 'Impossibile caricare. Riprova.',
  workspace: 'Area di lavoro',
  changeIcon: 'Cambia icona',
  workspaceName: 'Nome dell’area di lavoro',
  uploading: 'Caricamento…',
  changePicture: 'Cambia immagine',
  uploadPicture: 'Carica immagine',
  removePicture: 'Rimuovi immagine',
  symbol: 'Simbolo',
  firstLetter: 'Iniziale',
  colour: 'Colore',
  branded: 'I documenti condivisi, le pagine di feedback e le email mostrano questo nome e questa immagine al posto di Compound.',
  creatingProjects: 'Creazione di progetti',
  creatingProjectsHint:
    'Chi può creare progetti. Il proprietario può sempre farlo, e puoi consentirlo a persone specifiche in Persone e agenti.',
  invitingPeople: 'Invito di persone',
  invitingPeopleHint: 'Chi può invitare persone nell’area di lavoro.',
  editingOthers: 'Modifica di ciò che hanno scritto altri',
  editingOthersHint:
    'Se i membri possono modificare documenti e descrizioni di attività scritti da altri. Messaggi e commenti possono essere modificati solo da chi li ha scritti.',
  membersPage: 'Pagina Persone e agenti',
  membersPageHint:
    'Chi può aprire Persone e agenti, con il lavoro, le settimane e le ore di tutti. Tutti possono comunque assegnare attività a chiunque e aggiungerlo ai progetti.',
  everyone: 'Tutti',
  onlyTheOwner: 'Solo il proprietario',
  allowed: 'Consentito',
  notAllowed: 'Non consentito',
  permissions: 'Autorizzazioni',
  owner: 'Proprietario',
  deleteWorkspace: 'Elimina area di lavoro',
  deleteWorkspaceEllipsis: 'Elimina area di lavoro…',
  deleteLastOwner:
    'Questa è l’ultima area di lavoro dell’unico proprietario di questo server. Prima aggiungi un altro proprietario nelle Impostazioni del server.',
  deleteHint: 'Per tutti quelli che ne fanno parte, subito. La conserviamo per 30 giorni nel caso cambiassi idea.',
  deleteName: (name: string) => `Eliminare “${name}”?`,
  deleteWhat: (projects: number, people: number, agents: number) =>
    `${projects} ${one(projects) ? 'progetto' : 'progetti'} con le loro attività, chat e file, per ${people} ${one(people) ? 'persona' : 'persone'}${agents ? ` e ${agents} ${one(agents) ? 'agente' : 'agenti'}` : ''}. Tutti perdono l’accesso subito e ricevono un avviso via email.`,
  deleteBack: (support: string) =>
    `La conserviamo per 30 giorni: per recuperarla, scrivi a ${support}. Dopo verrà eliminata definitivamente.`,
  deleteBackOwn: 'Non viene eliminata definitivamente subito: per recuperarla, chiedi al proprietario di questo server.',
  typeName: (name: string) => `Digita “${name}” per confermare`,
  deleting: 'Eliminazione…',
  deleteGo: 'Elimina area di lavoro',
  couldNotDelete: 'Impossibile eliminare l’area di lavoro. Riprova.',
  handOver: 'Cedi l’area di lavoro',
  handOverHint: 'Nomina un’altra persona proprietario. Resterai membro, in ogni progetto che puoi aprire ora.',
  inviteFirst: 'Prima invita qualcuno. Un’area di lavoro può essere ceduta solo a qualcuno che ne fa parte.',
  handOverEllipsis: 'Cedi…',
  wrongPasswordOrCode: 'Password o codice errati. Riprova.',
  codeDidNotMatch: 'Il codice non corrisponde. Riprova o inviati un nuovo codice via email.',
  wrongPassword: 'Password errata. Riprova.',
  tooManyAttempts: 'Troppi tentativi. Attendi qualche minuto e riprova.',
  couldNotHandOver: 'Impossibile cederla. Riprova.',
  handingOver: 'Cessione in corso…',
  makeTheOwner: (name: string | null) => (name ? `Nomina proprietario: ${name}` : 'Nomina proprietario'),
  whatTheyWillDo:
    'Gestirà le persone e tutti i progetti. Diventerai membro e solo il nuovo proprietario potrà renderti di nuovo proprietario.',
  newOwner: 'Nuovo proprietario',
  yourPassword: 'La tua password',
  password: 'Password',
  codeFromAuthenticator: 'Codice dell’app di autenticazione o codice di recupero',
  codeFromEmail: 'Codice ricevuto via email',
}
