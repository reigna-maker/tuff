import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, one } from './grammar.js'

/* A count and its word, singular or plural. */
const n = (k: number, a: string, b: string) => `${count(k)} ${one(k) ? a : b}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'वर्कस्पेस एक्सपोर्ट करें',
  hint: 'सब कुछ एक .zip फ़ाइल में डाउनलोड करें। Tuff इसे यहां या आपके अपने सर्वर पर इंपोर्ट कर सकता है।',
  exportEllipsis: 'एक्सपोर्ट करें…',
  title: 'वर्कस्पेस एक्सपोर्ट करें',
  what: (projects: number, people: number) =>
    `फ़ाइल में ${one(projects) ? 'प्रोजेक्ट' : `सभी ${count(projects)} प्रोजेक्ट`} उनके टास्क, टिप्पणियों, दस्तावेज़ों, फ़ाइलों, इवेंट, घोषणाओं और चैट के साथ हैं, और ${n(people, 'व्यक्ति', 'लोगों')} का नाम और ईमेल भी।`,
  notIn: 'डायरेक्ट मैसेज, पासवर्ड, साइन इन की जानकारी, टोकन, एजेंट, webhook, इंटीग्रेशन और ट्रैश में पड़ी कोई भी चीज़ इसमें शामिल नहीं है।',
  whoSees: 'जिसके पास भी यह फ़ाइल है, वह इसे पूरा पढ़ सकता है। इसे किसी सुरक्षित जगह रखें।',
  go: 'एक्सपोर्ट करें',
  starting: 'शुरू हो रहा है…',
  making: 'फ़ाइल बन रही है…',
  ready: (size: string, until: string) => `तैयार · ${size} · ${until} तक उपलब्ध`,
  download: 'डाउनलोड करें',
  leftOut: (k: number) => `${n(k, 'फ़ाइल', 'फ़ाइलें')} शामिल करने के लिए बहुत बड़ी थीं।`,
  failed: 'एक्सपोर्ट रुक गया। फिर से कोशिश करें।',
  expired: 'समय-सीमा खत्म हो गई। नई फ़ाइल पाने के लिए फिर से एक्सपोर्ट करें।',
  couldNotStart: 'एक्सपोर्ट शुरू नहीं हो सका। फिर से कोशिश करें।',
  couldNotDownload: 'फ़ाइल डाउनलोड नहीं हो सकी। फिर से कोशिश करें।',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Tuff एक्सपोर्ट',
  where: 'वह .zip फ़ाइल चुनें जो वर्कस्पेस एक्सपोर्ट करते समय Tuff ने बनाई थी। जब तक आप “इंपोर्ट करें” नहीं दबाते, कुछ भी इंपोर्ट नहीं होता।',
  hint: 'हर प्रोजेक्ट अपने टास्क, दस्तावेज़, फ़ाइलें, इवेंट, घोषणाएं और चैट के साथ, उन्हीं पतों और नंबरों पर आता है।',
  choose: 'फ़ाइल चुनें',
  uploading: 'अपलोड हो रहा है…',
  reading: 'फ़ाइल पढ़ी जा रही है…',
  couldNotSend: 'फ़ाइल अपलोड नहीं हो सकी। फिर से कोशिश करें।',
  tooLarge: 'यह आर्काइव यहां इंपोर्ट करने के लिए बहुत बड़ा है।',
  from: (name: string) => `${name} से`,
  sameAddress: (slug: string) => `/${slug}/… के लिंक यहां खुलते हैं।`,
  otherAddress: (slug: string) => `/${slug}/… के लिंक यहां तभी खुलेंगे, जब इस वर्कस्पेस का पता ${slug} हो।`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [`${count(tasks)} टास्क`, n(docs, 'फ़ाइल', 'फ़ाइलें'), `${count(events)} इवेंट`, `${count(messages)} मैसेज`].join(' · '),
  newAddress: 'एक नया पता',
  exists: 'इस आर्काइव से पहले से यहां है। सिर्फ़ जो नहीं है, वही जोड़ा जाता है।',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'देख सकते हैं',
  nobodyAdded: 'यहां किसी को इसमें नहीं जोड़ा गया है।',
  notHere: (k: number, names: string) =>
    `आर्काइव के ${n(k, 'व्यक्ति', 'लोग')} इस वर्कस्पेस में नहीं हैं: ${names}। उन्होंने जो लिखा, उस पर उनके नाम बने रहते हैं। इंपोर्ट के बाद आप उन्हें न्योता भेज सकते हैं।`,
  partial: 'आर्काइव बड़ा है, इसलिए हो सकता है इस सूची में सबके नाम न हों।',
  notBrought: (parts: string[]) => `नहीं लाए गए: ${andList(parts)}। इन्हें सेटिंग में फिर से सेट अप करें।`,
  agents: (k: number) => `${count(k)} एजेंट`,
  webhooks: (k: number) => `${count(k)} webhook`,
  integrations: (k: number) => `${count(k)} इंटीग्रेशन`,
  roomHooks: (k: number) => `${count(k)} चैनल webhook`,
  feedbackPages: (k: number) => `${count(k)} सुझाव पेज`,
  publicLinks: (k: number) => `${count(k)} शेयर किए गए लिंक`,
  timeEntries: (k: number) => n(k, 'समय की एंट्री', 'समय की एंट्रियां'),
  import: 'इंपोर्ट करें',
  cancel: 'रद्द करें',
  importing: (done: number, of: number) => `इंपोर्ट हो रहा है… ${count(of)} में से ${count(done)} प्रोजेक्ट`,
  imported: 'इंपोर्ट हो गया।',
  stopped: 'इंपोर्ट रुक गया।',
  nProjects: (k: number) => `${count(k)} प्रोजेक्ट`,
  nEvents: (k: number) => `${count(k)} इवेंट`,
  nMessages: (k: number) => `${count(k)} मैसेज`,
  nPosts: (k: number) => n(k, 'घोषणा', 'घोषणाएं'),
  noRoom: (k: number) => `${n(k, 'फ़ाइल', 'फ़ाइलें')} जिनके लिए जगह नहीं थी`,
  notInArchive: (k: number) => `${n(k, 'फ़ाइल', 'फ़ाइलें')} जो आर्काइव में नहीं थीं`,
  numbersTaken: (k: number) => `${count(k)} चीज़ें जिनका नंबर पहले से लिया हुआ था, उन्हें अगला नंबर दिया गया`,
  draftsLeft: (k: number) => n(k, 'घोषणा का ड्राफ़्ट', 'घोषणाओं के ड्राफ़्ट'),
  eventsLeft: (k: number) => `${count(k)} इवेंट जो पढ़े नहीं जा सके`,
  invite: (k: number) => `${n(k, 'व्यक्ति', 'लोगों')} को न्योता भेजें`,
  inviteWho: 'हर व्यक्ति को एक ईमेल मिलता है, जिसमें उन्हें उन प्रोजेक्ट का न्योता होता है जिनमें वे थे, वहां के अपने अधिकारों के साथ।',
  inviting: 'न्योता भेजा जा रहा है…',
  invited: (k: number) => `${n(k, 'व्यक्ति', 'लोगों')} को न्योता भेजा गया।`,
  notSent: (k: number) => `${n(k, 'न्योता', 'न्योते')} नहीं भेजे जा सके। लोग और एजेंट से फिर से भेजें।`,
  couldNotInvite: 'न्योते नहीं भेजे जा सके। फिर से कोशिश करें।',
}
