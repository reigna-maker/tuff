import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Accedi a ${name}`,
  email: 'Email',
  sendCode: 'Inviami un codice via email',
  sentTo: (email: string) => `Abbiamo inviato un codice a ${email}. È valido per dieci minuti.`,
  noCode: 'Nessuna email? Controlla l’indirizzo o chiedi alla persona che ti ha invitato di aggiungerlo.',
  code: 'Codice dell’email',
  signIn: 'Accedi',
  otherAddress: 'Usa un’altra email',
  newCode: 'Invia un nuovo codice',
  appCode: 'Codice dell’app o codice di recupero',
  wrongCode: 'Il codice non ha funzionato. Controllalo o richiedine uno nuovo.',
  tooMany: 'Troppi tentativi. Riprova tra qualche minuto.',
  couldNotSend: 'Impossibile inviare il codice. Riprova.',
  tuffAccount: 'Usa il tuo account Compound',
  notIn: (name: string) => `Questo account non fa parte di ${name}.`,
  providerFailed: 'L’accesso in questo modo non ha funzionato qui. Usa invece un codice dalla tua email.',
  expired: 'La sessione è scaduta. Accedi di nuovo.',
  security: 'Accesso e sicurezza',
  securityHint: 'Password, autenticazione a due fattori, dispositivi e app collegate si modificano su Compound.',
  openTuff: 'Apri',
}
