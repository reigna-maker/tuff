import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Dołącz do „${where}”`,
  yourName: 'Twoje imię',
  email: 'E-mail',
  joinButton: 'Dołącz',
  joining: 'Dołączanie…',
  enterBoth: 'Wpisz imię i adres e-mail.',
  enterName: 'Wpisz imię.',
  sentTo: (email: string) => `Wysłaliśmy kod na adres ${email}. Wpisz go, aby dołączyć. Kod jest ważny przez dziesięć minut.`,
  code: 'Kod z e-maila',
  appCode: 'Kod z aplikacji lub kod zapasowy',
  wrongCode: 'Ten kod nie zadziałał. Sprawdź go lub poproś o nowy.',
  otherAddress: 'Użyj innego adresu e-mail',
  newCode: 'Wyślij nowy kod',
  tooMany: 'Zbyt wiele prób. Spróbuj ponownie za kilka minut.',
  couldntJoin: 'Nie udało się dołączyć. Spróbuj ponownie.',
  confirmFirst: 'Najpierw potwierdź adres e-mail. Otwórz link, który wysłaliśmy, a potem wróć do tego zaproszenia.',
  noLonger: 'To zaproszenie jest już nieważne. Poproś osobę, która cię zaprosiła, o nowe.',
  sameEmail: 'Używasz już Tuff? Podaj ten sam adres e-mail.',
}
