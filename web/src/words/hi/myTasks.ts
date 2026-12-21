import type * as en from '../myTasks.js'
import type { Words } from '../../data/words.js'

export const MY_TASKS: Words<typeof en.MY_TASKS> = {
  assigned: 'असाइन किए गए',
  created: 'बनाए गए',
  subscribed: 'फ़ॉलो किए गए',
  noneAssigned: 'आपको कोई टास्क असाइन नहीं है',
  noneAssignedBody: 'किसी भी प्रोजेक्ट में आपको असाइन किए गए टास्क यहां दिखते हैं।',
  noneCreated: 'आपने कोई टास्क नहीं बनाया',
  noneCreatedBody: 'किसी भी प्रोजेक्ट में आपके बनाए टास्क यहां दिखते हैं।',
  noneSubscribed: 'कोई फ़ॉलो किया गया टास्क नहीं',
  noneSubscribedBody: 'आप जिन टास्क को बनाते हैं या जिन पर टिप्पणी करते हैं, उन्हें फ़ॉलो करते हैं, और वे यहां दिखते हैं।',
  noActivity: 'अभी कोई गतिविधि नहीं',
  noActivityBody: 'आप जिन टास्क को बनाते, बदलते, पूरा करते हैं या जिन पर टिप्पणी करते हैं, वे यहां दिखते हैं, सबसे नए पहले।',
}
