import type * as en from '../unconfirmed.js'
import type { Words } from '../../data/words.js'

export const UNCONFIRMED: Words<typeof en.UNCONFIRMED> = {
  title: 'ワークスペースを確認してください',
  body: 'あなたのアカウントは、メールアドレスを確認する前にこれらのワークスペースに参加しています。心当たりがない場合は、ほかの誰かがそこであなたのアカウントを使っており、その投稿にはあなたの名前が表示されています。',
  hint: '知っているワークスペースには参加し、それ以外からは退出してください。',
  join: '参加',
  leave: '退出',
  owner: 'あなたはこのワークスペースのオーナーです。',
  couldntSave: '保存できませんでした。もう一度お試しください。',
}
