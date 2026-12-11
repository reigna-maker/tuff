import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Unisciti a ${where}`,
  yourName: 'Il tuo nome',
  email: 'Email',
  joinButton: 'Unisciti',
  joining: 'Accesso in corso…',
  enterBoth: 'Inserisci il tuo nome e la tua email.',
  enterName: 'Inserisci il tuo nome.',
  sentTo: (email: string) => `Abbiamo inviato un codice a ${email}. Inseriscilo per unirti. È valido per dieci minuti.`,
  code: 'Codice dell’email',
  appCode: 'Codice dell’app o codice di recupero',
  wrongCode: 'Il codice non ha funzionato. Controllalo o richiedine uno nuovo.',
  otherAddress: 'Usa un’altra email',
  newCode: 'Invia un nuovo codice',
  tooMany: 'Troppi tentativi. Riprova tra qualche minuto.',
  couldntJoin: 'Impossibile unirsi. Riprova.',
  confirmFirst: 'Prima conferma la tua email. Apri il link che ti abbiamo inviato, poi torna a questo invito.',
  noLonger: 'Questo invito non è più valido. Chiedine uno nuovo alla persona che ti ha invitato.',
  sameEmail: 'Usi già Compound? Usa la stessa email.',
}
