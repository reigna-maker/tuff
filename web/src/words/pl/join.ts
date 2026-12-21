import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

/* A workspace's name stands after the word, in quotes, so it never has to inflect;
   with no name, the word alone. */
const WS = 'przestrzeń robocza'
const named = (where: string) => (where === WS ? '' : ` „${where}”`)

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Dołącz — Tuff',
  docTitleIn: (workspace: string) => `Dołącz — ${workspace}`,
  couldntJoin: 'Nie udało się dołączyć. Spróbuj ponownie.',
  enterAll: 'Wpisz imię, adres e-mail i hasło.',
  codeMismatch: 'Ten kod się nie zgadza.',
  confirmFirst: 'Najpierw potwierdź adres e-mail. Otwórz link, który wysłaliśmy, wybierz hasło, a potem dołącz.',
  confirmFirstNoMail:
    'Twój adres e-mail nie jest potwierdzony, a ten serwer nie może jeszcze wysyłać e-maili. Poproś właściciela serwera o skonfigurowanie e-maila albo o ponowne zaproszenie.',
  noLonger: 'Ten link jest już nieważny',
  noLongerBody: 'Został już użyty, wygasł albo został anulowany. Poproś osobę, która cię zaprosiła, o nowy.',
  theWorkspace: WS,
  alreadyIn: (where: string) => `Jesteś już w przestrzeni roboczej${named(where)}`,
  signedInAnd: (name: string, where: string) => `Zalogowano jako ${name}, a przestrzeń robocza${named(where)} jest jedną z twoich.`,
  open: (where: string) => (where === WS ? 'Otwórz przestrzeń roboczą' : `Otwórz „${where}”`),
  join: (where: string) => `Dołącz do przestrzeni roboczej${named(where)}`,
  signedInAs: (name: string, email: string) => `Zalogowano jako ${name} (${email}).`,
  sentTo: (email: string) => `To zaproszenie wysłano na adres ${email}.`,
  joining: 'Dołączanie…',
  anotherAccount: 'Użyj innego konta',
  newOrNot: 'Nowy w Tuff? Wybierz hasło. Masz już konto? Użyj jego adresu e-mail i hasła.',
  yourName: 'Twoje imię',
  email: 'E-mail',
  code: 'Kod z aplikacji lub kod zapasowy',
  joinButton: 'Dołącz',
}
