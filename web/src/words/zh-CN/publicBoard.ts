import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: '未共享 — Tuff',
  notShared: '此看板未共享。',
  notSharedBody: '链接可能已关闭，或者项目已归档或删除。',
  lockedTitle: '需要密码 — Tuff',
  locked: '输入密码',
  lockedBody: '请向发送此链接的人索取密码。',
  password: '密码',
  unlock: '查看看板',
  wrongPassword: '密码错误。',
  tooMany: '尝试次数过多，请稍后再试。',
  couldntLoad: '无法加载看板，请重试。',
  viewOnly: '仅查看',
  steps: '步骤',
  close: '关闭',
  taskGone: '此任务已不在看板上。',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: '将看板发布到网络',
  on: '将看板发布到网络',
  hint: '任何拿到链接的人无需登录即可查看看板并打开任务，但不能做任何更改。',
  managersOnly: '只有管理此项目的人才能更改此设置。',
  archived: '取消归档项目后才能发布看板。',
  link: '链接',
  copy: '复制',
  copied: '已复制',
  open: '打开',
  password: '密码',
  noPassword: '无。任何拿到链接的人都能查看看板。',
  hasPassword: '已设置。看板会先要求输入密码。',
  setPassword: '设置密码',
  change: '更改',
  remove: '移除',
  newPassword: '新密码',
  save: '保存',
  cancel: '取消',
  tooShort: '至少使用 8 个字符。',
  couldntSave: '无法保存，请重试。',
  shared: '看板已发布到网络',
}
