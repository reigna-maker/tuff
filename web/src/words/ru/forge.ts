import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab и Gitea',
  host: 'Хостинг кода',
  address: 'Адрес репозитория',
  token: 'Токен доступа',
  tokenHintGitlab: 'Токен доступа проекта с ролью Maintainer и областью api.',
  tokenHintGitea: 'Токен с правами администратора репозитория и областью write:repository.',
  connectHint:
    'Tuff добавит в репозиторий вебхук и сохранит токен, чтобы потом его удалить. Merge request и ветки с ключом задачи, например RED-12, появятся в ней и будут двигать её дальше.',
  connect: 'Подключить',
  connecting: 'Подключение…',
  linkedBy: (who: string) => `Подключил(а) ${who}. Изменения из репозитория вносятся от этого имени.`,
  stopped: (who: string) => `Остановлено: ${who} больше не может менять этот проект. Отключите и подключите заново.`,
  disconnect: 'Отключить',
  disconnecting: 'Отключение…',
  githubFirst: 'Этот проект привязан к репозиторию GitHub. Отвяжите его, чтобы использовать GitLab или Gitea.',
  onGitlab: 'На GitLab',
  onGitea: 'На Gitea',
}
