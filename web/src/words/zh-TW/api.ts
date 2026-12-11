import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: '看板無法執行這項操作。',
  notAnswering: 'Compound 目前沒有回應，請稍後再試一次。',
  couldNotSignIn: '無法登入',
  couldNotJoin: '無法加入，請再試一次。',
}
