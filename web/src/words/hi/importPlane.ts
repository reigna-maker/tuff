import type * as en from '../importPlane.js'
import type { Words } from '../../data/words.js'

export const IMPORT_PLANE: Words<typeof en.IMPORT_PLANE> = {
  hint: 'हर प्रोजेक्ट अपने वर्क आइटम के साथ आता है — उनके नंबर, स्टेट, लेबल, साइकल, मॉड्यूल, टिप्पणियां और अटैचमेंट भी।',
  key: 'Plane वर्कस्पेस और API कुंजी',
  where:
    'Plane → Profile settings → Personal access tokens में एक कुंजी बनाएं। इसका इस्तेमाल सिर्फ़ इसी इंपोर्ट के लिए होता है और इंपोर्ट खत्म होने पर इसे मिटा दिया जाता है।',
  workspace: 'Plane वर्कस्पेस',
  apiKey: 'API कुंजी',
  next: 'आगे बढ़ें',
  items: (n: number) => `${n} वर्क आइटम`,
}
