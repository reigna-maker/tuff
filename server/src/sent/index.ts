import type { Tongue } from '../words.js'
import { SENT, type Sent } from './en.js'
import { SENT_ES } from './es.js'
import { SENT_FR } from './fr.js'
import { SENT_HY } from './hy.js'
import { SENT_HI } from './hi.js'
import { SENT_ID } from './id.js'
import { SENT_IT } from './it.js'
import { SENT_JA } from './ja.js'
import { SENT_KO } from './ko.js'
import { SENT_PL } from './pl.js'
import { SENT_PT } from './pt.js'
import { SENT_RU } from './ru.js'
import { SENT_TR } from './tr.js'
import { SENT_UK } from './uk.js'
import { SENT_ZH_CN } from './zh-CN.js'
import { SENT_ZH_TW } from './zh-TW.js'

export type { Sent }

/**
 * Each language's words for what is sent out — `en.ts` says how they are
 * kept. Every language the product speaks has its file: a letter or a push
 * is in its reader's language, whichever of the sixteen it is.
 */
export const SENT_IN: Record<Tongue, Sent> = {
  en: SENT,
  fr: SENT_FR,
  pt: SENT_PT,
  es: SENT_ES,
  it: SENT_IT,
  ru: SENT_RU,
  uk: SENT_UK,
  tr: SENT_TR,
  id: SENT_ID,
  ko: SENT_KO,
  'zh-CN': SENT_ZH_CN,
  'zh-TW': SENT_ZH_TW,
  hy: SENT_HY,
  pl: SENT_PL,
  hi: SENT_HI,
  ja: SENT_JA,
}

/** What is sent out, in a language — English for anything that is not one of ours. */
export const sentIn = (language: Tongue): Sent => SENT_IN[language] ?? SENT
