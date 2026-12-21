import type * as en from '../docTemplates.js'
import type { Words } from '../../data/words.js'

export const DOC_TEMPLATE: Words<typeof en.DOC_TEMPLATE> = {
  templates: 'टेंप्लेट',
  template: 'टेंप्लेट',
  brief: 'ब्रीफ़',
  meeting: 'मीटिंग नोट्स',
  spec: 'स्पेक',
  report: 'क्लाइंट रिपोर्ट',
  inProject: (name: string) => `${name} में`,
  saveAsTemplate: 'टेंप्लेट के तौर पर सेव करें',
  savedAsTemplate: 'टेंप्लेट के तौर पर सेव किया गया',
  noLongerTemplate: 'अब टेंप्लेट नहीं है',
  couldNotSave: 'टेंप्लेट के तौर पर सेव नहीं हो सका',
}
