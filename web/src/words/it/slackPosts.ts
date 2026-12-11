import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'Slack non è configurato su questo server.',
  connect: 'Collega Slack',
  connectAgain: 'Collega di nuovo',
  connecting: 'Collegamento…',
  disconnect: 'Scollega',
  connectedTo: (team: string) => `Collegato a ${team}`,
  connectHint: 'Ogni progetto può pubblicare le sue novità in un canale Slack.',
  disconnectHint: 'I progetti smettono di pubblicare su Slack e Compound viene rimosso da Slack.',
  broken: 'Slack ha smesso di accettare Compound. Collegalo di nuovo per continuare.',
  previewsNeedAgain: 'Collega di nuovo perché i link a Compound incollati nel canale di un progetto mostrino un’anteprima.',
  ownerConnects: 'Il proprietario dell’area di lavoro collega Slack nelle Impostazioni.',
  channel: 'Canale Slack',
  noChannel: 'Nessun canale',
  privateMark: 'privato',
  pickHint: 'I canali privati compaiono qui dopo che hai aggiunto Compound: /invite @Compound.',
  willPost: (channel: string) =>
    `Le nuove attività, le attività completate, i commenti e gli annunci di questo progetto verranno pubblicati in ${channel}. I link a questo progetto incollati lì mostrano un’anteprima. Chiunque in quel canale può leggerli, anche chi non usa Compound.`,
  postHere: (channel: string) => `Pubblica in ${channel}`,
  posting: (channel: string, who: string) => `Pubblicazione in ${channel}, impostata da ${who}.`,
  stopped: (channel: string) => `Interrotto: Compound non può più pubblicare in ${channel}. Scegli di nuovo un canale.`,
  stop: 'Interrompi la pubblicazione',
  aPrivateChannel: 'un canale privato',
}
