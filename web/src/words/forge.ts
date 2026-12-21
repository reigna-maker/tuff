import { say } from '../data/words.js'

/** GitLab and Gitea, in a project's settings and on a task — `ui/Forge.tsx`. */
export const FORGE = say('forge', 'FORGE', {
  head: 'GitLab and Gitea',
  host: 'Code host',
  address: 'Repository address',
  token: 'Access token',
  tokenHintGitlab: 'A project access token with the Maintainer role and the api scope.',
  tokenHintGitea: 'A token with admin rights on the repository and the write:repository scope.',
  connectHint:
    'Tuff adds a webhook to the repository and keeps the token to remove it later. Merge requests and branches that name a task, like RED-12, show on it and move it along.',
  connect: 'Connect',
  connecting: 'Connecting…',
  linkedBy: (who: string) => `Connected by ${who}. Changes from the repository are made as them.`,
  stopped: (who: string) => `Stopped: ${who} can no longer change this project. Disconnect it and connect it again.`,
  disconnect: 'Disconnect',
  disconnecting: 'Disconnecting…',
  githubFirst: 'This project is linked to a GitHub repository. Unlink it there to use GitLab or Gitea.',
  onGitlab: 'On GitLab',
  onGitea: 'On Gitea',
})
