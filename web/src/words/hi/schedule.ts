import type * as en from '../schedule.js'
import type { Words } from '../../data/words.js'
import type { TimeWords } from '../schedule.js'

export const SCHEDULE: Words<typeof en.SCHEDULE> = {
  fact: 'शेड्यूल',
  none: 'शेड्यूल नहीं है',
  scheduleOf: (what: string) => `${what} का शेड्यूल`,
  at: 'समय',
  time: 'समय',
  hourly: 'उसके बाद हर घंटे',
  takeOff: 'तय समय पर न चलाएं',
  next: (when: string) => `अगला रन: ${when}`,
  setBy: (name: string) => `${name} ने सेट किया`,
  paused: 'रुका हुआ है। फिर से शुरू करने के लिए समय दोबारा सेट करें।',
  checksIn: (name: string) => `${name} अगली बार अपने टास्क देखते समय यह करेगा।`,
  setUpRunner: 'रनर सेट अप करें',
  inRepeat: (said: string) => `शेड्यूल: ${said}`,
  runNow: 'अभी चलाएं',
  runNowOf: (what: string) => `${what} अभी चलाएं`,
  ran: 'शुरू हो गया। इसका एजेंट जल्द ही इसे उठा लेगा।',
  tooSoon: 'यह 15 मिनट से कम समय पहले चला था। बाद में फिर से कोशिश करें।',
  couldntRun: 'चलाया नहीं जा सका। फिर से कोशिश करें।',
  agentPaused: 'इसका एजेंट इस टास्क पर रुका हुआ है। उसे आगे बढ़ने देने के लिए “जारी रखें” दबाएं।',
  tryRun: 'ट्रायल रन',
  tryRunOf: (what: string) => `${what} का ट्रायल रन: एजेंट कुछ नहीं बदलता और बताता है कि वह क्या करेगा`,
  tried: 'ट्रायल शुरू हो गया। इसका एजेंट बताएगा कि वह क्या करेगा, और कुछ नहीं बदलेगा।',
  cantTry: 'अभी यहां कोई एजेंट ट्रायल नहीं कर सकता। हो सकता है कोई पहले से इस टास्क पर काम कर रहा हो।',
  couldntTry: 'ट्रायल शुरू नहीं हो सका। फिर से कोशिश करें।',
  scheduledBy: (name: string) => `शेड्यूल के हिसाब से · ${name} ने सेट किया`,
  runNowBy: (name: string) => `${name} ने अभी चलाया`,
  tryRunBy: (name: string) => `${name} का ट्रायल रन`,
  wouldDo: 'यह क्या करेगा',
  wouldDoSeen: 'जो भी यह टास्क देख सकता है, वह इसे पढ़ सकता है।',
  trialGaveWay: 'रुक गया: इसकी जगह असली रन चला',
  trialUnsupported: 'इसका CLI ट्रायल रन नहीं कर सकता',
  trialNoToken: 'ट्रायल को सिर्फ़ पढ़ने वाला ऐक्सेस नहीं मिल सका',
  missed: 'छोड़ा गया: इसका रनर कनेक्ट नहीं था',
  skipped: 'छोड़ा गया',
  /* *हर कामकाजी दिन 09:00 पर*, *हर घंटे*, *हर दिन, 08:00 से हर 2 घंटे में*. */
  said: (at: TimeWords): string => {
    if (at.hours) {
      if (at.daily && at.hours === 1 && at.clock === '00:00') return 'हर घंटे'
      const every = at.hours === 1 ? 'हर घंटे' : `हर ${at.hours} घंटे में`
      return `${at.days}, ${at.time} से ${every}`
    }
    return `${at.days} ${at.time} पर`
  },
}
