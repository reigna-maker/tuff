import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab 和 Gitea',
  host: '程式碼託管',
  address: '存放庫位址',
  token: '存取權杖',
  tokenHintGitlab: '具有 Maintainer 角色和 api 範圍的專案存取權杖。',
  tokenHintGitea: '具有存放庫管理員權限和 write:repository 範圍的權杖。',
  connectHint:
    'Tuff 會在存放庫新增一個 Webhook，並保存權杖以便日後移除。提及任務（如 RED-12）的合併請求和分支會顯示在該任務上，並推動它前進。',
  connect: '連結',
  connecting: '正在連結…',
  linkedBy: (who: string) => `由 ${who} 連結。來自存放庫的變更會以對方的身分進行。`,
  stopped: (who: string) => `已停止：${who} 已無法變更這個專案。請中斷連結後重新連結。`,
  disconnect: '中斷連結',
  disconnecting: '正在中斷連結…',
  githubFirst: '這個專案已連結 GitHub 存放庫。解除連結後才能使用 GitLab 或 Gitea。',
  onGitlab: '在 GitLab 上',
  onGitea: '在 Gitea 上',
}
