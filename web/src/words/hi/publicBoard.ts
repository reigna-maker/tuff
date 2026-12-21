import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'शेयर नहीं किया गया — Tuff',
  notShared: 'यह बोर्ड शेयर नहीं किया गया है।',
  notSharedBody: 'हो सकता है लिंक बंद कर दिया गया हो, या प्रोजेक्ट आर्काइव या मिटा दिया गया हो।',
  lockedTitle: 'पासवर्ड चाहिए — Tuff',
  locked: 'पासवर्ड डालें',
  lockedBody: 'जिसने आपको यह लिंक भेजा है, उससे पासवर्ड मांगें।',
  password: 'पासवर्ड',
  unlock: 'बोर्ड देखें',
  wrongPassword: 'पासवर्ड गलत है।',
  tooMany: 'बहुत ज़्यादा कोशिशें। बाद में फिर से कोशिश करें।',
  couldntLoad: 'बोर्ड लोड नहीं हो सका। फिर से कोशिश करें।',
  viewOnly: 'सिर्फ़ देखने के लिए',
  steps: 'चरण',
  close: 'बंद करें',
  taskGone: 'यह टास्क अब बोर्ड पर नहीं है।',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'बोर्ड वेब पर शेयर करें',
  on: 'बोर्ड वेब पर शेयर करें',
  hint: 'लिंक वाला कोई भी व्यक्ति साइन इन किए बिना बोर्ड देख सकता है और उसके टास्क खोल सकता है। वह कुछ भी बदल नहीं सकता।',
  managersOnly: 'इसे सिर्फ़ वे लोग बदल सकते हैं जो यह प्रोजेक्ट संभालते हैं।',
  archived: 'बोर्ड शेयर करने के लिए प्रोजेक्ट को आर्काइव से निकालें।',
  link: 'लिंक',
  copy: 'कॉपी करें',
  copied: 'कॉपी हो गया',
  open: 'खोलें',
  password: 'पासवर्ड',
  noPassword: 'कोई नहीं। लिंक वाला कोई भी व्यक्ति बोर्ड देख सकता है।',
  hasPassword: 'सेट है। बोर्ड पहले इसे मांगता है।',
  setPassword: 'पासवर्ड सेट करें',
  change: 'बदलें',
  remove: 'हटाएं',
  newPassword: 'नया पासवर्ड',
  save: 'सेव करें',
  cancel: 'रद्द करें',
  tooShort: 'कम से कम 8 अक्षर डालें।',
  couldntSave: 'सेव नहीं हो सका। फिर से कोशिश करें।',
  shared: 'बोर्ड वेब पर शेयर किया गया',
}
