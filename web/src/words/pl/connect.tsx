import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Połącz agenta — Tuff',
  badLink: 'Ten link do połączenia jest nieprawidłowy. Zacznij od nowa w swoim agencie.',
  didntWork: 'Nie udało się. Spróbuj ponownie.',
  connectAnAgent: 'Połącz agenta',
  signInFirst: 'Najpierw zaloguj się do Tuff, a potem wrócisz tutaj, aby zezwolić.',
  signIn: 'Zaloguj się',
  connectNamed: (agent: string) => `Połącz ${agent}`,
  wants: (agent: ReactNode) => <>{agent} chce pracować w Tuff w twoim imieniu.</>,
  goesTo: (host: ReactNode) => <>Po zezwoleniu przejdziesz do {host}. Jeśli nie znasz tego adresu, anuluj.</>,
  workspace: 'Przestrzeń robocza',
  canChange: 'Może czytać i zmieniać twoje projekty, zadania, dokumenty i czaty, tak jak ty.',
  cantDelete: 'Nie może niczego usuwać ani zmieniać ustawień przestrzeni roboczej.',
  underYourName: 'To, co robi, jest widoczne pod twoim imieniem. Możesz go odłączyć w każdej chwili w sekcji Tokeny na swoim koncie.',
  signInAs: 'Zaloguj się jako',
  you: (name: string) => `${name} (ty)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} chce pracować w Tuff jako {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Działa tylko w projektach agenta ${agent}, z jego uprawnieniami.`,
  agentUnderName: (agent: string) =>
    `To, co robi, jest widoczne pod nazwą agenta ${agent}. Możesz go odłączyć w każdej chwili na stronie agenta w Osoby i agenci.`,
  access: 'Dostęp',
  fullAccess: 'Pełny dostęp',
  readOnly: 'Tylko odczyt',
  canOnlyRead: 'Może czytać twoje projekty, zadania, dokumenty i czaty, tak jak ty. Nie może niczego zmieniać.',
  agentCanRead: (agent: string) => `Czyta tylko w projektach agenta ${agent}. Nie może niczego zmieniać.`,
  agentOnlyReads: (agent: string) => `${agent} może tylko czytać. Osoba, która go połączyła, może to zmienić na jego stronie.`,
  allow: 'Zezwól',
  cancel: 'Anuluj',
}
