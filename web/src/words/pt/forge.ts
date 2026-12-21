import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab e Gitea',
  host: 'Hospedagem de código',
  address: 'Endereço do repositório',
  token: 'Token de acesso',
  tokenHintGitlab: 'Um token de acesso de projeto com o papel Maintainer e o escopo api.',
  tokenHintGitea: 'Um token com direitos de administrador no repositório e o escopo write:repository.',
  connectHint:
    'O Tuff adiciona um webhook ao repositório e guarda o token para removê-lo depois. Merge requests e branches que citam uma tarefa, como RED-12, aparecem nela e a fazem avançar.',
  connect: 'Conectar',
  connecting: 'Conectando…',
  linkedBy: (who: string) => `Conectado por ${who}. As alterações vindas do repositório são feitas em nome dessa pessoa.`,
  stopped: (who: string) => `Parado: ${who} não pode mais alterar este projeto. Desconecte e conecte de novo.`,
  disconnect: 'Desconectar',
  disconnecting: 'Desconectando…',
  githubFirst: 'Este projeto está vinculado a um repositório do GitHub. Desvincule-o para usar GitLab ou Gitea.',
  onGitlab: 'No GitLab',
  onGitea: 'No Gitea',
}
