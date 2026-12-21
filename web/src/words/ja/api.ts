import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'ボードではできません。',
  notAnswering: 'Tuffが応答していません。しばらくしてからもう一度お試しください。',
  couldNotSignIn: 'ログインできませんでした',
  couldNotJoin: '参加できませんでした。もう一度お試しください。',
}
