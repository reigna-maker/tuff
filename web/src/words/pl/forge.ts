import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab i Gitea',
  host: 'Hosting kodu',
  address: 'Adres repozytorium',
  token: 'Token dostępu',
  tokenHintGitlab: 'Token dostępu projektu z rolą Maintainer i zakresem api.',
  tokenHintGitea: 'Token z uprawnieniami administratora repozytorium i zakresem write:repository.',
  connectHint:
    'Tuff doda webhook do repozytorium i zachowa token, aby później go usunąć. Merge requesty i gałęzie, które wymieniają zadanie, np. RED-12, pojawią się w nim i przesuną je dalej.',
  connect: 'Połącz',
  connecting: 'Łączenie…',
  linkedBy: (who: string) => `Połączył(a): ${who}. Zmiany z repozytorium są wprowadzane w imieniu tej osoby.`,
  stopped: (who: string) => `Zatrzymano: ${who} nie może już zmieniać tego projektu. Odłącz i połącz ponownie.`,
  disconnect: 'Odłącz',
  disconnecting: 'Odłączanie…',
  githubFirst: 'Ten projekt jest powiązany z repozytorium GitHub. Odłącz je tam, aby używać GitLaba lub Gitea.',
  onGitlab: 'Na GitLabie',
  onGitea: 'Na Gitea',
}
