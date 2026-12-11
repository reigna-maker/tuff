import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack не налаштовано на цьому сервері.',
  connect: 'Підключити Slack',
  connectAgain: 'Підключити знову',
  connecting: 'Підключення…',
  disconnect: 'Відключити',
  connectedTo: (team: string) => `Підключено: ${team}`,
  connectHint: 'Кожен проєкт може публікувати свої новини в канал Slack.',
  disconnectHint: 'Проєкти перестануть публікувати в Slack, і Compound буде з нього видалено.',
  broken: 'Slack перестав приймати Compound. Підключіть його знову, щоб продовжити.',
  previewsNeedAgain: 'Підключіть знову, щоб посилання на Compound, вставлені в канал проєкту, показували попередній перегляд.',
  ownerConnects: 'Slack підключає власник робочого простору в налаштуваннях.',
  channel: 'Канал Slack',
  noChannel: 'Без каналу',
  privateMark: 'приватний',
  pickHint: 'Приватні канали з’являться тут, коли ви додасте до них Compound: /invite @Compound.',
  willPost: (channel: string) =>
    `Нові й виконані завдання, коментарі та оголошення цього проєкту публікуватимуться в ${channel}. Посилання на цей проєкт, вставлені там, показуватимуть попередній перегляд. Їх зможе прочитати будь-хто в цьому каналі, навіть без Compound.`,
  postHere: (channel: string) => `Публікувати в ${channel}`,
  posting: (channel: string, who: string) => `Публікується в ${channel}. Налаштовує: ${who}.`,
  stopped: (channel: string) => `Зупинено: Compound більше не може публікувати в ${channel}. Виберіть канал знову.`,
  stop: 'Припинити публікації',
  aPrivateChannel: 'приватний канал',
}
