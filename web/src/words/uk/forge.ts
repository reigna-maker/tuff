import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab і Gitea',
  host: 'Хостинг коду',
  address: 'Адреса репозиторію',
  token: 'Токен доступу',
  tokenHintGitlab: 'Токен доступу проєкту з роллю Maintainer і областю api.',
  tokenHintGitea: 'Токен із правами адміністратора репозиторію та областю write:repository.',
  connectHint:
    'Tuff додасть до репозиторію вебхук і збереже токен, щоб потім його видалити. Merge request і гілки з ключем задачі, наприклад RED-12, з’являться в ній і рухатимуть її далі.',
  connect: 'Підключити',
  connecting: 'Підключення…',
  linkedBy: (who: string) => `Підключив(-ла): ${who}. Зміни з репозиторію вносяться від цього імені.`,
  stopped: (who: string) => `Зупинено: ${who} більше не може змінювати цей проєкт. Відключіть і підключіть знову.`,
  disconnect: 'Відключити',
  disconnecting: 'Відключення…',
  githubFirst: 'Цей проєкт пов’язано з репозиторієм GitHub. Від’єднайте його, щоб використовувати GitLab або Gitea.',
  onGitlab: 'На GitLab',
  onGitea: 'На Gitea',
}
