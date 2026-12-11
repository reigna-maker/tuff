import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `第 ${m[1]} 處編輯：` : '')

/**
 * The Traditional Chinese, as Taiwan writes it, for each message an error
 * carries, keyed by its English, as `ERRORS_FR` in `words.ts` is —
 * `docs/specs/languages.md`. The same keys and the same patterns as the
 * Spanish, in the same order.
 */
export const ERRORS_ZH_TW: ErrorWords = {
  exact: {
    /* Mark all as read. */
    'One to five hundred room ids': '請提供 1 到 500 個聊天 ID。',
    'A schedule’s time is set by a person, in Compound.': '排程的時間由人在 Compound 中設定。',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.': '這裡不使用密碼。請用傳送到你電子郵件的驗證碼登入。',
    'Open Compound at usetuff.com to change this.': '請在 usetuff.com 開啟 Compound 進行變更。',
    /* A project's feedback page. */
    'This page doesn’t exist.': '這個頁面不存在。',
    'This page is paused. Try again later.': '這個頁面已暫停。請稍後再試。',
    'Send your request from the page.': '請從頁面傳送你的請求。',
    'This page has had a lot of requests today. Try again tomorrow.': '這個頁面今天收到的請求太多。請明天再試。',
    'Couldn’t check that you’re a person. Try again.': '無法確認你是真人，請再試一次。',
    'Enter your email address.': '請輸入你的電子郵件地址。',
    'Too many requests. Try again later.': '請求過多。請稍後再試。',
    'Add a title for your request.': '請為你的請求加上標題。',
    'Enter your email address to send this.': '請輸入你的電子郵件地址以傳送。',
    'This link has expired or was already used.': '這個連結已過期或已被使用。',
    'Couldn’t send your request. Try again.': '無法傳送你的請求，請再試一次。',
    'That address is taken.': '這個網址已被使用。',
    'A page’s name and intro can’t contain web or email addresses.': '頁面的名稱和簡介不能包含網址或電子郵件地址。',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      '這個頁面的舊網址在 30 天內仍會指向這裡。之後才能再次變更。',
    'Use 3 to 40 lowercase letters, numbers and dashes.': '請使用 3 到 40 個小寫字母、數字和連字號。',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': '請輸入驗證器應用程式中的驗證碼。',
    'That didn’t send. Write to hello@usetuff.com.': '傳送失敗。請寫信至 hello@usetuff.com。',
    'Connected tools can’t import.': '已連結的工具無法匯入。',
    'That doesn’t look like a Linear API key.': '這看起來不像 Linear API 金鑰。',
    'Linear didn’t accept that key.': 'Linear 未接受這個金鑰。',
    'Linear asked us to wait. Try again in a minute.': 'Linear 要求我們稍候。請一分鐘後再試。',
    'Couldn’t reach Linear. Try again.': '無法連線到 Linear，請再試一次。',
    /* An agent's run. */
    'This run is not running.': '這次執行未在進行中。',
    'This run has finished.': '這次執行已結束。',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.': '只有透過 runner 處理任務的執行才能暫停。',
    'This run is not paused.': '這次執行未暫停。',
    'This agent can’t work on this task now.': '這個代理程式目前無法處理這個任務。',
    'This agent has too much work waiting. Try again later; it stays paused.': '這個代理程式待處理的工作太多。請稍後再試；它會保持暫停。',
    'The agent is paused on this task. Press Continue to let it go on.': '代理程式已在這個任務上暫停。按下「繼續」讓它接著處理。',
    'This agent’s runner is already waiting for work. Try again in a moment.': '這個代理程式的 runner 已在等待工作。請稍後再試。',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': '請提供 task_id 或 conversation_id。',
    'This agent is reached by a runner: stop its run instead.': '這個代理程式透過 runner 執行：請改為停止它的執行。',
    'Enter your Jira site, like acme.atlassian.net.': '請輸入你的 Jira 網站，例如 acme.atlassian.net。',
    'Enter the email and API token you use for Jira.': '請輸入你在 Jira 使用的電子郵件和 API 權杖。',
    'Jira didn’t accept that email and token.': 'Jira 未接受這個電子郵件和權杖。',
    'Jira couldn’t find that.': 'Jira 找不到這個內容。',
    'Jira asked us to wait. Try again in a minute.': 'Jira 要求我們稍候。請一分鐘後再試。',
    'Couldn’t reach Jira. Try again.': '無法連線到 Jira，請再試一次。',
    'That doesn’t look like an Asana token.': '這看起來不像 Asana 權杖。',
    'Asana didn’t accept that token.': 'Asana 未接受這個權杖。',
    'Asana couldn’t find that.': 'Asana 找不到這個內容。',
    'Asana asked us to wait. Try again in a minute.': 'Asana 要求我們稍候。請一分鐘後再試。',
    'Couldn’t reach Asana. Try again.': '無法連線到 Asana，請再試一次。',
    'That doesn’t look like a Plane API key.': '這看起來不像 Plane API 金鑰。',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      '請輸入你的 Plane 工作區，也就是 app.plane.so/your-workspace 中的這一段。',
    'Plane didn’t accept that key.': 'Plane 未接受這個金鑰。',
    'Plane couldn’t find that workspace.': 'Plane 找不到這個工作區。',
    'Plane asked us to wait. Try again in a minute.': 'Plane 要求我們稍候。請一分鐘後再試。',
    'Couldn’t reach Plane. Try again.': '無法連線到 Plane，請再試一次。',
    'That doesn’t look like a ClickUp API token.': '這看起來不像 ClickUp API 權杖。',
    'ClickUp didn’t accept that token.': 'ClickUp 未接受這個權杖。',
    'ClickUp couldn’t find those lists.': 'ClickUp 找不到這些清單。',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp 要求我們稍候。請一分鐘後再試。',
    'Couldn’t reach ClickUp. Try again.': '無法連線到 ClickUp，請再試一次。',
    'Choose between one and fifty lists.': '請選擇 1 到 50 個清單。',
    'Choose at least one project.': '請至少選擇一個專案。',
    'Choose at least one team.': '請至少選擇一個團隊。',
    'An import is already running.': '已有匯入正在進行。',
    /* What every import shares. */
    'Choose people who are in this workspace.': '請選擇這個工作區中的成員。',
    'That isn’t the file this import started with.': '這不是這次匯入開始時使用的檔案。',
    'Imports from a file are started from the web app.': '從檔案匯入需要在網頁版中開始。',
    'You don’t have permission to create projects.': '你沒有建立專案的權限。',
    'Only the workspace owner can import.': '只有工作區擁有者可以匯入。',
    'Choose a time for the reminder.': '請為提醒選擇時間。',
    'That isn’t a valid time.': '這個時間無效。',
    'That time has passed.': '這個時間已經過了。',
    'Only a muted room can come back on by itself.': '只有已靜音的聊天才能自動恢復。',
    'You have too many reminders set. Remove some first.': '你設定的提醒太多。請先移除一些。',
    /* Scheduled messages. */
    'Choose a time to send it.': '請選擇傳送時間。',
    'You have too many scheduled messages. Send or delete some first.': '你的排程訊息太多。請先傳送或刪除一些。',
    'You can’t send messages in that room.': '你無法在這個聊天中傳送訊息。',
    'The message it replies to was deleted.': '它回覆的訊息已被刪除。',
    'This project is still being imported. Try again when it’s done.': '這個專案仍在匯入中。完成後請再試一次。',
    'Some rows could not be read.': '部分資料列無法讀取。',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': '一次匯入的內容太多。請分批匯入。',
    'This text is too complex to read. Simplify it and try again.': '這段文字太複雜，無法讀取。請簡化後再試一次。',
    'Too much is being read right now. Try again in a moment.': '目前讀取的內容太多。請稍後再試。',
    'Too many requests. Try again tomorrow.': '請求過多。請明天再試。',
    'Too many attempts. Try again in a few minutes.': '嘗試次數過多。請幾分鐘後再試。',
    'Too many attempts. Try again in a minute.': '嘗試次數過多。請一分鐘後再試。',
    'Too many requests. Try again in a minute.': '請求過多。請一分鐘後再試。',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': '正在讀取的連結太多。請稍後再試。',
    'Couldn’t create that workspace. Try again.': '無法建立這個工作區，請再試一次。',
    'Enter the code from your authenticator app.': '請輸入驗證器應用程式中的驗證碼。',
    'That code didn’t match. Try again.': '驗證碼不正確，請再試一次。',
    'Confirm your email first. Check your inbox for the link.': '請先確認你的電子郵件。請在收件匣中尋找確認連結。',
    'They haven’t confirmed their email yet.': '對方尚未確認電子郵件。',
    'That email address already has an account.': '這個電子郵件地址已有帳號。',
    'This link has already been used or has expired.': '這個連結已被使用或已過期。',
    'This invitation is no longer valid.': '這個邀請已失效。',
    'This link is no longer valid.': '這個連結已失效。',
    'This invitation is for a different email address.': '這個邀請是寄給另一個電子郵件地址的。',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': '請透過邀請郵件中的連結接受這個邀請。',
    'That email already has an account. Use its password to join.': '這個電子郵件已有帳號。請使用它的密碼加入。',
    'Your password needs at least 12 characters.': '密碼至少需要 12 個字元。',
    'Connected tools can’t join workspaces.': '已連結的工具無法加入工作區。',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': '請輸入你的姓名。',
    'Connected tools can’t change your password.': '已連結的工具無法變更你的密碼。',
    'Fill in both passwords.': '請填寫兩個密碼。',
    'Use at least 12 characters.': '請至少使用 12 個字元。',
    'Your account doesn’t have a password yet.': '你的帳號還沒有密碼。',
    'That didn’t match. Try again.': '不相符，請再試一次。',
    'Connected tools can’t change your email address.': '已連結的工具無法變更你的電子郵件地址。',
    'Only the owner, or somebody the owner allows, can connect an agent.': '只有擁有者或擁有者允許的人才能連結代理程式。',
    'No workspace at that address.': '這個網址沒有工作區。',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': '只能回答有選項的問題。',
    'No such choice.': '沒有這個選項。',
    'Someone already answered this question.': '已經有人回答了這個問題。',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      '這個代理程式只接受指派工作給它的人所寫的回答。請選擇它提供的其中一個回答。',
    'An approval is answered with a choice.': '核准請求需要選擇一個選項來回答。',
    'A board keeps no templates.': '看板不儲存範本。',
    'Only an agent asks a question with choices.': '只有代理程式可以提出有選項的問題。',
    'No one who can see this task can be asked.': '能看到這個任務的人當中沒有可以詢問的人。',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      '需要提供 what（1–200 個字元）、kind（例如 github.merge）和 ref。',
    'Only an agent asks for approval.': '只有代理程式可以請求核准。',
    'No one who may approve this can see this task.': '有權核准這件事的人都看不到這個任務。',
    'Only the agent that asked closes its question.': '只有提問的代理程式才能關閉它的問題。',
    'This question is closed already.': '這個問題已關閉。',
    'An approval keeps the words it was asked with.': '核准請求會保留提出時的文字。',
    'This question was closed without an answer.': '這個問題未獲回答就已關閉。',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': '請說明你正在做什麼，或傳入 null 停止顯示。',
    'A thread needs its conversation_id.': '討論串需要它的 conversation_id。',
    'Its owner’s account is gone, so there is nobody to give it back to.': '它的擁有者的帳號已不存在，無法歸還給任何人。',
    'The workspace wasn’t deleted. Try again.': '工作區未被刪除，請再試一次。',
    'It isn’t deleted, or its thirty days are over.': '它沒有被刪除，或 30 天期限已過。',
    'Only the owner can delete the workspace.': '只有擁有者可以刪除工作區。',
    'Type the workspace’s name as it’s written.': '請照原樣輸入工作區名稱。',
    'An agent’s webhook needs a public https URL.': '代理程式的 webhook 需要一個公開的 https 網址。',
    'An agent can only join projects the person who connected it is on.': '代理程式只能加入連結它的人所在的專案。',
    'Choose projects you are on.': '請選擇你所在的專案。',
    'They’re no longer in this workspace.': '對方已不在這個工作區中。',
    'You are no longer in this workspace.': '你已不在這個工作區中。',
    'Connected tools can’t change how you sign in.': '已連結的工具無法變更你的登入方式。',
    'This sign-in method isn’t set up.': '這個登入方式尚未設定。',
    'Only the Compound app can do this.': '只有 Compound 應用程式可以執行這項操作。',
    'Start again.': '請重新開始。',
    'This took too long. Try again.': '耗時過長，請再試一次。',
    'That account already signs in to another Compound account.': '這個帳號已用於登入另一個 Compound 帳號。',
    'This is how you sign in. Set a password before removing it.': '這是你的登入方式。移除前請先設定密碼。',
    'Enter a valid email address.': '請輸入有效的電子郵件地址。',
    'That’s already your email address.': '這已經是你的電子郵件地址。',
    'Too many links sent this hour. Try again later.': '這一小時內傳送的連結太多。請稍後再試。',
    'There’s no pending email change.': '沒有待處理的電子郵件變更。',
    'Your password is what’s asked for.': '這裡需要的是你的密碼。',
    'There is no second factor to turn off.': '沒有可關閉的雙重驗證。',
    'Too many codes sent this hour. Try again later.': '這一小時內傳送的驗證碼太多。請稍後再試。',
    'Two-factor authentication is already on.': '雙重驗證已開啟。',
    'Enter your password.': '請輸入你的密碼。',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      '請在瀏覽器的「帳號」中設定雙重驗證，或更新應用程式。',
    'Enter the code we emailed you.': '請輸入我們以電子郵件寄給你的驗證碼。',
    'Turn off two-factor authentication first. You’ll need your password.': '請先關閉雙重驗證。你需要輸入密碼。',
    'Choose a valid time zone.': '請選擇有效的時區。',
    'You’ve just downloaded your data. Try again in an hour.': '你剛剛下載過你的資料。請一小時後再試。',
    'You’re the last owner of this server. Add another owner first.': '你是這部伺服器的最後一位擁有者。請先新增另一位擁有者。',
    'Sign-up is closed on this server. Ask someone here for an invitation.': '這部伺服器已關閉註冊。請向這裡的人索取邀請。',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      '刪除這個工作區後，這部伺服器將沒有能登入的擁有者。請先在伺服器設定中新增另一位擁有者。',
    'That account hasn’t confirmed its email yet.': '這個帳號尚未確認電子郵件。',
    'No account has that email.': '沒有使用這個電子郵件的帳號。',
    'The server needs at least one owner.': '伺服器至少需要一位擁有者。',
    'Your account has no email.': '你的帳號沒有電子郵件。',
    'Hand over the workspaces you own first.': '請先轉移你擁有的工作區。',
    /* Leaving. */
    'You’re not in any workspace.': '你不在任何工作區中。',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      '你還不在任何工作區中。請在網頁上登入，建立工作區或接受邀請。',
    'You can’t leave a direct message, but you can hide it.': '你無法離開私訊，但可以隱藏它。',
    'You’re the only one in this channel. Delete it instead.': '這個頻道只有你一個人。請改為刪除它。',
    'You own this workspace. Hand it over to someone else before you leave.': '你是這個工作區的擁有者。離開前請先將它轉移給其他人。',
    'This workspace isn’t waiting for an answer.': '這個工作區沒有在等待回覆。',
    'Say join or leave.': '請提供 join 或 leave。',
    'You own this workspace, so you can’t leave it. Join it to hand it over.': '你是這個工作區的擁有者，因此無法離開。請加入後將它轉移。',
    'Connected tools can’t turn on notifications.': '已連結的工具無法開啟通知。',
    'Connected tools can’t send notifications.': '已連結的工具無法傳送通知。',
    'Connected tools can’t turn off notifications.': '已連結的工具無法關閉通知。',
    'Connected tools can add people to a channel but not take anyone out.': '已連結的工具可以將人加入頻道，但不能移除任何人。',
    'Sign in again to turn on notifications on this device.': '請重新登入以在這部裝置上開啟通知。',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': '今天新建立的工作區太多。請明天再試。',
    'That address was just taken. Try another one.': '這個網址剛被使用。請換一個。',
    'That can’t be used as an address.': '它不能當作網址使用。',
    'A workspace has one owner. Hand it over in the workspace’s settings.': '一個工作區只有一位擁有者。請在工作區設定中轉移。',
    'You can’t change your own role or permissions.': '你無法變更自己的角色或權限。',
    'You can’t remove yourself.': '你無法移除自己。',
    'Connected tools can’t invite people.': '已連結的工具無法邀請成員。',
    'You don’t have permission to invite people.': '你沒有邀請成員的權限。',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      '一個工作區只有一位擁有者。請先邀請對方成為成員，再在工作區設定中將工作區轉移給對方。',
    'Choose at least one project for these permissions.': '請為這些權限至少選擇一個專案。',
    'You can only give these permissions on projects you manage.': '你只能在你管理的專案中授予這些權限。',
    'Only the owner can hand the workspace over.': '只有擁有者可以轉移工作區。',
    'Choose who to hand it to.': '請選擇要轉移給誰。',
    'You’re the owner already.': '你已經是擁有者。',
    'They aren’t in this workspace any more.': '對方已不在這個工作區中。',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': '只有你本人登入後才能在這裡連結代理程式。',
    'You don’t have permission to connect agents.': '你沒有連結代理程式的權限。',
    'This connection link isn’t valid.': '這個連結網址無效。',
    'You don’t manage this agent.': '這個代理程式不是由你管理。',
    'Connected tools can’t manage tokens.': '已連結的工具無法管理權杖。',
    'You don’t have permission to manage tokens.': '你沒有管理權杖的權限。',
    'Tokens for specific projects aren’t available yet.': '目前尚不支援限定特定專案的權杖。',
    'Connected tools can’t revoke tokens.': '已連結的工具無法撤銷權杖。',
    'Webhooks need a public https URL.': 'Webhook 需要一個公開的 https 網址。',
    'Give the webhook a name.': '請為 webhook 命名。',
    'A room can have 20 webhooks.': '一個聊天最多可以有 20 個 webhook。',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': '請選擇傳送資料給它的工具和一個清單。',
    'Only a project’s channel can have a webhook that creates tasks.': '只有專案的頻道才能有建立任務的 webhook。',
    'Use a signing secret of 16 characters or more.': '請使用至少 16 個字元的簽署密鑰。',
    'Choose a list of this project that doesn’t finish tasks.': '請選擇這個專案中不會完成任務的清單。',
    'This webhook doesn’t take a signing secret.': '這個 webhook 不使用簽署密鑰。',
    'Paste the secret the tool shows you.': '請貼上該工具顯示給你的密鑰。',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': '這個游標無效。',
    'You can’t change your own permissions.': '你無法變更自己的權限。',
    'Owners already have every permission.': '擁有者已具備所有權限。',
    'A subtask can’t have subtasks.': '子任務不能再有子任務。',
    'A task with subtasks can’t be a subtask.': '有子任務的任務不能成為子任務。',
    'A subtask repeats with its task.': '子任務會隨上層任務重複。',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.': '要設定時間，任務需要按固定日期重複，而不是從完成時起算。',
    'This task doesn’t run at a time.': '這個任務沒有設定定時執行。',
    'No agent is on this task.': '這個任務上沒有代理程式。',
    'A trial run can’t be paused. Stop it instead.': '試執行無法暫停。請改為停止它。',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      '這裡目前沒有代理程式能試執行。可能已有代理程式在處理這個任務，或它的 runner 不支援試執行。',
    'An agent can run at most 20 tasks at a time.': '一個代理程式最多可以有 20 個定時執行的任務。',
    'A workspace can have at most 200 tasks that run at a time.': '一個工作區最多可以有 200 個定時執行的任務。',
    'It ran less than 15 minutes ago. Try again in a few minutes.': '它在不到 15 分鐘前才執行過。請幾分鐘後再試。',
    'That label belongs to another project.': '這個標籤屬於另一個專案。',
    'Slack isn’t set up on this server.': '這部伺服器尚未設定 Slack。',
    'That link has run out. Connect Slack again.': '這個連結已過期。請重新連結 Slack。',
    'Slack didn’t confirm it. Try again.': 'Slack 未確認，請再試一次。',
    'That Slack workspace is connected to another Compound workspace.': '這個 Slack 工作區已連結到另一個 Compound 工作區。',
    'Slack didn’t answer. Try again in a moment.': 'Slack 沒有回應。請稍後再試。',
    'Connect Slack in the workspace’s settings first.': '請先在工作區設定中連結 Slack。',
    'Slack stopped accepting Compound. The owner connects it again in Settings.': 'Slack 已不再接受 Compound。擁有者需要在設定中重新連結。',
    'Compound can’t post in that channel. In a private channel, add the app first.':
      'Compound 無法在這個頻道中發布。如果是私人頻道，請先加入這個應用程式。',
    'GitHub isn’t set up on this server.': '這部伺服器尚未設定 GitHub。',
    'That link has run out. Connect GitHub again.': '這個連結已過期。請重新連結 GitHub。',
    'That installation isn’t one this workspace started.': '這個安裝不是從這個工作區開始的。',
    'That GitHub account is connected to another workspace.': '這個 GitHub 帳號已連結到另一個工作區。',
    'Connect GitHub in the workspace’s settings first.': '請先在工作區設定中連結 GitHub。',
    'The Compound app can’t see that repository.': 'Compound 應用程式無法存取這個存放庫。',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      '請輸入存放庫的完整名稱以確認：它是公開的，同步到其中的所有內容也會公開。',
    'GitHub didn’t confirm it. Try again.': 'GitHub 未確認，請再試一次。',
    'That GitHub account is linked to somebody else.': '這個 GitHub 帳號已連結到其他人。',
    'Connect your own GitHub in Account settings first, so Compound can see this installation is yours.':
      '請先在帳號設定中連結你自己的 GitHub，讓 Compound 確認這個安裝屬於你。',
    'Connect your own GitHub with access to that repository to link it.': '請連結你自己有權存取這個存放庫的 GitHub，才能連結它。',
    'Waiting for GitHub. Try again in a moment.': '正在等待 GitHub。請稍後再試。',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': '只有你本人登入後才能在這裡合併。',
    'Connect your GitHub to merge from Compound.': '請連結你的 GitHub，才能從 Compound 合併。',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      '請提供 merge: true、合併方式（squash、merge 或 rebase）和最新的 commit。',
    'This can’t be merged now.': '目前無法合併。',
    'New commits were pushed. Look again before merging.': '有新的 commit 被推送。合併前請重新檢視。',
    'This repository doesn’t allow that way of merging.': '這個存放庫不允許這種合併方式。',
    'Couldn’t reach GitHub. Try again.': '無法連線到 GitHub，請再試一次。',
    'GitHub refused the merge.': 'GitHub 拒絕了合併。',
    'GitHub didn’t merge it.': 'GitHub 未合併。',
    'Your GitHub can’t see this repository.': '你的 GitHub 無法存取這個存放庫。',
    'This isn’t the project’s repository.': '這不是這個專案的存放庫。',
    'Your GitHub can’t merge into this repository.': '你的 GitHub 無法合併到這個存放庫。',
    'GitHub doesn’t have this pull request.': 'GitHub 上沒有這個 pull request。',
    'This pull request isn’t into the project’s repository.': '這個 pull request 的目標不是這個專案的存放庫。',
    'This pull request is already merged.': '這個 pull request 已合併。',
    'This pull request is closed.': '這個 pull request 已關閉。',
    'This pull request is a draft.': '這個 pull request 是草稿。',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      '這個 pull request 來自 fork。如果確定要合併，請在 GitHub 上合併。',
    'This pull request has conflicts. Resolve them on GitHub first.': '這個 pull request 有衝突。請先在 GitHub 上解決。',
    'Checks failed on this pull request.': '這個 pull request 的檢查未通過。',
    'Checks are still running on this pull request.': '這個 pull request 的檢查仍在進行中。',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub 仍在檢查這個 pull request 是否有衝突。請稍後再試。',
    'This branch is behind its base. Update it on GitHub first.': '這個分支落後於基礎分支。請先在 GitHub 上更新。',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'GitHub 的分支保護規則目前還不允許合併。',
    'Only whoever installed the app on GitHub can connect it.': '只有在 GitHub 上安裝這個應用程式的人才能連結它。',
    'That repository is linked to another project.': '這個存放庫已連結到另一個專案。',
    'A sample project can’t be linked to a repository.': '範例專案不能連結存放庫。',
    'Somebody you chose isn’t on this project.': '你選擇的人當中有人不在這個專案中。',
    'A project needs at least one tool.': '專案至少需要一個工具。',
    'A link starts with http:// or https://.': '連結必須以 http:// 或 https:// 開頭。',
    'An agent can’t be on an event.': '代理程式不能參加活動。',
    'An all-day event has days, not times.': '全天活動只有日期，沒有時間。',
    'An all-day event needs its first day.': '全天活動需要設定第一天。',
    'An event is never done: it repeats from its first day.': '活動不會完成：它從第一天開始重複。',
    'An event lasts a year at most.': '活動最長持續一年。',
    'Choose dates within 25 years of today.': '請選擇距今 25 年以內的日期。',
    'A repeating event has to end before it starts again.': '重複的活動必須在下一次開始前結束。',
    'An event needs its start and its end.': '活動需要開始時間和結束時間。',
    'An event with times has no days of its own.': '有時間的活動不另外設定日期。',
    'Not a reminder this event can have.': '這個活動不能設定這種提醒。',
    'Not a time zone.': '這不是有效的時區。',
    'This event can’t be saved as it is.': '這個活動以目前的內容無法儲存。',
    'The end is before the start.': '結束時間早於開始時間。',
    'That sprint belongs to another project.': '這個衝刺屬於另一個專案。',
    'A task can’t wait on itself.': '任務不能等待它自己。',
    'That would make a loop: it already waits on this task.': '這會形成循環：它已經在等待這個任務。',
    'A task can wait on fifty things at most.': '一個任務最多可以等待 50 項。',
    'That project is archived.': '這個專案已封存。',
    'That list belongs to another project.': '這個清單屬於另一個專案。',
    'A subtask is copied with its task.': '子任務會隨上層任務一起複製。',
    'Couldn’t move the task there. Try again.': '無法將任務移到那裡，請再試一次。',
    'Couldn’t put the task there. Try again.': '無法將任務放到那裡，請再試一次。',
    'The end date can’t be before the start date.': '結束日期不能早於開始日期。',
    'Choose another list to move the tasks to.': '請選擇另一個清單來移入這些任務。',
    'Choose where to move this list’s tasks.': '請選擇這個清單中的任務要移到哪裡。',
    'Import isn’t available yet.': '目前尚不支援匯入。',
    'Unknown source': '未知的來源。',
    'Couldn’t read that export. Check the file and try again.': '無法讀取這個匯出檔案。請檢查檔案後再試一次。',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': '你無法刪除私訊，但可以離開。',
    'You can only import into an empty chat.': '只能匯入到空的聊天中。',
    'Only files from Slack can be imported.': '只能匯入來自 Slack 的檔案。',
    'Couldn’t get that file from Slack.': '無法從 Slack 取得這個檔案。',
    'That id is taken': '這個 ID 已被使用。',
    'One emoji': '只能是一個表情符號。',
    'Only messages in a project can become tasks or posts.': '只有專案中的訊息才能轉為任務或公告。',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': '上傳的圖片太多。請稍後再試。',
    /* An agent renamed. */
    'Give it a name.': '請為它命名。',
    /* A webhook's events and its test. */
    'Choose events from the list.': '請從清單中選擇事件。',
    'Turn the webhook on to send a test.': '請先開啟 webhook 再傳送測試。',
    'Too many tests. Try again later.': '測試次數過多。請稍後再試。',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      '一個工作區最多可以有 20 個 webhook。請先刪除一個不再使用的。',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.': 'Authorization 標頭必須是一行純文字，最多 1 KB。',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      '例行工作的網址是 https://api.anthropic.com/v1/claude_code/routines/…/fire。',
    'A Claude Code routine needs its token.': 'Claude Code 例行工作需要它的權杖。',
    'This agent has no webhook.': '這個代理程式沒有 webhook。',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': '只有連結才有可變更的網址。',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': '今天傳送的邀請太多。請明天再試。',
    'Couldn’t send the invitation. Try again.': '無法傳送邀請，請再試一次。',
    'This invitation’s email address isn’t valid. Revoke it and invite again.': '這個邀請的電子郵件地址無效。請撤銷後重新邀請。',
    'You can only invite people onto projects you are on.': '你只能邀請他人加入你所在的專案。',
    'Use a PNG, JPEG, GIF or WebP image.': '請使用 PNG、JPEG、GIF 或 WebP 圖片。',
    'Pick one of the faces.': '請選擇其中一個頭像。',
    'Images can be up to 2 MB.': '圖片最大為 2 MB。',
    'Only this server’s owners can create workspaces.': '只有這部伺服器的擁有者可以建立工作區。',
    'Choose at least one person on this project.': '請至少選擇一位這個專案中的成員。',
    'This is too long to send. Make it shorter or split it up.': '內容太長，無法傳送。請縮短或分成幾段。',
    'This is too long to save. Make it shorter or move part of it into a document.': '內容太長，無法儲存。請縮短，或將部分內容移到文件中。',
    'This workspace is full.': '這個工作區已滿。',
    'Something changed in the meantime. Nothing was deleted. Try again.': '這段期間有內容發生了變更。沒有刪除任何內容。請再試一次。',
    'This workspace is out of storage.': '這個工作區的儲存空間已用完。',
    'No file': '沒有檔案。',
    'The display version can be up to 2 MB.': '顯示版本最大為 2 MB。',
    'Use a JPEG or WebP image.': '請使用 JPEG 或 WebP 圖片。',
    'Only images can have a display version.': '只有圖片可以有顯示版本。',
    'Give 1 to 100 file ids, separated by commas.': '請提供 1 到 100 個檔案 ID，以逗號分隔。',
    'This is a document, not an uploaded file. Read it with read_doc.': '這是文件，不是上傳的檔案。請用 read_doc 讀取。',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      '請提供一個專案或一個聊天，以及 1 到 50 個任務編號（例如 ACM-41），以逗號分隔。',
    'Only a written document can be shared to the web.': '只有撰寫的文件才能發布到網路。',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': '草稿不能排程發布。',
    'Publish it before anyone can reply.': '發布後其他人才能回覆。',
    /* Seen by. */
    'Only a written document says who saw it.': '只有撰寫的文件才會顯示誰看過。',
    'A draft isn’t seen by anyone yet.': '草稿還沒有其他人看到。',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      '請先向專案中的所有人發布這份文件，再將它發布到網路。',
    'Only a written document can be kept to some people.': '只有撰寫的文件才能僅限部分人查看。',
    'Choose people who are on this project.': '請選擇這個專案中的成員。',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': '只有撰寫的文件才能限制編輯者。',
    'Choose people who can see this document.': '請選擇能看到這份文件的人。',
    // A list an agent takes.
    'Choose an agent on this project.': '請選擇這個專案中的代理程式。',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': '請選擇誰可以指派工作給它。',
    /* An agent's settings. */
    'Choose up to 100 people.': '最多選擇 100 人。',
    'Choose a CLI from the list.': '請從清單中選擇 CLI。',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      '模型 ID 只能包含字母、數字、點、連字號、冒號、斜線和底線。',
    'Choose how hard it thinks.': '請選擇它的思考強度。',
    'Choose from 1 to 8 at once.': '請選擇同時處理 1 到 8 個。',
    'Keep the description under 255 characters.': '說明需少於 255 個字元。',
    'Keep the instructions under 4,000 characters.': '指示需少於 4,000 個字元。',
    'This agent is running as many tasks as it takes at once. Try again in a moment.': '這個代理程式同時處理的任務已達上限。請稍後再試。',
    'A list that finishes tasks can’t have an agent.': '會完成任務的清單不能指定代理程式。',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      '這個連結屬於另一個帳號。請登入要求變更的帳號，然後確認。',
    'Open this link in a browser and confirm the change there.': '請在瀏覽器中開啟這個連結並確認變更。',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      '請在已登入要求變更之帳號的瀏覽器中開啟這個連結並確認。',
    'Open this link in a browser and approve the change there.': '請在瀏覽器中開啟這個連結並核准變更。',
    'Open the link from the email and press Confirm.': '請開啟電子郵件中的連結並按下「確認」。',
    'a list is taken only by an agent of its workspace': '只有這個工作區的代理程式才能接手清單。',
    'Only a written document holds pictures and files.': '只有撰寫的文件才能包含圖片和檔案。',
    'Only a written document can be a template.': '只有撰寫的文件才能當作範本。',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': '只有撰寫的文件才能當作給代理程式的指示。',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      '請先向專案中的所有人發布這份文件。代理程式只會讀取整個專案都能看到的內容。',
    'Not yours to say what agents read here.': '你無權決定代理程式在這裡讀取什麼。',
    'A project can have up to 20 documents for agents.': '一個專案最多可以有 20 份供代理程式使用的文件。',
    'Only a written document has a colour and an icon.': '只有撰寫的文件才有顏色和圖示。',
    'A folder takes a colour, not an icon.': '資料夾只能設定顏色，不能設定圖示。',
    'Say which file is to go for good.': '請說明要永久刪除哪個檔案。',
    'No such template.': '沒有這個範本。',
    'This document isn’t shared.': '這份文件未共用。',
    /* A comment on words. */
    'Those words are no longer in the document.': '這段文字已不在文件中。',
    'Choose some words to comment on.': '請選擇要留言的文字。',
    'Only a comment on words in a document is resolved.': '只有針對文件中文字的留言才能解決。',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.': '這份文件在讀取後已變更。請重新讀取後再修改。',
    'This document is too large to add more. Remove something first.': '這份文件太大，無法再新增內容。請先移除一些內容。',
    /* Some words changed in place. */
    'Send a body or edits, not both.': '請傳送內文或編輯，不要同時傳送。',
    'Only a written document’s words can be edited.': '只能編輯撰寫的文件中的文字。',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      '這個 edit_id 在過去十分鐘內已用於其他編輯。請為這些編輯使用新的 edit_id。',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      '這個任務在你讀取後已變更。請重新讀取，並根據目前的內容撰寫說明。',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      '這則公告在你讀取後已變更。請重新讀取，並根據目前的內容撰寫內文。',
    'Send the whole set or what to add and take off, not both.': '請傳送完整的集合，或要新增和移除的項目，不要同時傳送。',
    'Read the document first and send its rev as base_rev.': '請先讀取文件，並將它的 rev 作為 base_rev 傳送。',
    'Couldn’t move it there. Try again.': '無法移到那裡，請再試一次。',
    'No preview for that link.': '這個連結沒有預覽。',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      '這個專案中的任務只能有一位負責人。如要新增更多，請在專案設定中開啟「允許一個任務有多位負責人」。',
    /* A client older than the server. */
    'Update the server': '請更新伺服器。',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': '這個清單屬於另一個專案。',
    'a sprint from another project': '這個衝刺屬於另一個專案。',
    'a task from another project': '這個任務屬於另一個專案。',
    'a folder from another project': '這個資料夾屬於另一個專案。',
    /* A tree that would not be one — migration 353. */
    'not a folder': '這不是資料夾。',
    'a deleted folder': '這個資料夾已被刪除。',
    'a folder inside itself': '資料夾不能放在自己裡面。',
    'folders nested too deep': '資料夾最多只能有四層。',
    'A folder can’t go inside itself or a folder in it.': '資料夾不能放在自己或自己的子資料夾裡面。',
    'Folders go four levels deep at most.': '資料夾最多只能有四層。',
    'That isn’t a folder.': '這不是資料夾。',
    /* A document downloaded. */
    'Ask for format=md or format=html.': '請使用 format=md 或 format=html。',
    'This is an uploaded file. Download it as it is.': '這是上傳的檔案。請直接下載。',
    'A link has nothing to download.': '連結沒有可下載的內容。',
    'A folder can’t be downloaded.': '資料夾無法下載。',
    'You’ve downloaded a lot just now. Try again in an hour.': '你剛剛下載了很多內容。請一小時後再試。',
    'Another download is still being made. Try again in a moment.': '另一個下載仍在準備中。請稍後再試。',
    'A folder holds files, not words.': '資料夾存放檔案，不存放文字。',
    'a message from another room': '這則訊息屬於另一個聊天。',
    'a comment on something else': '這則留言屬於其他內容。',
    'not said yet': '訊息的時間不能在未來。',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      '這個設定連結無效。請使用伺服器記錄或 setup.sh 中的連結。',
    'This server already has an owner. Sign in.': '這部伺服器已有擁有者。請登入。',
    'Fill in every field.': '請填寫所有欄位。',
    'Enter an email address to send it to.': '請輸入要寄送的電子郵件地址。',
    'Enter your name, your email and a password of at least 12 characters.': '請輸入你的姓名、電子郵件和至少 12 個字元的密碼。',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      '這部伺服器是為另一個電子郵件設定的。請使用 OWNER_EMAIL 中的電子郵件。',
    'That’s the development account. Use your own email.': '這是開發用帳號。請使用你自己的電子郵件。',
    'Write the sender as tuff@example.com or Compound <tuff@example.com>.': '寄件者請寫成 tuff@example.com 或 Compound <tuff@example.com>。',
    'That isn’t a Resend API key.': '這不是 Resend API 金鑰。',
    'Write the server as smtp.example.com, without smtp:// or a port.': '伺服器請寫成 smtp.example.com，不要加上 smtp:// 或連接埠。',
    'Use port 465, 587, 25 or 2525.': '請使用連接埠 465、587、25 或 2525。',
    'Without TLS, Compound only sends through a server on this machine or its own network, with no user or password.':
      '不使用 TLS 時，Compound 只會透過本機或其所在網路中的伺服器寄送，且不使用使用者名稱或密碼。',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      '電子郵件由伺服器的環境變數設定。請在那裡變更 SMTP_URL 或 RESEND_API_KEY。',
    'Enter the password. It’s asked again when the server or the user changes.': '請輸入密碼。伺服器或使用者變更時需要重新輸入。',
    'Enter the API key.': '請輸入 API 金鑰。',
    'Couldn’t find that server. Check its name.': '找不到這部伺服器。請檢查名稱。',
    'That server is on a private network. Compound sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      '這部伺服器位於私人網路中。除非伺服器上設定了 SMTP_ALLOW_PRIVATE=1，否則 Compound 只會寄送到公開的郵件伺服器。',
    'Not allowed.': '不允許這項操作。',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': '只有連結這個代理程式的人才能授予它完整存取權。',
    'This connection can only read. Whoever connected it can give it full access.': '這個連結為唯讀。連結它的人可以授予完整存取權。',
    'A session can’t start with “run:”. Those lines are written by the runner.': '工作階段不能以「run:」開頭。這類內容由 runner 寫入。',
    'One report can say at most 1,000,000,000 tokens and $10,000.': '一次回報最多可記錄 1,000,000,000 個 Token 和 $10,000。',
    'Give tokens, dollars or both, or null to take the budget off.': '請提供 Token 數、美元金額或兩者，或傳入 null 取消預算。',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': '只有代理程式可以透過自己的權杖保存記憶。',
    'Say what to remember.': '請說明要記住什麼。',
    'Only someone who can stop this agent here can restart it.': '只有在這裡能停止這個代理程式的人才能重新啟動它。',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [/^That file is too big\. Files can be up to (.+) MB\.$/, (m) => `這個檔案太大。檔案最大為 ${m[1]} MB。`],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `你最多可以同時擁有 ${m[1]} 個權杖。請撤銷一個不用的權杖再建立新的。`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `一個專案最多可以有 ${m[1]} 個清單。請移除一個不用的清單再新增。`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `一個專案最多可以有 ${m[1]} 個標籤。請移除一個不用的標籤再新增。`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `已連結的工具每小時最多可以複製 ${m[1]} 個專案。請稍後再試。`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`).
       The number stays as the English writes it: Chinese groups thousands with commas too. */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) => `你的記憶已滿：最多容納 ${m[1]} 個字元。請用 update_doc 將它改寫得更短，保留仍然重要的內容，然後再次 remember。`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `每行需少於 ${m[1]} 個字元。`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `無法連線到 ${m[1]}。請稍後再試。`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [/^This agent takes work only from (.+) and (\d+) others?\.$/, (m) => `這個代理程式只接受 ${m[1]} 和另外 ${m[2]} 人指派的工作。`],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `這個代理程式只接受 ${m[1]} 指派的工作。`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old 是空的：請提供要取代的文字。`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old 和 new 各最多 ${m[2]} 個字元。如需更多，請寫入完整內文。`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) => `${edit(m)}${m[2]} 跨越了多個段落、標題、清單項目或儲存格。請一次變更一個區塊：每個區塊一處編輯，或寫入完整內文。`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}內文中沒有 ${m[2]}。old 會與讀取到的文字完全比對——包括空格和大小寫，不含 Markdown（沒有 **、反引號、# 或連結網址）。請重新讀取並複製文字。`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) => `${edit(m)}${m[2]} 在內文中出現了 ${m[3]} 次。請提供它周圍更多的文字，讓它只比對到一次，或傳入 all: true 取代所有出現的地方。`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}這會取代 ${m[2]} 處；一次呼叫最多取代 ${m[3]} 處。`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => '內文會變得太大，無法儲存。請減少變更的地方或文字。',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => '其中兩處切到了同一個提及或任務。請為每一處提供周圍的文字，讓它們分別比對到。',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `一次最多 ${m[1]} 處編輯。`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [/^(.*) The document changed since it was read: read it again\.$/s, (m, again) => `${again(m[1]!)}文件在讀取後已變更：請重新讀取。`],
  ],
}
