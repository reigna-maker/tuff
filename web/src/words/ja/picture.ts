import type * as en from '../picture.js'
import type { Words } from '../../data/words.js'

export const PICTURE: Words<typeof en.PICTURE> = {
  cantShow: 'この形式の画像はブラウザで表示できません。PNG、JPEG、GIF、WebPを使用してください。',
  gifTooBig: 'アニメーションGIFは2MBまでです。',
  cantRead: 'この画像を読み込めませんでした。別のファイルをお試しください。',
}
