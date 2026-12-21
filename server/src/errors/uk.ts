import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Правка ${m[1]}: ` : '')

/* A number as Ukraine writes it: four digits together, more in groups of three with a space. */
const number = (written: string) => {
  const digits = written.replace(/,/g, '')
  return digits.length > 4 ? written.replace(/,/g, ' ') : digits
}

/**
 * The Ukrainian for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order. A count stands
 * after a colon or a dash, so no word has to agree with it.
 */
export const ERRORS_UK: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Поверніть проєкт з архіву, щоб опублікувати дошку.',
    'Turn on Tasks before sharing the board.': 'Увімкніть Завдання, щоб опублікувати дошку.',
    'Use a password of 8 to 200 characters.': 'Пароль має бути від 8 до 200 символів.',
    'Share the board to the web first.': 'Спочатку опублікуйте дошку в інтернеті.',
    'This board isn’t shared.': 'Доступ до цієї дошки закрито.',
    'Enter the password to see this board.': 'Введіть пароль, щоб відкрити цю дошку.',
    'Too many tries. Try again later.': 'Забагато спроб. Спробуйте пізніше.',
    'Wrong password.': 'Неправильний пароль.',
    /* A whole workspace moved. */
    'An export is already being made.': 'Експорт уже виконується.',
    'Choose the .zip Tuff made.': 'Виберіть файл .zip, створений Tuff.',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'Не вдалося прочитати файл. Виберіть файл .zip, створений Tuff.',
    'Only the owner can export the workspace.': 'Експортувати робочий простір може лише власник.',
    'Part of the archive is missing.': 'Частина архіву відсутня.',
    'That archive is too large to import here.': 'Цей архів завеликий для імпорту сюди.',
    'That isn’t a Tuff archive.': 'Це не архів Tuff.',
    'The file is still being read. Try again in a moment.': 'Файл ще читається. Спробуйте ще раз за мить.',
    'There’s nothing in that archive to import.': 'У цьому архіві немає чого імпортувати.',
    'These people were already invited.': 'Цих людей уже запрошено.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'Цей архів створено в новішій версії Tuff. Оновіть цей сервер і спробуйте ще раз.',
    'You can export three times a day. Try again tomorrow.': 'Експортувати можна тричі на день. Спробуйте ще раз завтра.',
    /* Mark all as read. */
    'One to five hundred room ids': 'Вкажіть від 1 до 500 ідентифікаторів розмов.',
    'A schedule’s time is set by a person, in Tuff.': 'Час розкладу задає людина в Tuff.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Паролі тут не використовуються. Увійдіть з кодом, надісланим на вашу пошту.',
    'Open Tuff at usetuff.com to change this.': 'Щоб змінити це, відкрийте Tuff на usetuff.com.',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Цієї сторінки не існує.',
    'This page is paused. Try again later.': 'Цю сторінку призупинено. Спробуйте пізніше.',
    'Send your request from the page.': 'Надішліть запит зі сторінки.',
    'This page has had a lot of requests today. Try again tomorrow.':
      'Сьогодні ця сторінка отримала багато запитів. Спробуйте ще раз завтра.',
    'Couldn’t check that you’re a person. Try again.': 'Не вдалося перевірити, що ви людина. Спробуйте ще раз.',
    'Enter your email address.': 'Введіть адресу електронної пошти.',
    'Too many requests. Try again later.': 'Забагато запитів. Спробуйте пізніше.',
    'Add a title for your request.': 'Додайте назву запиту.',
    'Enter your email address to send this.': 'Введіть адресу електронної пошти, щоб надіслати це.',
    'This link has expired or was already used.': 'Термін дії цього посилання минув, або його вже використано.',
    'Couldn’t send your request. Try again.': 'Не вдалося надіслати запит. Спробуйте ще раз.',
    'That address is taken.': 'Цю адресу вже зайнято.',
    'A page’s name and intro can’t contain web or email addresses.':
      'Назва й вступ сторінки не можуть містити вебадрес чи адрес електронної пошти.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'Попередня адреса цієї сторінки ще 30 днів веде сюди. Після цього її можна буде змінити знову.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Використайте від 3 до 40 малих літер, цифр і дефісів.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Введіть код із застосунку автентифікації.',
    'That didn’t send. Write to hello@usetuff.com.': 'Не вдалося надіслати. Напишіть на hello@usetuff.com.',
    'Connected tools can’t import.': 'Підключені інструменти не можуть імпортувати.',
    'That doesn’t look like a Linear API key.': 'Це не схоже на API-ключ Linear.',
    'Linear didn’t accept that key.': 'Linear не прийняв цей ключ.',
    'Linear asked us to wait. Try again in a minute.': 'Linear попросив зачекати. Спробуйте ще раз за хвилину.',
    'Couldn’t reach Linear. Try again.': 'Не вдалося зв’язатися з Linear. Спробуйте ще раз.',
    /* An agent's run. */
    'This run is not running.': 'Цей запуск не виконується.',
    'This run has finished.': 'Цей запуск завершено.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.': 'Призупинити можна лише запуск, що працює над завданням через ранер.',
    'This run is not paused.': 'Цей запуск не призупинено.',
    'This agent can’t work on this task now.': 'Цей агент зараз не може працювати над цим завданням.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'У цього агента забагато роботи в черзі. Спробуйте пізніше; він залишається призупиненим.',
    'The agent is paused on this task. Press Continue to let it go on.':
      'Агента в цьому завданні призупинено. Натисніть «Продовжити», щоб він працював далі.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'Ранер цього агента вже чекає на роботу. Спробуйте ще раз за мить.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Вкажіть task_id або conversation_id.',
    'This agent is reached by a runner: stop its run instead.': 'Цей агент працює через ранер: натомість зупиніть його запуск.',
    'Enter your Jira site, like acme.atlassian.net.': 'Введіть свій сайт Jira, наприклад acme.atlassian.net.',
    'Enter the email and API token you use for Jira.': 'Введіть електронну пошту й API-токен, які ви використовуєте для Jira.',
    'Jira didn’t accept that email and token.': 'Jira не прийняла цю пошту й токен.',
    'Jira couldn’t find that.': 'Jira цього не знайшла.',
    'Jira asked us to wait. Try again in a minute.': 'Jira попросила зачекати. Спробуйте ще раз за хвилину.',
    'Couldn’t reach Jira. Try again.': 'Не вдалося зв’язатися з Jira. Спробуйте ще раз.',
    'That doesn’t look like an Asana token.': 'Це не схоже на токен Asana.',
    'Asana didn’t accept that token.': 'Asana не прийняла цей токен.',
    'Asana couldn’t find that.': 'Asana цього не знайшла.',
    'Asana asked us to wait. Try again in a minute.': 'Asana попросила зачекати. Спробуйте ще раз за хвилину.',
    'Couldn’t reach Asana. Try again.': 'Не вдалося зв’язатися з Asana. Спробуйте ще раз.',
    'That doesn’t look like a Plane API key.': 'Це не схоже на API-ключ Plane.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Введіть свій робочий простір Plane, як в app.plane.so/your-workspace.',
    'Plane didn’t accept that key.': 'Plane не прийняв цей ключ.',
    'Plane couldn’t find that workspace.': 'Plane не знайшов цей робочий простір.',
    'Plane asked us to wait. Try again in a minute.': 'Plane попросив зачекати. Спробуйте ще раз за хвилину.',
    'Couldn’t reach Plane. Try again.': 'Не вдалося зв’язатися з Plane. Спробуйте ще раз.',
    'That doesn’t look like a ClickUp API token.': 'Це не схоже на API-токен ClickUp.',
    'ClickUp didn’t accept that token.': 'ClickUp не прийняв цей токен.',
    'ClickUp couldn’t find those lists.': 'ClickUp не знайшов ці списки.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp попросив зачекати. Спробуйте ще раз за хвилину.',
    'Couldn’t reach ClickUp. Try again.': 'Не вдалося зв’язатися з ClickUp. Спробуйте ще раз.',
    'Choose between one and fifty lists.': 'Виберіть від одного до п’ятдесяти списків.',
    'Choose at least one project.': 'Виберіть принаймні один проєкт.',
    'Choose at least one team.': 'Виберіть принаймні одну команду.',
    'An import is already running.': 'Імпорт уже виконується.',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Виберіть людей із цього робочого простору.',
    'That isn’t the file this import started with.': 'Це не той файл, з якого почався цей імпорт.',
    'Imports from a file are started from the web app.': 'Імпорт з файлу запускається у вебзастосунку.',
    'You don’t have permission to create projects.': 'У вас немає дозволу створювати проєкти.',
    'Only the workspace owner can import.': 'Імпортувати може лише власник робочого простору.',
    'Choose a time for the reminder.': 'Виберіть час нагадування.',
    'That isn’t a valid time.': 'Це недійсний час.',
    'That time has passed.': 'Цей час уже минув.',
    'Only a muted room can come back on by itself.': 'Самостійно ввімкнутися знову може лише розмова з вимкненими сповіщеннями.',
    'You have too many reminders set. Remove some first.': 'У вас забагато нагадувань. Спершу приберіть деякі.',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Виберіть час надсилання.',
    'You have too many scheduled messages. Send or delete some first.':
      'У вас забагато запланованих повідомлень. Спершу надішліть або видаліть деякі.',
    'You can’t send messages in that room.': 'Ви не можете надсилати повідомлення в цю розмову.',
    'The message it replies to was deleted.': 'Повідомлення, на яке це відповідь, видалено.',
    'This project is still being imported. Try again when it’s done.':
      'Цей проєкт ще імпортується. Спробуйте ще раз, коли імпорт завершиться.',
    'Some rows could not be read.': 'Деякі рядки не вдалося прочитати.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': 'Це забагато для одного імпорту. Імпортуйте менше за раз.',
    'This text is too complex to read. Simplify it and try again.':
      'Цей текст надто складний для читання. Спростіть його і спробуйте ще раз.',
    'Too much is being read right now. Try again in a moment.': 'Зараз читається забагато. Спробуйте ще раз за мить.',
    'Too many requests. Try again tomorrow.': 'Забагато запитів. Спробуйте ще раз завтра.',
    'Too many attempts. Try again in a few minutes.': 'Забагато спроб. Спробуйте ще раз за кілька хвилин.',
    'Too many attempts. Try again in a minute.': 'Забагато спроб. Спробуйте ще раз за хвилину.',
    'Too many requests. Try again in a minute.': 'Забагато запитів. Спробуйте ще раз за хвилину.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Зараз читається забагато посилань. Спробуйте ще раз за мить.',
    'Couldn’t create that workspace. Try again.': 'Не вдалося створити цей робочий простір. Спробуйте ще раз.',
    'Enter the code from your authenticator app.': 'Введіть код із застосунку автентифікації.',
    'That code didn’t match. Try again.': 'Код не збігається. Спробуйте ще раз.',
    'Confirm your email first. Check your inbox for the link.': 'Спершу підтвердьте електронну пошту. Пошукайте посилання у вхідних.',
    'They haven’t confirmed their email yet.': 'Ця людина ще не підтвердила електронну пошту.',
    'That email address already has an account.': 'Для цієї адреси електронної пошти вже є акаунт.',
    'This link has already been used or has expired.': 'Це посилання вже використано, або термін його дії минув.',
    'This invitation is no longer valid.': 'Це запрошення більше не дійсне.',
    'This link is no longer valid.': 'Це посилання більше не дійсне.',
    'This invitation is for a different email address.': 'Це запрошення для іншої адреси електронної пошти.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Прийміть це запрошення за посиланням у його листі.',
    'That email already has an account. Use its password to join.':
      'Для цієї пошти вже є акаунт. Щоб приєднатися, використайте його пароль.',
    'Your password needs at least 12 characters.': 'Пароль має містити щонайменше 12 символів.',
    'Connected tools can’t join workspaces.': 'Підключені інструменти не можуть приєднуватися до робочих просторів.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Введіть своє ім’я.',
    'Connected tools can’t change your password.': 'Підключені інструменти не можуть змінювати ваш пароль.',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Керувати посиланням на календар можна лише в самому Tuff, увійшовши в обліковий запис.',
    'Fill in both passwords.': 'Заповніть обидва паролі.',
    'Use at least 12 characters.': 'Використайте щонайменше 12 символів.',
    'Your account doesn’t have a password yet.': 'У вашого акаунта ще немає пароля.',
    'That didn’t match. Try again.': 'Не збігається. Спробуйте ще раз.',
    'Connected tools can’t change your email address.': 'Підключені інструменти не можуть змінювати вашу адресу електронної пошти.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Підключити агента може лише власник або той, кому власник це дозволив.',
    'No workspace at that address.': 'За цією адресою немає робочого простору.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Відповідати можна лише на запитання з варіантами.',
    'No such choice.': 'Такого варіанта немає.',
    'Someone already answered this question.': 'На це запитання вже хтось відповів.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Цей агент приймає письмові відповіді лише від людей, від яких бере роботу. Виберіть один з його варіантів.',
    'An approval is answered with a choice.': 'На запит схвалення відповідають вибором варіанта.',
    'A board keeps no templates.': 'Дошка не зберігає шаблонів.',
    'Only an agent asks a question with choices.': 'Запитання з варіантами ставить лише агент.',
    'No one who can see this task can be asked.': 'Немає нікого, хто бачить це завдання і кого можна запитати.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Очікуються what (від 1 до 200 символів), kind (наприклад, github.merge) і ref.',
    'Only an agent asks for approval.': 'Схвалення просить лише агент.',
    'No one who may approve this can see this task.': 'Ніхто з тих, хто може це схвалити, не бачить цього завдання.',
    'Only the agent that asked closes its question.': 'Закрити запитання може лише агент, який його поставив.',
    'This question is closed already.': 'Це запитання вже закрито.',
    'An approval keeps the words it was asked with.': 'Запит схвалення зберігає слова, з якими його поставлено.',
    'This question was closed without an answer.': 'Це запитання закрито без відповіді.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Вкажіть, що ви робите, або null, щоб прибрати статус.',
    'A thread needs its conversation_id.': 'Гілці потрібен її conversation_id.',
    'Its owner’s account is gone, so there is nobody to give it back to.': 'Акаунта його власника більше немає, тож повернути його нікому.',
    'The workspace wasn’t deleted. Try again.': 'Робочий простір не видалено. Спробуйте ще раз.',
    'It isn’t deleted, or its thirty days are over.': 'Його не видалено, або тридцять днів уже минули.',
    'Only the owner can delete the workspace.': 'Видалити робочий простір може лише власник.',
    'Type the workspace’s name as it’s written.': 'Введіть назву робочого простору точно так, як вона написана.',
    'An agent’s webhook needs a public https URL.': 'Вебхуку агента потрібна публічна URL-адреса https.',
    'An agent can only join projects the person who connected it is on.':
      'Агент може приєднуватися лише до проєктів, у яких є людина, що його підключила.',
    'Choose projects you are on.': 'Виберіть проєкти, у яких ви є.',
    'They’re no longer in this workspace.': 'Цієї людини більше немає в цьому робочому просторі.',
    'You are no longer in this workspace.': 'Вас більше немає в цьому робочому просторі.',
    'Connected tools can’t change how you sign in.': 'Підключені інструменти не можуть змінювати спосіб вашого входу.',
    'This sign-in method isn’t set up.': 'Цей спосіб входу не налаштовано.',
    'Only the Tuff app can do this.': 'Це може зробити лише застосунок Tuff.',
    'Start again.': 'Почніть знову.',
    'This took too long. Try again.': 'Це тривало надто довго. Спробуйте ще раз.',
    'That account already signs in to another Tuff account.': 'Цей акаунт уже використовується для входу в інший акаунт Tuff.',
    'This is how you sign in. Set a password before removing it.': 'Це ваш спосіб входу. Задайте пароль, перш ніж прибрати його.',
    'Enter a valid email address.': 'Введіть дійсну адресу електронної пошти.',
    'That’s already your email address.': 'Це вже ваша адреса електронної пошти.',
    'Too many links sent this hour. Try again later.': 'За цю годину надіслано забагато посилань. Спробуйте пізніше.',
    'There’s no pending email change.': 'Немає незавершеної зміни електронної пошти.',
    'Your password is what’s asked for.': 'Тут потрібен ваш пароль.',
    'There is no second factor to turn off.': 'Немає другого фактора, який можна вимкнути.',
    'Too many codes sent this hour. Try again later.': 'За цю годину надіслано забагато кодів. Спробуйте пізніше.',
    'Two-factor authentication is already on.': 'Двофакторну автентифікацію вже ввімкнено.',
    'Enter your password.': 'Введіть пароль.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Налаштуйте двофакторну автентифікацію в розділі «Акаунт» у браузері або оновіть застосунок.',
    'Enter the code we emailed you.': 'Введіть код, який ми надіслали вам на пошту.',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Спершу вимкніть двофакторну автентифікацію. Вам знадобиться пароль.',
    'Choose a valid time zone.': 'Виберіть дійсний часовий пояс.',
    'You’ve just downloaded your data. Try again in an hour.': 'Ви щойно скачали свої дані. Спробуйте ще раз за годину.',
    'You’re the last owner of this server. Add another owner first.': 'Ви останній власник цього сервера. Спершу додайте іншого власника.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'На цьому сервері реєстрацію закрито. Попросіть запрошення в когось, хто ним користується.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Якщо видалити цей робочий простір, на сервері не залишиться власника, який може ввійти. Спершу додайте іншого власника в налаштуваннях сервера.',
    'That account hasn’t confirmed its email yet.': 'Цей акаунт ще не підтвердив електронну пошту.',
    'No account has that email.': 'Немає акаунта з цією поштою.',
    'The server needs at least one owner.': 'Серверу потрібен принаймні один власник.',
    'Your account has no email.': 'У вашого акаунта немає електронної пошти.',
    'Hand over the workspaces you own first.': 'Спершу передайте робочі простори, якими ви володієте.',
    /* Leaving. */
    'You’re not in any workspace.': 'Ви не входите в жоден робочий простір.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Ви ще не входите в жоден робочий простір. Увійдіть у браузері, щоб створити його або прийняти запрошення.',
    'You can’t leave a direct message, but you can hide it.': 'Вийти з особистих повідомлень не можна, але їх можна приховати.',
    'You’re the only one in this channel. Delete it instead.': 'Ви єдиний учасник цього каналу. Натомість видаліть його.',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Ви власник цього робочого простору. Передайте його комусь іншому, перш ніж вийти.',
    'This workspace isn’t waiting for an answer.': 'Цей робочий простір не чекає на відповідь.',
    'Say join or leave.': 'Вкажіть join або leave.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Ви власник цього робочого простору, тож не можете вийти з нього. Приєднайтеся, щоб передати його.',
    'Connected tools can’t turn on notifications.': 'Підключені інструменти не можуть вмикати сповіщення.',
    'Connected tools can’t send notifications.': 'Підключені інструменти не можуть надсилати сповіщення.',
    'Connected tools can’t turn off notifications.': 'Підключені інструменти не можуть вимикати сповіщення.',
    'Connected tools can add people to a channel but not take anyone out.':
      'Підключені інструменти можуть додавати людей до каналу, але не прибирати їх.',
    'Sign in again to turn on notifications on this device.': 'Увійдіть знову, щоб увімкнути сповіщення на цьому пристрої.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Сьогодні забагато нових робочих просторів. Спробуйте ще раз завтра.',
    'That address was just taken. Try another one.': 'Цю адресу щойно зайняли. Спробуйте іншу.',
    'That can’t be used as an address.': 'Це не можна використати як адресу.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'У робочого простору один власник. Передайте його в налаштуваннях робочого простору.',
    'You can’t change your own role or permissions.': 'Не можна змінювати власну роль чи права.',
    'You can’t remove yourself.': 'Не можна прибрати себе.',
    'Connected tools can’t invite people.': 'Підключені інструменти не можуть запрошувати людей.',
    'You don’t have permission to invite people.': 'У вас немає дозволу запрошувати людей.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'У робочого простору один власник. Запросіть цю людину як учасника, а потім передайте їй робочий простір у налаштуваннях.',
    'Choose at least one project for these permissions.': 'Виберіть принаймні один проєкт для цих прав.',
    'You can only give these permissions on projects you manage.': 'Ці права можна давати лише в проєктах, якими ви керуєте.',
    'Only the owner can set what someone may do in the workspace.':
      'Вирішувати, що людині можна робити в робочому просторі, може лише власник.',
    'Only the owner can hand the workspace over.': 'Передати робочий простір може лише власник.',
    'Choose who to hand it to.': 'Виберіть, кому його передати.',
    'You’re the owner already.': 'Ви вже власник.',
    'They aren’t in this workspace any more.': 'Цієї людини більше немає в цьому робочому просторі.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Підключити агента можете лише ви, увійшовши тут.',
    'You don’t have permission to connect agents.': 'У вас немає дозволу підключати агентів.',
    'This connection link isn’t valid.': 'Це посилання для підключення недійсне.',
    'You don’t manage this agent.': 'Ви не керуєте цим агентом.',
    'Connected tools can’t manage tokens.': 'Підключені інструменти не можуть керувати токенами.',
    'You don’t have permission to manage tokens.': 'У вас немає дозволу керувати токенами.',
    'Tokens for specific projects aren’t available yet.': 'Токени для окремих проєктів поки недоступні.',
    'Connected tools can’t revoke tokens.': 'Підключені інструменти не можуть відкликати токени.',
    'Webhooks need a public https URL.': 'Вебхукам потрібна публічна URL-адреса https.',
    'Give the webhook a name.': 'Дайте вебхуку назву.',
    'A room can have 20 webhooks.': 'У розмові може бути до 20 вебхуків.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Виберіть джерело і список.',
    'Only a project’s channel can have a webhook that creates tasks.': 'Вебхук, що створює завдання, може бути лише в каналі проєкту.',
    'Use a signing secret of 16 characters or more.': 'Використайте секрет підпису довжиною від 16 символів.',
    'Choose a list of this project that doesn’t finish tasks.': 'Виберіть список цього проєкту, який не завершує завдання.',
    'This webhook doesn’t take a signing secret.': 'Цей вебхук не приймає секрету підпису.',
    'Paste the secret the tool shows you.': 'Вставте секрет, який показує інструмент.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Недійсний курсор.',
    'You can’t change your own permissions.': 'Не можна змінювати власні права.',
    'Owners already have every permission.': 'Власники вже мають усі права.',
    'A subtask can’t have subtasks.': 'Підзавдання не може мати підзавдань.',
    'A task with subtasks can’t be a subtask.': 'Завдання з підзавданнями не може бути підзавданням.',
    'A subtask repeats with its task.': 'Підзавдання повторюється разом зі своїм завданням.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Щоб задати час, завдання має повторюватися в певні дні, а не відлічуватися від виконання.',
    'This task doesn’t run at a time.': 'Це завдання не запускається в певний час.',
    'No agent is on this task.': 'У цьому завданні немає агента.',
    'A trial run can’t be paused. Stop it instead.': 'Пробний запуск не можна призупинити. Натомість зупиніть його.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Жоден агент тут зараз не може виконати пробний запуск. Можливо, хтось уже працює над цим завданням, або його ранер не підтримує пробних запусків.',
    'An agent can run at most 20 tasks at a time.': 'Агент може мати не більше 20 завдань із запуском у певний час.',
    'A workspace can have at most 200 tasks that run at a time.':
      'У робочому просторі може бути не більше 200 завдань із запуском у певний час.',
    'It ran less than 15 minutes ago. Try again in a few minutes.':
      'Воно запускалося менш ніж 15 хвилин тому. Спробуйте ще раз за кілька хвилин.',
    'That label belongs to another project.': 'Ця мітка належить іншому проєкту.',
    'Slack isn’t set up on this server.': 'Slack не налаштовано на цьому сервері.',
    'That link has run out. Connect Slack again.': 'Це посилання більше не дійсне. Підключіть Slack знову.',
    'Slack didn’t confirm it. Try again.': 'Slack цього не підтвердив. Спробуйте ще раз.',
    'That Slack workspace is connected to another Tuff workspace.':
      'Цей робочий простір Slack підключено до іншого робочого простору Tuff.',
    'Slack didn’t answer. Try again in a moment.': 'Slack не відповів. Спробуйте ще раз за мить.',
    'Connect Slack in the workspace’s settings first.': 'Спершу підключіть Slack у налаштуваннях робочого простору.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack перестав приймати Tuff. Власник має підключити його знову в налаштуваннях.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff не може публікувати в цьому каналі. У приватному каналі спершу додайте застосунок.',
    'GitHub isn’t set up on this server.': 'GitHub не налаштовано на цьому сервері.',
    'That link has run out. Connect GitHub again.': 'Це посилання більше не дійсне. Підключіть GitHub знову.',
    'That installation isn’t one this workspace started.': 'Це встановлення розпочато не з цього робочого простору.',
    'That GitHub account is connected to another workspace.': 'Цей акаунт GitHub підключено до іншого робочого простору.',
    'Connect GitHub in the workspace’s settings first.': 'Спершу підключіть GitHub у налаштуваннях робочого простору.',
    'The Tuff app can’t see that repository.': 'Застосунок Tuff не має доступу до цього репозиторію.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Для підтвердження введіть повну назву репозиторію: він публічний, і все, що з ним синхронізується, теж буде публічним.',
    'GitHub didn’t confirm it. Try again.': 'GitHub цього не підтвердив. Спробуйте ще раз.',
    'That GitHub account is linked to somebody else.': 'Цей акаунт GitHub пов’язано з іншою людиною.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Спершу підключіть власний GitHub у налаштуваннях акаунта, щоб Tuff бачив, що це встановлення ваше.',
    'Connect your own GitHub with access to that repository to link it.':
      'Щоб зв’язати цей репозиторій, підключіть власний GitHub з доступом до нього.',
    'Waiting for GitHub. Try again in a moment.': 'Чекаємо на GitHub. Спробуйте ще раз за мить.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Злити можете лише ви, увійшовши тут.',
    'Connect your GitHub to merge from Tuff.': 'Підключіть свій GitHub, щоб зливати з Tuff.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Вкажіть merge: true, метод (squash, merge або rebase) і головний коміт.',
    'This can’t be merged now.': 'Зараз це не можна злити.',
    'New commits were pushed. Look again before merging.': 'Надіслано нові коміти. Перегляньте ще раз перед злиттям.',
    'This repository doesn’t allow that way of merging.': 'Цей репозиторій не дозволяє такий спосіб злиття.',
    'Couldn’t reach GitHub. Try again.': 'Не вдалося зв’язатися з GitHub. Спробуйте ще раз.',
    'GitHub refused the merge.': 'GitHub відхилив злиття.',
    'GitHub didn’t merge it.': 'GitHub цього не злив.',
    'Your GitHub can’t see this repository.': 'Ваш GitHub не має доступу до цього репозиторію.',
    'This isn’t the project’s repository.': 'Це не репозиторій проєкту.',
    'Your GitHub can’t merge into this repository.': 'Ваш GitHub не може зливати в цей репозиторій.',
    'GitHub doesn’t have this pull request.': 'У GitHub немає цього pull request.',
    'This pull request isn’t into the project’s repository.': 'Цей pull request не в репозиторій проєкту.',
    'This pull request is already merged.': 'Цей pull request уже злито.',
    'This pull request is closed.': 'Цей pull request закрито.',
    'This pull request is a draft.': 'Цей pull request — чернетка.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Цей pull request з форку. Якщо ви справді цього хочете, злийте його на GitHub.',
    'This pull request has conflicts. Resolve them on GitHub first.': 'У цьому pull request є конфлікти. Спершу розв’яжіть їх на GitHub.',
    'Checks failed on this pull request.': 'Перевірки цього pull request не пройшли.',
    'Checks are still running on this pull request.': 'Перевірки цього pull request ще тривають.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub ще перевіряє цей pull request на конфлікти. Спробуйте ще раз за мить.',
    'This branch is behind its base. Update it on GitHub first.': 'Ця гілка відстає від базової. Спершу оновіть її на GitHub.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'Захист гілки на GitHub поки не дозволяє це злити.',
    'Only whoever installed the app on GitHub can connect it.': 'Підключити застосунок може лише той, хто встановив його на GitHub.',
    'That repository is linked to another project.': 'Цей репозиторій пов’язано з іншим проєктом.',
    'A sample project can’t be linked to a repository.': 'Демонстраційний проєкт не можна пов’язати з репозиторієм.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Виберіть GitLab або Gitea та вкажіть адресу репозиторію і токен доступу.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'Це не адреса репозиторію. Використайте адресу на кшталт https://gitlab.com/group/project.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff не може звертатися звідси до адрес приватної мережі.',
    'Use an https address.': 'Використайте адресу https.',
    'Couldn’t reach that server. Check the address and try again.':
      'Не вдалося зв’язатися із сервером. Перевірте адресу та спробуйте знову.',
    'That token wasn’t accepted.': 'Цей токен не прийнято.',
    'Couldn’t find that repository with this token.': 'З цим токеном репозиторій не знайдено.',
    'That server didn’t accept the request. Try again.': 'Сервер не прийняв запит. Спробуйте знову.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Щоб додати вебхук, токену потрібна роль Maintainer (у Gitea — права адміністратора).',
    'This project is linked to a GitHub repository. Unlink it first.':
      'Цей проєкт пов’язано з репозиторієм GitHub. Спершу від’єднайте його.',
    'This project already has a repository. Disconnect it first.': 'Цей проєкт уже має репозиторій. Спершу від’єднайте його.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Цей проєкт пов’язано з репозиторієм GitLab або Gitea. Спершу від’єднайте його.',
    'Somebody you chose isn’t on this project.': 'Когось із вибраних вами немає в цьому проєкті.',
    'A project needs at least one tool.': 'Проєкту потрібен принаймні один інструмент.',
    'A link starts with http:// or https://.': 'Посилання починається з http:// або https://.',
    'An agent can’t be on an event.': 'Агент не може бути учасником події.',
    'An all-day event has days, not times.': 'Подія на весь день має дні, а не час.',
    'An all-day event needs its first day.': 'Події на весь день потрібен перший день.',
    'An event is never done: it repeats from its first day.': 'Подія ніколи не буває виконаною: вона повторюється від першого дня.',
    'An event lasts a year at most.': 'Подія триває щонайбільше рік.',
    'Choose dates within 25 years of today.': 'Виберіть дати в межах 25 років від сьогодні.',
    'A repeating event has to end before it starts again.': 'Подія, що повторюється, має закінчитися до того, як почнеться знову.',
    'An event needs its start and its end.': 'Події потрібні початок і кінець.',
    'An event with times has no days of its own.': 'Подія з часом не має власних днів.',
    'Not a reminder this event can have.': 'Ця подія не підтримує такого нагадування.',
    'Not a time zone.': 'Це не часовий пояс.',
    'This event can’t be saved as it is.': 'Цю подію не можна зберегти в такому вигляді.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'Ця подія змінилася після того, як ви її прочитали. Прочитайте її знову й пишіть нотатки чи учасників за тим, що в ній зараз.',
    'You can put up to 20 reactions on a task.': 'На завдання можна поставити до 20 реакцій.',
    'The end is before the start.': 'Кінець раніше за початок.',
    'That sprint belongs to another project.': 'Цей спринт належить іншому проєкту.',
    'A task can’t wait on itself.': 'Завдання не може чекати саме на себе.',
    'That would make a loop: it already waits on this task.': 'Так вийде замкнене коло: воно вже чекає на це завдання.',
    'A task can wait on fifty things at most.': 'Завдання може чекати щонайбільше на п’ятдесят речей.',
    'That project is archived.': 'Цей проєкт архівовано.',
    'That list belongs to another project.': 'Цей список належить іншому проєкту.',
    'A subtask is copied with its task.': 'Підзавдання копіюється разом зі своїм завданням.',
    'Couldn’t move the task there. Try again.': 'Не вдалося перемістити завдання туди. Спробуйте ще раз.',
    'Couldn’t put the task there. Try again.': 'Не вдалося розмістити завдання там. Спробуйте ще раз.',
    'The end date can’t be before the start date.': 'Дата завершення не може бути раніше за дату початку.',
    'A copied comment keeps the words it was copied with.': 'Скопійований коментар зберігає слова, з якими його скопіювали.',
    'A task with more than 1,000 comments can’t be copied with them.':
      'Завдання з понад 1000 коментарів не можна скопіювати разом із ними.',
    'Choose another list to move the tasks to.': 'Виберіть інший список, куди перемістити завдання.',
    'Choose where to move this list’s tasks.': 'Виберіть, куди перемістити завдання цього списку.',
    'Import isn’t available yet.': 'Імпорт поки недоступний.',
    'Unknown source': 'Невідоме джерело.',
    'Couldn’t read that export. Check the file and try again.': 'Не вдалося прочитати цей експорт. Перевірте файл і спробуйте ще раз.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'Особисту розмову не можна видалити, але з неї можна вийти.',
    'You can only import into an empty chat.': 'Імпортувати можна лише в порожній чат.',
    'Only files from Slack can be imported.': 'Імпортувати можна лише файли зі Slack.',
    'Couldn’t get that file from Slack.': 'Не вдалося отримати цей файл зі Slack.',
    'That id is taken': 'Цей ідентифікатор уже зайнято.',
    'One emoji': 'Лише один емодзі.',
    'Only messages in a project can become tasks or posts.': 'Завданнями чи оголошеннями можуть стати лише повідомлення в проєкті.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Забагато завантажень зображень. Спробуйте пізніше.',
    /* An agent renamed. */
    'Give it a name.': 'Дайте йому ім’я.',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Виберіть події зі списку.',
    'Turn the webhook on to send a test.': 'Увімкніть вебхук, щоб надіслати тест.',
    'Too many tests. Try again later.': 'Забагато тестів. Спробуйте пізніше.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'У робочому просторі може бути до 20 вебхуків. Спершу видаліть той, який більше не використовуєте.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Заголовок Authorization має бути одним рядком звичайного тексту розміром до 1 КБ.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'URL-адреса рутини має вигляд https://api.anthropic.com/v1/claude_code/routines/…/fire.',
    'A Claude Code routine needs its token.': 'Рутині Claude Code потрібен її токен.',
    'This agent has no webhook.': 'У цього агента немає вебхука.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Адресу можна змінити лише в посилання.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Сьогодні надіслано забагато запрошень. Спробуйте ще раз завтра.',
    'Couldn’t send the invitation. Try again.': 'Не вдалося надіслати запрошення. Спробуйте ще раз.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'Адреса електронної пошти в цьому запрошенні недійсна. Відкличте його і запросіть знову.',
    'You can only invite people onto projects you are on.': 'Запрошувати людей можна лише в проєкти, у яких ви є.',
    'Use a PNG, JPEG, GIF or WebP image.': 'Використайте зображення PNG, JPEG, GIF або WebP.',
    'Pick one of the faces.': 'Виберіть одне з облич.',
    'Images can be up to 2 MB.': 'Зображення можуть мати розмір до 2 МБ.',
    'Only this server’s owners can create workspaces.': 'Створювати робочі простори можуть лише власники цього сервера.',
    'Choose at least one person on this project.': 'Виберіть принаймні одну людину з цього проєкту.',
    'This is too long to send. Make it shorter or split it up.': 'Це задовге для надсилання. Скоротіть або розділіть на частини.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'Це задовге для збереження. Скоротіть або перенесіть частину в документ.',
    'This workspace is full.': 'Цей робочий простір заповнено.',
    'Something changed in the meantime. Nothing was deleted. Try again.': 'Тим часом щось змінилося. Нічого не видалено. Спробуйте ще раз.',
    'This workspace is out of storage.': 'У цьому робочому просторі закінчилося місце.',
    'No file': 'Немає файлу.',
    'The display version can be up to 2 MB.': 'Версія для показу може мати розмір до 2 МБ.',
    'Use a JPEG or WebP image.': 'Використайте зображення JPEG або WebP.',
    'Only images can have a display version.': 'Версія для показу може бути лише в зображень.',
    'Give 1 to 100 file ids, separated by commas.': 'Вкажіть від 1 до 100 ідентифікаторів файлів через кому.',
    'This is a document, not an uploaded file. Read it with read_doc.':
      'Це документ, а не завантажений файл. Прочитайте його за допомогою read_doc.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Вкажіть проєкт або розмову і від 1 до 50 ідентифікаторів завдань, як-от ACM-41, через кому.',
    'Only a written document can be shared to the web.': 'Опублікувати в інтернеті можна лише написаний документ.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Чернетку не можна запланувати.',
    'Publish it before anyone can reply.': 'Опублікуйте його, щоб на нього можна було відповідати.',
    /* Seen by. */
    'Only a written document says who saw it.': 'Хто переглянув, показує лише написаний документ.',
    'A draft isn’t seen by anyone yet.': 'Чернетку поки ніхто не бачить.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Опублікуйте цей документ для всіх у проєкті, перш ніж публікувати його в інтернеті.',
    'Only a written document can be kept to some people.': 'Обмежити доступ кількома людьми можна лише для написаного документа.',
    'Choose people who are on this project.': 'Виберіть людей із цього проєкту.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'Обмежити, хто може редагувати, можна лише для написаного документа.',
    'Choose people who can see this document.': 'Виберіть людей, які бачать цей документ.',
    // A list an agent takes.
    'Choose an agent on this project.': 'Виберіть агента з цього проєкту.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Виберіть, хто може давати йому роботу.',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Виберіть до 100 людей.',
    'Choose a CLI from the list.': 'Виберіть CLI зі списку.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'ID моделі може містити лише літери, цифри, крапки, дефіси, двокрапки, скісні риски та підкреслення.',
    'Choose how hard it thinks.': 'Виберіть, наскільки ретельно він міркує.',
    'Choose from 1 to 8 at once.': 'Виберіть від 1 до 8 одночасно.',
    'Keep the description under 255 characters.': 'Опис має бути коротшим за 255 символів.',
    'Keep the instructions under 4,000 characters.': 'Інструкції мають бути коротшими за 4000 символів.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Цей агент уже виконує стільки завдань одночасно, скільки може. Спробуйте ще раз за мить.',
    'A list that finishes tasks can’t have an agent.': 'Список, що завершує завдання, не може мати агента.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Це посилання для іншого акаунта. Увійдіть в акаунт, який просив про зміну, а потім підтвердьте.',
    'Open this link in a browser and confirm the change there.': 'Відкрийте це посилання в браузері й підтвердьте зміну там.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Відкрийте це посилання в браузері, де ви ввійшли в акаунт, який просив про зміну, і підтвердьте її там.',
    'Open this link in a browser and approve the change there.': 'Відкрийте це посилання в браузері й схваліть зміну там.',
    'Open the link from the email and press Confirm.': 'Відкрийте посилання з листа й натисніть «Підтвердити».',
    'a list is taken only by an agent of its workspace': 'Список може брати лише агент його робочого простору.',
    'Only a written document holds pictures and files.': 'Зображення й файли може містити лише написаний документ.',
    'Only a written document can be a template.': 'Шаблоном може бути лише написаний документ.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'Інструкціями для агентів може бути лише написаний документ.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Спершу опублікуйте цей документ для всіх у проєкті. Агенти читають лише те, що може читати весь проєкт.',
    'Not yours to say what agents read here.': 'Не вам вирішувати, що тут читають агенти.',
    'A project can have up to 20 documents for agents.': 'У проєкті може бути до 20 документів для агентів.',
    'Only a written document has a colour and an icon.': 'Колір і значок є лише в написаного документа.',
    'A folder takes a colour, not an icon.': 'Папці можна задати колір, але не значок.',
    'Say which file is to go for good.': 'Вкажіть, який файл видалити назавжди.',
    'No such template.': 'Такого шаблону немає.',
    'This document isn’t shared.': 'Цей документ не опубліковано.',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Цього тексту більше немає в документі.',
    'Choose some words to comment on.': 'Виділіть текст, який хочете прокоментувати.',
    'Only a comment on words in a document is resolved.': 'Вирішити можна лише коментар до тексту в документі.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Цей документ змінився відтоді, як його прочитали. Прочитайте його знову, а потім внесіть зміну.',
    'This document is too large to add more. Remove something first.': 'Цей документ завеликий, щоб додати ще. Спершу приберіть щось.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Надішліть або вміст, або правки, але не те й інше.',
    'Only a written document’s words can be edited.': 'Редагувати текст можна лише в написаному документі.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'Цей edit_id використано для інших правок за останні десять хвилин. Дайте цим правкам новий edit_id.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'Це завдання змінилося після того, як ви його прочитали. Прочитайте його знову й напишіть опис на основі того, що в ньому зараз.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'Це оголошення змінилося після того, як ви його прочитали. Прочитайте його знову й напишіть текст на основі того, що в ньому зараз.',
    'Send the whole set or what to add and take off, not both.': 'Надішліть або весь набір, або що додати й прибрати, але не те й інше.',
    'Read the document first and send its rev as base_rev.': 'Спершу прочитайте документ і надішліть його rev як base_rev.',
    'Couldn’t move it there. Try again.': 'Не вдалося перемістити туди. Спробуйте ще раз.',
    'No preview for that link.': 'Для цього посилання немає попереднього перегляду.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'Завдання в цьому проєкті може мати одного виконавця. Щоб додати більше, увімкніть «Кілька людей на завданні» в налаштуваннях проєкту.',
    /* A client older than the server. */
    'Update the server': 'Оновіть сервер.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'Цей список належить іншому проєкту.',
    'a sprint from another project': 'Цей спринт належить іншому проєкту.',
    'a task from another project': 'Це завдання належить іншому проєкту.',
    'a folder from another project': 'Ця папка належить іншому проєкту.',
    'Say on: true or false.': 'Вкажіть on: true або false.',
    'Only an agent with a runner can do this.': 'Це може лише агент із runner.',
    'Only whoever connected this agent or the owner can change this.': 'Змінити це може лише той, хто підключив агента, або власник.',
    'a copied comment keeps the words it was copied with': 'Скопійований коментар зберігає слова, з якими його скопіювали.',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'Це не папка.',
    'a deleted folder': 'Цю папку видалено.',
    'a folder inside itself': 'Папка не може бути всередині самої себе.',
    'folders nested too deep': 'Папки можуть мати щонайбільше чотири рівні вкладеності.',
    'A folder can’t go inside itself or a folder in it.': 'Папку не можна вкласти в неї саму чи в папку всередині неї.',
    'Folders go four levels deep at most.': 'Папки можуть мати щонайбільше чотири рівні вкладеності.',
    'That isn’t a folder.': 'Це не папка.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Укажіть format=md або format=html.',
    'This is an uploaded file. Download it as it is.': 'Це завантажений файл. Скачайте його як є.',
    'A link has nothing to download.': 'У посиланні немає чого скачувати.',
    'A folder can’t be downloaded.': 'Папку не можна скачати.',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Ви щойно скачали багато. Спробуйте ще раз за годину.',
    'Another download is still being made. Try again in a moment.': 'Інше скачування ще готується. Спробуйте ще раз за мить.',
    'A folder holds files, not words.': 'Папка містить файли, а не текст.',
    'a message from another room': 'Це повідомлення з іншої розмови.',
    'a comment on something else': 'Цей коментар стосується іншого.',
    'not said yet': 'Повідомлення не може мати дату в майбутньому.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Це посилання для налаштування не працює. Використайте посилання з журналу сервера або з setup.sh.',
    'This server already has an owner. Sign in.': 'У цього сервера вже є власник. Увійдіть.',
    'Fill in every field.': 'Заповніть усі поля.',
    'Enter an email address to send it to.': 'Введіть адресу електронної пошти, на яку надіслати.',
    'Enter your name, your email and a password of at least 12 characters.':
      'Введіть ім’я, електронну пошту й пароль щонайменше з 12 символів.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Цей сервер налаштовано на іншу пошту. Використайте ту, що в OWNER_EMAIL.',
    'That’s the development account. Use your own email.': 'Це акаунт для розробки. Використайте власну пошту.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Укажіть відправника як tuff@example.com або Tuff <tuff@example.com>.',
    'That isn’t a Resend API key.': 'Це не API-ключ Resend.',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Укажіть сервер як smtp.example.com, без smtp:// і порту.',
    'Use port 465, 587, 25 or 2525.': 'Використайте порт 465, 587, 25 або 2525.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Без TLS Tuff надсилає лише через сервер на цій машині або в її власній мережі, без користувача й пароля.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'Пошту задає середовище сервера. Змініть там SMTP_URL або RESEND_API_KEY.',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Введіть пароль. Його буде запитано знову, коли зміниться сервер або користувач.',
    'Enter the API key.': 'Введіть API-ключ.',
    'Couldn’t find that server. Check its name.': 'Не вдалося знайти цей сервер. Перевірте його назву.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Цей сервер у приватній мережі. Tuff надсилає лише на публічні поштові сервери, якщо на сервері не задано SMTP_ALLOW_PRIVATE=1.',
    'Not allowed.': 'Не дозволено.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'Дати цьому агентові повний доступ може лише той, хто його підключив.',
    'This connection can only read. Whoever connected it can give it full access.':
      'Це підключення може лише читати. Повний доступ може дати той, хто його підключив.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Сесія не може починатися з «run:». Такі рядки пише ранер.',
    'One report can say at most 1,000,000,000 tokens and $10,000.': 'Один звіт може містити щонайбільше 1 000 000 000 токенів і 10 000 $.',
    'Give tokens, dollars or both, or null to take the budget off.': 'Вкажіть токени, долари або те й інше, чи null, щоб прибрати бюджет.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Пам’ять веде лише агент, через власний токен.',
    'Say what to remember.': 'Вкажіть, що запам’ятати.',
    'Only someone who can stop this agent here can restart it.': 'Перезапустити цього агента може лише той, хто може його тут зупинити.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `Цей файл завеликий. Файли можуть мати розмір до ${m[1]!.replace('.', ',')} МБ.`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `Максимальна кількість токенів одночасно — ${m[1]}. Відкличте той, яким не користуєтеся, щоб створити інший.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `Максимальна кількість списків у проєкті — ${m[1]}. Приберіть той, яким не користуєтеся, щоб додати інший.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `Максимальна кількість міток у проєкті — ${m[1]}. Приберіть ту, якою не користуєтеся, щоб додати іншу.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `Підключений інструмент може копіювати проєкти не частіше, ніж ${m[1]} на годину. Спробуйте пізніше.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `Вашу пам’ять заповнено: максимальна кількість символів — ${number(m[1]!)}. Перепишіть її коротше за допомогою update_doc, залишивши те, що досі важливо, і запам’ятайте знову.`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Рядок має бути коротшим, ніж ${number(m[1]!)} символів.`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Не вдалося зв’язатися з ${m[1]}. Спробуйте пізніше.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `Цей агент бере роботу лише від таких людей: ${m[1]} і ще ${m[2]}.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Цей агент бере роботу лише від однієї людини: ${m[1]}.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old порожнє: вкажіть слова, які треба замінити.`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old і new можуть мати щонайбільше ${m[2]} символів кожне. Для більшого напишіть увесь вміст.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} охоплює більше ніж один абзац, заголовок, пункт списку чи клітинку. Змінюйте по одному блоку: окрема правка для кожного або весь вміст.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} немає у вмісті. old порівнюється зі словами так, як вони читаються, точно — з пробілами й великими літерами, без Markdown (без **, зворотних лапок, # і адрес посилань). Прочитайте знову й скопіюйте слова.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} трапляється у вмісті кілька разів (${m[3]}). Додайте більше слів довкола, щоб воно знаходилося один раз, або передайте all: true, щоб замінити всі.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}Це замінило б кілька місць (${m[2]}); один виклик замінює щонайбільше ${m[3]}.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'Вміст став би завеликим для збереження. Змініть менше місць або менше слів.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => 'Два з місць зачіпають ту саму згадку чи завдання. Додайте слова довкола кожного, щоб вони знаходилися окремо.',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `Максимальна кількість правок за раз — ${m[1]}.`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} Документ змінився відтоді, як його прочитали: прочитайте його знову.`,
    ],
  ],
}
