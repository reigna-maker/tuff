import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'कैलेंडर लिंक',
  about: 'इस वर्कस्पेस में आपके तारीख वाले टास्क और जिन इवेंट में आप हैं, उनका एक निजी लिंक। इसे Google Calendar, Apple Calendar या Outlook में जोड़ें।',
  get: 'लिंक पाएं',
  onSince: (day: string) => `${day} से चालू`,
  lastRead: (when: string) => `आखिरी बार ${when} पढ़ा गया`,
  notReadYet: 'अभी तक किसी कैलेंडर ने नहीं पढ़ा',
  newLink: 'नया लिंक पाएं',
  turnOff: 'बंद करें',
  copyItNow: 'यह लिंक अभी कॉपी करें। यह आपको दोबारा नहीं दिखेगा।',
  oldStopped: 'पुराना लिंक अब काम नहीं करता।',
  anyone: 'जिसके पास भी यह लिंक है, वह इन टास्क और इवेंट के नाम और तारीखें देख सकता है।',
  copy: 'कॉपी करें',
  copied: 'कॉपी किया गया',
  openInApp: 'कैलेंडर ऐप में खोलें',
  googleHow: 'Google Calendar: Other calendars के पास + › From URL चुनें और लिंक पेस्ट करें।',
  appleHow: 'Apple Calendar: अपने iPhone या Mac पर “कैलेंडर ऐप में खोलें” चुनें।',
  failed: 'आपका कैलेंडर लिंक बदला नहीं जा सका। फिर से कोशिश करें।',
  securityOn: 'कैलेंडर लिंक चालू है',
  openSettings: 'कैलेंडर सेटिंग',
  unreadStops: 'जिस लिंक को 90 दिन तक कोई कैलेंडर नहीं पढ़ता, वह काम करना बंद कर देता है।',
  alsoTurnsOff: 'दूसरे डिवाइस से साइन आउट करने पर आपका कैलेंडर लिंक भी बंद हो जाता है।',
}
