import type * as en from '../nowhere.js'
import type { Words } from '../../data/words.js'

export const NOWHERE: Words<typeof en.NOWHERE> = {
  title: 'Brak przestrzeni roboczych',
  body: 'Nie należysz jeszcze do żadnej przestrzeni roboczej.',
  create: 'Utwórz przestrzeń roboczą',
  cantCreate: 'Poproś kogoś o zaproszenie do swojej przestrzeni roboczej.',
  invited: 'Zaproszenia',
  join: 'Dołącz',
  fromEmail: (host: string) => `Użyj linku z e-maila · ${host}`,
  joining: 'Dołączanie…',
  couldntJoin: 'Nie udało się dołączyć. Spróbuj ponownie.',
  signedInAs: (email: string) => `Zalogowano jako ${email}`,
  signOut: 'Wyloguj się',
  deleteAccount: 'Usuń konto',
}
