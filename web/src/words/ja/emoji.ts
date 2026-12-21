import type * as en from '../emoji.js'
import type { Words } from '../../data/words.js'

export const EMOJI: Words<typeof en.EMOJI> = {
  search: '絵文字を検索',
  recent: '最近使用したもの',
  people: 'スマイリーと人',
  nature: '動物と自然',
  food: '食べ物と飲み物',
  activities: 'アクティビティ',
  travel: '旅行と場所',
  objects: 'もの',
  symbols: '記号',
  flags: '旗',
  skinTone: '肌の色',
  tones: ['デフォルト', '明るい', 'やや明るい', '中間', 'やや暗い', '暗い'],
  noneFound: (q: string) => `「${q}」に一致する絵文字はありません`,
  pickOne: '絵文字を選択',
}
