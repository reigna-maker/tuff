import type * as en from '../importPlane.js'
import type { Words } from '../../data/words.js'

export const IMPORT_PLANE: Words<typeof en.IMPORT_PLANE> = {
  hint: 'プロジェクトごとに、作業項目とその番号、状態、ラベル、サイクル、モジュール、コメント、添付ファイルをインポートします。',
  key: 'PlaneのワークスペースとAPIキー',
  where: 'Plane → Profile settings → Personal access tokensでキーを作成してください。このインポートにだけ使い、終わると削除します。',
  workspace: 'Planeのワークスペース',
  apiKey: 'APIキー',
  next: '次へ',
  items: (n: number) => `作業項目${n}件`,
}
