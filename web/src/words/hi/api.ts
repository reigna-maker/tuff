import type * as en from '../api.js'
import type { Words } from '../../data/words.js'

export const API: Words<typeof en.API> = {
  notOnBoard: 'बोर्ड पर यह नहीं किया जा सकता।',
  notAnswering: 'Tuff अभी जवाब नहीं दे रहा है। थोड़ी देर में फिर से कोशिश करें।',
  couldNotSignIn: 'साइन इन नहीं हो सका',
  couldNotJoin: 'जुड़ नहीं सके। फिर से कोशिश करें।',
}
