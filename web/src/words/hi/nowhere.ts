import type * as en from '../nowhere.js'
import type { Words } from '../../data/words.js'

export const NOWHERE: Words<typeof en.NOWHERE> = {
  title: 'कोई वर्कस्पेस नहीं',
  body: 'आप अभी किसी वर्कस्पेस में नहीं हैं।',
  create: 'वर्कस्पेस बनाएं',
  cantCreate: 'किसी से कहें कि वे आपको अपने वर्कस्पेस का न्योता भेजें।',
  invited: 'न्योते',
  join: 'जुड़ें',
  fromEmail: (host: string) => `ईमेल वाले लिंक का इस्तेमाल करें · ${host}`,
  joining: 'जुड़ रहे हैं…',
  couldntJoin: 'जुड़ नहीं सके। फिर से कोशिश करें।',
  signedInAs: (email: string) => `${email} के तौर पर साइन इन किया है`,
  signOut: 'साइन आउट करें',
  deleteAccount: 'खाता मिटाएं',
}
