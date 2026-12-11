import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Collega un agente — Compound',
  badLink: 'Questo link di collegamento non è valido. Ricomincia dal tuo agente.',
  didntWork: 'Non ha funzionato. Riprova.',
  connectAnAgent: 'Collega un agente',
  signInFirst: 'Prima accedi a Compound, poi tornerai qui per autorizzarlo.',
  signIn: 'Accedi',
  connectNamed: (agent: string) => `Collega ${agent}`,
  wants: (agent: ReactNode) => <>{agent} vuole lavorare in Compound al posto tuo.</>,
  goesTo: (host: ReactNode) => <>Autorizzando verrai indirizzato a {host}. Se non conosci questo indirizzo, annulla.</>,
  workspace: 'Area di lavoro',
  canChange: 'Può leggere e modificare i tuoi progetti, attività, documenti e chat, come puoi fare tu.',
  cantDelete: 'Non può eliminare niente né modificare le impostazioni dell’area di lavoro.',
  underYourName: 'Ciò che fa compare con il tuo nome. Puoi scollegarlo in qualsiasi momento da Token nel tuo account.',
  signInAs: 'Accedi come',
  you: (name: string) => `${name} (tu)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} vuole lavorare in Compound come {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Lavora solo nei progetti di ${agent}, con i permessi di ${agent}.`,
  agentUnderName: (agent: string) =>
    `Ciò che fa compare con il nome di ${agent}. Puoi scollegarlo in qualsiasi momento dalla pagina di ${agent} in Persone e agenti.`,
  access: 'Accesso',
  fullAccess: 'Accesso completo',
  readOnly: 'Sola lettura',
  canOnlyRead: 'Può leggere i tuoi progetti, attività, documenti e chat, come puoi fare tu. Non può modificare niente.',
  agentCanRead: (agent: string) => `Legge solo nei progetti di ${agent}. Non può modificare niente.`,
  agentOnlyReads: (agent: string) => `${agent} può solo leggere. Chi l’ha collegato può cambiarlo dalla sua pagina.`,
  allow: 'Autorizza',
  cancel: 'Annulla',
}
