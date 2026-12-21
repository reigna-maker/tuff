import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab e Gitea',
  host: 'Hosting del codice',
  address: 'Indirizzo del repository',
  token: 'Token di accesso',
  tokenHintGitlab: 'Un token di accesso al progetto con il ruolo Maintainer e lo scope api.',
  tokenHintGitea: 'Un token con diritti di amministratore sul repository e lo scope write:repository.',
  connectHint:
    'Tuff aggiunge un webhook al repository e conserva il token per rimuoverlo in seguito. Le merge request e i branch che nominano un’attività, come RED-12, compaiono su di essa e la fanno avanzare.',
  connect: 'Collega',
  connecting: 'Collegamento…',
  linkedBy: (who: string) => `Collegato da ${who}. Le modifiche dal repository vengono fatte a suo nome.`,
  stopped: (who: string) => `Interrotto: ${who} non può più modificare questo progetto. Scollegalo e collegalo di nuovo.`,
  disconnect: 'Scollega',
  disconnecting: 'Scollegamento…',
  githubFirst: 'Questo progetto è collegato a un repository GitHub. Scollegalo per usare GitLab o Gitea.',
  onGitlab: 'Su GitLab',
  onGitea: 'Su Gitea',
}
