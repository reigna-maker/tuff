import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Rimuovi ${email}`,
  emailAddresses: 'Indirizzi email',
  emailsExample: 'nome@azienda.it, altro@azienda.it',
  notMailed: 'l’invito è stato creato, ma l’email non è stata inviata. Crea invece un link per questa persona.',
  notSent: 'non inviato',
  theLink: 'Il link',
  linkNotMade: 'non è stato possibile crearlo. Riprova.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Invita persone',
  inviteMore: 'Invita altre persone',
  done: 'Fine',
  linkInstead: 'Crea invece un link',
  sending: 'Invio in corso…',
  sendMany: (n: number) => `Invia ${n} inviti`,
  sendOne: 'Invia invito',
  sentTo: (email: string) => `Inviato a ${email}.`,
  sentToMany: (n: number) => (one(n) ? `Inviato a ${n} persona.` : `Inviati a ${n} persone.`),
  expires: 'Ogni invito scade dopo 7 giorni. Puoi annullarlo in Persone e agenti finché non viene accettato.',
  people: 'Persone',
  peopleHint: 'Ogni indirizzo riceve un proprio invito via email, valido per 7 giorni.',
  projects: 'Progetti',
  projectsHint: 'Se non ne scegli nessuno, si uniscono all’area di lavoro e potranno essere aggiunti ai progetti in seguito.',
  findProject: 'Cerca un progetto',
  noProjects: 'Ancora nessun progetto.',
  permissions: 'Permessi',
  permissionsHint: 'Solo chi gestisce questi progetti può concedere più che nuove attività e canali.',
  inTheWorkspace: 'Nell’area di lavoro',
  copy: 'Copia',
  byHandTitle: 'Questo server non può inviare email',
  byHandHint:
    'Copia ogni link e invialo tu stesso alla persona. Un link funziona una sola volta, solo con quell’indirizzo email, e scade dopo 7 giorni.',
  copyLinkFor: (email: string) => `Copia il link per ${email}`,
  /* The window's stage. */
  stageNobody: 'Chi inviti compare qui.',
  stageMany: (n: number) => `${n} persone`,
}
