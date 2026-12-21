import type * as en from '../sidebar.js'
import type { Words } from '../../data/words.js'

export const SIDEBAR: Words<typeof en.SIDEBAR> = {
  direct: 'डायरेक्ट',
  chat: 'चैट',
  moreProjects: (n: number) => `${n} और प्रोजेक्ट`,
  moreChats: (n: number) => `${n} और चैट`,
  showInList: 'सूची में दिखाएं',
  hide: 'छिपाएं',
  hidden: 'छिपे हुए',
  leaveChannel: 'चैनल छोड़ें',
  leaveName: (room: string) => `#${room} छोड़ें?`,
  leaveChosen: (room: string) => `आपको #${room} दिखना बंद हो जाएगा। इसमें मौजूद कोई भी आपको फिर से जोड़ सकता है।`,
  leaveOpen: (room: string) =>
    `#${room} प्रोजेक्ट के सभी लोगों के लिए खुला रहता है। यह ‘और चैट’ में चला जाता है, और आपको सूचना सिर्फ़ तब मिलती है जब कोई आपको मेंशन करे।`,
  leave: 'छोड़ें',
  leaving: 'छोड़ा जा रहा है…',
  cancel: 'रद्द करें',
  couldntLeave: 'छोड़ा नहीं जा सका। फिर से कोशिश करें।',
  showLess: 'कम दिखाएं',
}
