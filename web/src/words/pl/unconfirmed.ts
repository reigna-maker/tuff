import type * as en from '../unconfirmed.js'
import type { Words } from '../../data/words.js'

export const UNCONFIRMED: Words<typeof en.UNCONFIRMED> = {
  title: 'Sprawdź swoje przestrzenie robocze',
  body: 'Twoje konto dołączyło do tych przestrzeni roboczych, zanim potwierdzono twój adres e-mail. Jeśli to nie ty, ktoś inny użył tam twojego konta, a to, co opublikował, jest podpisane twoim imieniem.',
  hint: 'Dołącz do tych, które znasz. Pozostałe opuść.',
  join: 'Dołącz',
  leave: 'Opuść',
  owner: 'Jesteś właścicielem tej przestrzeni roboczej.',
  couldntSave: 'Nie udało się zapisać. Spróbuj ponownie.',
}
