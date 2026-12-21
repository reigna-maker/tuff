import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Правка ${m[1]}: ` : '')

/* A number as Russia writes it: four digits together, more in groups of three. */
const number = (written: string) => {
  const digits = written.replace(/,/g, '')
  return digits.length > 4 ? written.replace(/,/g, ' ') : digits
}

/* The form a counted word takes after a number: 1 and 21 one, 2 to 4 few, 5 and 11 many. */
const rules = new Intl.PluralRules('ru')
const plural = (written: string, forms: { one: string; few: string; many: string }) => {
  const n = Number(written.replace(/\D/g, ''))
  const kind = rules.select(n)
  return kind === 'one' ? forms.one : kind === 'few' ? forms.few : forms.many
}
/* After «не больше» and «короче» a counted word is genitive: one alone in the singular. */
const of = (written: string, one: string, other: string) => plural(written, { one, few: other, many: other })

/**
 * The Russian for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order.
 */
export const ERRORS_RU: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Верните проект из архива, чтобы опубликовать доску.',
    'Turn on Tasks before sharing the board.': 'Включите Задачи, чтобы опубликовать доску.',
    'Use a password of 8 to 200 characters.': 'Пароль должен быть от 8 до 200 символов.',
    'Share the board to the web first.': 'Сначала опубликуйте доску в интернете.',
    'This board isn’t shared.': 'Доступ к этой доске закрыт.',
    'Enter the password to see this board.': 'Введите пароль, чтобы открыть эту доску.',
    'Too many tries. Try again later.': 'Слишком много попыток. Попробуйте позже.',
    'Wrong password.': 'Неверный пароль.',
    /* A whole workspace moved. */
    'An export is already being made.': 'Экспорт уже выполняется.',
    'Choose the .zip Tuff made.': 'Выберите файл .zip, созданный Tuff.',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'Не удалось прочитать файл. Выберите файл .zip, созданный Tuff.',
    'Only the owner can export the workspace.': 'Экспортировать рабочее пространство может только владелец.',
    'Part of the archive is missing.': 'Часть архива отсутствует.',
    'That archive is too large to import here.': 'Этот архив слишком большой для импорта сюда.',
    'That isn’t a Tuff archive.': 'Это не архив Tuff.',
    'The file is still being read. Try again in a moment.': 'Файл ещё читается. Повторите попытку через минуту.',
    'There’s nothing in that archive to import.': 'В этом архиве нечего импортировать.',
    'These people were already invited.': 'Эти люди уже приглашены.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'Этот архив создан в более новой версии Tuff. Обновите этот сервер и повторите попытку.',
    'You can export three times a day. Try again tomorrow.': 'Экспортировать можно три раза в день. Повторите попытку завтра.',
    /* Mark all as read. */
    'One to five hundred room ids': 'Укажите от 1 до 500 ID чатов.',
    'A schedule’s time is set by a person, in Tuff.': 'Время расписания задаёт человек в Tuff.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Здесь пароли не используются. Войдите с кодом, отправленным на вашу почту.',
    'Open Tuff at usetuff.com to change this.': 'Чтобы изменить это, откройте Tuff на usetuff.com.',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Этой страницы не существует.',
    'This page is paused. Try again later.': 'Эта страница приостановлена. Попробуйте позже.',
    'Send your request from the page.': 'Отправьте запрос со страницы.',
    'This page has had a lot of requests today. Try again tomorrow.': 'Сегодня на эту страницу пришло много запросов. Попробуйте завтра.',
    'Couldn’t check that you’re a person. Try again.': 'Не удалось проверить, что вы человек. Попробуйте ещё раз.',
    'Enter your email address.': 'Введите адрес электронной почты.',
    'Too many requests. Try again later.': 'Слишком много запросов. Попробуйте позже.',
    'Add a title for your request.': 'Добавьте заголовок запроса.',
    'Enter your email address to send this.': 'Чтобы отправить, введите адрес электронной почты.',
    'This link has expired or was already used.': 'Срок действия ссылки истёк, или она уже использована.',
    'Couldn’t send your request. Try again.': 'Не удалось отправить запрос. Попробуйте ещё раз.',
    'That address is taken.': 'Этот адрес уже занят.',
    'A page’s name and intro can’t contain web or email addresses.':
      'Название и вступление страницы не могут содержать веб-адреса и адреса электронной почты.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'Прежний адрес этой страницы ещё 30 дней ведёт сюда. После этого его можно будет изменить снова.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Используйте от 3 до 40 строчных букв, цифр и дефисов.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Введите код из приложения-аутентификатора.',
    'That didn’t send. Write to hello@usetuff.com.': 'Не удалось отправить. Напишите на hello@usetuff.com.',
    'Connected tools can’t import.': 'Подключённые инструменты не могут импортировать.',
    'That doesn’t look like a Linear API key.': 'Это не похоже на API-ключ Linear.',
    'Linear didn’t accept that key.': 'Linear не принимает этот ключ.',
    'Linear asked us to wait. Try again in a minute.': 'Linear просит подождать. Попробуйте через минуту.',
    'Couldn’t reach Linear. Try again.': 'Не удалось связаться с Linear. Попробуйте ещё раз.',
    /* An agent's run. */
    'This run is not running.': 'Этот запуск не выполняется.',
    'This run has finished.': 'Этот запуск завершён.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      'Приостановить можно только запуск, который работает над задачей через раннер.',
    'This run is not paused.': 'Этот запуск не приостановлен.',
    'This agent can’t work on this task now.': 'Этот агент сейчас не может работать над этой задачей.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'У этого агента слишком много работы в очереди. Попробуйте позже — пока он остаётся на паузе.',
    'The agent is paused on this task. Press Continue to let it go on.':
      'Агент приостановлен на этой задаче. Нажмите «Продолжить», чтобы он продолжил.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'Раннер этого агента уже ждёт работу. Попробуйте ещё раз чуть позже.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Укажите task_id или conversation_id.',
    'This agent is reached by a runner: stop its run instead.': 'Этот агент работает через раннер: остановите его запуск.',
    'Enter your Jira site, like acme.atlassian.net.': 'Введите адрес сайта Jira, например acme.atlassian.net.',
    'Enter the email and API token you use for Jira.': 'Введите адрес электронной почты и API-токен, которые вы используете в Jira.',
    'Jira didn’t accept that email and token.': 'Jira не принимает этот адрес почты и токен.',
    'Jira couldn’t find that.': 'В Jira это не найдено.',
    'Jira asked us to wait. Try again in a minute.': 'Jira просит подождать. Попробуйте через минуту.',
    'Couldn’t reach Jira. Try again.': 'Не удалось связаться с Jira. Попробуйте ещё раз.',
    'That doesn’t look like an Asana token.': 'Это не похоже на токен Asana.',
    'Asana didn’t accept that token.': 'Asana не принимает этот токен.',
    'Asana couldn’t find that.': 'В Asana это не найдено.',
    'Asana asked us to wait. Try again in a minute.': 'Asana просит подождать. Попробуйте через минуту.',
    'Couldn’t reach Asana. Try again.': 'Не удалось связаться с Asana. Попробуйте ещё раз.',
    'That doesn’t look like a Plane API key.': 'Это не похоже на API-ключ Plane.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Введите рабочее пространство Plane, как в адресе app.plane.so/your-workspace.',
    'Plane didn’t accept that key.': 'Plane не принимает этот ключ.',
    'Plane couldn’t find that workspace.': 'В Plane нет такого рабочего пространства.',
    'Plane asked us to wait. Try again in a minute.': 'Plane просит подождать. Попробуйте через минуту.',
    'Couldn’t reach Plane. Try again.': 'Не удалось связаться с Plane. Попробуйте ещё раз.',
    'That doesn’t look like a ClickUp API token.': 'Это не похоже на API-токен ClickUp.',
    'ClickUp didn’t accept that token.': 'ClickUp не принимает этот токен.',
    'ClickUp couldn’t find those lists.': 'В ClickUp нет таких списков.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp просит подождать. Попробуйте через минуту.',
    'Couldn’t reach ClickUp. Try again.': 'Не удалось связаться с ClickUp. Попробуйте ещё раз.',
    'Choose between one and fifty lists.': 'Выберите от одного до пятидесяти списков.',
    'Choose at least one project.': 'Выберите хотя бы один проект.',
    'Choose at least one team.': 'Выберите хотя бы одну команду.',
    'An import is already running.': 'Импорт уже идёт.',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Выберите людей из этого рабочего пространства.',
    'That isn’t the file this import started with.': 'Это не тот файл, с которого начался импорт.',
    'Imports from a file are started from the web app.': 'Импорт из файла запускается в веб-приложении.',
    'You don’t have permission to create projects.': 'У вас нет прав на создание проектов.',
    'Only the workspace owner can import.': 'Импортировать может только владелец рабочего пространства.',
    'Choose a time for the reminder.': 'Выберите время напоминания.',
    'That isn’t a valid time.': 'Время указано неверно.',
    'That time has passed.': 'Это время уже прошло.',
    'Only a muted room can come back on by itself.': 'Снова включиться сам может только чат, в котором отключены уведомления.',
    'You have too many reminders set. Remove some first.': 'У вас слишком много напоминаний. Сначала уберите некоторые.',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Выберите время отправки.',
    'You have too many scheduled messages. Send or delete some first.':
      'У вас слишком много запланированных сообщений. Сначала отправьте или удалите некоторые.',
    'You can’t send messages in that room.': 'Вы не можете отправлять сообщения в этот чат.',
    'The message it replies to was deleted.': 'Сообщение, на которое это отвечает, удалено.',
    'This project is still being imported. Try again when it’s done.':
      'Этот проект ещё импортируется. Попробуйте ещё раз, когда импорт завершится.',
    'Some rows could not be read.': 'Некоторые строки не удалось прочитать.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': 'Это слишком много для одного импорта. Импортируйте частями.',
    'This text is too complex to read. Simplify it and try again.': 'Этот текст слишком сложный. Упростите его и попробуйте ещё раз.',
    'Too much is being read right now. Try again in a moment.': 'Сейчас читается слишком много. Попробуйте ещё раз чуть позже.',
    'Too many requests. Try again tomorrow.': 'Слишком много запросов. Попробуйте завтра.',
    'Too many attempts. Try again in a few minutes.': 'Слишком много попыток. Попробуйте через несколько минут.',
    'Too many attempts. Try again in a minute.': 'Слишком много попыток. Попробуйте через минуту.',
    'Too many requests. Try again in a minute.': 'Слишком много запросов. Попробуйте через минуту.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Сейчас открывается слишком много ссылок. Попробуйте ещё раз чуть позже.',
    'Couldn’t create that workspace. Try again.': 'Не удалось создать рабочее пространство. Попробуйте ещё раз.',
    'Enter the code from your authenticator app.': 'Введите код из приложения-аутентификатора.',
    'That code didn’t match. Try again.': 'Неверный код. Попробуйте ещё раз.',
    'Confirm your email first. Check your inbox for the link.':
      'Сначала подтвердите адрес электронной почты: ссылка — в письме во «Входящих».',
    'They haven’t confirmed their email yet.': 'Адрес почты этого человека ещё не подтверждён.',
    'That email address already has an account.': 'Аккаунт с этим адресом электронной почты уже есть.',
    'This link has already been used or has expired.': 'Эта ссылка уже использована, или срок её действия истёк.',
    'This invitation is no longer valid.': 'Это приглашение больше не действует.',
    'This link is no longer valid.': 'Эта ссылка больше не действует.',
    'This invitation is for a different email address.': 'Это приглашение отправлено на другой адрес электронной почты.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Примите приглашение по ссылке из письма.',
    'That email already has an account. Use its password to join.':
      'Аккаунт с этим адресом уже есть. Чтобы присоединиться, введите его пароль.',
    'Your password needs at least 12 characters.': 'Пароль должен содержать не менее 12 символов.',
    'Connected tools can’t join workspaces.': 'Подключённые инструменты не могут присоединяться к рабочим пространствам.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Введите имя.',
    'Connected tools can’t change your password.': 'Подключённые инструменты не могут менять ваш пароль.',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Управлять ссылкой на календарь можно только в самом Tuff, войдя в аккаунт.',
    'Fill in both passwords.': 'Введите оба пароля.',
    'Use at least 12 characters.': 'Используйте не менее 12 символов.',
    'Your account doesn’t have a password yet.': 'У вашего аккаунта ещё нет пароля.',
    'That didn’t match. Try again.': 'Не совпадает. Попробуйте ещё раз.',
    'Connected tools can’t change your email address.': 'Подключённые инструменты не могут менять ваш адрес электронной почты.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Подключить агента может только владелец или тот, кому владелец это разрешил.',
    'No workspace at that address.': 'По этому адресу нет рабочего пространства.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Ответить можно только на вопрос с вариантами.',
    'No such choice.': 'Такого варианта нет.',
    'Someone already answered this question.': 'На этот вопрос уже ответили.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Этот агент принимает письменные ответы только от тех, от кого берёт работу. Выберите один из его вариантов.',
    'An approval is answered with a choice.': 'На запрос одобрения отвечают выбором варианта.',
    'A board keeps no templates.': 'Доска не хранит шаблоны.',
    'Only an agent asks a question with choices.': 'Вопрос с вариантами может задать только агент.',
    'No one who can see this task can be asked.': 'Среди тех, кто видит эту задачу, некого спросить.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Ожидаются what (от 1 до 200 символов), kind (например, github.merge) и ref.',
    'Only an agent asks for approval.': 'Запросить одобрение может только агент.',
    'No one who may approve this can see this task.': 'Никто из тех, кто может это одобрить, не видит эту задачу.',
    'Only the agent that asked closes its question.': 'Закрыть вопрос может только агент, который его задал.',
    'This question is closed already.': 'Этот вопрос уже закрыт.',
    'An approval keeps the words it was asked with.': 'Текст запроса одобрения изменить нельзя.',
    'This question was closed without an answer.': 'Этот вопрос закрыт без ответа.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Укажите, что вы делаете, или null, чтобы перестать показывать статус.',
    'A thread needs its conversation_id.': 'Для ветки нужен её conversation_id.',
    'Its owner’s account is gone, so there is nobody to give it back to.': 'Аккаунта владельца больше нет, поэтому вернуть его некому.',
    'The workspace wasn’t deleted. Try again.': 'Рабочее пространство не удалено. Попробуйте ещё раз.',
    'It isn’t deleted, or its thirty days are over.': 'Оно не удалено, или тридцать дней уже прошли.',
    'Only the owner can delete the workspace.': 'Удалить рабочее пространство может только владелец.',
    'Type the workspace’s name as it’s written.': 'Введите название рабочего пространства точно так, как оно написано.',
    'An agent’s webhook needs a public https URL.': 'Вебхуку агента нужен публичный URL с https.',
    'An agent can only join projects the person who connected it is on.':
      'Агент может присоединиться только к проектам, в которых состоит подключивший его человек.',
    'Choose projects you are on.': 'Выберите проекты, в которых вы состоите.',
    'They’re no longer in this workspace.': 'Этого человека больше нет в рабочем пространстве.',
    'You are no longer in this workspace.': 'Вас больше нет в этом рабочем пространстве.',
    'Connected tools can’t change how you sign in.': 'Подключённые инструменты не могут менять способ входа.',
    'This sign-in method isn’t set up.': 'Этот способ входа не настроен.',
    'Only the Tuff app can do this.': 'Это может сделать только приложение Tuff.',
    'Start again.': 'Начните заново.',
    'This took too long. Try again.': 'Это заняло слишком много времени. Попробуйте ещё раз.',
    'That account already signs in to another Tuff account.': 'Через этот аккаунт уже входят в другой аккаунт Tuff.',
    'This is how you sign in. Set a password before removing it.': 'Так вы входите в Tuff. Прежде чем убрать этот способ, задайте пароль.',
    'Enter a valid email address.': 'Введите правильный адрес электронной почты.',
    'That’s already your email address.': 'Это уже ваш адрес электронной почты.',
    'Too many links sent this hour. Try again later.': 'За этот час отправлено слишком много ссылок. Попробуйте позже.',
    'There’s no pending email change.': 'Смена адреса электронной почты не ожидается.',
    'Your password is what’s asked for.': 'Здесь нужен ваш пароль.',
    'There is no second factor to turn off.': 'Отключать нечего: второй фактор не настроен.',
    'Too many codes sent this hour. Try again later.': 'За этот час отправлено слишком много кодов. Попробуйте позже.',
    'Two-factor authentication is already on.': 'Двухфакторная аутентификация уже включена.',
    'Enter your password.': 'Введите пароль.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Настройте двухфакторную аутентификацию в разделе «Аккаунт» в браузере или обновите приложение.',
    'Enter the code we emailed you.': 'Введите код из письма, которое мы вам отправили.',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Сначала отключите двухфакторную аутентификацию. Понадобится ваш пароль.',
    'Choose a valid time zone.': 'Выберите правильный часовой пояс.',
    'You’ve just downloaded your data. Try again in an hour.': 'Вы только что скачали свои данные. Попробуйте через час.',
    'You’re the last owner of this server. Add another owner first.':
      'Вы последний владелец этого сервера. Сначала добавьте другого владельца.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'Регистрация на этом сервере закрыта. Попросите приглашение у кого-нибудь, кто им пользуется.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Если удалить это рабочее пространство, на сервере не останется владельца, который может войти. Сначала добавьте другого владельца в настройках сервера.',
    'That account hasn’t confirmed its email yet.': 'Адрес почты этого аккаунта ещё не подтверждён.',
    'No account has that email.': 'Аккаунта с таким адресом нет.',
    'The server needs at least one owner.': 'У сервера должен быть хотя бы один владелец.',
    'Your account has no email.': 'У вашего аккаунта нет адреса электронной почты.',
    'Hand over the workspaces you own first.': 'Сначала передайте рабочие пространства, которыми вы владеете.',
    /* Leaving. */
    'You’re not in any workspace.': 'Вы не состоите ни в одном рабочем пространстве.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Вы пока не состоите ни в одном рабочем пространстве. Войдите в веб-версии, чтобы создать его или принять приглашение.',
    'You can’t leave a direct message, but you can hide it.': 'Из личной переписки нельзя выйти, но её можно скрыть.',
    'You’re the only one in this channel. Delete it instead.': 'В этом канале больше никого нет. Удалите его.',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Вы владелец этого рабочего пространства. Прежде чем выйти, передайте его другому человеку.',
    'This workspace isn’t waiting for an answer.': 'Это рабочее пространство не ждёт ответа.',
    'Say join or leave.': 'Укажите join или leave.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Вы владелец этого рабочего пространства, поэтому не можете из него выйти. Присоединитесь к нему, чтобы его передать.',
    'Connected tools can’t turn on notifications.': 'Подключённые инструменты не могут включать уведомления.',
    'Connected tools can’t send notifications.': 'Подключённые инструменты не могут отправлять уведомления.',
    'Connected tools can’t turn off notifications.': 'Подключённые инструменты не могут отключать уведомления.',
    'Connected tools can add people to a channel but not take anyone out.':
      'Подключённые инструменты могут добавлять людей в канал, но не убирать их.',
    'Sign in again to turn on notifications on this device.': 'Войдите снова, чтобы включить уведомления на этом устройстве.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Сегодня создано слишком много рабочих пространств. Попробуйте завтра.',
    'That address was just taken. Try another one.': 'Этот адрес только что заняли. Попробуйте другой.',
    'That can’t be used as an address.': 'Это нельзя использовать как адрес.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'У рабочего пространства один владелец. Передать его можно в настройках рабочего пространства.',
    'You can’t change your own role or permissions.': 'Нельзя изменить собственную роль или права.',
    'You can’t remove yourself.': 'Нельзя убрать себя.',
    'Connected tools can’t invite people.': 'Подключённые инструменты не могут приглашать людей.',
    'You don’t have permission to invite people.': 'У вас нет прав на приглашение людей.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'У рабочего пространства один владелец. Пригласите этого человека как участника, а затем передайте ему рабочее пространство в настройках.',
    'Choose at least one project for these permissions.': 'Выберите хотя бы один проект для этих прав.',
    'You can only give these permissions on projects you manage.': 'Эти права можно давать только в проектах, которыми вы управляете.',
    'Only the owner can set what someone may do in the workspace.':
      'Решать, что человеку можно делать в рабочем пространстве, может только владелец.',
    'Only the owner can hand the workspace over.': 'Передать рабочее пространство может только владелец.',
    'Choose who to hand it to.': 'Выберите, кому его передать.',
    'You’re the owner already.': 'Вы уже владелец.',
    'They aren’t in this workspace any more.': 'Этого человека больше нет в рабочем пространстве.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Подключить агента можете только вы, войдя здесь.',
    'You don’t have permission to connect agents.': 'У вас нет прав на подключение агентов.',
    'This connection link isn’t valid.': 'Эта ссылка для подключения недействительна.',
    'You don’t manage this agent.': 'Вы не управляете этим агентом.',
    'Connected tools can’t manage tokens.': 'Подключённые инструменты не могут управлять токенами.',
    'You don’t have permission to manage tokens.': 'У вас нет прав на управление токенами.',
    'Tokens for specific projects aren’t available yet.': 'Токены для отдельных проектов пока недоступны.',
    'Connected tools can’t revoke tokens.': 'Подключённые инструменты не могут отзывать токены.',
    'Webhooks need a public https URL.': 'Вебхукам нужен публичный URL с https.',
    'Give the webhook a name.': 'Введите название вебхука.',
    'A room can have 20 webhooks.': 'В чате может быть до 20 вебхуков.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Выберите, что будет отправлять в него данные, и список.',
    'Only a project’s channel can have a webhook that creates tasks.': 'Вебхук, создающий задачи, может быть только у канала проекта.',
    'Use a signing secret of 16 characters or more.': 'Используйте секрет подписи длиной от 16 символов.',
    'Choose a list of this project that doesn’t finish tasks.': 'Выберите список этого проекта, который не завершает задачи.',
    'This webhook doesn’t take a signing secret.': 'Этому вебхуку не нужен секрет подписи.',
    'Paste the secret the tool shows you.': 'Вставьте секрет, который показывает инструмент.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Неверный курсор.',
    'You can’t change your own permissions.': 'Нельзя изменить собственные права.',
    'Owners already have every permission.': 'У владельцев уже есть все права.',
    'A subtask can’t have subtasks.': 'У подзадачи не может быть подзадач.',
    'A task with subtasks can’t be a subtask.': 'Задача с подзадачами не может быть подзадачей.',
    'A subtask repeats with its task.': 'Подзадача повторяется вместе со своей задачей.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Время можно задать, только если задача повторяется по дням, а не отсчитывается от выполнения.',
    'This task doesn’t run at a time.': 'Эта задача не запускается в заданное время.',
    'No agent is on this task.': 'На этой задаче нет агента.',
    'A trial run can’t be paused. Stop it instead.': 'Пробный запуск нельзя приостановить. Остановите его.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Сейчас ни один агент не может выполнить пробный запуск. Возможно, кто-то из них уже работает над задачей или его раннер не поддерживает пробные запуски.',
    'An agent can run at most 20 tasks at a time.': 'Агент может запускать по времени не больше 20 задач.',
    'A workspace can have at most 200 tasks that run at a time.':
      'В рабочем пространстве может быть не больше 200 задач, запускаемых по времени.',
    'It ran less than 15 minutes ago. Try again in a few minutes.':
      'Последний запуск был меньше 15 минут назад. Попробуйте через несколько минут.',
    'That label belongs to another project.': 'Эта метка из другого проекта.',
    'Slack isn’t set up on this server.': 'Slack не настроен на этом сервере.',
    'That link has run out. Connect Slack again.': 'Срок действия ссылки истёк. Подключите Slack снова.',
    'Slack didn’t confirm it. Try again.': 'Подтверждение от Slack не получено. Попробуйте ещё раз.',
    'That Slack workspace is connected to another Tuff workspace.':
      'Это рабочее пространство Slack подключено к другому рабочему пространству Tuff.',
    'Slack didn’t answer. Try again in a moment.': 'Slack не отвечает. Попробуйте ещё раз чуть позже.',
    'Connect Slack in the workspace’s settings first.': 'Сначала подключите Slack в настройках рабочего пространства.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack больше не принимает Tuff. Владелец должен снова подключить его в настройках.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff не может публиковать в этом канале. В закрытый канал сначала добавьте приложение.',
    'GitHub isn’t set up on this server.': 'GitHub не настроен на этом сервере.',
    'That link has run out. Connect GitHub again.': 'Срок действия ссылки истёк. Подключите GitHub снова.',
    'That installation isn’t one this workspace started.': 'Эта установка начата не из этого рабочего пространства.',
    'That GitHub account is connected to another workspace.': 'Этот аккаунт GitHub подключён к другому рабочему пространству.',
    'Connect GitHub in the workspace’s settings first.': 'Сначала подключите GitHub в настройках рабочего пространства.',
    'The Tuff app can’t see that repository.': 'У приложения Tuff нет доступа к этому репозиторию.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Для подтверждения введите полное имя репозитория: он публичный, и всё, что с ним синхронизируется, тоже станет публичным.',
    'GitHub didn’t confirm it. Try again.': 'Подтверждение от GitHub не получено. Попробуйте ещё раз.',
    'That GitHub account is linked to somebody else.': 'Этот аккаунт GitHub привязан к другому человеку.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Сначала подключите свой GitHub в настройках аккаунта, чтобы Tuff видел, что эта установка ваша.',
    'Connect your own GitHub with access to that repository to link it.':
      'Чтобы привязать репозиторий, подключите свой GitHub с доступом к нему.',
    'Waiting for GitHub. Try again in a moment.': 'Ждём ответа GitHub. Попробуйте ещё раз чуть позже.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Выполнить слияние можете только вы, войдя здесь.',
    'Connect your GitHub to merge from Tuff.': 'Чтобы выполнять слияние из Tuff, подключите свой GitHub.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Укажите merge: true, способ (squash, merge или rebase) и head commit.',
    'This can’t be merged now.': 'Сейчас слияние невозможно.',
    'New commits were pushed. Look again before merging.': 'В ветке появились новые commit. Проверьте ещё раз перед слиянием.',
    'This repository doesn’t allow that way of merging.': 'Этот репозиторий не разрешает такой способ слияния.',
    'Couldn’t reach GitHub. Try again.': 'Не удалось связаться с GitHub. Попробуйте ещё раз.',
    'GitHub refused the merge.': 'GitHub отклонил слияние.',
    'GitHub didn’t merge it.': 'GitHub не выполнил слияние.',
    'Your GitHub can’t see this repository.': 'У вашего GitHub нет доступа к этому репозиторию.',
    'This isn’t the project’s repository.': 'Это не репозиторий проекта.',
    'Your GitHub can’t merge into this repository.': 'Ваш GitHub не может выполнять слияние в этот репозиторий.',
    'GitHub doesn’t have this pull request.': 'В GitHub нет такого pull request.',
    'This pull request isn’t into the project’s repository.': 'Этот pull request направлен не в репозиторий проекта.',
    'This pull request is already merged.': 'Этот pull request уже слит.',
    'This pull request is closed.': 'Этот pull request закрыт.',
    'This pull request is a draft.': 'Этот pull request — черновик.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Этот pull request из форка. Если нужно, выполните слияние в GitHub.',
    'This pull request has conflicts. Resolve them on GitHub first.': 'В этом pull request есть конфликты. Сначала разрешите их в GitHub.',
    'Checks failed on this pull request.': 'Проверки этого pull request не пройдены.',
    'Checks are still running on this pull request.': 'Проверки этого pull request ещё идут.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub ещё проверяет этот pull request на конфликты. Попробуйте ещё раз чуть позже.',
    'This branch is behind its base. Update it on GitHub first.': 'Эта ветка отстаёт от базовой. Сначала обновите её в GitHub.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'Защита ветки в GitHub пока не разрешает это слияние.',
    'Only whoever installed the app on GitHub can connect it.': 'Подключить приложение может только тот, кто установил его в GitHub.',
    'That repository is linked to another project.': 'Этот репозиторий привязан к другому проекту.',
    'A sample project can’t be linked to a repository.': 'Демо-проект нельзя привязать к репозиторию.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Выберите GitLab или Gitea и укажите адрес репозитория и токен доступа.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'Это не адрес репозитория. Используйте адрес вида https://gitlab.com/group/project.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff не может обращаться отсюда к адресам частной сети.',
    'Use an https address.': 'Используйте адрес https.',
    'Couldn’t reach that server. Check the address and try again.': 'Не удалось связаться с сервером. Проверьте адрес и попробуйте снова.',
    'That token wasn’t accepted.': 'Этот токен не принят.',
    'Couldn’t find that repository with this token.': 'С этим токеном репозиторий не найден.',
    'That server didn’t accept the request. Try again.': 'Сервер не принял запрос. Попробуйте снова.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Чтобы добавить вебхук, токену нужна роль Maintainer (в Gitea — права администратора).',
    'This project is linked to a GitHub repository. Unlink it first.': 'Этот проект привязан к репозиторию GitHub. Сначала отвяжите его.',
    'This project already has a repository. Disconnect it first.': 'У этого проекта уже есть репозиторий. Сначала отключите его.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Этот проект привязан к репозиторию GitLab или Gitea. Сначала отключите его.',
    'Somebody you chose isn’t on this project.': 'Кого-то из выбранных людей нет в этом проекте.',
    'A project needs at least one tool.': 'В проекте должен быть хотя бы один инструмент.',
    'A link starts with http:// or https://.': 'Ссылка должна начинаться с http:// или https://.',
    'An agent can’t be on an event.': 'Агента нельзя добавить в событие.',
    'An all-day event has days, not times.': 'У события на весь день есть только дни, без времени.',
    'An all-day event needs its first day.': 'Для события на весь день нужен первый день.',
    'An event is never done: it repeats from its first day.': 'Событие нельзя выполнить: оно повторяется от первого дня.',
    'An event lasts a year at most.': 'Событие длится не больше года.',
    'Choose dates within 25 years of today.': 'Выберите даты в пределах 25 лет от сегодняшнего дня.',
    'A repeating event has to end before it starts again.': 'Повторяющееся событие должно закончиться до того, как начнётся снова.',
    'An event needs its start and its end.': 'У события должны быть начало и конец.',
    'An event with times has no days of its own.': 'У события со временем нет отдельных дней.',
    'Not a reminder this event can have.': 'Такое напоминание для этого события недоступно.',
    'Not a time zone.': 'Такого часового пояса нет.',
    'This event can’t be saved as it is.': 'Это событие нельзя сохранить в таком виде.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'Это событие изменилось после того, как вы его прочитали. Прочитайте его снова и пишите заметки или участников по тому, что в нём сейчас.',
    'You can put up to 20 reactions on a task.': 'На задачу можно поставить до 20 реакций.',
    'The end is before the start.': 'Конец раньше начала.',
    'That sprint belongs to another project.': 'Этот спринт из другого проекта.',
    'A task can’t wait on itself.': 'Задача не может ждать саму себя.',
    'That would make a loop: it already waits on this task.': 'Получится цикл: она уже ждёт эту задачу.',
    'A task can wait on fifty things at most.': 'Задача может ждать не больше пятидесяти других.',
    'That project is archived.': 'Этот проект в архиве.',
    'That list belongs to another project.': 'Этот список из другого проекта.',
    'A subtask is copied with its task.': 'Подзадача копируется вместе со своей задачей.',
    'Couldn’t move the task there. Try again.': 'Не удалось переместить туда задачу. Попробуйте ещё раз.',
    'Couldn’t put the task there. Try again.': 'Не удалось поместить туда задачу. Попробуйте ещё раз.',
    'The end date can’t be before the start date.': 'Дата окончания не может быть раньше даты начала.',
    'A copied comment keeps the words it was copied with.': 'Скопированный комментарий сохраняет слова, с которыми его скопировали.',
    'A task with more than 1,000 comments can’t be copied with them.':
      'Задачу с более чем 1000 комментариев нельзя скопировать вместе с ними.',
    'Choose another list to move the tasks to.': 'Выберите другой список, куда переместить задачи.',
    'Choose where to move this list’s tasks.': 'Выберите, куда переместить задачи из этого списка.',
    'Import isn’t available yet.': 'Импорт пока недоступен.',
    'Unknown source': 'Неизвестный источник.',
    'Couldn’t read that export. Check the file and try again.': 'Не удалось прочитать экспорт. Проверьте файл и попробуйте ещё раз.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'Личную переписку нельзя удалить, но из неё можно выйти.',
    'You can only import into an empty chat.': 'Импортировать можно только в пустой чат.',
    'Only files from Slack can be imported.': 'Импортировать можно только файлы из Slack.',
    'Couldn’t get that file from Slack.': 'Не удалось получить этот файл из Slack.',
    'That id is taken': 'Этот ID уже занят.',
    'One emoji': 'Только один эмодзи.',
    'Only messages in a project can become tasks or posts.': 'Задачей или объявлением можно сделать только сообщение в проекте.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Загружено слишком много изображений. Попробуйте позже.',
    /* An agent renamed. */
    'Give it a name.': 'Введите название.',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Выберите события из списка.',
    'Turn the webhook on to send a test.': 'Чтобы отправить тестовое событие, включите вебхук.',
    'Too many tests. Try again later.': 'Слишком много тестов. Попробуйте позже.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'В рабочем пространстве может быть до 20 вебхуков. Сначала удалите тот, которым больше не пользуетесь.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Заголовок Authorization должен быть одной строкой обычного текста, не больше 1 КБ.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'URL рутины: https://api.anthropic.com/v1/claude_code/routines/…/fire.',
    'A Claude Code routine needs its token.': 'Рутине Claude Code нужен её токен.',
    'This agent has no webhook.': 'У этого агента нет вебхука.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Изменить адрес можно только у ссылки.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Сегодня отправлено слишком много приглашений. Попробуйте завтра.',
    'Couldn’t send the invitation. Try again.': 'Не удалось отправить приглашение. Попробуйте ещё раз.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'Адрес электронной почты в этом приглашении неверный. Отзовите его и пригласите снова.',
    'You can only invite people onto projects you are on.': 'Приглашать людей можно только в проекты, в которых вы состоите.',
    'Use a PNG, JPEG, GIF or WebP image.': 'Используйте изображение PNG, JPEG, GIF или WebP.',
    'Pick one of the faces.': 'Выберите одно из лиц.',
    'Images can be up to 2 MB.': 'Размер изображения — не больше 2 МБ.',
    'Only this server’s owners can create workspaces.': 'Создавать рабочие пространства могут только владельцы этого сервера.',
    'Choose at least one person on this project.': 'Выберите хотя бы одного человека из этого проекта.',
    'This is too long to send. Make it shorter or split it up.':
      'Слишком длинный текст для отправки. Сократите его или разделите на части.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'Слишком длинный текст для сохранения. Сократите его или перенесите часть в документ.',
    'This workspace is full.': 'Это рабочее пространство заполнено.',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      'За это время что-то изменилось. Ничего не удалено. Попробуйте ещё раз.',
    'This workspace is out of storage.': 'В этом рабочем пространстве закончилось место.',
    'No file': 'Нет файла.',
    'The display version can be up to 2 MB.': 'Версия для показа — не больше 2 МБ.',
    'Use a JPEG or WebP image.': 'Используйте изображение JPEG или WebP.',
    'Only images can have a display version.': 'Версия для показа бывает только у изображений.',
    'Give 1 to 100 file ids, separated by commas.': 'Укажите от 1 до 100 ID файлов через запятую.',
    'This is a document, not an uploaded file. Read it with read_doc.':
      'Это документ, а не загруженный файл. Прочитайте его через read_doc.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Укажите проект или чат и от 1 до 50 номеров задач вида ACM-41 через запятую.',
    'Only a written document can be shared to the web.': 'Поделиться в интернете можно только текстовым документом.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Черновик нельзя запланировать.',
    'Publish it before anyone can reply.': 'Опубликуйте его, чтобы на него могли ответить.',
    /* Seen by. */
    'Only a written document says who saw it.': 'Кто просмотрел, видно только у текстового документа.',
    'A draft isn’t seen by anyone yet.': 'Черновик пока никто не видит.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Прежде чем поделиться документом в интернете, опубликуйте его для всех в проекте.',
    'Only a written document can be kept to some people.': 'Ограничить доступ отдельными людьми можно только у текстового документа.',
    'Choose people who are on this project.': 'Выберите людей из этого проекта.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'Ограничить круг редакторов можно только у текстового документа.',
    'Choose people who can see this document.': 'Выберите людей, которые видят этот документ.',
    // A list an agent takes.
    'Choose an agent on this project.': 'Выберите агента из этого проекта.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Выберите, кто может давать ему работу.',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Выберите не больше 100 человек.',
    'Choose a CLI from the list.': 'Выберите CLI из списка.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'ID модели может содержать только буквы, цифры, точки, дефисы, двоеточия, косые черты и подчёркивания.',
    'Choose how hard it thinks.': 'Выберите уровень рассуждений.',
    'Choose from 1 to 8 at once.': 'Выберите от 1 до 8 одновременно.',
    'Keep the description under 255 characters.': 'Описание должно быть короче 255 символов.',
    'Keep the instructions under 4,000 characters.': 'Инструкции должны быть короче 4000 символов.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Этот агент уже выполняет столько задач, сколько может одновременно. Попробуйте ещё раз чуть позже.',
    'A list that finishes tasks can’t have an agent.': 'У списка, который завершает задачи, не может быть агента.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Эта ссылка для другого аккаунта. Войдите в аккаунт, из которого запросили изменение, и подтвердите.',
    'Open this link in a browser and confirm the change there.': 'Откройте ссылку в браузере и подтвердите изменение там.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Откройте ссылку в браузере, где выполнен вход в аккаунт, из которого запросили изменение, и подтвердите его там.',
    'Open this link in a browser and approve the change there.': 'Откройте ссылку в браузере и одобрите изменение там.',
    'Open the link from the email and press Confirm.': 'Откройте ссылку из письма и нажмите «Подтвердить».',
    'a list is taken only by an agent of its workspace': 'Взять список может только агент из этого рабочего пространства.',
    'Only a written document holds pictures and files.': 'Изображения и файлы можно добавить только в текстовый документ.',
    'Only a written document can be a template.': 'Шаблоном может быть только текстовый документ.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'Инструкциями для агентов может быть только текстовый документ.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Сначала опубликуйте документ для всех в проекте. Агенты читают только то, что доступно всему проекту.',
    'Not yours to say what agents read here.': 'Вы не можете решать, что здесь читают агенты.',
    'A project can have up to 20 documents for agents.': 'В проекте может быть до 20 документов для агентов.',
    'Only a written document has a colour and an icon.': 'Цвет и значок бывают только у текстового документа.',
    'A folder takes a colour, not an icon.': 'У папки может быть цвет, но не значок.',
    'Say which file is to go for good.': 'Укажите, какой файл удалить навсегда.',
    'No such template.': 'Такого шаблона нет.',
    'This document isn’t shared.': 'Доступ к этому документу не открыт.',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Этого текста больше нет в документе.',
    'Choose some words to comment on.': 'Выделите текст, который хотите прокомментировать.',
    'Only a comment on words in a document is resolved.': 'Отметить как решённый можно только комментарий к тексту документа.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Документ изменился после того, как его прочитали. Прочитайте его снова и внесите изменение.',
    'This document is too large to add more. Remove something first.':
      'Документ слишком большой, добавить больше нельзя. Сначала уберите что-нибудь.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Отправьте либо текст целиком, либо правки, но не то и другое.',
    'Only a written document’s words can be edited.': 'Править текст можно только у текстового документа.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'Этот edit_id уже использовался для других правок за последние десять минут. Укажите для этих правок новый edit_id.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'Задача изменилась после того, как вы её прочитали. Прочитайте её снова и напишите описание на основе текущего.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'Объявление изменилось после того, как вы его прочитали. Прочитайте его снова и напишите текст на основе текущего.',
    'Send the whole set or what to add and take off, not both.':
      'Отправьте либо весь набор, либо что добавить и убрать, но не то и другое.',
    'Read the document first and send its rev as base_rev.': 'Сначала прочитайте документ и отправьте его rev как base_rev.',
    'Couldn’t move it there. Try again.': 'Не удалось переместить туда. Попробуйте ещё раз.',
    'No preview for that link.': 'Для этой ссылки нет предпросмотра.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'У задачи в этом проекте может быть один исполнитель. Чтобы добавить больше, включите «Несколько исполнителей» в настройках проекта.',
    /* A client older than the server. */
    'Update the server': 'Обновите сервер.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'Этот список из другого проекта.',
    'a sprint from another project': 'Этот спринт из другого проекта.',
    'a task from another project': 'Эта задача из другого проекта.',
    'a folder from another project': 'Эта папка из другого проекта.',
    'Say on: true or false.': 'Укажите on: true или false.',
    'Only an agent with a runner can do this.': 'Это может только агент с runner.',
    'Only whoever connected this agent or the owner can change this.': 'Изменить это может только тот, кто подключил агента, или владелец.',
    'a copied comment keeps the words it was copied with': 'Скопированный комментарий сохраняет слова, с которыми его скопировали.',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'Это не папка.',
    'a deleted folder': 'Эта папка удалена.',
    'a folder inside itself': 'Папка не может быть внутри самой себя.',
    'folders nested too deep': 'Папки могут быть вложены не больше чем на четыре уровня.',
    'A folder can’t go inside itself or a folder in it.': 'Папку нельзя поместить в саму себя или во вложенную в неё папку.',
    'Folders go four levels deep at most.': 'Папки могут быть вложены не больше чем на четыре уровня.',
    'That isn’t a folder.': 'Это не папка.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Укажите format=md или format=html.',
    'This is an uploaded file. Download it as it is.': 'Это загруженный файл. Скачайте его как есть.',
    'A link has nothing to download.': 'У ссылки нечего скачивать.',
    'A folder can’t be downloaded.': 'Папку нельзя скачать.',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Вы только что скачали много файлов. Попробуйте через час.',
    'Another download is still being made. Try again in a moment.': 'Другое скачивание ещё готовится. Попробуйте ещё раз чуть позже.',
    'A folder holds files, not words.': 'В папке хранятся файлы, а не текст.',
    'a message from another room': 'Это сообщение из другого чата.',
    'a comment on something else': 'Этот комментарий относится к другому объекту.',
    'not said yet': 'У сообщения не может быть даты в будущем.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Эта ссылка для настройки не работает. Используйте ссылку из журнала сервера или setup.sh.',
    'This server already has an owner. Sign in.': 'У этого сервера уже есть владелец. Войдите.',
    'Fill in every field.': 'Заполните все поля.',
    'Enter an email address to send it to.': 'Введите адрес электронной почты, на который отправить.',
    'Enter your name, your email and a password of at least 12 characters.':
      'Введите имя, адрес электронной почты и пароль не короче 12 символов.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Этот сервер настроен на другой адрес почты. Используйте адрес из OWNER_EMAIL.',
    'That’s the development account. Use your own email.': 'Это аккаунт для разработки. Используйте свой адрес почты.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Укажите отправителя в виде tuff@example.com или Tuff <tuff@example.com>.',
    'That isn’t a Resend API key.': 'Это не API-ключ Resend.',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Укажите сервер в виде smtp.example.com, без smtp:// и порта.',
    'Use port 465, 587, 25 or 2525.': 'Используйте порт 465, 587, 25 или 2525.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Без TLS Tuff отправляет почту только через сервер на этом компьютере или в его локальной сети, без имени пользователя и пароля.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'Почта задаётся окружением сервера. Измените там SMTP_URL или RESEND_API_KEY.',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Введите пароль. Его нужно ввести снова, если изменится сервер или пользователь.',
    'Enter the API key.': 'Введите API-ключ.',
    'Couldn’t find that server. Check its name.': 'Сервер не найден. Проверьте его имя.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Этот сервер в частной сети. Tuff отправляет почту только на публичные почтовые серверы, если на сервере не задано SMTP_ALLOW_PRIVATE=1.',
    'Not allowed.': 'Не разрешено.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'Дать этому агенту полный доступ может только тот, кто его подключил.',
    'This connection can only read. Whoever connected it can give it full access.':
      'Это подключение только для чтения. Полный доступ может дать тот, кто его подключил.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Сеанс не может начинаться с «run:». Такие строки пишет раннер.',
    'One report can say at most 1,000,000,000 tokens and $10,000.':
      'В одном отчёте можно указать не больше 1 000 000 000 токенов и 10 000 $.',
    'Give tokens, dollars or both, or null to take the budget off.':
      'Укажите токены, доллары или и то и другое либо null, чтобы снять бюджет.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Память есть только у агента, через его собственный токен.',
    'Say what to remember.': 'Укажите, что запомнить.',
    'Only someone who can stop this agent here can restart it.':
      'Перезапустить этого агента может только тот, кто может его здесь остановить.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `Этот файл слишком большой. Размер файла — не больше ${m[1]!.replace('.', ',')} МБ.`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) =>
        `У вас может быть не больше ${m[1]} ${of(m[1]!, 'токена', 'токенов')} одновременно. Отзовите неиспользуемый, чтобы создать новый.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `В проекте может быть не больше ${m[1]} ${of(m[1]!, 'списка', 'списков')}. Уберите неиспользуемый, чтобы добавить новый.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `В проекте может быть не больше ${m[1]} ${of(m[1]!, 'метки', 'меток')}. Уберите неиспользуемую, чтобы добавить новую.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `Подключённый инструмент может копировать не больше ${m[1]} ${of(m[1]!, 'проекта', 'проектов')} в час. Попробуйте позже.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `Память заполнена: в ней может быть не больше ${number(m[1]!)} ${of(m[1]!, 'символа', 'символов')}. Перепишите её короче через update_doc, сохранив то, что ещё важно, и снова вызовите remember.`,
    ],
    [
      /^Keep one line under ([\d,]+) characters\.$/,
      (m) => `Строка должна быть короче ${number(m[1]!)} ${of(m[1]!, 'символа', 'символов')}.`,
    ],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `${m[1]} не отвечает. Попробуйте позже.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) =>
        `Этот агент принимает работу только от этих людей: ${m[1]} и ещё ${m[2]} ${plural(m[2]!, { one: 'человек', few: 'человека', many: 'человек' })}.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Этот агент принимает работу только от одного человека: ${m[1]}.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old пуст: укажите текст, который нужно заменить.`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) =>
        `${edit(m)}old и new — не больше ${m[2]} ${of(m[2]!, 'символа', 'символов')} каждый. Чтобы изменить больше, перепишите текст целиком.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} захватывает больше одного абзаца, заголовка, пункта списка или ячейки. Меняйте по одному блоку: отдельная правка для каждого или весь текст целиком.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} нет в тексте. old сравнивается с текстом точно в том виде, в каком он читается, — с пробелами и заглавными буквами, без Markdown (без **, обратных кавычек, # и адресов ссылок). Прочитайте текст снова и скопируйте слова.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} встречается в тексте ${m[3]} ${plural(m[3]!, { one: 'раз', few: 'раза', many: 'раз' })}. Добавьте окружающие слова, чтобы найти одно место, или передайте all: true, чтобы заменить все.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) =>
        `${edit(m)}Это заменит ${m[2]} ${plural(m[2]!, { one: 'место', few: 'места', many: 'мест' })}; один вызов заменяет не больше ${m[3]}.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'Текст станет слишком большим для сохранения. Измените меньше мест или используйте меньше слов.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => 'Два места задевают одно и то же упоминание или задачу. Добавьте окружающие слова к каждому, чтобы найти их по отдельности.',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `Не больше ${m[1]} ${of(m[1]!, 'правки', 'правок')} за раз.`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} Документ изменился после того, как его прочитали: прочитайте его снова.`,
    ],
  ],
}
