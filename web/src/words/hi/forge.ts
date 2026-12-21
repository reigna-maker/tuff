import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab और Gitea',
  host: 'कोड होस्ट',
  address: 'रिपॉज़िटरी का पता',
  token: 'ऐक्सेस टोकन',
  tokenHintGitlab: 'Maintainer भूमिका और api स्कोप वाला प्रोजेक्ट ऐक्सेस टोकन।',
  tokenHintGitea: 'रिपॉज़िटरी पर एडमिन अधिकार और write:repository स्कोप वाला टोकन।',
  connectHint:
    'Tuff रिपॉज़िटरी में एक webhook जोड़ता है और उसे बाद में हटाने के लिए टोकन रखता है। जो merge request और ब्रांच किसी टास्क का नाम लेते हैं, जैसे RED-12, वे उस पर दिखते हैं और उसे आगे बढ़ाते हैं।',
  connect: 'कनेक्ट करें',
  connecting: 'कनेक्ट हो रहा है…',
  linkedBy: (who: string) => `${who} ने कनेक्ट किया। रिपॉज़िटरी से आए बदलाव उनके नाम से होते हैं।`,
  stopped: (who: string) => `रुका हुआ: ${who} अब यह प्रोजेक्ट नहीं बदल सकते। इसे डिसकनेक्ट करें और फिर से कनेक्ट करें।`,
  disconnect: 'डिसकनेक्ट करें',
  disconnecting: 'डिसकनेक्ट हो रहा है…',
  githubFirst: 'यह प्रोजेक्ट एक GitHub रिपॉज़िटरी से लिंक है। GitLab या Gitea इस्तेमाल करने के लिए वहां से इसका लिंक हटाएं।',
  onGitlab: 'GitLab पर',
  onGitea: 'Gitea पर',
}
