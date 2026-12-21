import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Zaloguj się do „${name}”`,
  email: 'E-mail',
  sendCode: 'Wyślij mi kod e-mailem',
  sentTo: (email: string) => `Wysłaliśmy kod na adres ${email}. Jest ważny przez dziesięć minut.`,
  noCode: 'Nie ma e-maila? Sprawdź adres albo poproś osobę, która cię zaprosiła, o jego dodanie.',
  code: 'Kod z e-maila',
  signIn: 'Zaloguj się',
  otherAddress: 'Użyj innego adresu e-mail',
  newCode: 'Wyślij nowy kod',
  appCode: 'Kod z aplikacji lub kod zapasowy',
  wrongCode: 'Ten kod nie zadziałał. Sprawdź go lub poproś o nowy.',
  tooMany: 'Zbyt wiele prób. Spróbuj ponownie za kilka minut.',
  couldNotSend: 'Nie udało się wysłać kodu. Spróbuj ponownie.',
  tuffAccount: 'Użyj konta Tuff',
  notIn: (name: string) => `Tego konta nie ma w „${name}”.`,
  providerFailed: 'Ten sposób logowania tu nie zadziałał. Użyj kodu z e-maila.',
  expired: 'Sesja wygasła. Zaloguj się ponownie.',
  security: 'Logowanie i bezpieczeństwo',
  securityHint: 'Hasło, uwierzytelnianie dwuskładnikowe, urządzenia i połączone aplikacje zmienisz w Tuff.',
  openTuff: 'Otwórz',
}
