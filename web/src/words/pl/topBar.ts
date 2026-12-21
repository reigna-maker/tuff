import type * as en from '../topBar.js'
import type { Words } from '../../data/words.js'

/* A role by the name a person reads. The English is the role as the server
   says it; the Polish is the glossary's, in the same lower case. */
const ROLES: Record<string, string> = {
  owner: 'właściciel',
  admin: 'administrator',
  member: 'członek',
  guest: 'gość',
  client: 'klient',
}

export const TOP_BAR: Words<typeof en.TOP_BAR> = {
  back: 'Wstecz',
  notifications: 'Powiadomienia',
  unread: (n: number) => `Powiadomienia, nieprzeczytane: ${n}`,
  newElsewhere: 'Nowe powiadomienia w innej przestrzeni roboczej',
  newThere: 'Nowe powiadomienia',
  domainStopped: 'Twoja domena przestała działać',
  yourAccount: 'Twoje konto',
  active: 'Aktywny',
  away: 'Nieobecny',
  busy: 'Nie przeszkadzać',
  help: 'Pomoc',
  opensAt: (where: string) => `Otwiera ${where} w nowej karcie`,
  role: (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
}
