import type * as en from '../preview.js'
import type { Words } from '../../data/words.js'
import { count, one } from './grammar.js'

export const PREVIEW: Words<typeof en.PREVIEW> = {
  tooBig: 'यह झलक दिखाने के लिए बहुत बड़ी है। खोलने के लिए इसे डाउनलोड करें।',
  failed: 'इस फ़ाइल की झलक नहीं दिखाई जा सकती। खोलने के लिए इसे डाउनलोड करें।',
  firstRows: (shown: number, total: number | null) =>
    total === null ? `पहली ${count(shown)} पंक्तियां` : `${count(total)} में से पहली ${count(shown)} पंक्तियां`,
  firstColumns: (shown: number, total: number) => `${count(total)} में से पहले ${count(shown)} कॉलम`,
  rows: (total: number) => (one(total) ? `${count(total)} पंक्ति` : `${count(total)} पंक्तियां`),
  emptySheet: 'यह शीट खाली है।',
  sheets: 'शीट',
  picturesLeftOut: 'कुछ तस्वीरें यहां नहीं दिखाई गई हैं। उन्हें देखने के लिए फ़ाइल डाउनलोड करें।',
  emptyFile: 'यह फ़ाइल खाली है।',
}
