import type * as en from '../versionHistory.js'
import type { Words } from '../../data/words.js'

export const VERSION_HISTORY: Words<typeof en.VERSION_HISTORY> = {
  title: 'वर्शन हिस्ट्री',
  current: 'मौजूदा वर्शन',
  earliest: 'सबसे पहला सेव किया गया वर्शन',
  restoredFrom: (n: number) => `वर्शन ${n} से वापस लाया गया`,
  restore: 'यह वर्शन वापस लाएं',
  restoring: 'वापस लाया जा रहा है…',
  restored: 'वर्शन वापस लाया गया',
  couldNotRestore: 'यह वर्शन वापस नहीं लाया जा सका। फिर से कोशिश करें।',
  couldNotLoad: 'वर्शन हिस्ट्री लोड नहीं हो सकी। फिर से कोशिश करें।',
  empty: 'अभी कोई पुराना वर्शन नहीं है। दस्तावेज़ में बदलाव होने पर वर्शन सेव होते जाते हैं।',
  emptyBody: 'यह वर्शन खाली है।',
}
