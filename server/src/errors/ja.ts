import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `編集${m[1]}：` : '')

/* A number as Japanese writes it: thousands grouped with commas, as the English already is. */
const number = (written: string) => written

/**
 * The Japanese for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the Spanish, in the same order. A Japanese
 * particle does not change with the word before it, so a name goes into a
 * line as it is, and a quoted passage is followed by a word of our own (の部分).
 */
export const ERRORS_JA: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'ボードを共有する前に、このプロジェクトのアーカイブを解除してください。',
    'Turn on Tasks before sharing the board.': 'ボードを共有する前に、タスクをオンにしてください。',
    'Use a password of 8 to 200 characters.': 'パスワードは8〜200文字にしてください。',
    'Share the board to the web first.': '先にボードをWebで共有してください。',
    'This board isn’t shared.': 'このボードは共有されていません。',
    'Enter the password to see this board.': 'このボードを見るにはパスワードを入力してください。',
    'Too many tries. Try again later.': '試行回数が多すぎます。しばらくしてからもう一度お試しください。',
    'Wrong password.': 'パスワードが違います。',
    /* A whole workspace moved. */
    'An export is already being made.': 'エクスポートはすでに作成中です。',
    'Choose the .zip Tuff made.': 'Tuffで作成した.zipファイルを選んでください。',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'ファイルを読み込めませんでした。Tuffで作成した.zipファイルを選んでください。',
    'Only the owner can export the workspace.': 'ワークスペースをエクスポートできるのはオーナーだけです。',
    'Part of the archive is missing.': 'アーカイブの一部が見つかりません。',
    'That archive is too large to import here.': 'アーカイブが大きすぎるため、ここにはインポートできません。',
    'That isn’t a Tuff archive.': 'Tuffのアーカイブではありません。',
    'The file is still being read. Try again in a moment.': 'ファイルをまだ読み込んでいます。しばらくしてからもう一度お試しください。',
    'There’s nothing in that archive to import.': 'このアーカイブにはインポートするものがありません。',
    'These people were already invited.': 'この人たちはすでに招待されています。',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'このアーカイブは新しいバージョンのTuffで作成されています。このサーバーを更新してから、もう一度お試しください。',
    'You can export three times a day. Try again tomorrow.': 'エクスポートは1日3回までです。明日もう一度お試しください。',
    /* Mark all as read. */
    'One to five hundred room ids': 'チャットIDを1〜500個指定してください。',
    'A schedule’s time is set by a person, in Tuff.': '予約の時刻は、人がTuffで設定します。',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'ここではパスワードを使いません。メールで届いたコードでログインしてください。',
    'Open Tuff at usetuff.com to change this.': 'これを変更するには、usetuff.comでTuffを開いてください。',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'このページは存在しません。',
    'This page is paused. Try again later.': 'このページは一時停止中です。あとでもう一度お試しください。',
    'Send your request from the page.': 'リクエストはページから送信してください。',
    'This page has had a lot of requests today. Try again tomorrow.':
      '今日はこのページへのリクエストが多すぎます。明日もう一度お試しください。',
    'Couldn’t check that you’re a person. Try again.': '人間であることを確認できませんでした。もう一度お試しください。',
    'Enter your email address.': 'メールアドレスを入力してください。',
    'Too many requests. Try again later.': 'リクエストが多すぎます。あとでもう一度お試しください。',
    'Add a title for your request.': 'リクエストにタイトルを付けてください。',
    'Enter your email address to send this.': '送信するにはメールアドレスを入力してください。',
    'This link has expired or was already used.': 'このリンクは期限切れか、すでに使用されています。',
    'Couldn’t send your request. Try again.': 'リクエストを送信できませんでした。もう一度お試しください。',
    'That address is taken.': 'このアドレスはすでに使われています。',
    'A page’s name and intro can’t contain web or email addresses.':
      'ページの名前と紹介文には、Webアドレスやメールアドレスは入れられません。',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'このページの以前のアドレスは、30日間はここにつながります。その後で再び変更できます。',
    'Use 3 to 40 lowercase letters, numbers and dashes.': '英小文字、数字、ハイフンで3〜40文字にしてください。',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': '認証アプリのコードを入力してください。',
    'That didn’t send. Write to hello@usetuff.com.': '送信できませんでした。hello@usetuff.comまでご連絡ください。',
    'Connected tools can’t import.': '連携ツールはインポートできません。',
    'That doesn’t look like a Linear API key.': 'LinearのAPIキーではないようです。',
    'Linear didn’t accept that key.': 'Linearがこのキーを受け付けませんでした。',
    'Linear asked us to wait. Try again in a minute.': 'Linearから少し待つよう求められました。1分ほどしてからもう一度お試しください。',
    'Couldn’t reach Linear. Try again.': 'Linearに接続できませんでした。もう一度お試しください。',
    /* An agent's run. */
    'This run is not running.': 'この実行は進行中ではありません。',
    'This run has finished.': 'この実行は終了しました。',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      '一時停止できるのは、ランナーを通してタスクに取り組んでいる実行だけです。',
    'This run is not paused.': 'この実行は一時停止していません。',
    'This agent can’t work on this task now.': 'このエージェントは今このタスクに取り組めません。',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'このエージェントには待機中の作業が多すぎます。あとでもう一度お試しください。一時停止のままです。',
    'The agent is paused on this task. Press Continue to let it go on.':
      'エージェントはこのタスクで一時停止しています。続けさせるには「続行」を押してください。',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'このエージェントのランナーはすでに作業を待っています。しばらくしてからもう一度お試しください。',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'task_idかconversation_idを指定してください。',
    'This agent is reached by a runner: stop its run instead.':
      'このエージェントはランナー経由で動いています。代わりに実行を停止してください。',
    'Enter your Jira site, like acme.atlassian.net.': 'acme.atlassian.netのように、Jiraのサイトを入力してください。',
    'Enter the email and API token you use for Jira.': 'Jiraで使っているメールアドレスとAPIトークンを入力してください。',
    'Jira didn’t accept that email and token.': 'Jiraがこのメールアドレスとトークンを受け付けませんでした。',
    'Jira couldn’t find that.': 'Jiraで見つかりませんでした。',
    'Jira asked us to wait. Try again in a minute.': 'Jiraから少し待つよう求められました。1分ほどしてからもう一度お試しください。',
    'Couldn’t reach Jira. Try again.': 'Jiraに接続できませんでした。もう一度お試しください。',
    'That doesn’t look like an Asana token.': 'Asanaのトークンではないようです。',
    'Asana didn’t accept that token.': 'Asanaがこのトークンを受け付けませんでした。',
    'Asana couldn’t find that.': 'Asanaで見つかりませんでした。',
    'Asana asked us to wait. Try again in a minute.': 'Asanaから少し待つよう求められました。1分ほどしてからもう一度お試しください。',
    'Couldn’t reach Asana. Try again.': 'Asanaに接続できませんでした。もう一度お試しください。',
    'That doesn’t look like a Plane API key.': 'PlaneのAPIキーではないようです。',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'app.plane.so/your-workspaceのように、Planeのワークスペースを入力してください。',
    'Plane didn’t accept that key.': 'Planeがこのキーを受け付けませんでした。',
    'Plane couldn’t find that workspace.': 'Planeでこのワークスペースが見つかりませんでした。',
    'Plane asked us to wait. Try again in a minute.': 'Planeから少し待つよう求められました。1分ほどしてからもう一度お試しください。',
    'Couldn’t reach Plane. Try again.': 'Planeに接続できませんでした。もう一度お試しください。',
    'That doesn’t look like a ClickUp API token.': 'ClickUpのAPIトークンではないようです。',
    'ClickUp didn’t accept that token.': 'ClickUpがこのトークンを受け付けませんでした。',
    'ClickUp couldn’t find those lists.': 'ClickUpでこのリストが見つかりませんでした。',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUpから少し待つよう求められました。1分ほどしてからもう一度お試しください。',
    'Couldn’t reach ClickUp. Try again.': 'ClickUpに接続できませんでした。もう一度お試しください。',
    'Choose between one and fifty lists.': 'リストを1〜50個選んでください。',
    'Choose at least one project.': 'プロジェクトを1つ以上選んでください。',
    'Choose at least one team.': 'チームを1つ以上選んでください。',
    'An import is already running.': 'インポートはすでに実行中です。',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'このワークスペースにいる人を選んでください。',
    'That isn’t the file this import started with.': 'このインポートを始めたときのファイルではありません。',
    'Imports from a file are started from the web app.': 'ファイルからのインポートはWebアプリから始めます。',
    'You don’t have permission to create projects.': 'プロジェクトを作成する権限がありません。',
    'Only the workspace owner can import.': 'インポートできるのはワークスペースのオーナーだけです。',
    'Choose a time for the reminder.': 'リマインダーの時刻を選んでください。',
    'That isn’t a valid time.': '正しい時刻ではありません。',
    'That time has passed.': 'その時刻はすでに過ぎています。',
    'Only a muted room can come back on by itself.': '自動でオンに戻せるのは、ミュートしたチャットだけです。',
    'You have too many reminders set. Remove some first.': '設定したリマインダーが多すぎます。先にいくつか削除してください。',
    /* Scheduled messages. */
    'Choose a time to send it.': '送信する時刻を選んでください。',
    'You have too many scheduled messages. Send or delete some first.':
      '予約メッセージが多すぎます。先にいくつか送信するか削除してください。',
    'You can’t send messages in that room.': 'このチャットではメッセージを送信できません。',
    'The message it replies to was deleted.': '返信先のメッセージは削除されました。',
    'This project is still being imported. Try again when it’s done.':
      'このプロジェクトはまだインポート中です。終わってからもう一度お試しください。',
    'Some rows could not be read.': '読み込めなかった行があります。',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': '一度にインポートするには多すぎます。分けてインポートしてください。',
    'This text is too complex to read. Simplify it and try again.':
      'テキストが複雑すぎて読み込めません。簡単にしてから、もう一度お試しください。',
    'Too much is being read right now. Try again in a moment.':
      '今は読み込み中のものが多すぎます。しばらくしてからもう一度お試しください。',
    'Too many requests. Try again tomorrow.': 'リクエストが多すぎます。明日もう一度お試しください。',
    'Too many attempts. Try again in a few minutes.': '試行回数が多すぎます。数分後にもう一度お試しください。',
    'Too many attempts. Try again in a minute.': '試行回数が多すぎます。1分ほどしてからもう一度お試しください。',
    'Too many requests. Try again in a minute.': 'リクエストが多すぎます。1分ほどしてからもう一度お試しください。',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': '読み込み中のリンクが多すぎます。しばらくしてからもう一度お試しください。',
    'Couldn’t create that workspace. Try again.': 'ワークスペースを作成できませんでした。もう一度お試しください。',
    'Enter the code from your authenticator app.': '認証アプリのコードを入力してください。',
    'That code didn’t match. Try again.': 'コードが一致しません。もう一度お試しください。',
    'Confirm your email first. Check your inbox for the link.':
      '先にメールアドレスを確認してください。受信トレイのリンクを探してください。',
    'They haven’t confirmed their email yet.': 'この人はまだメールアドレスを確認していません。',
    'That email address already has an account.': 'このメールアドレスにはすでにアカウントがあります。',
    'This link has already been used or has expired.': 'このリンクはすでに使用されたか、期限切れです。',
    'This invitation is no longer valid.': 'この招待はもう有効ではありません。',
    'This link is no longer valid.': 'このリンクはもう有効ではありません。',
    'This invitation is for a different email address.': 'この招待は別のメールアドレス宛てです。',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': '招待メールのリンクから招待を承諾してください。',
    'That email already has an account. Use its password to join.':
      'このメールアドレスにはすでにアカウントがあります。そのパスワードで参加してください。',
    'Your password needs at least 12 characters.': 'パスワードは12文字以上にしてください。',
    'Connected tools can’t join workspaces.': '連携ツールはワークスペースに参加できません。',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': '名前を入力してください。',
    'Connected tools can’t change your password.': '連携ツールはパスワードを変更できません。',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'カレンダーのリンクは、Tuffにログインした状態でのみ管理できます。',
    'Fill in both passwords.': '両方のパスワードを入力してください。',
    'Use at least 12 characters.': '12文字以上にしてください。',
    'Your account doesn’t have a password yet.': 'アカウントにはまだパスワードがありません。',
    'That didn’t match. Try again.': '一致しません。もう一度お試しください。',
    'Connected tools can’t change your email address.': '連携ツールはメールアドレスを変更できません。',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'エージェントを接続できるのは、オーナーか、オーナーが許可した人だけです。',
    'No workspace at that address.': 'このアドレスにはワークスペースがありません。',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': '回答できるのは選択肢のある質問だけです。',
    'No such choice.': 'その選択肢はありません。',
    'Someone already answered this question.': 'この質問にはすでに誰かが回答しました。',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'このエージェントは、作業を頼める人からしか自由記述の回答を受け付けません。選択肢から選んでください。',
    'An approval is answered with a choice.': '承認には選択肢で回答します。',
    'A board keeps no templates.': 'ボードにはテンプレートを保存しません。',
    'Only an agent asks a question with choices.': '選択肢のある質問をするのはエージェントだけです。',
    'No one who can see this task can be asked.': 'このタスクを見られる人の中に、質問できる人がいません。',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'what（1〜200文字）、kind（github.mergeなど）、refが必要です。',
    'Only an agent asks for approval.': '承認を求めるのはエージェントだけです。',
    'No one who may approve this can see this task.': 'これを承認できる人の中に、このタスクを見られる人がいません。',
    'Only the agent that asked closes its question.': '質問を閉じられるのは、その質問をしたエージェントだけです。',
    'This question is closed already.': 'この質問はすでに閉じられています。',
    'An approval keeps the words it was asked with.': '承認の依頼は、最初に依頼した文言のままです。',
    'This question was closed without an answer.': 'この質問は回答されないまま閉じられました。',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': '今していることを書くか、表示をやめるにはnullを送ってください。',
    'A thread needs its conversation_id.': 'スレッドにはconversation_idが必要です。',
    'Its owner’s account is gone, so there is nobody to give it back to.': 'オーナーのアカウントがなくなったため、戻す相手がいません。',
    'The workspace wasn’t deleted. Try again.': 'ワークスペースは削除されませんでした。もう一度お試しください。',
    'It isn’t deleted, or its thirty days are over.': '削除されていないか、30日が過ぎています。',
    'Only the owner can delete the workspace.': 'ワークスペースを削除できるのはオーナーだけです。',
    'Type the workspace’s name as it’s written.': 'ワークスペースの名前を表示どおりに入力してください。',
    'An agent’s webhook needs a public https URL.': 'エージェントのWebhookには公開されたhttpsのURLが必要です。',
    'An agent can only join projects the person who connected it is on.':
      'エージェントが参加できるのは、接続した人が参加しているプロジェクトだけです。',
    'Choose projects you are on.': '自分が参加しているプロジェクトを選んでください。',
    'They’re no longer in this workspace.': 'この人はもうこのワークスペースにいません。',
    'You are no longer in this workspace.': 'あなたはもうこのワークスペースにいません。',
    'Connected tools can’t change how you sign in.': '連携ツールはログイン方法を変更できません。',
    'This sign-in method isn’t set up.': 'このログイン方法は設定されていません。',
    'Only the Tuff app can do this.': 'これはTuffアプリでのみ行えます。',
    'Start again.': '最初からやり直してください。',
    'This took too long. Try again.': '時間がかかりすぎました。もう一度お試しください。',
    'That account already signs in to another Tuff account.': 'このアカウントはすでに別のTuffアカウントのログインに使われています。',
    'This is how you sign in. Set a password before removing it.':
      '今使っているログイン方法です。削除する前にパスワードを設定してください。',
    'Enter a valid email address.': '正しいメールアドレスを入力してください。',
    'That’s already your email address.': 'すでにあなたのメールアドレスです。',
    'Too many links sent this hour. Try again later.': 'この1時間に送ったリンクが多すぎます。あとでもう一度お試しください。',
    'There’s no pending email change.': '保留中のメールアドレス変更はありません。',
    'Your password is what’s asked for.': 'パスワードを入力してください。',
    'There is no second factor to turn off.': 'オフにする2要素認証がありません。',
    'Too many codes sent this hour. Try again later.': 'この1時間に送ったコードが多すぎます。あとでもう一度お試しください。',
    'Two-factor authentication is already on.': '2要素認証はすでにオンです。',
    'Enter your password.': 'パスワードを入力してください。',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'ブラウザのアカウント画面で2要素認証を設定するか、アプリを更新してください。',
    'Enter the code we emailed you.': 'メールでお送りしたコードを入力してください。',
    'Turn off two-factor authentication first. You’ll need your password.': '先に2要素認証をオフにしてください。パスワードが必要です。',
    'Choose a valid time zone.': '正しいタイムゾーンを選んでください。',
    'You’ve just downloaded your data. Try again in an hour.': 'データをダウンロードしたばかりです。1時間後にもう一度お試しください。',
    'You’re the last owner of this server. Add another owner first.':
      'あなたはこのサーバーの最後のオーナーです。先に別のオーナーを追加してください。',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'このサーバーでは新規登録を受け付けていません。ここにいる人に招待を頼んでください。',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'このワークスペースを削除すると、このサーバーにログインできるオーナーがいなくなります。先にサーバー設定で別のオーナーを追加してください。',
    'That account hasn’t confirmed its email yet.': 'このアカウントはまだメールアドレスを確認していません。',
    'No account has that email.': 'このメールアドレスのアカウントはありません。',
    'The server needs at least one owner.': 'サーバーにはオーナーが1人以上必要です。',
    'Your account has no email.': 'アカウントにメールアドレスがありません。',
    'Hand over the workspaces you own first.': '先に、あなたがオーナーのワークスペースを引き継いでください。',
    /* Leaving. */
    'You’re not in any workspace.': '参加しているワークスペースがありません。',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'まだ参加しているワークスペースがありません。Webでログインして、ワークスペースを作成するか招待を承諾してください。',
    'You can’t leave a direct message, but you can hide it.': 'ダイレクトメッセージからは退出できませんが、非表示にはできます。',
    'You’re the only one in this channel. Delete it instead.': 'このチャンネルにいるのはあなただけです。代わりに削除してください。',
    'You own this workspace. Hand it over to someone else before you leave.':
      'あなたはこのワークスペースのオーナーです。退出する前に、ほかの人に引き継いでください。',
    'This workspace isn’t waiting for an answer.': 'このワークスペースは回答を待っていません。',
    'Say join or leave.': 'joinかleaveを指定してください。',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'あなたはこのワークスペースのオーナーなので退出できません。引き継ぐには参加してください。',
    'Connected tools can’t turn on notifications.': '連携ツールは通知をオンにできません。',
    'Connected tools can’t send notifications.': '連携ツールは通知を送信できません。',
    'Connected tools can’t turn off notifications.': '連携ツールは通知をオフにできません。',
    'Connected tools can add people to a channel but not take anyone out.':
      '連携ツールはチャンネルに人を追加できますが、外すことはできません。',
    'Sign in again to turn on notifications on this device.': 'このデバイスで通知をオンにするには、もう一度ログインしてください。',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': '今日は新しいワークスペースが多すぎます。明日もう一度お試しください。',
    'That address was just taken. Try another one.': 'このアドレスはたった今使われました。別のアドレスをお試しください。',
    'That can’t be used as an address.': 'アドレスとして使えません。',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'ワークスペースのオーナーは1人です。ワークスペースの設定で引き継いでください。',
    'You can’t change your own role or permissions.': '自分のロールや権限は変更できません。',
    'You can’t remove yourself.': '自分自身は外せません。',
    'Connected tools can’t invite people.': '連携ツールは人を招待できません。',
    'You don’t have permission to invite people.': '人を招待する権限がありません。',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'ワークスペースのオーナーは1人です。この人をメンバーとして招待してから、ワークスペースの設定で引き継いでください。',
    'Choose at least one project for these permissions.': 'この権限を与えるプロジェクトを1つ以上選んでください。',
    'You can only give these permissions on projects you manage.': 'この権限を与えられるのは、あなたが管理しているプロジェクトだけです。',
    'Only the owner can set what someone may do in the workspace.': 'ワークスペースで何ができるかを決められるのはオーナーだけです。',
    'Only the owner can hand the workspace over.': 'ワークスペースを引き継げるのはオーナーだけです。',
    'Choose who to hand it to.': '引き継ぐ相手を選んでください。',
    'You’re the owner already.': 'すでにオーナーです。',
    'They aren’t in this workspace any more.': 'この人はもうこのワークスペースにいません。',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'エージェントを接続できるのは、ここにログインしているご本人だけです。',
    'You don’t have permission to connect agents.': 'エージェントを接続する権限がありません。',
    'This connection link isn’t valid.': 'この接続リンクは無効です。',
    'You don’t manage this agent.': 'あなたが管理しているエージェントではありません。',
    'Connected tools can’t manage tokens.': '連携ツールはトークンを管理できません。',
    'You don’t have permission to manage tokens.': 'トークンを管理する権限がありません。',
    'Tokens for specific projects aren’t available yet.': '特定のプロジェクト用のトークンはまだ使えません。',
    'Connected tools can’t revoke tokens.': '連携ツールはトークンを無効にできません。',
    'Webhooks need a public https URL.': 'Webhookには公開されたhttpsのURLが必要です。',
    'Give the webhook a name.': 'Webhookに名前を付けてください。',
    'A room can have 20 webhooks.': '1つのチャットに作成できるWebhookは20個までです。',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': '送信元のツールとリストを選んでください。',
    'Only a project’s channel can have a webhook that creates tasks.':
      'タスクを作成するWebhookを置けるのは、プロジェクトのチャンネルだけです。',
    'Use a signing secret of 16 characters or more.': '16文字以上の署名シークレットを使ってください。',
    'Choose a list of this project that doesn’t finish tasks.': 'このプロジェクトの、タスクを完了にしないリストを選んでください。',
    'This webhook doesn’t take a signing secret.': 'このWebhookは署名シークレットを使いません。',
    'Paste the secret the tool shows you.': 'ツールに表示されたシークレットを貼り付けてください。',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': '無効なカーソルです。',
    'You can’t change your own permissions.': '自分の権限は変更できません。',
    'Owners already have every permission.': 'オーナーはすでにすべての権限を持っています。',
    'A subtask can’t have subtasks.': 'サブタスクにはサブタスクを追加できません。',
    'A task with subtasks can’t be a subtask.': 'サブタスクのあるタスクは、サブタスクにできません。',
    'A subtask repeats with its task.': 'サブタスクは親タスクと一緒に繰り返します。',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      '時刻を設定するには、完了日から数えるのではなく、決まった日に繰り返すタスクにしてください。',
    'This task doesn’t run at a time.': 'このタスクは決まった時刻に実行されません。',
    'No agent is on this task.': 'このタスクにはエージェントがいません。',
    'A trial run can’t be paused. Stop it instead.': 'テスト実行は一時停止できません。代わりに停止してください。',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      '今テスト実行を引き受けられるエージェントがいません。すでにこのタスクに取り組んでいるか、ランナーがテスト実行に対応していない可能性があります。',
    'An agent can run at most 20 tasks at a time.': '1つのエージェントが決まった時刻に実行できるタスクは、最大20件です。',
    'A workspace can have at most 200 tasks that run at a time.': '1つのワークスペースで決まった時刻に実行できるタスクは、最大200件です。',
    'It ran less than 15 minutes ago. Try again in a few minutes.': '15分以内に実行されています。数分後にもう一度お試しください。',
    'That label belongs to another project.': '別のプロジェクトのラベルです。',
    'Slack isn’t set up on this server.': 'このサーバーではSlackが設定されていません。',
    'That link has run out. Connect Slack again.': 'リンクの期限が切れました。もう一度Slackを接続してください。',
    'Slack didn’t confirm it. Try again.': 'Slackで確認できませんでした。もう一度お試しください。',
    'That Slack workspace is connected to another Tuff workspace.': 'このSlackワークスペースは別のTuffワークスペースに接続されています。',
    'Slack didn’t answer. Try again in a moment.': 'Slackから応答がありません。しばらくしてからもう一度お試しください。',
    'Connect Slack in the workspace’s settings first.': '先にワークスペースの設定でSlackを接続してください。',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'SlackがTuffを受け付けなくなりました。オーナーが設定でもう一度接続してください。',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuffはこのチャンネルに投稿できません。プライベートチャンネルの場合は、先にアプリを追加してください。',
    'GitHub isn’t set up on this server.': 'このサーバーではGitHubが設定されていません。',
    'That link has run out. Connect GitHub again.': 'リンクの期限が切れました。もう一度GitHubを接続してください。',
    'That installation isn’t one this workspace started.': 'このワークスペースが始めたインストールではありません。',
    'That GitHub account is connected to another workspace.': 'このGitHubアカウントは別のワークスペースに接続されています。',
    'Connect GitHub in the workspace’s settings first.': '先にワークスペースの設定でGitHubを接続してください。',
    'The Tuff app can’t see that repository.': 'Tuffアプリからこのリポジトリが見えません。',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      '確認のため、リポジトリのフルネームを入力してください。公開リポジトリなので、同期されるものもすべて公開されます。',
    'GitHub didn’t confirm it. Try again.': 'GitHubで確認できませんでした。もう一度お試しください。',
    'That GitHub account is linked to somebody else.': 'このGitHubアカウントは別の人に紐付いています。',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'このインストールがあなたのものだとTuffが確認できるよう、先にアカウント設定であなたのGitHubを接続してください。',
    'Connect your own GitHub with access to that repository to link it.':
      '紐付けるには、このリポジトリにアクセスできるあなたのGitHubを接続してください。',
    'Waiting for GitHub. Try again in a moment.': 'GitHubを待っています。しばらくしてからもう一度お試しください。',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'マージできるのは、ここにログインしているご本人だけです。',
    'Connect your GitHub to merge from Tuff.': 'TuffからマージするにはGitHubを接続してください。',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'merge: true、方法（squash、merge、rebase）、headのコミットを指定してください。',
    'This can’t be merged now.': '今はマージできません。',
    'New commits were pushed. Look again before merging.': '新しいコミットがプッシュされました。マージする前にもう一度確認してください。',
    'This repository doesn’t allow that way of merging.': 'このリポジトリではこのマージ方法が許可されていません。',
    'Couldn’t reach GitHub. Try again.': 'GitHubに接続できませんでした。もう一度お試しください。',
    'GitHub refused the merge.': 'GitHubがマージを拒否しました。',
    'GitHub didn’t merge it.': 'GitHubはマージしませんでした。',
    'Your GitHub can’t see this repository.': 'あなたのGitHubからこのリポジトリが見えません。',
    'This isn’t the project’s repository.': 'このプロジェクトのリポジトリではありません。',
    'Your GitHub can’t merge into this repository.': 'あなたのGitHubではこのリポジトリにマージできません。',
    'GitHub doesn’t have this pull request.': 'GitHubにこのプルリクエストがありません。',
    'This pull request isn’t into the project’s repository.': 'このプルリクエストはプロジェクトのリポジトリ宛てではありません。',
    'This pull request is already merged.': 'このプルリクエストはすでにマージされています。',
    'This pull request is closed.': 'このプルリクエストはクローズされています。',
    'This pull request is a draft.': 'このプルリクエストは下書きです。',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'このプルリクエストはフォークからのものです。マージするならGitHubで行ってください。',
    'This pull request has conflicts. Resolve them on GitHub first.':
      'このプルリクエストにはコンフリクトがあります。先にGitHubで解決してください。',
    'Checks failed on this pull request.': 'このプルリクエストのチェックが失敗しました。',
    'Checks are still running on this pull request.': 'このプルリクエストのチェックはまだ実行中です。',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHubがまだこのプルリクエストのコンフリクトを確認しています。しばらくしてからもう一度お試しください。',
    'This branch is behind its base. Update it on GitHub first.': 'このブランチはベースより遅れています。先にGitHubで更新してください。',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'GitHubのブランチ保護により、まだマージできません。',
    'Only whoever installed the app on GitHub can connect it.': '接続できるのは、GitHubにアプリをインストールした人だけです。',
    'That repository is linked to another project.': 'このリポジトリは別のプロジェクトに紐付いています。',
    'A sample project can’t be linked to a repository.': 'サンプルプロジェクトはリポジトリに紐付けられません。',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'GitLabかGiteaを選び、リポジトリのアドレスとアクセストークンを入力してください。',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'リポジトリのアドレスではありません。https://gitlab.com/group/projectのようなアドレスを使ってください。',
    'Tuff can’t reach addresses on a private network from here.': 'Tuffはここからプライベートネットワーク上のアドレスに接続できません。',
    'Use an https address.': 'httpsのアドレスを使ってください。',
    'Couldn’t reach that server. Check the address and try again.':
      'サーバーに接続できませんでした。アドレスを確認して、もう一度お試しください。',
    'That token wasn’t accepted.': 'トークンが受け付けられませんでした。',
    'Couldn’t find that repository with this token.': 'このトークンではリポジトリが見つかりませんでした。',
    'That server didn’t accept the request. Try again.': 'サーバーがリクエストを受け付けませんでした。もう一度お試しください。',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Webhookを追加するには、トークンにMaintainerロール（Giteaでは管理者権限）が必要です。',
    'This project is linked to a GitHub repository. Unlink it first.':
      'このプロジェクトはGitHubのリポジトリに紐付いています。先に紐付けを解除してください。',
    'This project already has a repository. Disconnect it first.':
      'このプロジェクトにはすでにリポジトリがあります。先に接続を解除してください。',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'このプロジェクトはGitLabかGiteaのリポジトリに紐付いています。先に接続を解除してください。',
    'Somebody you chose isn’t on this project.': '選んだ人の中に、このプロジェクトにいない人がいます。',
    'A project needs at least one tool.': 'プロジェクトにはツールが1つ以上必要です。',
    'A link starts with http:// or https://.': 'リンクはhttp://かhttps://で始めてください。',
    'An agent can’t be on an event.': 'エージェントは予定に参加できません。',
    'An all-day event has days, not times.': '終日の予定には時刻ではなく日付を指定します。',
    'An all-day event needs its first day.': '終日の予定には開始日が必要です。',
    'An event is never done: it repeats from its first day.': '予定は完了しません。開始日から繰り返します。',
    'An event lasts a year at most.': '予定の長さは最大1年です。',
    'Choose dates within 25 years of today.': '今日から25年以内の日付を選んでください。',
    'A repeating event has to end before it starts again.': '繰り返す予定は、次が始まる前に終わる必要があります。',
    'An event needs its start and its end.': '予定には開始と終了が必要です。',
    'An event with times has no days of its own.': '時刻のある予定には、独自の日付はありません。',
    'Not a reminder this event can have.': 'この予定には設定できないリマインダーです。',
    'Not a time zone.': '正しいタイムゾーンではありません。',
    'This event can’t be saved as it is.': 'この予定は今の状態では保存できません。',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      '読み込んだ後にこの予定が変更されました。もう一度読み込み、今の内容をもとにメモや参加者を書いてください。',
    'You can put up to 20 reactions on a task.': '1つのタスクに付けられるリアクションは20個までです。',
    'The end is before the start.': '終了が開始より前になっています。',
    'That sprint belongs to another project.': '別のプロジェクトのスプリントです。',
    'A task can’t wait on itself.': 'タスクは自分自身を待てません。',
    'That would make a loop: it already waits on this task.': 'ループになります。すでにこのタスクを待っています。',
    'A task can wait on fifty things at most.': '1つのタスクが待てるのは最大50件です。',
    'That project is archived.': 'このプロジェクトはアーカイブされています。',
    'That list belongs to another project.': '別のプロジェクトのリストです。',
    'A subtask is copied with its task.': 'サブタスクは親タスクと一緒にコピーされます。',
    'Couldn’t move the task there. Try again.': 'タスクをそこに移動できませんでした。もう一度お試しください。',
    'Couldn’t put the task there. Try again.': 'タスクをそこに置けませんでした。もう一度お試しください。',
    'The end date can’t be before the start date.': '終了日を開始日より前にはできません。',
    'A copied comment keeps the words it was copied with.': 'コピーしたコメントは、コピーしたときの文言のままです。',
    'A task with more than 1,000 comments can’t be copied with them.': 'コメントが1,000件を超えるタスクは、コメントごとコピーできません。',
    'Choose another list to move the tasks to.': 'タスクの移動先として別のリストを選んでください。',
    'Choose where to move this list’s tasks.': 'このリストのタスクの移動先を選んでください。',
    'Import isn’t available yet.': 'インポートはまだ使えません。',
    'Unknown source': '不明なソースです。',
    'Couldn’t read that export. Check the file and try again.':
      'エクスポートしたファイルを読み込めませんでした。ファイルを確認して、もう一度お試しください。',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'ダイレクトメッセージは削除できませんが、退出はできます。',
    'You can only import into an empty chat.': 'インポートできるのは空のチャットだけです。',
    'Only files from Slack can be imported.': 'インポートできるのはSlackのファイルだけです。',
    'Couldn’t get that file from Slack.': 'Slackからファイルを取得できませんでした。',
    'That id is taken': 'このIDはすでに使われています。',
    'One emoji': '絵文字は1つだけにしてください。',
    'Only messages in a project can become tasks or posts.': 'タスクやお知らせにできるのは、プロジェクト内のメッセージだけです。',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': '画像のアップロードが多すぎます。あとでもう一度お試しください。',
    /* An agent renamed. */
    'Give it a name.': '名前を付けてください。',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'リストからイベントを選んでください。',
    'Turn the webhook on to send a test.': 'テストを送るには、Webhookをオンにしてください。',
    'Too many tests. Try again later.': 'テストが多すぎます。あとでもう一度お試しください。',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      '1つのワークスペースに作成できるWebhookは20個までです。先に使っていないものを削除してください。',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Authorizationヘッダーは1KBまでのプレーンテキスト1行にしてください。',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'ルーティンのURLはhttps://api.anthropic.com/v1/claude_code/routines/…/fireの形式です。',
    'A Claude Code routine needs its token.': 'Claude Codeのルーティンにはトークンが必要です。',
    'This agent has no webhook.': 'このエージェントにはWebhookがありません。',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': '変更できるアドレスがあるのはリンクだけです。',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': '今日送った招待が多すぎます。明日もう一度お試しください。',
    'Couldn’t send the invitation. Try again.': '招待を送信できませんでした。もう一度お試しください。',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'この招待のメールアドレスが正しくありません。招待を取り消して、もう一度招待してください。',
    'You can only invite people onto projects you are on.': '招待できるのは、あなたが参加しているプロジェクトだけです。',
    'Use a PNG, JPEG, GIF or WebP image.': 'PNG、JPEG、GIF、WebPの画像を使ってください。',
    'Pick one of the faces.': '顔を1つ選んでください。',
    'Images can be up to 2 MB.': '画像は2MBまでです。',
    'Only this server’s owners can create workspaces.': 'ワークスペースを作成できるのは、このサーバーのオーナーだけです。',
    'Choose at least one person on this project.': 'このプロジェクトにいる人を1人以上選んでください。',
    'This is too long to send. Make it shorter or split it up.': '長すぎて送信できません。短くするか、分けて送ってください。',
    'This is too long to save. Make it shorter or move part of it into a document.':
      '長すぎて保存できません。短くするか、一部をドキュメントに移してください。',
    'This workspace is full.': 'このワークスペースは上限に達しています。',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      'その間に変更がありました。何も削除されていません。もう一度お試しください。',
    'This workspace is out of storage.': 'このワークスペースの容量が足りません。',
    'No file': 'ファイルがありません。',
    'The display version can be up to 2 MB.': '表示用のバージョンは2MBまでです。',
    'Use a JPEG or WebP image.': 'JPEGかWebPの画像を使ってください。',
    'Only images can have a display version.': '表示用のバージョンを持てるのは画像だけです。',
    'Give 1 to 100 file ids, separated by commas.': 'ファイルIDをカンマ区切りで1〜100個指定してください。',
    'This is a document, not an uploaded file. Read it with read_doc.':
      'アップロードしたファイルではなくドキュメントです。read_docで読んでください。',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'プロジェクトか会話を指定し、ACM-41のようなタスクのハンドルをカンマ区切りで1〜50個指定してください。',
    'Only a written document can be shared to the web.': 'Webに共有できるのは、作成したドキュメントだけです。',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': '下書きは予約できません。',
    'Publish it before anyone can reply.': '返信を受けるには、先に投稿してください。',
    /* Seen by. */
    'Only a written document says who saw it.': '見た人が表示されるのは、作成したドキュメントだけです。',
    'A draft isn’t seen by anyone yet.': '下書きはまだ誰も見ていません。',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Webに共有する前に、このドキュメントをプロジェクトの全員に公開してください。',
    'Only a written document can be kept to some people.': '一部の人だけに公開できるのは、作成したドキュメントだけです。',
    'Choose people who are on this project.': 'このプロジェクトにいる人を選んでください。',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': '編集できる人を限定できるのは、作成したドキュメントだけです。',
    'Choose people who can see this document.': 'このドキュメントを見られる人を選んでください。',
    // A list an agent takes.
    'Choose an agent on this project.': 'このプロジェクトにいるエージェントを選んでください。',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': '作業を頼める人を選んでください。',
    /* An agent's settings. */
    'Choose up to 100 people.': '最大100人まで選んでください。',
    'Choose a CLI from the list.': 'リストからCLIを選んでください。',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'モデルのIDに使えるのは、英字、数字、ピリオド、ハイフン、コロン、スラッシュ、アンダースコアだけです。',
    'Choose how hard it thinks.': '推論の強さを選んでください。',
    'Choose from 1 to 8 at once.': '同時に1〜8件から選んでください。',
    'Keep the description under 255 characters.': '説明は255文字未満にしてください。',
    'Keep the instructions under 4,000 characters.': '指示は4,000文字未満にしてください。',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'このエージェントは同時に受けられる数のタスクを実行中です。しばらくしてからもう一度お試しください。',
    'A list that finishes tasks can’t have an agent.': 'タスクを完了にするリストにはエージェントを置けません。',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'このリンクは別のアカウント用です。変更を求めたアカウントでログインしてから確認してください。',
    'Open this link in a browser and confirm the change there.': 'ブラウザでこのリンクを開き、そこで変更を確認してください。',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      '変更を求めたアカウントでログインしているブラウザでこのリンクを開き、そこで確認してください。',
    'Open this link in a browser and approve the change there.': 'ブラウザでこのリンクを開き、そこで変更を承認してください。',
    'Open the link from the email and press Confirm.': 'メールのリンクを開き、「確認」を押してください。',
    'a list is taken only by an agent of its workspace': 'リストを担当できるのは、同じワークスペースのエージェントだけです。',
    'Only a written document holds pictures and files.': '画像やファイルを入れられるのは、作成したドキュメントだけです。',
    'Only a written document can be a template.': 'テンプレートにできるのは、作成したドキュメントだけです。',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'エージェント向けの指示にできるのは、作成したドキュメントだけです。',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      '先にこのドキュメントをプロジェクトの全員に公開してください。エージェントが読むのは、プロジェクト全員が読めるものだけです。',
    'Not yours to say what agents read here.': 'ここでエージェントが読むものを決める権限がありません。',
    'A project can have up to 20 documents for agents.': '1つのプロジェクトに置けるエージェント向けドキュメントは20件までです。',
    'Only a written document has a colour and an icon.': '色とアイコンがあるのは、作成したドキュメントだけです。',
    'A folder takes a colour, not an icon.': 'フォルダに設定できるのは色だけで、アイコンは設定できません。',
    'Say which file is to go for good.': '完全に削除するファイルを指定してください。',
    'No such template.': 'そのテンプレートはありません。',
    'This document isn’t shared.': 'このドキュメントは共有されていません。',
    /* A comment on words. */
    'Those words are no longer in the document.': 'その文言はもうドキュメントにありません。',
    'Choose some words to comment on.': 'コメントする文言を選んでください。',
    'Only a comment on words in a document is resolved.': '解決できるのは、ドキュメントの文言に付けたコメントだけです。',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      '読み込んだ後にドキュメントが変更されました。もう一度読み込んでから変更してください。',
    'This document is too large to add more. Remove something first.':
      'ドキュメントが大きすぎて、これ以上追加できません。先に一部を削除してください。',
    /* Some words changed in place. */
    'Send a body or edits, not both.': '本文か編集のどちらか一方を送ってください。',
    'Only a written document’s words can be edited.': '文言を編集できるのは、作成したドキュメントだけです。',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'このedit_idは過去10分間に別の編集で使われています。これらの編集には新しいedit_idを指定してください。',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      '読み込んだ後にタスクが変更されました。もう一度読み込み、今の内容をもとに説明を書いてください。',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      '読み込んだ後にお知らせが変更されました。もう一度読み込み、今の内容をもとに本文を書いてください。',
    'Send the whole set or what to add and take off, not both.': '全体の一覧か、追加・削除するものか、どちらか一方を送ってください。',
    'Read the document first and send its rev as base_rev.': '先にドキュメントを読み込み、そのrevをbase_revとして送ってください。',
    'Couldn’t move it there. Try again.': 'そこに移動できませんでした。もう一度お試しください。',
    'No preview for that link.': 'このリンクのプレビューはありません。',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'このプロジェクトのタスクに割り当てられる担当者は1人です。増やすには、プロジェクトの設定で「1つのタスクに複数の担当者」をオンにしてください。',
    /* A client older than the server. */
    'Update the server': 'サーバーを更新してください。',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': '別のプロジェクトのリストです。',
    'a sprint from another project': '別のプロジェクトのスプリントです。',
    'a task from another project': '別のプロジェクトのタスクです。',
    'a folder from another project': '別のプロジェクトのフォルダです。',
    'Say on: true or false.': 'onにtrueかfalseを指定してください。',
    'Only an agent with a runner can do this.': 'これができるのは、ランナーのあるエージェントだけです。',
    'Only whoever connected this agent or the owner can change this.':
      'これを変更できるのは、このエージェントを接続した人かオーナーだけです。',
    'a copied comment keeps the words it was copied with': 'コピーしたコメントは、コピーしたときの文言のままです。',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'フォルダではありません。',
    'a deleted folder': '削除されたフォルダです。',
    'a folder inside itself': 'フォルダは自分自身の中に入れられません。',
    'folders nested too deep': 'フォルダは4階層までです。',
    'A folder can’t go inside itself or a folder in it.': 'フォルダは、自分自身やその中のフォルダには入れられません。',
    'Folders go four levels deep at most.': 'フォルダは4階層までです。',
    'That isn’t a folder.': 'フォルダではありません。',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'format=mdかformat=htmlを指定してください。',
    'This is an uploaded file. Download it as it is.': 'アップロードしたファイルです。そのままダウンロードしてください。',
    'A link has nothing to download.': 'リンクにはダウンロードするものがありません。',
    'A folder can’t be downloaded.': 'フォルダはダウンロードできません。',
    'You’ve downloaded a lot just now. Try again in an hour.': '短時間にたくさんダウンロードしました。1時間後にもう一度お試しください。',
    'Another download is still being made. Try again in a moment.':
      '別のダウンロードをまだ準備しています。しばらくしてからもう一度お試しください。',
    'A folder holds files, not words.': 'フォルダに入るのはファイルで、文章ではありません。',
    'a message from another room': '別のチャットのメッセージです。',
    'a comment on something else': '別のものに付いたコメントです。',
    'not said yet': 'メッセージに未来の日時は使えません。',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'このセットアップリンクは使えません。サーバーのログかsetup.shにあるリンクを使ってください。',
    'This server already has an owner. Sign in.': 'このサーバーにはすでにオーナーがいます。ログインしてください。',
    'Fill in every field.': 'すべての項目を入力してください。',
    'Enter an email address to send it to.': '送信先のメールアドレスを入力してください。',
    'Enter your name, your email and a password of at least 12 characters.':
      '名前、メールアドレス、12文字以上のパスワードを入力してください。',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'このサーバーは別のメールアドレスで設定されています。OWNER_EMAILのメールアドレスを使ってください。',
    'That’s the development account. Use your own email.': '開発用のアカウントです。ご自身のメールアドレスを使ってください。',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      '送信者はtuff@example.comかTuff <tuff@example.com>の形式で入力してください。',
    'That isn’t a Resend API key.': 'ResendのAPIキーではありません。',
    'Write the server as smtp.example.com, without smtp:// or a port.':
      'サーバーはsmtp://やポートを付けずに、smtp.example.comの形式で入力してください。',
    'Use port 465, 587, 25 or 2525.': 'ポートは465、587、25、2525のいずれかを使ってください。',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'TLSなしの場合、Tuffはユーザー名とパスワードなしで、このマシンか同じネットワーク上のサーバーからのみ送信します。',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'メールはサーバーの環境変数で設定されています。そこでSMTP_URLかRESEND_API_KEYを変更してください。',
    'Enter the password. It’s asked again when the server or the user changes.':
      'パスワードを入力してください。サーバーかユーザーが変わると、もう一度入力が必要です。',
    'Enter the API key.': 'APIキーを入力してください。',
    'Couldn’t find that server. Check its name.': 'サーバーが見つかりませんでした。名前を確認してください。',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'このサーバーはプライベートネットワーク上にあります。サーバーでSMTP_ALLOW_PRIVATE=1が設定されていない限り、Tuffは公開メールサーバーにのみ送信します。',
    'Not allowed.': '許可されていません。',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'フルアクセスを与えられるのは、このエージェントを接続した人だけです。',
    'This connection can only read. Whoever connected it can give it full access.':
      'この接続は読み取り専用です。接続した人がフルアクセスを与えられます。',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'セッションは「run:」で始められません。その行はランナーが書きます。',
    'One report can say at most 1,000,000,000 tokens and $10,000.': '1回の報告で記録できるのは最大1,000,000,000トークンと$10,000です。',
    'Give tokens, dollars or both, or null to take the budget off.':
      'トークン、ドル、またはその両方を指定するか、予算をなくすにはnullを送ってください。',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'メモリを保存できるのは、自分のトークンを使うエージェントだけです。',
    'Say what to remember.': '覚えておくことを書いてください。',
    'Only someone who can stop this agent here can restart it.': 'このエージェントを再開できるのは、ここで停止できる人だけです。',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [/^That file is too big\. Files can be up to (.+) MB\.$/, (m) => `ファイルが大きすぎます。ファイルは${m[1]}MBまでです。`],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `同時に持てるトークンは${m[1]}個までです。新しく作成するには、使っていないトークンを無効にしてください。`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `1つのプロジェクトに置けるリストは${m[1]}個までです。追加するには、使っていないリストを削除してください。`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `1つのプロジェクトに置けるラベルは${m[1]}個までです。追加するには、使っていないラベルを削除してください。`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `連携ツールがコピーできるプロジェクトは1時間に${m[1]}件までです。あとでもう一度お試しください。`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `メモリがいっぱいです。保存できるのは${number(m[1]!)}文字までです。まだ必要な内容を残してupdate_docで短く書き直し、もう一度覚えてください。`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `1行は${number(m[1]!)}文字未満にしてください。`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `${m[1]}に接続できませんでした。あとでもう一度お試しください。`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `このエージェントが作業を受けるのは、${m[1]}とほかの${m[2]}人からだけです。`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `このエージェントが作業を受けるのは、${m[1]}からだけです。`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}oldが空です。置き換える文言を指定してください。`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}oldとnewはそれぞれ${m[2]}文字までです。それ以上は本文全体を書いてください。`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]}の部分が、複数の段落、見出し、リスト項目、セルにまたがっています。1回に1ブロックずつ変更してください。ブロックごとに編集を1つ送るか、本文全体を書いてください。`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}本文に${m[2]}の部分がありません。oldは、表示されている文言と完全に一致するか比べられます。スペースや大文字・小文字も含み、Markdown（**、バッククォート、#、リンクのアドレス）は含みません。もう一度読み込んで文言をコピーしてください。`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]}の部分が本文に${m[3]}か所あります。1か所だけ見つかるよう前後の文言を増やすか、すべて置き換えるにはall: trueを渡してください。`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}${m[2]}か所が置き換わります。1回の呼び出しで置き換えられるのは${m[3]}か所までです。`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => '本文が大きくなりすぎて保存できません。変更する箇所か文言を減らしてください。',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => '2つの箇所が同じメンションやタスクにかかっています。別々に見つかるよう、それぞれの前後の文言を指定してください。',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `一度にできる編集は${m[1]}個までです。`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)}読み込んだ後にドキュメントが変更されました。もう一度読み込んでください。`,
    ],
  ],
}
