import type * as en from '../offlineBand.js'
import type { Words } from '../../data/words.js'

export const OFFLINE_BAND: Words<typeof en.OFFLINE_BAND> = {
  backOnline: 'आप फिर से ऑनलाइन हैं',
  offline: 'आप ऑफ़लाइन हैं। यह वही दिख रहा है जो इस डिवाइस ने आख़िरी बार लोड किया था। दोबारा कनेक्ट होने तक बदलाव सेव नहीं हो सकते।',
  offlineShort: 'आप ऑफ़लाइन हैं। बदलाव सेव नहीं हो सकते।',
}
