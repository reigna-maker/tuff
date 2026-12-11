import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorization 標頭',
  hint: '用於需要自己金鑰的接收端。每次傳送都會附上，而且不會再顯示。',
  set: '已設定',
  notSet: '未設定',
  add: '新增',
  replace: '取代',
  remove: '移除',
  save: '儲存',
  cancel: '取消',
  placeholder: 'Bearer …',
  bad: '請使用一行純文字，最多 1 KB。',
  couldnt: '無法儲存標頭，請再試一次。',
  routine: 'Claude Code 例行工作',
  routineUrl: '例行工作網址',
  routineUrlHint: '取自 claude.ai/code/routines 中該例行工作的 API 觸發條件。',
  routineRights:
    '為例行工作連結 Compound 的 MCP 連接器時，請以這個代理程式的身分登入。這樣它會以這個代理程式的權限和專案工作。如果以你的身分登入，它就會擁有你的所有權限。',
  routineToken: '例行工作權杖',
  routineTokenHint: '以 Authorization 傳送。每小時最多執行 30 次，超過的部分 Compound 不會傳送。',
  routineBadUrl: '請使用例行工作的網址：https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: '每小時最多執行 30 次。',
  routineMade: '請立即複製權杖，之後不會再顯示。例行工作會透過 Compound 的 MCP 連接器或這個權杖讀取和回覆。',
}
