import type * as en from '../inviteDialog.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const INVITE_DIALOG: Words<typeof en.INVITE_DIALOG> = {
  removeEmail: (email: string) => `Usuń ${email}`,
  emailAddresses: 'Adresy e-mail',
  emailsExample: 'name@company.com, another@company.com',
  notMailed: 'zaproszenie utworzono, ale nie wysłano e-maila. Utwórz dla tej osoby link.',
  notSent: 'nie wysłano',
  theLink: 'Link',
  linkNotMade: 'nie udało się go utworzyć. Spróbuj ponownie.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Zaproś osoby',
  inviteMore: 'Zaproś więcej osób',
  done: 'Gotowe',
  linkInstead: 'Utwórz link',
  sending: 'Wysyłanie…',
  sendMany: (n: number) =>
    `Wyślij ${count(n)} ${plural(n, { one: 'zaproszenie', few: 'zaproszenia', many: 'zaproszeń', other: 'zaproszenia' })}`,
  sendOne: 'Wyślij zaproszenie',
  sentTo: (email: string) => `Wysłano na adres ${email}.`,
  sentToMany: (n: number) => `Wysłano zaproszenia: ${count(n)}.`,
  expires: 'Każde zaproszenie wygasa po 7 dniach. Do czasu przyjęcia możesz je anulować w sekcji „Osoby i agenci”.',
  people: 'Osoby',
  peopleHint: 'Każdy adres dostaje osobne zaproszenie e-mailem, ważne przez 7 dni.',
  projects: 'Projekty',
  projectsHint: 'Jeśli nie wybierzesz żadnego, dołączą do przestrzeni roboczej, a do projektów będzie można ich dodać później.',
  findProject: 'Znajdź projekt',
  noProjects: 'Nie ma jeszcze projektów.',
  permissions: 'Uprawnienia',
  permissionsHint: 'Więcej niż tworzenie zadań i kanałów może dać tylko osoba, która zarządza tymi projektami.',
  inTheWorkspace: 'W przestrzeni roboczej',
  copy: 'Kopiuj',
  byHandTitle: 'Ten serwer nie może wysyłać e-maili',
  byHandHint: 'Skopiuj każdy link i wyślij go tej osobie samodzielnie. Link działa raz, tylko z tym adresem e-mail, i wygasa po 7 dniach.',
  copyLinkFor: (email: string) => `Kopiuj link dla ${email}`,
  /* The window's stage. */
  stageNobody: 'Tutaj pojawią się zapraszane osoby.',
  stageMany: (n: number) => `${count(n)} ${plural(n, { one: 'osoba', few: 'osoby', many: 'osób', other: 'osoby' })}`,
}
