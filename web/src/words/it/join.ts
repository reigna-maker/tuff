import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Unisciti — Compound',
  docTitleIn: (workspace: string) => `Unisciti — ${workspace}`,
  couldntJoin: 'Impossibile unirsi. Riprova.',
  enterAll: 'Inserisci nome, email e password.',
  codeMismatch: 'Il codice non corrisponde.',
  confirmFirst: 'Prima conferma la tua email. Apri il link che ti abbiamo inviato per scegliere una password, poi unisciti.',
  confirmFirstNoMail:
    'La tua email non è confermata e questo server non può ancora inviare email. Chiedi al proprietario del server di configurare l’email o di invitarti di nuovo.',
  noLonger: 'Questo link non è più valido',
  noLongerBody: 'È già stato usato, è scaduto o è stato annullato. Chiedine uno nuovo alla persona che ti ha invitato.',
  theWorkspace: 'l’area di lavoro',
  alreadyIn: (where: string) => `Fai già parte di ${where}`,
  signedInAnd: (name: string, where: string) => `Hai effettuato l’accesso come ${name} e ${where} è una delle tue aree di lavoro.`,
  open: (where: string) => `Apri ${where}`,
  join: (where: string) => `Unisciti a ${where}`,
  signedInAs: (name: string, email: string) => `Hai effettuato l’accesso come ${name} (${email}).`,
  sentTo: (email: string) => `Questo invito è stato inviato a ${email}.`,
  joining: 'Accesso in corso…',
  anotherAccount: 'Usa un altro account',
  newOrNot: 'Prima volta su Compound? Scegli una password. Hai già un account? Usa la sua email e la sua password.',
  yourName: 'Il tuo nome',
  email: 'Email',
  code: 'Codice dell’app o codice di recupero',
  joinButton: 'Unisciti',
}
