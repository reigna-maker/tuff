import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab 和 Gitea',
  host: '代码托管',
  address: '仓库地址',
  token: '访问令牌',
  tokenHintGitlab: '具有 Maintainer 角色和 api 范围的项目访问令牌。',
  tokenHintGitea: '具有仓库管理员权限和 write:repository 范围的令牌。',
  connectHint:
    'Tuff 会向仓库添加一个 Webhook，并保存令牌以便日后移除。提及任务（如 RED-12）的合并请求和分支会显示在该任务上，并推动它前进。',
  connect: '连接',
  connecting: '正在连接…',
  linkedBy: (who: string) => `由 ${who} 连接。来自仓库的更改会以其名义进行。`,
  stopped: (who: string) => `已停止：${who} 已无法更改此项目。请断开后重新连接。`,
  disconnect: '断开连接',
  disconnecting: '正在断开…',
  githubFirst: '此项目已关联 GitHub 仓库。取消关联后才能使用 GitLab 或 Gitea。',
  onGitlab: '在 GitLab 上',
  onGitea: '在 Gitea 上',
}
