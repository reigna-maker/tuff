import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `편집 ${m[1]}: ` : '')

/* A number as Korean writes it: thousands grouped with commas, as the English already is. */
const number = (written: string) => written

/**
 * The Korean for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the Spanish, in the same order. A name put into
 * a line is followed by a word of our own (님, 부분) rather than a particle
 * that would change with it.
 */
export const ERRORS_KO: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': '보드를 공유하려면 먼저 프로젝트 보관을 해제하세요.',
    'Turn on Tasks before sharing the board.': '보드를 공유하려면 먼저 작업을 켜세요.',
    'Use a password of 8 to 200 characters.': '비밀번호는 8~200자로 입력하세요.',
    'Share the board to the web first.': '먼저 보드를 웹에 공유하세요.',
    'This board isn’t shared.': '공유되지 않은 보드예요.',
    'Enter the password to see this board.': '이 보드를 보려면 비밀번호를 입력하세요.',
    'Too many tries. Try again later.': '시도 횟수가 너무 많아요. 나중에 다시 시도하세요.',
    'Wrong password.': '비밀번호가 틀렸어요.',
    /* A whole workspace moved. */
    'An export is already being made.': '이미 내보내기를 만들고 있어요.',
    'Choose the .zip Tuff made.': 'Tuff에서 만든 .zip 파일을 선택하세요.',
    'Couldn’t read that file. Choose the .zip Tuff made.': '파일을 읽을 수 없어요. Tuff에서 만든 .zip 파일을 선택하세요.',
    'Only the owner can export the workspace.': '워크스페이스는 소유자만 내보낼 수 있어요.',
    'Part of the archive is missing.': '아카이브의 일부가 없어요.',
    'That archive is too large to import here.': '아카이브가 너무 커서 여기로 가져올 수 없어요.',
    'That isn’t a Tuff archive.': 'Tuff 아카이브가 아니에요.',
    'The file is still being read. Try again in a moment.': '파일을 아직 읽고 있어요. 잠시 후 다시 시도하세요.',
    'There’s nothing in that archive to import.': '이 아카이브에는 가져올 항목이 없어요.',
    'These people were already invited.': '이 사람들은 이미 초대했어요.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      '이 아카이브는 더 최신 버전의 Tuff에서 만들어졌어요. 이 서버를 업데이트한 후 다시 시도하세요.',
    'You can export three times a day. Try again tomorrow.': '하루에 세 번까지 내보낼 수 있어요. 내일 다시 시도하세요.',
    /* Mark all as read. */
    'One to five hundred room ids': '대화 ID를 1~500개 입력하세요.',
    'A schedule’s time is set by a person, in Tuff.': '예약 시간은 사람이 Tuff에서 정해요.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      '여기서는 비밀번호를 사용하지 않아요. 이메일로 받은 코드로 로그인하세요.',
    'Open Tuff at usetuff.com to change this.': '이 항목을 바꾸려면 usetuff.com에서 Tuff를 여세요.',
    /* A project's feedback page. */
    'This page doesn’t exist.': '이 페이지는 없어요.',
    'This page is paused. Try again later.': '이 페이지는 일시 중지되었어요. 나중에 다시 시도해 주세요.',
    'Send your request from the page.': '페이지에서 요청을 보내세요.',
    'This page has had a lot of requests today. Try again tomorrow.': '오늘 이 페이지에 요청이 너무 많았어요. 내일 다시 시도해 주세요.',
    'Couldn’t check that you’re a person. Try again.': '사람인지 확인하지 못했어요. 다시 시도해 주세요.',
    'Enter your email address.': '이메일 주소를 입력하세요.',
    'Too many requests. Try again later.': '요청이 너무 많아요. 나중에 다시 시도해 주세요.',
    'Add a title for your request.': '요청에 제목을 추가하세요.',
    'Enter your email address to send this.': '보내려면 이메일 주소를 입력하세요.',
    'This link has expired or was already used.': '만료되었거나 이미 사용된 링크예요.',
    'Couldn’t send your request. Try again.': '요청을 보내지 못했어요. 다시 시도해 주세요.',
    'That address is taken.': '이미 사용 중인 주소예요.',
    'A page’s name and intro can’t contain web or email addresses.': '페이지 이름과 소개에는 웹 주소나 이메일 주소를 넣을 수 없어요.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      '이 페이지의 이전 주소는 30일 동안 계속 여기로 연결돼요. 그 후에 다시 바꿀 수 있어요.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': '영문 소문자, 숫자, 하이픈으로 3~40자를 입력하세요.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': '인증 앱의 코드를 입력하세요.',
    'That didn’t send. Write to hello@usetuff.com.': '보내지 못했어요. hello@usetuff.com으로 연락해 주세요.',
    'Connected tools can’t import.': '연결된 도구는 가져오기를 할 수 없어요.',
    'That doesn’t look like a Linear API key.': 'Linear API 키가 아닌 것 같아요.',
    'Linear didn’t accept that key.': 'Linear에서 이 키를 받아들이지 않았어요.',
    'Linear asked us to wait. Try again in a minute.': 'Linear에서 잠시 기다려 달라고 했어요. 1분 후에 다시 시도해 주세요.',
    'Couldn’t reach Linear. Try again.': 'Linear에 연결하지 못했어요. 다시 시도해 주세요.',
    /* An agent's run. */
    'This run is not running.': '이 실행은 진행 중이 아니에요.',
    'This run has finished.': '이 실행은 끝났어요.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.': '러너를 통해 작업을 하고 있는 실행만 일시 중지할 수 있어요.',
    'This run is not paused.': '이 실행은 일시 중지된 상태가 아니에요.',
    'This agent can’t work on this task now.': '이 에이전트는 지금 이 작업을 할 수 없어요.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      '이 에이전트에 대기 중인 작업이 너무 많아요. 나중에 다시 시도해 주세요. 일시 중지 상태는 유지돼요.',
    'The agent is paused on this task. Press Continue to let it go on.':
      '에이전트가 이 작업에서 일시 중지되었어요. 계속하게 하려면 계속을 누르세요.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      '이 에이전트의 러너가 이미 작업을 기다리고 있어요. 잠시 후 다시 시도해 주세요.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'task_id 또는 conversation_id를 지정하세요.',
    'This agent is reached by a runner: stop its run instead.': '이 에이전트는 러너로 연결돼요. 대신 실행을 중지하세요.',
    'Enter your Jira site, like acme.atlassian.net.': 'acme.atlassian.net처럼 Jira 사이트를 입력하세요.',
    'Enter the email and API token you use for Jira.': 'Jira에서 사용하는 이메일과 API 토큰을 입력하세요.',
    'Jira didn’t accept that email and token.': 'Jira에서 이 이메일과 토큰을 받아들이지 않았어요.',
    'Jira couldn’t find that.': 'Jira에서 찾지 못했어요.',
    'Jira asked us to wait. Try again in a minute.': 'Jira에서 잠시 기다려 달라고 했어요. 1분 후에 다시 시도해 주세요.',
    'Couldn’t reach Jira. Try again.': 'Jira에 연결하지 못했어요. 다시 시도해 주세요.',
    'That doesn’t look like an Asana token.': 'Asana 토큰이 아닌 것 같아요.',
    'Asana didn’t accept that token.': 'Asana에서 이 토큰을 받아들이지 않았어요.',
    'Asana couldn’t find that.': 'Asana에서 찾지 못했어요.',
    'Asana asked us to wait. Try again in a minute.': 'Asana에서 잠시 기다려 달라고 했어요. 1분 후에 다시 시도해 주세요.',
    'Couldn’t reach Asana. Try again.': 'Asana에 연결하지 못했어요. 다시 시도해 주세요.',
    'That doesn’t look like a Plane API key.': 'Plane API 키가 아닌 것 같아요.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.': 'app.plane.so/your-workspace처럼 Plane 워크스페이스를 입력하세요.',
    'Plane didn’t accept that key.': 'Plane에서 이 키를 받아들이지 않았어요.',
    'Plane couldn’t find that workspace.': 'Plane에서 이 워크스페이스를 찾지 못했어요.',
    'Plane asked us to wait. Try again in a minute.': 'Plane에서 잠시 기다려 달라고 했어요. 1분 후에 다시 시도해 주세요.',
    'Couldn’t reach Plane. Try again.': 'Plane에 연결하지 못했어요. 다시 시도해 주세요.',
    'That doesn’t look like a ClickUp API token.': 'ClickUp API 토큰이 아닌 것 같아요.',
    'ClickUp didn’t accept that token.': 'ClickUp에서 이 토큰을 받아들이지 않았어요.',
    'ClickUp couldn’t find those lists.': 'ClickUp에서 이 목록을 찾지 못했어요.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp에서 잠시 기다려 달라고 했어요. 1분 후에 다시 시도해 주세요.',
    'Couldn’t reach ClickUp. Try again.': 'ClickUp에 연결하지 못했어요. 다시 시도해 주세요.',
    'Choose between one and fifty lists.': '목록을 1~50개 선택하세요.',
    'Choose at least one project.': '프로젝트를 하나 이상 선택하세요.',
    'Choose at least one team.': '팀을 하나 이상 선택하세요.',
    'An import is already running.': '이미 가져오기가 진행 중이에요.',
    /* What every import shares. */
    'Choose people who are in this workspace.': '이 워크스페이스에 있는 사람을 선택하세요.',
    'That isn’t the file this import started with.': '이 가져오기를 시작한 파일이 아니에요.',
    'Imports from a file are started from the web app.': '파일에서 가져오기는 웹 앱에서 시작해요.',
    'You don’t have permission to create projects.': '프로젝트를 만들 권한이 없어요.',
    'Only the workspace owner can import.': '워크스페이스 소유자만 가져올 수 있어요.',
    'Choose a time for the reminder.': '리마인더 시간을 선택하세요.',
    'That isn’t a valid time.': '올바른 시간이 아니에요.',
    'That time has passed.': '이미 지난 시간이에요.',
    'Only a muted room can come back on by itself.': '알림을 끈 대화만 저절로 다시 켜질 수 있어요.',
    'You have too many reminders set. Remove some first.': '설정한 리마인더가 너무 많아요. 먼저 몇 개를 삭제하세요.',
    /* Scheduled messages. */
    'Choose a time to send it.': '보낼 시간을 선택하세요.',
    'You have too many scheduled messages. Send or delete some first.': '예약된 메시지가 너무 많아요. 먼저 몇 개를 보내거나 삭제하세요.',
    'You can’t send messages in that room.': '이 대화에서는 메시지를 보낼 수 없어요.',
    'The message it replies to was deleted.': '답장하려는 메시지가 삭제되었어요.',
    'This project is still being imported. Try again when it’s done.': '이 프로젝트는 아직 가져오는 중이에요. 끝나면 다시 시도해 주세요.',
    'Some rows could not be read.': '일부 행을 읽지 못했어요.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': '한 번에 가져오기에는 너무 많아요. 나눠서 가져오세요.',
    'This text is too complex to read. Simplify it and try again.':
      '텍스트가 너무 복잡해서 읽을 수 없어요. 단순하게 바꾼 다음 다시 시도해 주세요.',
    'Too much is being read right now. Try again in a moment.': '지금 읽고 있는 내용이 너무 많아요. 잠시 후 다시 시도해 주세요.',
    'Too many requests. Try again tomorrow.': '요청이 너무 많아요. 내일 다시 시도해 주세요.',
    'Too many attempts. Try again in a few minutes.': '시도 횟수가 너무 많아요. 몇 분 후에 다시 시도해 주세요.',
    'Too many attempts. Try again in a minute.': '시도 횟수가 너무 많아요. 1분 후에 다시 시도해 주세요.',
    'Too many requests. Try again in a minute.': '요청이 너무 많아요. 1분 후에 다시 시도해 주세요.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': '읽고 있는 링크가 너무 많아요. 잠시 후 다시 시도해 주세요.',
    'Couldn’t create that workspace. Try again.': '워크스페이스를 만들지 못했어요. 다시 시도해 주세요.',
    'Enter the code from your authenticator app.': '인증 앱의 코드를 입력하세요.',
    'That code didn’t match. Try again.': '코드가 맞지 않아요. 다시 시도해 주세요.',
    'Confirm your email first. Check your inbox for the link.': '먼저 이메일을 확인하세요. 받은편지함에서 링크를 찾아보세요.',
    'They haven’t confirmed their email yet.': '이 사람은 아직 이메일을 확인하지 않았어요.',
    'That email address already has an account.': '이 이메일 주소로 된 계정이 이미 있어요.',
    'This link has already been used or has expired.': '이미 사용되었거나 만료된 링크예요.',
    'This invitation is no longer valid.': '더 이상 유효하지 않은 초대예요.',
    'This link is no longer valid.': '더 이상 유효하지 않은 링크예요.',
    'This invitation is for a different email address.': '다른 이메일 주소로 보낸 초대예요.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': '이메일에 있는 링크에서 초대를 수락하세요.',
    'That email already has an account. Use its password to join.': '이 이메일로 된 계정이 이미 있어요. 그 계정의 비밀번호로 참여하세요.',
    'Your password needs at least 12 characters.': '비밀번호는 12자 이상이어야 해요.',
    'Connected tools can’t join workspaces.': '연결된 도구는 워크스페이스에 참여할 수 없어요.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': '이름을 입력하세요.',
    'Connected tools can’t change your password.': '연결된 도구는 비밀번호를 바꿀 수 없어요.',
    'You can only manage your calendar link from Tuff itself, signed in.': '캘린더 링크는 Tuff에 직접 로그인해서만 관리할 수 있어요.',
    'Fill in both passwords.': '비밀번호를 두 칸 모두 입력하세요.',
    'Use at least 12 characters.': '12자 이상 입력하세요.',
    'Your account doesn’t have a password yet.': '계정에 아직 비밀번호가 없어요.',
    'That didn’t match. Try again.': '일치하지 않아요. 다시 시도해 주세요.',
    'Connected tools can’t change your email address.': '연결된 도구는 이메일 주소를 바꿀 수 없어요.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      '소유자 또는 소유자가 허용한 사람만 에이전트를 연결할 수 있어요.',
    'No workspace at that address.': '이 주소에는 워크스페이스가 없어요.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': '선택지가 있는 질문에만 답할 수 있어요.',
    'No such choice.': '없는 선택지예요.',
    'Someone already answered this question.': '누군가 이미 이 질문에 답했어요.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      '이 에이전트는 작업을 받는 사람에게서만 직접 쓴 답을 받아요. 제시된 답 중 하나를 선택하세요.',
    'An approval is answered with a choice.': '승인 요청에는 선택지로 답해요.',
    'A board keeps no templates.': '보드에는 템플릿을 저장하지 않아요.',
    'Only an agent asks a question with choices.': '선택지가 있는 질문은 에이전트만 할 수 있어요.',
    'No one who can see this task can be asked.': '이 작업을 볼 수 있는 사람 중 질문을 받을 수 있는 사람이 없어요.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.': 'what(1~200자), kind(github.merge 등), ref가 필요해요.',
    'Only an agent asks for approval.': '승인은 에이전트만 요청할 수 있어요.',
    'No one who may approve this can see this task.': '이 요청을 승인할 수 있는 사람 중 이 작업을 볼 수 있는 사람이 없어요.',
    'Only the agent that asked closes its question.': '질문은 그 질문을 한 에이전트만 닫을 수 있어요.',
    'This question is closed already.': '이미 닫힌 질문이에요.',
    'An approval keeps the words it was asked with.': '승인 요청은 처음 요청한 문구를 그대로 유지해요.',
    'This question was closed without an answer.': '이 질문은 답 없이 닫혔어요.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': '지금 하고 있는 일을 적거나, 표시를 멈추려면 null을 보내세요.',
    'A thread needs its conversation_id.': '스레드에는 conversation_id가 필요해요.',
    'Its owner’s account is gone, so there is nobody to give it back to.': '소유자의 계정이 없어져서 되돌려 줄 사람이 없어요.',
    'The workspace wasn’t deleted. Try again.': '워크스페이스가 삭제되지 않았어요. 다시 시도해 주세요.',
    'It isn’t deleted, or its thirty days are over.': '삭제되지 않았거나 30일이 지났어요.',
    'Only the owner can delete the workspace.': '소유자만 워크스페이스를 삭제할 수 있어요.',
    'Type the workspace’s name as it’s written.': '워크스페이스 이름을 표시된 그대로 입력하세요.',
    'An agent’s webhook needs a public https URL.': '에이전트의 웹훅에는 공개 https URL이 필요해요.',
    'An agent can only join projects the person who connected it is on.':
      '에이전트는 자신을 연결한 사람이 속한 프로젝트에만 참여할 수 있어요.',
    'Choose projects you are on.': '내가 속한 프로젝트를 선택하세요.',
    'They’re no longer in this workspace.': '이 사람은 더 이상 이 워크스페이스에 없어요.',
    'You are no longer in this workspace.': '더 이상 이 워크스페이스에 속해 있지 않아요.',
    'Connected tools can’t change how you sign in.': '연결된 도구는 로그인 방법을 바꿀 수 없어요.',
    'This sign-in method isn’t set up.': '이 로그인 방법은 설정되어 있지 않아요.',
    'Only the Tuff app can do this.': '이 작업은 Tuff 앱에서만 할 수 있어요.',
    'Start again.': '처음부터 다시 시작하세요.',
    'This took too long. Try again.': '시간이 너무 오래 걸렸어요. 다시 시도해 주세요.',
    'That account already signs in to another Tuff account.': '이 계정은 이미 다른 Tuff 계정의 로그인에 사용되고 있어요.',
    'This is how you sign in. Set a password before removing it.': '지금 사용하는 로그인 방법이에요. 제거하기 전에 비밀번호를 설정하세요.',
    'Enter a valid email address.': '올바른 이메일 주소를 입력하세요.',
    'That’s already your email address.': '이미 사용 중인 내 이메일 주소예요.',
    'Too many links sent this hour. Try again later.': '이번 시간에 보낸 링크가 너무 많아요. 나중에 다시 시도해 주세요.',
    'There’s no pending email change.': '대기 중인 이메일 변경이 없어요.',
    'Your password is what’s asked for.': '비밀번호를 입력해야 해요.',
    'There is no second factor to turn off.': '끌 2단계 인증이 없어요.',
    'Too many codes sent this hour. Try again later.': '이번 시간에 보낸 코드가 너무 많아요. 나중에 다시 시도해 주세요.',
    'Two-factor authentication is already on.': '2단계 인증이 이미 켜져 있어요.',
    'Enter your password.': '비밀번호를 입력하세요.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      '브라우저의 계정에서 2단계 인증을 설정하거나 앱을 업데이트하세요.',
    'Enter the code we emailed you.': '이메일로 받은 코드를 입력하세요.',
    'Turn off two-factor authentication first. You’ll need your password.': '먼저 2단계 인증을 끄세요. 비밀번호가 필요해요.',
    'Choose a valid time zone.': '올바른 시간대를 선택하세요.',
    'You’ve just downloaded your data. Try again in an hour.': '방금 데이터를 다운로드했어요. 1시간 후에 다시 시도해 주세요.',
    'You’re the last owner of this server. Add another owner first.': '이 서버의 마지막 소유자예요. 먼저 다른 소유자를 추가하세요.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      '이 서버는 가입을 받지 않아요. 이 서버를 사용하는 사람에게 초대를 요청하세요.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      '이 워크스페이스를 삭제하면 이 서버에 로그인할 수 있는 소유자가 없어져요. 먼저 서버 설정에서 다른 소유자를 추가하세요.',
    'That account hasn’t confirmed its email yet.': '이 계정은 아직 이메일을 확인하지 않았어요.',
    'No account has that email.': '이 이메일로 된 계정이 없어요.',
    'The server needs at least one owner.': '서버에는 소유자가 한 명 이상 있어야 해요.',
    'Your account has no email.': '계정에 이메일이 없어요.',
    'Hand over the workspaces you own first.': '먼저 내가 소유한 워크스페이스를 넘기세요.',
    /* Leaving. */
    'You’re not in any workspace.': '속한 워크스페이스가 없어요.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      '아직 속한 워크스페이스가 없어요. 웹에서 로그인해 워크스페이스를 만들거나 초대를 수락하세요.',
    'You can’t leave a direct message, but you can hide it.': '다이렉트 메시지는 나갈 수 없지만 숨길 수는 있어요.',
    'You’re the only one in this channel. Delete it instead.': '이 채널에는 나만 있어요. 대신 채널을 삭제하세요.',
    'You own this workspace. Hand it over to someone else before you leave.':
      '이 워크스페이스의 소유자예요. 나가기 전에 다른 사람에게 넘기세요.',
    'This workspace isn’t waiting for an answer.': '이 워크스페이스는 답을 기다리고 있지 않아요.',
    'Say join or leave.': 'join 또는 leave를 지정하세요.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      '이 워크스페이스의 소유자라서 나갈 수 없어요. 넘기려면 워크스페이스에 참여하세요.',
    'Connected tools can’t turn on notifications.': '연결된 도구는 알림을 켤 수 없어요.',
    'Connected tools can’t send notifications.': '연결된 도구는 알림을 보낼 수 없어요.',
    'Connected tools can’t turn off notifications.': '연결된 도구는 알림을 끌 수 없어요.',
    'Connected tools can add people to a channel but not take anyone out.':
      '연결된 도구는 채널에 사람을 추가할 수 있지만 내보낼 수는 없어요.',
    'Sign in again to turn on notifications on this device.': '이 기기에서 알림을 켜려면 다시 로그인하세요.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': '오늘 새 워크스페이스가 너무 많이 만들어졌어요. 내일 다시 시도해 주세요.',
    'That address was just taken. Try another one.': '방금 다른 사람이 이 주소를 사용했어요. 다른 주소를 입력하세요.',
    'That can’t be used as an address.': '주소로 사용할 수 없어요.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      '워크스페이스의 소유자는 한 명이에요. 워크스페이스 설정에서 넘기세요.',
    'You can’t change your own role or permissions.': '내 역할이나 권한은 직접 바꿀 수 없어요.',
    'You can’t remove yourself.': '나 자신은 제거할 수 없어요.',
    'Connected tools can’t invite people.': '연결된 도구는 사람을 초대할 수 없어요.',
    'You don’t have permission to invite people.': '사람을 초대할 권한이 없어요.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      '워크스페이스의 소유자는 한 명이에요. 이 사람을 멤버로 초대한 다음 워크스페이스 설정에서 넘기세요.',
    'Choose at least one project for these permissions.': '이 권한을 줄 프로젝트를 하나 이상 선택하세요.',
    'You can only give these permissions on projects you manage.': '내가 관리하는 프로젝트에서만 이 권한을 줄 수 있어요.',
    'Only the owner can set what someone may do in the workspace.': '워크스페이스에서 무엇을 할 수 있는지는 소유자만 정할 수 있어요.',
    'Only the owner can hand the workspace over.': '소유자만 워크스페이스를 넘길 수 있어요.',
    'Choose who to hand it to.': '넘겨받을 사람을 선택하세요.',
    'You’re the owner already.': '이미 소유자예요.',
    'They aren’t in this workspace any more.': '이 사람은 더 이상 이 워크스페이스에 없어요.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': '에이전트는 여기에 로그인한 본인만 연결할 수 있어요.',
    'You don’t have permission to connect agents.': '에이전트를 연결할 권한이 없어요.',
    'This connection link isn’t valid.': '유효하지 않은 연결 링크예요.',
    'You don’t manage this agent.': '내가 관리하는 에이전트가 아니에요.',
    'Connected tools can’t manage tokens.': '연결된 도구는 토큰을 관리할 수 없어요.',
    'You don’t have permission to manage tokens.': '토큰을 관리할 권한이 없어요.',
    'Tokens for specific projects aren’t available yet.': '특정 프로젝트용 토큰은 아직 사용할 수 없어요.',
    'Connected tools can’t revoke tokens.': '연결된 도구는 토큰을 폐기할 수 없어요.',
    'Webhooks need a public https URL.': '웹훅에는 공개 https URL이 필요해요.',
    'Give the webhook a name.': '웹훅 이름을 입력하세요.',
    'A room can have 20 webhooks.': '대화 하나에 웹훅을 20개까지 만들 수 있어요.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': '보내는 도구와 목록을 선택하세요.',
    'Only a project’s channel can have a webhook that creates tasks.': '작업을 만드는 웹훅은 프로젝트 채널에만 둘 수 있어요.',
    'Use a signing secret of 16 characters or more.': '16자 이상의 서명 시크릿을 사용하세요.',
    'Choose a list of this project that doesn’t finish tasks.': '이 프로젝트에서 작업을 완료 처리하지 않는 목록을 선택하세요.',
    'This webhook doesn’t take a signing secret.': '이 웹훅에는 서명 시크릿을 쓰지 않아요.',
    'Paste the secret the tool shows you.': '도구에 표시된 시크릿을 붙여 넣으세요.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': '유효하지 않은 커서예요.',
    'You can’t change your own permissions.': '내 권한은 직접 바꿀 수 없어요.',
    'Owners already have every permission.': '소유자는 이미 모든 권한이 있어요.',
    'A subtask can’t have subtasks.': '하위 작업에는 하위 작업을 둘 수 없어요.',
    'A task with subtasks can’t be a subtask.': '하위 작업이 있는 작업은 하위 작업이 될 수 없어요.',
    'A subtask repeats with its task.': '하위 작업은 상위 작업과 함께 반복돼요.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      '시간을 정하려면 완료 시점부터 세지 않고 정해진 날에 반복되는 작업이어야 해요.',
    'This task doesn’t run at a time.': '이 작업은 정해진 시간에 실행되지 않아요.',
    'No agent is on this task.': '이 작업에 에이전트가 없어요.',
    'A trial run can’t be paused. Stop it instead.': '테스트 실행은 일시 중지할 수 없어요. 대신 중지하세요.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      '지금 테스트 실행을 할 수 있는 에이전트가 없어요. 이미 이 작업을 하고 있는 에이전트가 있거나, 러너가 테스트 실행을 지원하지 않을 수 있어요.',
    'An agent can run at most 20 tasks at a time.': '에이전트 하나는 정해진 시간에 실행되는 작업을 최대 20개까지 가질 수 있어요.',
    'A workspace can have at most 200 tasks that run at a time.':
      '워크스페이스에는 정해진 시간에 실행되는 작업을 최대 200개까지 둘 수 있어요.',
    'It ran less than 15 minutes ago. Try again in a few minutes.': '15분 이내에 실행되었어요. 몇 분 후에 다시 시도해 주세요.',
    'That label belongs to another project.': '다른 프로젝트의 라벨이에요.',
    'Slack isn’t set up on this server.': '이 서버에는 Slack이 설정되어 있지 않아요.',
    'That link has run out. Connect Slack again.': '링크가 만료되었어요. Slack을 다시 연결하세요.',
    'Slack didn’t confirm it. Try again.': 'Slack에서 확인해 주지 않았어요. 다시 시도해 주세요.',
    'That Slack workspace is connected to another Tuff workspace.': '이 Slack 워크스페이스는 다른 Tuff 워크스페이스에 연결되어 있어요.',
    'Slack didn’t answer. Try again in a moment.': 'Slack에서 응답이 없어요. 잠시 후 다시 시도해 주세요.',
    'Connect Slack in the workspace’s settings first.': '먼저 워크스페이스 설정에서 Slack을 연결하세요.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack에서 더 이상 Tuff를 받아들이지 않아요. 소유자가 설정에서 다시 연결해야 해요.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff가 이 채널에 게시할 수 없어요. 비공개 채널이라면 먼저 앱을 추가하세요.',
    'GitHub isn’t set up on this server.': '이 서버에는 GitHub가 설정되어 있지 않아요.',
    'That link has run out. Connect GitHub again.': '링크가 만료되었어요. GitHub를 다시 연결하세요.',
    'That installation isn’t one this workspace started.': '이 워크스페이스에서 시작한 설치가 아니에요.',
    'That GitHub account is connected to another workspace.': '이 GitHub 계정은 다른 워크스페이스에 연결되어 있어요.',
    'Connect GitHub in the workspace’s settings first.': '먼저 워크스페이스 설정에서 GitHub를 연결하세요.',
    'The Tuff app can’t see that repository.': 'Tuff 앱이 이 저장소에 접근할 수 없어요.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      '확인하려면 저장소의 전체 이름을 입력하세요. 공개 저장소이므로 여기에 동기화되는 모든 내용도 공개돼요.',
    'GitHub didn’t confirm it. Try again.': 'GitHub에서 확인해 주지 않았어요. 다시 시도해 주세요.',
    'That GitHub account is linked to somebody else.': '이 GitHub 계정은 다른 사람과 연결되어 있어요.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      '이 설치가 내 것임을 Tuff가 알 수 있도록 먼저 계정 설정에서 내 GitHub를 연결하세요.',
    'Connect your own GitHub with access to that repository to link it.': '연결하려면 이 저장소에 접근할 수 있는 내 GitHub를 연결하세요.',
    'Waiting for GitHub. Try again in a moment.': 'GitHub를 기다리고 있어요. 잠시 후 다시 시도해 주세요.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': '병합은 여기에 로그인한 본인만 할 수 있어요.',
    'Connect your GitHub to merge from Tuff.': 'Tuff에서 병합하려면 GitHub를 연결하세요.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'merge: true, 방법(squash, merge 또는 rebase), head 커밋을 지정하세요.',
    'This can’t be merged now.': '지금은 병합할 수 없어요.',
    'New commits were pushed. Look again before merging.': '새 커밋이 푸시되었어요. 병합하기 전에 다시 확인하세요.',
    'This repository doesn’t allow that way of merging.': '이 저장소는 이 병합 방법을 허용하지 않아요.',
    'Couldn’t reach GitHub. Try again.': 'GitHub에 연결하지 못했어요. 다시 시도해 주세요.',
    'GitHub refused the merge.': 'GitHub에서 병합을 거부했어요.',
    'GitHub didn’t merge it.': 'GitHub에서 병합하지 않았어요.',
    'Your GitHub can’t see this repository.': '내 GitHub 계정으로는 이 저장소에 접근할 수 없어요.',
    'This isn’t the project’s repository.': '이 프로젝트의 저장소가 아니에요.',
    'Your GitHub can’t merge into this repository.': '내 GitHub 계정으로는 이 저장소에 병합할 수 없어요.',
    'GitHub doesn’t have this pull request.': 'GitHub에 이 풀 리퀘스트가 없어요.',
    'This pull request isn’t into the project’s repository.': '이 프로젝트의 저장소로 가는 풀 리퀘스트가 아니에요.',
    'This pull request is already merged.': '이미 병합된 풀 리퀘스트예요.',
    'This pull request is closed.': '닫힌 풀 리퀘스트예요.',
    'This pull request is a draft.': '초안 상태의 풀 리퀘스트예요.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.': '포크에서 온 풀 리퀘스트예요. 병합하려면 GitHub에서 하세요.',
    'This pull request has conflicts. Resolve them on GitHub first.': '이 풀 리퀘스트에 충돌이 있어요. 먼저 GitHub에서 해결하세요.',
    'Checks failed on this pull request.': '이 풀 리퀘스트의 검사가 실패했어요.',
    'Checks are still running on this pull request.': '이 풀 리퀘스트의 검사가 아직 진행 중이에요.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub에서 아직 이 풀 리퀘스트의 충돌을 확인하고 있어요. 잠시 후 다시 시도해 주세요.',
    'This branch is behind its base. Update it on GitHub first.':
      '이 브랜치가 기준 브랜치보다 뒤처져 있어요. 먼저 GitHub에서 업데이트하세요.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'GitHub의 브랜치 보호 규칙 때문에 아직 병합할 수 없어요.',
    'Only whoever installed the app on GitHub can connect it.': 'GitHub에 앱을 설치한 사람만 연결할 수 있어요.',
    'That repository is linked to another project.': '이 저장소는 다른 프로젝트에 연결되어 있어요.',
    'A sample project can’t be linked to a repository.': '샘플 프로젝트는 저장소에 연결할 수 없어요.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'GitLab 또는 Gitea를 선택하고 저장소 주소와 액세스 토큰을 입력하세요.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      '저장소 주소가 아니에요. https://gitlab.com/group/project 같은 주소를 사용하세요.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff는 여기서 사설 네트워크의 주소에 연결할 수 없어요.',
    'Use an https address.': 'https 주소를 사용하세요.',
    'Couldn’t reach that server. Check the address and try again.': '서버에 연결할 수 없어요. 주소를 확인하고 다시 시도하세요.',
    'That token wasn’t accepted.': '토큰이 승인되지 않았어요.',
    'Couldn’t find that repository with this token.': '이 토큰으로 저장소를 찾을 수 없어요.',
    'That server didn’t accept the request. Try again.': '서버가 요청을 받아들이지 않았어요. 다시 시도하세요.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      '웹훅을 추가하려면 토큰에 Maintainer 역할(Gitea에서는 관리자 권한)이 필요해요.',
    'This project is linked to a GitHub repository. Unlink it first.':
      '이 프로젝트는 GitHub 저장소에 연결되어 있어요. 먼저 연결을 해제하세요.',
    'This project already has a repository. Disconnect it first.': '이 프로젝트에는 이미 저장소가 있어요. 먼저 연결을 해제하세요.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      '이 프로젝트는 GitLab 또는 Gitea 저장소에 연결되어 있어요. 먼저 연결을 해제하세요.',
    'Somebody you chose isn’t on this project.': '선택한 사람 중 이 프로젝트에 없는 사람이 있어요.',
    'A project needs at least one tool.': '프로젝트에는 도구가 하나 이상 있어야 해요.',
    'A link starts with http:// or https://.': '링크는 http:// 또는 https://로 시작해야 해요.',
    'An agent can’t be on an event.': '에이전트는 일정에 참여할 수 없어요.',
    'An all-day event has days, not times.': '종일 일정에는 시간이 아니라 날짜가 있어요.',
    'An all-day event needs its first day.': '종일 일정에는 시작일이 필요해요.',
    'An event is never done: it repeats from its first day.': '일정은 완료되지 않아요. 첫날부터 반복돼요.',
    'An event lasts a year at most.': '일정은 최대 1년까지 이어질 수 있어요.',
    'Choose dates within 25 years of today.': '오늘부터 25년 이내의 날짜를 선택하세요.',
    'A repeating event has to end before it starts again.': '반복 일정은 다시 시작하기 전에 끝나야 해요.',
    'An event needs its start and its end.': '일정에는 시작과 끝이 필요해요.',
    'An event with times has no days of its own.': '시간이 있는 일정에는 별도의 날짜가 없어요.',
    'Not a reminder this event can have.': '이 일정에 설정할 수 없는 알림이에요.',
    'Not a time zone.': '올바른 시간대가 아니에요.',
    'This event can’t be saved as it is.': '이 일정은 지금 상태로 저장할 수 없어요.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      '읽은 후에 이 일정이 변경되었습니다. 다시 읽고 지금 내용을 기준으로 메모나 참석자를 작성하세요.',
    'You can put up to 20 reactions on a task.': '작업 하나에 반응을 최대 20개까지 남길 수 있습니다.',
    'The end is before the start.': '끝이 시작보다 앞서 있어요.',
    'That sprint belongs to another project.': '다른 프로젝트의 스프린트예요.',
    'A task can’t wait on itself.': '작업은 자기 자신을 기다릴 수 없어요.',
    'That would make a loop: it already waits on this task.': '순환이 생겨요. 이미 이 작업을 기다리고 있어요.',
    'A task can wait on fifty things at most.': '작업 하나는 최대 50개까지 기다릴 수 있어요.',
    'That project is archived.': '보관된 프로젝트예요.',
    'That list belongs to another project.': '다른 프로젝트의 목록이에요.',
    'A subtask is copied with its task.': '하위 작업은 상위 작업과 함께 복사돼요.',
    'Couldn’t move the task there. Try again.': '작업을 그곳으로 옮기지 못했어요. 다시 시도해 주세요.',
    'Couldn’t put the task there. Try again.': '작업을 그곳에 놓지 못했어요. 다시 시도해 주세요.',
    'The end date can’t be before the start date.': '종료일은 시작일보다 앞설 수 없어요.',
    'A copied comment keeps the words it was copied with.': '복사된 댓글은 복사될 때의 내용을 그대로 유지합니다.',
    'A task with more than 1,000 comments can’t be copied with them.': '댓글이 1,000개를 넘는 작업은 댓글과 함께 복사할 수 없습니다.',
    'Choose another list to move the tasks to.': '작업을 옮길 다른 목록을 선택하세요.',
    'Choose where to move this list’s tasks.': '이 목록의 작업을 옮길 곳을 선택하세요.',
    'Import isn’t available yet.': '가져오기는 아직 사용할 수 없어요.',
    'Unknown source': '알 수 없는 출처예요.',
    'Couldn’t read that export. Check the file and try again.': '내보낸 파일을 읽지 못했어요. 파일을 확인하고 다시 시도해 주세요.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': '다이렉트 대화는 삭제할 수 없지만 나갈 수는 있어요.',
    'You can only import into an empty chat.': '빈 채팅에만 가져올 수 있어요.',
    'Only files from Slack can be imported.': 'Slack의 파일만 가져올 수 있어요.',
    'Couldn’t get that file from Slack.': 'Slack에서 파일을 가져오지 못했어요.',
    'That id is taken': '이미 사용 중인 ID예요.',
    'One emoji': '이모지는 하나만 넣으세요.',
    'Only messages in a project can become tasks or posts.': '프로젝트 안의 메시지만 작업이나 공지로 만들 수 있어요.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': '업로드한 이미지가 너무 많아요. 나중에 다시 시도해 주세요.',
    /* An agent renamed. */
    'Give it a name.': '이름을 입력하세요.',
    /* A webhook's events and its test. */
    'Choose events from the list.': '목록에서 이벤트를 선택하세요.',
    'Turn the webhook on to send a test.': '테스트를 보내려면 웹훅을 켜세요.',
    'Too many tests. Try again later.': '테스트가 너무 많아요. 나중에 다시 시도해 주세요.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      '워크스페이스에는 웹훅을 20개까지 만들 수 있어요. 먼저 사용하지 않는 웹훅을 삭제하세요.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.': 'Authorization 헤더는 1KB 이하의 일반 텍스트 한 줄이어야 해요.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      '루틴의 URL은 https://api.anthropic.com/v1/claude_code/routines/…/fire 형식이에요.',
    'A Claude Code routine needs its token.': 'Claude Code 루틴에는 토큰이 필요해요.',
    'This agent has no webhook.': '이 에이전트에는 웹훅이 없어요.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': '주소를 바꿀 수 있는 것은 링크뿐이에요.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': '오늘 보낸 초대가 너무 많아요. 내일 다시 시도해 주세요.',
    'Couldn’t send the invitation. Try again.': '초대를 보내지 못했어요. 다시 시도해 주세요.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      '이 초대의 이메일 주소가 올바르지 않아요. 초대를 취소하고 다시 초대하세요.',
    'You can only invite people onto projects you are on.': '내가 속한 프로젝트에만 사람을 초대할 수 있어요.',
    'Use a PNG, JPEG, GIF or WebP image.': 'PNG, JPEG, GIF 또는 WebP 이미지를 사용하세요.',
    'Pick one of the faces.': '얼굴 중 하나를 고르세요.',
    'Images can be up to 2 MB.': '이미지는 2MB까지 올릴 수 있어요.',
    'Only this server’s owners can create workspaces.': '이 서버의 소유자만 워크스페이스를 만들 수 있어요.',
    'Choose at least one person on this project.': '이 프로젝트에 있는 사람을 한 명 이상 선택하세요.',
    'This is too long to send. Make it shorter or split it up.': '보내기에는 너무 길어요. 줄이거나 나눠서 보내세요.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      '저장하기에는 너무 길어요. 줄이거나 일부를 문서로 옮기세요.',
    'This workspace is full.': '이 워크스페이스는 가득 찼어요.',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      '그사이에 변경된 내용이 있어요. 아무것도 삭제되지 않았어요. 다시 시도해 주세요.',
    'This workspace is out of storage.': '이 워크스페이스의 저장 공간이 부족해요.',
    'No file': '파일이 없어요.',
    'The display version can be up to 2 MB.': '표시용 버전은 2MB까지 올릴 수 있어요.',
    'Use a JPEG or WebP image.': 'JPEG 또는 WebP 이미지를 사용하세요.',
    'Only images can have a display version.': '표시용 버전은 이미지에만 있을 수 있어요.',
    'Give 1 to 100 file ids, separated by commas.': '파일 ID를 쉼표로 구분해 1~100개 입력하세요.',
    'This is a document, not an uploaded file. Read it with read_doc.': '업로드한 파일이 아니라 문서예요. read_doc으로 읽으세요.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      '프로젝트나 대화를 지정하고, ACM-41 같은 작업 핸들을 쉼표로 구분해 1~50개 입력하세요.',
    'Only a written document can be shared to the web.': '작성한 문서만 웹에 공유할 수 있어요.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': '초안은 예약할 수 없어요.',
    'Publish it before anyone can reply.': '답글을 받으려면 먼저 게시하세요.',
    /* Seen by. */
    'Only a written document says who saw it.': '본 사람은 작성한 문서에만 표시돼요.',
    'A draft isn’t seen by anyone yet.': '초안은 아직 아무도 보지 못해요.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      '웹에 공유하기 전에 이 문서를 프로젝트의 모든 사람에게 게시하세요.',
    'Only a written document can be kept to some people.': '작성한 문서만 일부 사람에게만 공개할 수 있어요.',
    'Choose people who are on this project.': '이 프로젝트에 있는 사람을 선택하세요.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': '작성한 문서만 편집할 수 있는 사람을 제한할 수 있어요.',
    'Choose people who can see this document.': '이 문서를 볼 수 있는 사람을 선택하세요.',
    // A list an agent takes.
    'Choose an agent on this project.': '이 프로젝트에 있는 에이전트를 선택하세요.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': '작업을 맡길 수 있는 사람을 선택하세요.',
    /* An agent's settings. */
    'Choose up to 100 people.': '최대 100명까지 선택하세요.',
    'Choose a CLI from the list.': '목록에서 CLI를 선택하세요.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      '모델 ID에는 영문자, 숫자, 마침표, 하이픈, 콜론, 슬래시, 밑줄만 쓸 수 있어요.',
    'Choose how hard it thinks.': '추론 수준을 선택하세요.',
    'Choose from 1 to 8 at once.': '동시에 1~8개를 선택하세요.',
    'Keep the description under 255 characters.': '설명은 255자 미만으로 입력하세요.',
    'Keep the instructions under 4,000 characters.': '지침은 4,000자 미만으로 입력하세요.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      '이 에이전트는 동시에 받을 수 있는 만큼 작업을 실행하고 있어요. 잠시 후 다시 시도해 주세요.',
    'A list that finishes tasks can’t have an agent.': '작업을 완료 처리하는 목록에는 에이전트를 둘 수 없어요.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      '다른 계정의 링크예요. 변경을 요청한 계정으로 로그인한 다음 확인하세요.',
    'Open this link in a browser and confirm the change there.': '브라우저에서 이 링크를 열고 변경을 확인하세요.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      '변경을 요청한 계정으로 로그인한 브라우저에서 이 링크를 열고 변경을 확인하세요.',
    'Open this link in a browser and approve the change there.': '브라우저에서 이 링크를 열고 변경을 승인하세요.',
    'Open the link from the email and press Confirm.': '이메일의 링크를 열고 확인을 누르세요.',
    'a list is taken only by an agent of its workspace': '목록은 같은 워크스페이스의 에이전트만 맡을 수 있어요.',
    'Only a written document holds pictures and files.': '이미지와 파일은 작성한 문서에만 넣을 수 있어요.',
    'Only a written document can be a template.': '작성한 문서만 템플릿이 될 수 있어요.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': '작성한 문서만 에이전트용 지침이 될 수 있어요.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      '먼저 이 문서를 프로젝트의 모든 사람에게 게시하세요. 에이전트는 프로젝트 전체가 볼 수 있는 것만 읽어요.',
    'Not yours to say what agents read here.': '여기서 에이전트가 읽을 내용을 정할 권한이 없어요.',
    'A project can have up to 20 documents for agents.': '프로젝트에는 에이전트용 문서를 20개까지 둘 수 있어요.',
    'Only a written document has a colour and an icon.': '색상과 아이콘은 작성한 문서에만 있어요.',
    'A folder takes a colour, not an icon.': '폴더에는 아이콘이 아니라 색상만 지정할 수 있어요.',
    'Say which file is to go for good.': '영구 삭제할 파일을 지정하세요.',
    'No such template.': '없는 템플릿이에요.',
    'This document isn’t shared.': '공유되지 않은 문서예요.',
    /* A comment on words. */
    'Those words are no longer in the document.': '그 텍스트는 더 이상 문서에 없어요.',
    'Choose some words to comment on.': '댓글을 달 텍스트를 선택하세요.',
    'Only a comment on words in a document is resolved.': '문서의 텍스트에 단 댓글만 해결할 수 있어요.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      '읽은 뒤에 문서가 바뀌었어요. 다시 읽은 다음 변경하세요.',
    'This document is too large to add more. Remove something first.': '문서가 너무 커서 더 추가할 수 없어요. 먼저 일부를 삭제하세요.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': '본문과 편집 중 하나만 보내세요.',
    'Only a written document’s words can be edited.': '작성한 문서의 텍스트만 편집할 수 있어요.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      '이 edit_id는 지난 10분 동안 다른 편집에 사용되었어요. 이 편집에는 새 edit_id를 지정하세요.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      '읽은 뒤에 작업이 바뀌었어요. 다시 읽고 지금 내용을 바탕으로 설명을 작성하세요.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      '읽은 뒤에 공지가 바뀌었어요. 다시 읽고 지금 내용을 바탕으로 본문을 작성하세요.',
    'Send the whole set or what to add and take off, not both.': '전체 목록과 추가·제거할 항목 중 하나만 보내세요.',
    'Read the document first and send its rev as base_rev.': '먼저 문서를 읽고 그 rev를 base_rev로 보내세요.',
    'Couldn’t move it there. Try again.': '그곳으로 옮기지 못했어요. 다시 시도해 주세요.',
    'No preview for that link.': '이 링크에는 미리보기가 없어요.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      '이 프로젝트의 작업에는 담당자를 한 명만 지정할 수 있어요. 더 추가하려면 프로젝트 설정에서 작업 하나에 여러 담당자를 켜세요.',
    /* A client older than the server. */
    'Update the server': '서버를 업데이트하세요.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': '다른 프로젝트의 목록이에요.',
    'a sprint from another project': '다른 프로젝트의 스프린트예요.',
    'a task from another project': '다른 프로젝트의 작업이에요.',
    'a folder from another project': '다른 프로젝트의 폴더예요.',
    'Say on: true or false.': 'on에 true 또는 false를 지정하세요.',
    'Only an agent with a runner can do this.': 'runner가 있는 에이전트만 할 수 있습니다.',
    'Only whoever connected this agent or the owner can change this.': '이 에이전트를 연결한 사람이나 소유자만 변경할 수 있습니다.',
    'a copied comment keeps the words it was copied with': '복사된 댓글은 복사될 때의 내용을 그대로 유지합니다.',
    /* A tree that would not be one — migration 353. */
    'not a folder': '폴더가 아니에요.',
    'a deleted folder': '삭제된 폴더예요.',
    'a folder inside itself': '폴더는 자기 안에 들어갈 수 없어요.',
    'folders nested too deep': '폴더는 최대 4단계까지 만들 수 있어요.',
    'A folder can’t go inside itself or a folder in it.': '폴더는 자기 자신이나 그 안의 폴더에 들어갈 수 없어요.',
    'Folders go four levels deep at most.': '폴더는 최대 4단계까지 만들 수 있어요.',
    'That isn’t a folder.': '폴더가 아니에요.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'format=md 또는 format=html을 요청하세요.',
    'This is an uploaded file. Download it as it is.': '업로드한 파일이에요. 그대로 다운로드하세요.',
    'A link has nothing to download.': '링크는 다운로드할 내용이 없어요.',
    'A folder can’t be downloaded.': '폴더는 다운로드할 수 없어요.',
    'You’ve downloaded a lot just now. Try again in an hour.': '방금 너무 많이 다운로드했어요. 1시간 후에 다시 시도해 주세요.',
    'Another download is still being made. Try again in a moment.': '다른 다운로드를 아직 준비하고 있어요. 잠시 후 다시 시도해 주세요.',
    'A folder holds files, not words.': '폴더에는 텍스트가 아니라 파일이 들어가요.',
    'a message from another room': '다른 대화의 메시지예요.',
    'a comment on something else': '다른 항목에 단 댓글이에요.',
    'not said yet': '메시지에 미래 날짜를 쓸 수 없어요.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      '이 설정 링크가 작동하지 않아요. 서버 로그나 setup.sh에 있는 링크를 사용하세요.',
    'This server already has an owner. Sign in.': '이 서버에는 이미 소유자가 있어요. 로그인하세요.',
    'Fill in every field.': '모든 항목을 입력하세요.',
    'Enter an email address to send it to.': '받을 이메일 주소를 입력하세요.',
    'Enter your name, your email and a password of at least 12 characters.': '이름, 이메일, 12자 이상의 비밀번호를 입력하세요.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      '이 서버는 다른 이메일로 설정되어 있어요. OWNER_EMAIL에 있는 이메일을 사용하세요.',
    'That’s the development account. Use your own email.': '개발용 계정이에요. 내 이메일을 사용하세요.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      '보내는 사람을 tuff@example.com 또는 Tuff <tuff@example.com> 형식으로 입력하세요.',
    'That isn’t a Resend API key.': 'Resend API 키가 아니에요.',
    'Write the server as smtp.example.com, without smtp:// or a port.': '서버를 smtp:// 와 포트 없이 smtp.example.com 형식으로 입력하세요.',
    'Use port 465, 587, 25 or 2525.': '포트 465, 587, 25 또는 2525를 사용하세요.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'TLS가 없으면 Tuff는 사용자 이름과 비밀번호 없이 이 컴퓨터나 같은 네트워크에 있는 서버로만 보내요.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      '이메일은 서버 환경에서 설정돼요. 그곳에서 SMTP_URL이나 RESEND_API_KEY를 바꾸세요.',
    'Enter the password. It’s asked again when the server or the user changes.':
      '비밀번호를 입력하세요. 서버나 사용자가 바뀌면 다시 입력해야 해요.',
    'Enter the API key.': 'API 키를 입력하세요.',
    'Couldn’t find that server. Check its name.': '서버를 찾지 못했어요. 이름을 확인하세요.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      '이 서버는 사설 네트워크에 있어요. 서버에 SMTP_ALLOW_PRIVATE=1이 설정되어 있지 않으면 Tuff는 공개 메일 서버로만 보내요.',
    'Not allowed.': '허용되지 않아요.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': '이 에이전트를 연결한 사람만 전체 권한을 줄 수 있어요.',
    'This connection can only read. Whoever connected it can give it full access.':
      '이 연결은 읽기만 할 수 있어요. 연결한 사람이 전체 권한을 줄 수 있어요.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      '세션은 “run:”으로 시작할 수 없어요. 그런 줄은 러너가 작성해요.',
    'One report can say at most 1,000,000,000 tokens and $10,000.': '보고 한 번에 최대 1,000,000,000 토큰과 $10,000까지 적을 수 있어요.',
    'Give tokens, dollars or both, or null to take the budget off.': '토큰, 달러 또는 둘 다를 지정하거나, 예산을 없애려면 null을 보내세요.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': '메모리는 에이전트만 자신의 토큰으로 저장할 수 있어요.',
    'Say what to remember.': '기억할 내용을 적으세요.',
    'Only someone who can stop this agent here can restart it.': '여기서 이 에이전트를 중지할 수 있는 사람만 다시 시작할 수 있어요.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [/^That file is too big\. Files can be up to (.+) MB\.$/, (m) => `파일이 너무 커요. 파일은 ${m[1]}MB까지 올릴 수 있어요.`],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `토큰은 한 번에 ${m[1]}개까지 가질 수 있어요. 새로 만들려면 사용하지 않는 토큰을 폐기하세요.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `프로젝트에는 목록을 ${m[1]}개까지 둘 수 있어요. 새로 추가하려면 사용하지 않는 목록을 삭제하세요.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `프로젝트에는 라벨을 ${m[1]}개까지 둘 수 있어요. 새로 추가하려면 사용하지 않는 라벨을 삭제하세요.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `연결된 도구는 1시간에 프로젝트를 ${m[1]}개까지 복사할 수 있어요. 나중에 다시 시도해 주세요.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `메모리가 가득 찼어요. 최대 ${number(m[1]!)}자까지 저장할 수 있어요. 아직 중요한 내용은 남기고 update_doc으로 짧게 다시 쓴 다음 다시 기억하세요.`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `한 줄은 ${number(m[1]!)}자 미만으로 쓰세요.`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `${m[1]}에 연결하지 못했어요. 나중에 다시 시도해 주세요.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `이 에이전트는 ${m[1]} 님과 다른 ${m[2]}명에게서만 작업을 받아요.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `이 에이전트는 ${m[1]} 님에게서만 작업을 받아요.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old가 비어 있어요. 바꿀 텍스트를 지정하세요.`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old와 new는 각각 최대 ${m[2]}자까지 쓸 수 있어요. 더 바꾸려면 본문 전체를 작성하세요.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} 부분이 둘 이상의 문단, 제목, 목록 항목 또는 셀에 걸쳐 있어요. 한 번에 한 블록씩 바꾸세요. 블록마다 편집을 하나씩 보내거나 본문 전체를 작성하세요.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}본문에 ${m[2]} 부분이 없어요. old는 읽히는 그대로의 텍스트와 정확히 비교돼요. 공백과 대소문자를 포함하고, Markdown(**, 백틱, #, 링크 주소)은 빼요. 다시 읽고 텍스트를 복사하세요.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} 부분이 본문에 ${m[3]}번 있어요. 한 곳만 찾도록 주변 텍스트를 더 넣거나, 모두 바꾸려면 all: true를 보내세요.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}${m[2]}곳이 바뀌어요. 한 번 호출에 최대 ${m[3]}곳까지 바꿀 수 있어요.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => '본문이 너무 커져서 저장할 수 없어요. 바꾸는 곳을 줄이거나 텍스트를 줄이세요.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => '두 곳이 같은 멘션이나 작업에 걸쳐 있어요. 각각 따로 찾을 수 있도록 주변 텍스트를 넣으세요.',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `한 번에 최대 ${m[1]}개까지 편집할 수 있어요.`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} 읽은 뒤에 문서가 바뀌었어요. 다시 읽으세요.`,
    ],
  ],
}
