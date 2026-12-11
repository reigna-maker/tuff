import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: '看板上无法这样操作。',
  notAnswering: 'Compound 暂时没有响应，请稍后重试。',
  couldNotSignIn: '无法登录',
  couldNotJoin: '无法加入工作区，请重试。',
}
