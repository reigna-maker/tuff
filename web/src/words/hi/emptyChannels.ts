import type * as en from '../emptyChannels.js'
import type { Words } from '../../data/words.js'

export const EMPTY_CHANNELS: Words<typeof en.EMPTY_CHANNELS> = {
  head: 'खाली चैनल',
  nobody: 'इस चैनल में कोई नहीं है',
  open: 'प्रोजेक्ट के लिए खोलें',
  remove: 'मिटाएं',
  reveals: (project: string) => `${project} के सभी लोग इस चैनल के मैसेज और फ़ाइलें देख सकेंगे।`,
  cancel: 'रद्द करें',
  failed: 'चैनल बदला नहीं जा सका। फिर से कोशिश करें।',
}
