import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: '보드에서는 할 수 없어요.',
  notAnswering: '지금 Compound가 응답하지 않아요. 잠시 후 다시 시도해 주세요.',
  couldNotSignIn: '로그인하지 못했어요',
  couldNotJoin: '참여하지 못했어요. 다시 시도해 주세요.',
}
