import type { Host } from '../forge.js'
import { gitea } from './gitea.js'
import { gitlab } from './gitlab.js'
import type { Provider } from './reach.js'

/** Every code host linked with a token, by name. Bitbucket is one more line. */
export const PROVIDERS: Record<Host, Provider> = { gitlab, gitea }
