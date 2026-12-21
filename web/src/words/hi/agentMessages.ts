import type * as en from '../agentMessages.js'
import type { Words } from '../../data/words.js'

export const AGENT_MESSAGES: Words<typeof en.AGENT_MESSAGES> = {
  now: 'मौजूदा काम में जोड़ें',
  nowHint: (name: string) => `${name} इसे दो चरणों के बीच पढ़ता है`,
  next: 'अगला रन',
  nextHint: (name: string) => `${name} इसे यह रन खत्म होने पर पढ़ता है`,
  restart: 'फिर से शुरू करें',
  restartHint: 'यह रन रोककर आपके मैसेज के साथ फिर से शुरू करता है',
  notSent: (name: string) => `${name} को नहीं भेजा गया`,
  notSentHint: 'सिर्फ़ एक टिप्पणी। जब तक आप एजेंट को मेंशन न करें, यह उस तक नहीं पहुंचती।',
  how: (name: string) => `${name} को यह कैसे मिलेगा`,
  waitingFor: (name: string) => `${name} के अगले रन का इंतज़ार`,
  sentWhenContinues: 'जारी होने पर भेजा जाएगा',
  edit: 'बदलाव करें',
  remove: 'हटाएं',
  couldntRemove: 'हटाया नहीं जा सका। फिर से कोशिश करें।',
  sent: (name: string) => `${name} को भेजा गया`,
  waits: (name: string) => `${name} के अगले रन का इंतज़ार कर रहा है`,
  restarting: (name: string) => `${name} इसके साथ फिर से शुरू होगा`,
  got: (name: string) => `${name} को मिल गया`,
  removed: (name: string) => `${name} की कतार से हटाया गया`,
}
