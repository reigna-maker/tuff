import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: 'इस सर्वर पर Slack सेट अप नहीं है।',
  connect: 'Slack कनेक्ट करें',
  connectAgain: 'फिर से कनेक्ट करें',
  connecting: 'कनेक्ट हो रहा है…',
  disconnect: 'डिसकनेक्ट करें',
  connectedTo: (team: string) => `${team} से कनेक्ट है`,
  connectHint: 'हर प्रोजेक्ट अपने अपडेट किसी Slack चैनल में पोस्ट कर सकता है।',
  disconnectHint: 'प्रोजेक्ट Slack में पोस्ट करना बंद कर देंगे, और Tuff उससे हट जाएगा।',
  broken: 'Slack ने Tuff को स्वीकार करना बंद कर दिया है। जारी रखने के लिए इसे फिर से कनेक्ट करें।',
  previewsNeedAgain: 'Slack फिर से कनेक्ट करें, ताकि प्रोजेक्ट के चैनल में चिपकाए गए Tuff लिंक का प्रीव्यू दिखे।',
  ownerConnects: 'वर्कस्पेस का मालिक सेटिंग में Slack कनेक्ट करता है।',
  channel: 'Slack चैनल',
  noChannel: 'कोई चैनल नहीं',
  privateMark: 'प्राइवेट',
  pickHint: 'प्राइवेट चैनल यहां तब दिखते हैं जब आप उनमें Tuff जोड़ते हैं: /invite @Tuff',
  willPost: (channel: string) =>
    `इस प्रोजेक्ट के नए टास्क, पूरे हुए टास्क, टिप्पणियां और घोषणाएं ${channel} में पोस्ट होंगी। वहां चिपकाए गए इस प्रोजेक्ट के लिंक का प्रीव्यू दिखेगा। उस चैनल का कोई भी व्यक्ति इन्हें पढ़ सकता है, भले ही वह Tuff पर न हो।`,
  postHere: (channel: string) => `${channel} में पोस्ट करें`,
  posting: (channel: string, who: string) => `${channel} में पोस्ट हो रहा है, ${who} ने चुना।`,
  stopped: (channel: string) => `रुक गया: Tuff अब ${channel} में पोस्ट नहीं कर सकता। फिर से कोई चैनल चुनें।`,
  stop: 'पोस्ट करना बंद करें',
  aPrivateChannel: 'एक प्राइवेट चैनल',
}
