import type * as en from '../chats.js'
import type { Words } from '../../data/words.js'

export const CHATS: Words<typeof en.CHATS> = {
  head: 'चैट',
  start: 'नई चैट',
  left: 'जो लोग चले गए',
  leftAbout: 'उन्हें वर्कस्पेस से हटाया गया या उन्होंने अपना खाता मिटा दिया। आप ये चैट अब भी पढ़ सकते हैं।',
  direct: 'डायरेक्ट',
  unread: 'नहीं पढ़े गए',
  markAllRead: 'सभी को पढ़ा हुआ मार्क करें',
  noUnread: 'कोई नया मैसेज नहीं',
}
