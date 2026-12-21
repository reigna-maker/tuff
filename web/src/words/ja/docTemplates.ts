import type * as en from '../docTemplates.js'
import type { Words } from '../../data/words.js'

export const DOC_TEMPLATE: Words<typeof en.DOC_TEMPLATE> = {
  templates: 'テンプレート',
  template: 'テンプレート',
  brief: 'ブリーフ',
  meeting: '議事録',
  spec: '仕様書',
  report: 'クライアント向けレポート',
  inProject: (name: string) => `${name}内`,
  saveAsTemplate: 'テンプレートとして保存',
  savedAsTemplate: 'テンプレートとして保存しました',
  noLongerTemplate: 'テンプレートから外しました',
  couldNotSave: 'テンプレートとして保存できませんでした',
}
