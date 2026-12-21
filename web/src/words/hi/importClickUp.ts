import type * as en from '../importClickUp.js'
import type { Words } from '../../data/words.js'

export const IMPORT_CLICKUP: Words<typeof en.IMPORT_CLICKUP> = {
  hint: 'हर सूची एक प्रोजेक्ट बन जाती है — उसके टास्क, स्टेटस, टैग, सबटास्क, चेकलिस्ट और टिप्पणियों के साथ।',
  key: 'ClickUp API टोकन',
  where: 'इसे ClickUp → Settings → Apps → API Token में बनाएं। यह सिर्फ़ इसी इंपोर्ट के लिए इस्तेमाल होता है और इंपोर्ट खत्म होने पर मिटा दिया जाता है।',
  token: 'API टोकन',
  findLists: 'सूचियां ढूंढें',
  next: 'आगे बढ़ें',
  chooseAll: (name: string) => `${name} की हर सूची चुनें`,
  tooMany: 'ज़्यादा से ज़्यादा पचास सूचियां चुनें।',
  pace: 'ClickUp के छोटे प्लान एक घंटे में लगभग 2,000 टास्क की अनुमति देते हैं।',
}
