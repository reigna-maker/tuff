import type * as en from '../postDetail.js'
import type { Words } from '../../data/words.js'

export const POST_DETAIL: Words<typeof en.POST_DETAIL> = {
  back: 'घोषणाओं पर वापस जाएं',
  subscribe: 'फ़ॉलो करें',
  subscribed: 'फ़ॉलो कर रहे हैं',
  gone: 'यह घोषणा उपलब्ध नहीं है। हो सकता है इसे मिटा दिया गया हो, या यह किसी ऐसे प्रोजेक्ट में हो जिसमें आप नहीं हैं।',
  unsaved: 'सेव नहीं हो सका। फिर से कोशिश करें — आपके बदलाव अभी भी यहीं हैं।',
  more: 'और',
  linkCopied: 'लिंक कॉपी किया गया',
  couldNotCopy: 'लिंक कॉपी नहीं हो सका',
  copyLink: 'लिंक कॉपी करें',
  deletePost: 'घोषणा मिटाएं',
  editPost: 'घोषणा में बदलाव करें',
  doneEditing: 'हो गया',
  deleteTheirs: (who: string) => `${who} की घोषणा सभी के लिए मिटाएं? इसके तुरंत बाद आप इसे पहले जैसा कर सकते हैं।`,
  deleted: (title: string) => `${title} मिटा दी गई`,
  keep: 'रद्द करें',
  deleteIt: 'मिटाएं',
  asked: (schedule: string) => ` · पूछा गया: ${schedule}`,
  whatAbout: 'यह किस बारे में है?',
  nothingWritten: 'अभी कुछ नहीं लिखा गया है।',
  draft: 'ड्राफ़्ट',
  publish: 'पब्लिश करें',
  draftOnlyYou: 'यह ड्राफ़्ट सिर्फ़ आप देख सकते हैं',
  couldNotPublish: 'पब्लिश नहीं हो सका। फिर से कोशिश करें।',
}
