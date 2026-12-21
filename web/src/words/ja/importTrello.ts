import type * as en from '../importTrello.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const IMPORT_TRELLO: Words<typeof en.IMPORT_TRELLO> = {
  title: 'Trelloボードのエクスポート',
  where:
    'Trelloでボードのメニュー → 共有 → JSON形式でエクスポートを開き、ここでファイルを選んでください。ファイルはこのブラウザ内で読み込みます。',
  choose: 'ファイルを選択',
  reading: '読み込み中…',
  notBoard: 'Trelloボードのエクスポートではありません。',
  tooBig: 'ファイルが200MBを超えています。',
  tooMany: 'このボードにはカードが20,000枚以上あります。',
  board: (cards: number, comments: number) => `カード${count(cards)}枚、コメント${count(comments)}件`,
  archived: 'アーカイブ済みのカードもインポート',
  archivedHint: (n: number) => `アーカイブ済みのカード${count(n)}枚は「Archived」というリストに入ります。`,
  loses:
    'アップロードされたファイルは、カードへのリンクとともに名前だけが残ります。Trelloの直近1,000件の操作より古いコメントはTrelloに残ります。',
  hint: 'ボードがプロジェクトになり、リスト、カードとその番号、ラベル、日付、チェックリスト、コメントもインポートします。',
  sending: (n: number, of: number) => `インポート中… ${count(of)}件中${count(n)}件`,
  keepOpen: '終わるまでこのページを開いたままにしてください。',
}
