import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorization 请求头',
  hint: '用于需要自有密钥的接收方。每次投递都会附带，且不会再次显示。',
  set: '已设置',
  notSet: '未设置',
  add: '添加',
  replace: '替换',
  remove: '移除',
  save: '保存',
  cancel: '取消',
  placeholder: 'Bearer …',
  bad: '请使用一行纯文本，最长 1 KB。',
  couldnt: '无法保存请求头，请重试。',
  routine: 'Claude Code 例程',
  routineUrl: '例程 URL',
  routineUrlHint: '来自 claude.ai/code/routines 中该例程的 API 触发器。',
  routineRights:
    '为该例程连接 Compound 的 MCP 连接器时，请以这个智能体的身份登录。这样它会使用这个智能体的权限和项目工作。如果你以自己的身份登录，它将拥有你的全部权限。',
  routineToken: '例程令牌',
  routineTokenHint: '作为 Authorization 发送。每小时最多运行 30 次，超出部分 Compound 不会发送。',
  routineBadUrl: '请使用例程的 URL：https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: '每小时最多运行 30 次。',
  routineMade: '请立即复制令牌，它不会再次显示。例程通过 Compound 的 MCP 连接器或这个令牌读取和回复。',
}
