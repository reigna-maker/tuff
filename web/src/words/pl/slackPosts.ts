import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

/* A channel is put after *w* — `#general`, or `aPrivateChannel` in the
   form *w* asks for. */
export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack nie jest skonfigurowany na tym serwerze.',
  connect: 'Połącz Slacka',
  connectAgain: 'Połącz ponownie',
  connecting: 'Łączenie…',
  disconnect: 'Odłącz',
  connectedTo: (team: string) => `Połączono z ${team}`,
  connectHint: 'Każdy projekt może publikować swoje nowości na kanale Slacka.',
  disconnectHint: 'Projekty przestaną publikować w Slacku, a Tuff zostanie z niego usunięty.',
  broken: 'Slack przestał akceptować Tuff. Połącz go ponownie, aby kontynuować.',
  previewsNeedAgain: 'Połącz ponownie, aby linki do Tuff wklejone na kanale projektu pokazywały podgląd.',
  ownerConnects: 'Slacka łączy właściciel przestrzeni roboczej w Ustawieniach.',
  channel: 'Kanał Slacka',
  noChannel: 'Bez kanału',
  privateMark: 'prywatny',
  pickHint: 'Kanały prywatne pojawią się tutaj, gdy dodasz do nich Tuff: /invite @Tuff.',
  willPost: (channel: string) =>
    `Nowe i ukończone zadania, komentarze i ogłoszenia z tego projektu będą publikowane w ${channel}. Linki do tego projektu wklejone tam pokażą podgląd. Każdy na tym kanale może je przeczytać, nawet jeśli nie ma go w Tuff.`,
  postHere: (channel: string) => `Publikuj w ${channel}`,
  posting: (channel: string, who: string) => `Publikowanie w ${channel}, ustawił(a): ${who}.`,
  stopped: (channel: string) => `Zatrzymano: Tuff nie może już publikować w ${channel}. Wybierz kanał ponownie.`,
  stop: 'Przestań publikować',
  aPrivateChannel: 'prywatnym kanale',
}
