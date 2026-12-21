import type * as en from '../scheduled.js'
import type { Words } from '../../data/words.js'

export const SCHEDULED: Words<typeof en.SCHEDULED> = {
  schedule: 'मैसेज शेड्यूल करें',
  later: 'बाद के लिए शेड्यूल करें',
  tomorrowAt: (time: string) => `कल ${time} बजे`,
  mondayAt: (time: string) => `सोमवार ${time} बजे`,
  custom: 'अपनी पसंद का समय',
  set: 'शेड्यूल करें',
  heading: 'शेड्यूल किए गए',
  sends: (when: string) => `भेजा जाएगा: ${when}`,
  sendNow: 'अभी भेजें',
  edit: 'बदलाव करें',
  reschedule: 'समय बदलें',
  remove: 'मिटाएं',
  seeAll: (n: number) => `सभी ${n} देखें`,
  notSent: 'नहीं भेजा गया',
  roomLost: 'आप उस चैट में मैसेज नहीं भेज सकते।',
  threadLost: 'जिस मैसेज का यह जवाब है, उसे मिटा दिया गया।',
  failed: 'इसे भेजा नहीं जा सका।',
  goneRoom: 'ऐसी चैट जिसमें आप अब नहीं हैं',
  inThread: 'थ्रेड में जवाब',
  past: 'वह समय बीत चुका है।',
  couldNot: 'मैसेज शेड्यूल नहीं हो सका। फिर से कोशिश करें।',
  couldNotSend: 'मैसेज भेजा नहीं जा सका। फिर से कोशिश करें।',
}
