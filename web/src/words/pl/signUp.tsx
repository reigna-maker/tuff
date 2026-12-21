import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Zacznij — Tuff',
  tooMany: 'Zbyt wiele prób. Odczekaj kilka minut i spróbuj ponownie.',
  couldntCreate: 'Nie udało się utworzyć konta. Sprawdź pola i spróbuj ponownie.',
  couldntReach: 'Nie udało się połączyć z Tuff. Sprawdź połączenie i spróbuj ponownie.',
  checkEmail: 'Sprawdź skrzynkę e-mail.',
  differentEmail: 'Użyj innego adresu e-mail',
  start: 'Utwórz przestrzeń roboczą.',
  yourName: 'Twoje imię',
  email: 'E-mail',
  notAnEmail: 'To nie wygląda na adres e-mail.',
  creating: 'Wysyłanie…',
  create: 'Kontynuuj',
  /* Both links stand in the accusative: *akceptujesz regulamin i politykę prywatności*. */
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Wyślemy ci e-mailem link, aby potwierdzić adres i wybrać hasło. Kontynuując, akceptujesz {terms} i {privacy}.
    </>
  ),
  terms: 'regulamin',
  privacy: 'politykę prywatności',
  haveAccount: 'Masz już konto?',
  signIn: 'Zaloguj się',
  noMailTitle: 'E-mail nie jest skonfigurowany.',
  noMail: 'Ten serwer nie może jeszcze wysyłać e-maili, więc nie wyśle linku potrzebnego do rejestracji. Poproś kogoś stąd o zaproszenie.',
  closedTitle: 'Rejestracja jest zamknięta.',
  closed: 'Na ten serwer można dołączyć tylko z zaproszenia. Poproś kogoś stąd o zaproszenie.',
}
