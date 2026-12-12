import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

/* A channel is put after «в» — `#general`, or `aPrivateChannel` in the
   form «в» asks for. */
export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack не настроен на этом сервере.',
  connect: 'Подключить Slack',
  connectAgain: 'Подключить снова',
  connecting: 'Подключение…',
  disconnect: 'Отключить',
  connectedTo: (team: string) => `Подключено: ${team}`,
  connectHint: 'Каждый проект может публиковать новости в канал Slack.',
  disconnectHint: 'Проекты перестанут публиковать в Slack, а Tuff будет удалён оттуда.',
  broken: 'Slack перестал принимать Tuff. Подключите его снова, чтобы продолжить.',
  previewsNeedAgain: 'Подключите Slack снова, чтобы ссылки на Tuff в канале проекта показывали превью.',
  ownerConnects: 'Slack подключает владелец рабочего пространства в настройках.',
  channel: 'Канал Slack',
  noChannel: 'Без канала',
  privateMark: 'закрытый',
  pickHint: 'Закрытые каналы появятся здесь, когда вы добавите в них Tuff: /invite @Tuff.',
  willPost: (channel: string) =>
    `Новые и выполненные задачи, комментарии и объявления этого проекта будут публиковаться в ${channel}. Ссылки на этот проект, вставленные туда, покажут превью. Их может прочитать любой в этом канале, даже если его нет в Tuff.`,
  postHere: (channel: string) => `Публиковать в ${channel}`,
  posting: (channel: string, who: string) => `Публикуется в ${channel}. Настроил(а) ${who}.`,
  stopped: (channel: string) => `Остановлено: Tuff больше не может публиковать в ${channel}. Выберите канал снова.`,
  stop: 'Остановить публикацию',
  aPrivateChannel: 'закрытом канале',
}
