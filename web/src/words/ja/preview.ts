import type * as en from '../preview.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const PREVIEW: Words<typeof en.PREVIEW> = {
  tooBig: '大きすぎてプレビューできません。ダウンロードして開いてください。',
  failed: 'このファイルはプレビューできません。ダウンロードして開いてください。',
  firstRows: (shown: number, total: number | null) =>
    total === null ? `最初の${count(shown)}行` : `全${count(total)}行のうち最初の${count(shown)}行`,
  firstColumns: (shown: number, total: number) => `全${count(total)}列のうち最初の${count(shown)}列`,
  rows: (total: number) => `${count(total)}行`,
  emptySheet: 'このシートは空です。',
  sheets: 'シート',
  picturesLeftOut: 'ここに表示されていない画像があります。ファイルをダウンロードして確認してください。',
  emptyFile: 'このファイルは空です。',
}
