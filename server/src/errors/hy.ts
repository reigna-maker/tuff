import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Խմբագրում ${m[1]}․ ` : '')

/* A number as Armenia writes it: four digits together, more in groups of three. */
const number = (written: string) => {
  const digits = written.replace(/,/g, '')
  return digits.length > 4 ? written.replace(/,/g, ' ') : digits
}

/**
 * The Armenian for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order.
 */
export const ERRORS_HY: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Տախտակով կիսվելուց առաջ նախագիծը հանեք արխիվից։',
    'Turn on Tasks before sharing the board.': 'Տախտակով կիսվելուց առաջ միացրեք Առաջադրանքները։',
    'Use a password of 8 to 200 characters.': 'Օգտագործեք 8-ից 200 նիշից բաղկացած գաղտնաբառ։',
    'Share the board to the web first.': 'Նախ կիսվեք տախտակով համացանցում։',
    'This board isn’t shared.': 'Այս տախտակը կիսված չէ։',
    'Enter the password to see this board.': 'Մուտքագրեք գաղտնաբառը՝ այս տախտակը տեսնելու համար։',
    'Too many tries. Try again later.': 'Չափազանց շատ փորձեր։ Փորձեք ավելի ուշ։',
    'Wrong password.': 'Սխալ գաղտնաբառ։',
    /* A whole workspace moved. */
    'An export is already being made.': 'Արտահանումն արդեն ընթացքում է։',
    'Choose the .zip Tuff made.': 'Ընտրեք Tuff-ի ստեղծած .zip ֆայլը։',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'Չհաջողվեց կարդալ ֆայլը։ Ընտրեք Tuff-ի ստեղծած .zip ֆայլը։',
    'Only the owner can export the workspace.': 'Աշխատանքային տարածքը կարող է արտահանել միայն սեփականատերը։',
    'Part of the archive is missing.': 'Արխիվի մի մասը բացակայում է։',
    'That archive is too large to import here.': 'Այս արխիվը չափազանց մեծ է այստեղ ներմուծելու համար։',
    'That isn’t a Tuff archive.': 'Սա Tuff-ի արխիվ չէ։',
    'The file is still being read. Try again in a moment.': 'Ֆայլը դեռ կարդացվում է։ Փորձեք մի փոքր ուշ։',
    'There’s nothing in that archive to import.': 'Այս արխիվում ներմուծելու բան չկա։',
    'These people were already invited.': 'Այս մարդիկ արդեն հրավիրված են։',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'Այս արխիվը Tuff-ի ավելի նոր տարբերակից է։ Թարմացրեք այս սերվերը և նորից փորձեք։',
    'You can export three times a day. Try again tomorrow.': 'Կարող եք արտահանել օրական երեք անգամ։ Փորձեք վաղը։',
    /* Mark all as read. */
    'One to five hundred room ids': 'Նշեք 1-ից 500 չատի ID։',
    'A schedule’s time is set by a person, in Tuff.': 'Ժամանակացույցի ժամը սահմանում է մարդը՝ Tuff-ում։',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Այստեղ գաղտնաբառեր չեն օգտագործվում։ Մուտք գործեք Ձեր էլ. փոստին ուղարկված կոդով։',
    'Open Tuff at usetuff.com to change this.': 'Բացեք Tuff-ը usetuff.com-ում՝ սա փոխելու համար։',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Այս էջը գոյություն չունի։',
    'This page is paused. Try again later.': 'Այս էջը դադարեցված է։ Նորից փորձեք ավելի ուշ։',
    'Send your request from the page.': 'Ուղարկեք Ձեր հարցումն էջից։',
    'This page has had a lot of requests today. Try again tomorrow.': 'Այս էջն այսօր շատ հարցումներ է ստացել։ Նորից փորձեք վաղը։',
    'Couldn’t check that you’re a person. Try again.': 'Չհաջողվեց ստուգել, որ Դուք մարդ եք։ Նորից փորձեք։',
    'Enter your email address.': 'Մուտքագրեք Ձեր էլ. հասցեն։',
    'Too many requests. Try again later.': 'Չափազանց շատ հարցումներ։ Նորից փորձեք ավելի ուշ։',
    'Add a title for your request.': 'Ավելացրեք Ձեր հարցման վերնագիրը։',
    'Enter your email address to send this.': 'Մուտքագրեք Ձեր էլ. հասցեն՝ սա ուղարկելու համար։',
    'This link has expired or was already used.': 'Այս հղման ժամկետն անցել է, կամ այն արդեն օգտագործվել է։',
    'Couldn’t send your request. Try again.': 'Չհաջողվեց ուղարկել Ձեր հարցումը։ Նորից փորձեք։',
    'That address is taken.': 'Այդ հասցեն զբաղված է։',
    'A page’s name and intro can’t contain web or email addresses.':
      'Էջի անունը և ներածությունը չեն կարող պարունակել վեբ կամ էլ. հասցեներ։',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'Այս էջի նախորդ հասցեն 30 օր շարունակում է բերել այստեղ։ Դրանից հետո կկարողանաք նորից փոխել այն։',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Օգտագործեք 3-ից 40 փոքրատառ, թվեր և գծիկներ։',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Մուտքագրեք կոդ Ձեր նույնականացման հավելվածից։',
    'That didn’t send. Write to hello@usetuff.com.': 'Չուղարկվեց։ Գրեք hello@usetuff.com հասցեին։',
    'Connected tools can’t import.': 'Միացված գործիքները չեն կարող ներմուծել։',
    'That doesn’t look like a Linear API key.': 'Սա Linear-ի API բանալու նման չէ։',
    'Linear didn’t accept that key.': 'Linear-ը չընդունեց այդ բանալին։',
    'Linear asked us to wait. Try again in a minute.': 'Linear-ը խնդրեց սպասել։ Նորից փորձեք մեկ րոպեից։',
    'Couldn’t reach Linear. Try again.': 'Չհաջողվեց կապվել Linear-ի հետ։ Նորից փորձեք։',
    /* An agent's run. */
    'This run is not running.': 'Այս գործարկումն ընթացքում չէ։',
    'This run has finished.': 'Այս գործարկումն ավարտվել է։',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      'Կարելի է դադար տալ միայն այն գործարկմանը, որն աշխատում է առաջադրանքի վրա runner-ի միջոցով։',
    'This run is not paused.': 'Այս գործարկումը դադարեցված չէ։',
    'This agent can’t work on this task now.': 'Այս գործակալը հիմա չի կարող աշխատել այս առաջադրանքի վրա։',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'Այս գործակալը չափազանց շատ սպասող աշխատանք ունի։ Նորից փորձեք ավելի ուշ․ այն մնում է դադարի մեջ։',
    'The agent is paused on this task. Press Continue to let it go on.':
      'Գործակալը դադարեցված է այս առաջադրանքում։ Սեղմեք Շարունակել, որպեսզի այն շարունակի։',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'Այս գործակալի runner-ն արդեն սպասում է աշխատանքի։ Նորից փորձեք մի պահից։',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Նշեք task_id-ն կամ conversation_id-ն։',
    'This agent is reached by a runner: stop its run instead.':
      'Այս գործակալն աշխատում է runner-ի միջոցով․ փոխարենը կանգնեցրեք նրա գործարկումը։',
    'Enter your Jira site, like acme.atlassian.net.': 'Մուտքագրեք Ձեր Jira կայքը, օրինակ՝ acme.atlassian.net։',
    'Enter the email and API token you use for Jira.': 'Մուտքագրեք էլ. հասցեն և API թոքենը, որոնք օգտագործում եք Jira-ում։',
    'Jira didn’t accept that email and token.': 'Jira-ն չընդունեց այդ էլ. հասցեն և թոքենը։',
    'Jira couldn’t find that.': 'Jira-ն դա չգտավ։',
    'Jira asked us to wait. Try again in a minute.': 'Jira-ն խնդրեց սպասել։ Նորից փորձեք մեկ րոպեից։',
    'Couldn’t reach Jira. Try again.': 'Չհաջողվեց կապվել Jira-ի հետ։ Նորից փորձեք։',
    'That doesn’t look like an Asana token.': 'Սա Asana-ի թոքենի նման չէ։',
    'Asana didn’t accept that token.': 'Asana-ն չընդունեց այդ թոքենը։',
    'Asana couldn’t find that.': 'Asana-ն դա չգտավ։',
    'Asana asked us to wait. Try again in a minute.': 'Asana-ն խնդրեց սպասել։ Նորից փորձեք մեկ րոպեից։',
    'Couldn’t reach Asana. Try again.': 'Չհաջողվեց կապվել Asana-ի հետ։ Նորից փորձեք։',
    'That doesn’t look like a Plane API key.': 'Սա Plane-ի API բանալու նման չէ։',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Մուտքագրեք Ձեր Plane աշխատանքային տարածքը, ինչպես app.plane.so/your-workspace-ում։',
    'Plane didn’t accept that key.': 'Plane-ը չընդունեց այդ բանալին։',
    'Plane couldn’t find that workspace.': 'Plane-ը չգտավ այդ աշխատանքային տարածքը։',
    'Plane asked us to wait. Try again in a minute.': 'Plane-ը խնդրեց սպասել։ Նորից փորձեք մեկ րոպեից։',
    'Couldn’t reach Plane. Try again.': 'Չհաջողվեց կապվել Plane-ի հետ։ Նորից փորձեք։',
    'That doesn’t look like a ClickUp API token.': 'Սա ClickUp-ի API թոքենի նման չէ։',
    'ClickUp didn’t accept that token.': 'ClickUp-ը չընդունեց այդ թոքենը։',
    'ClickUp couldn’t find those lists.': 'ClickUp-ը չգտավ այդ ցուցակները։',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp-ը խնդրեց սպասել։ Նորից փորձեք մեկ րոպեից։',
    'Couldn’t reach ClickUp. Try again.': 'Չհաջողվեց կապվել ClickUp-ի հետ։ Նորից փորձեք։',
    'Choose between one and fifty lists.': 'Ընտրեք մեկից հիսուն ցուցակ։',
    'Choose at least one project.': 'Ընտրեք առնվազն մեկ նախագիծ։',
    'Choose at least one team.': 'Ընտրեք առնվազն մեկ թիմ։',
    'An import is already running.': 'Ներմուծումն արդեն ընթացքում է։',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Ընտրեք այս աշխատանքային տարածքի մարդկանց։',
    'That isn’t the file this import started with.': 'Սա այն ֆայլը չէ, որով սկսվել է այս ներմուծումը։',
    'Imports from a file are started from the web app.': 'Ֆայլից ներմուծումները սկսվում են վեբ հավելվածից։',
    'You don’t have permission to create projects.': 'Դուք նախագծեր ստեղծելու իրավունք չունեք։',
    'Only the workspace owner can import.': 'Միայն աշխատանքային տարածքի սեփականատերը կարող է ներմուծել։',
    'Choose a time for the reminder.': 'Ընտրեք հիշեցման ժամը։',
    'That isn’t a valid time.': 'Սա վավեր ժամ չէ։',
    'That time has passed.': 'Այդ ժամն արդեն անցել է։',
    'Only a muted room can come back on by itself.': 'Միայն անձայնացված չատը կարող է ինքնուրույն նորից միանալ։',
    'You have too many reminders set. Remove some first.': 'Չափազանց շատ հիշեցումներ ունեք։ Նախ հեռացրեք մի քանիսը։',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Ընտրեք, թե երբ ուղարկել այն։',
    'You have too many scheduled messages. Send or delete some first.':
      'Չափազանց շատ պլանավորված հաղորդագրություններ ունեք։ Նախ ուղարկեք կամ ջնջեք մի քանիսը։',
    'You can’t send messages in that room.': 'Դուք չեք կարող հաղորդագրություններ ուղարկել այդ չատում։',
    'The message it replies to was deleted.': 'Հաղորդագրությունը, որին այն պատասխանում է, ջնջվել է։',
    'This project is still being imported. Try again when it’s done.': 'Այս նախագիծը դեռ ներմուծվում է։ Նորից փորձեք, երբ ավարտվի։',
    'Some rows could not be read.': 'Որոշ տողեր հնարավոր չեղավ կարդալ։',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.':
      'Սա չափազանց շատ է միանգամից ներմուծելու համար։ Ներմուծեք ավելի քիչ՝ ամեն անգամ։',
    'This text is too complex to read. Simplify it and try again.':
      'Այս տեքստը չափազանց բարդ է կարդալու համար։ Պարզեցրեք այն և նորից փորձեք։',
    'Too much is being read right now. Try again in a moment.': 'Հիմա չափազանց շատ բան է կարդացվում։ Նորից փորձեք մի պահից։',
    'Too many requests. Try again tomorrow.': 'Չափազանց շատ հարցումներ։ Նորից փորձեք վաղը։',
    'Too many attempts. Try again in a few minutes.': 'Չափազանց շատ փորձեր։ Նորից փորձեք մի քանի րոպեից։',
    'Too many attempts. Try again in a minute.': 'Չափազանց շատ փորձեր։ Նորից փորձեք մեկ րոպեից։',
    'Too many requests. Try again in a minute.': 'Չափազանց շատ հարցումներ։ Նորից փորձեք մեկ րոպեից։',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Չափազանց շատ հղումներ են կարդացվում։ Նորից փորձեք մի պահից։',
    'Couldn’t create that workspace. Try again.': 'Չհաջողվեց ստեղծել այդ աշխատանքային տարածքը։ Նորից փորձեք։',
    'Enter the code from your authenticator app.': 'Մուտքագրեք Ձեր նույնականացման հավելվածի կոդը։',
    'That code didn’t match. Try again.': 'Այդ կոդը չհամընկավ։ Նորից փորձեք։',
    'Confirm your email first. Check your inbox for the link.': 'Նախ հաստատեք Ձեր էլ. հասցեն։ Հղումը փնտրեք Ձեր փոստարկղում։',
    'They haven’t confirmed their email yet.': 'Նրանք դեռ չեն հաստատել իրենց էլ. հասցեն։',
    'That email address already has an account.': 'Այդ էլ. հասցեով արդեն հաշիվ կա։',
    'This link has already been used or has expired.': 'Այս հղումն արդեն օգտագործվել է, կամ դրա ժամկետն անցել է։',
    'This invitation is no longer valid.': 'Այս հրավերն այլևս վավեր չէ։',
    'This link is no longer valid.': 'Այս հղումն այլևս վավեր չէ։',
    'This invitation is for a different email address.': 'Այս հրավերն այլ էլ. հասցեի համար է։',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Ընդունեք այս հրավերը դրա նամակի հղումից։',
    'That email already has an account. Use its password to join.':
      'Այդ էլ. հասցեով արդեն հաշիվ կա։ Միանալու համար օգտագործեք դրա գաղտնաբառը։',
    'Your password needs at least 12 characters.': 'Ձեր գաղտնաբառը պետք է ունենա առնվազն 12 նիշ։',
    'Connected tools can’t join workspaces.': 'Միացված գործիքները չեն կարող միանալ աշխատանքային տարածքների։',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Մուտքագրեք Ձեր անունը։',
    'Connected tools can’t change your password.': 'Միացված գործիքները չեն կարող փոխել Ձեր գաղտնաբառը։',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Օրացույցի հղումը կարող եք կառավարել միայն Tuff-ից՝ մուտք գործած։',
    'Fill in both passwords.': 'Լրացրեք երկու գաղտնաբառերը։',
    'Use at least 12 characters.': 'Օգտագործեք առնվազն 12 նիշ։',
    'Your account doesn’t have a password yet.': 'Ձեր հաշիվը դեռ գաղտնաբառ չունի։',
    'That didn’t match. Try again.': 'Չհամընկավ։ Նորից փորձեք։',
    'Connected tools can’t change your email address.': 'Միացված գործիքները չեն կարող փոխել Ձեր էլ. հասցեն։',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Միայն սեփականատերը կամ նա, ում սեփականատերը թույլ է տալիս, կարող է գործակալ միացնել։',
    'No workspace at that address.': 'Այդ հասցեում աշխատանքային տարածք չկա։',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Պատասխանում են միայն ընտրանքներով հարցին։',
    'No such choice.': 'Այդպիսի ընտրանք չկա։',
    'Someone already answered this question.': 'Որևէ մեկն արդեն պատասխանել է այս հարցին։',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Այս գործակալը գրավոր պատասխաններ ընդունում է միայն այն մարդկանցից, որոնցից աշխատանք է ընդունում։ Ընտրեք նրա պատասխաններից մեկը։',
    'An approval is answered with a choice.': 'Հաստատմանը պատասխանում են ընտրանքով։',
    'A board keeps no templates.': 'Տախտակը ձևանմուշներ չի պահում։',
    'Only an agent asks a question with choices.': 'Միայն գործակալն է տալիս ընտրանքներով հարց։',
    'No one who can see this task can be asked.': 'Ոչ ոքի, ով տեսնում է այս առաջադրանքը, հնարավոր չէ հարց տալ։',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Սպասվում են what (1–200 նիշ), kind (օրինակ՝ github.merge) և ref։',
    'Only an agent asks for approval.': 'Միայն գործակալն է հաստատում խնդրում։',
    'No one who may approve this can see this task.': 'Ոչ ոք, ով կարող է սա հաստատել, չի տեսնում այս առաջադրանքը։',
    'Only the agent that asked closes its question.': 'Միայն հարցը տված գործակալն է փակում իր հարցը։',
    'This question is closed already.': 'Այս հարցն արդեն փակված է։',
    'An approval keeps the words it was asked with.': 'Հաստատումը պահում է այն բառերը, որոնցով այն խնդրվել է։',
    'This question was closed without an answer.': 'Այս հարցը փակվեց առանց պատասխանի։',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Ասեք, թե ինչ եք անում, կամ null՝ դադարեցնելու համար։',
    'A thread needs its conversation_id.': 'Շղթային անհրաժեշտ է իր conversation_id-ն։',
    'Its owner’s account is gone, so there is nobody to give it back to.':
      'Դրա սեփականատիրոջ հաշիվն այլևս չկա, ուստի այն վերադարձնելու ոչ ոք չկա։',
    'The workspace wasn’t deleted. Try again.': 'Աշխատանքային տարածքը չջնջվեց։ Նորից փորձեք։',
    'It isn’t deleted, or its thirty days are over.': 'Այն ջնջված չէ, կամ դրա երեսուն օրն անցել է։',
    'Only the owner can delete the workspace.': 'Միայն սեփականատերը կարող է ջնջել աշխատանքային տարածքը։',
    'Type the workspace’s name as it’s written.': 'Մուտքագրեք աշխատանքային տարածքի անունն այնպես, ինչպես գրված է։',
    'An agent’s webhook needs a public https URL.': 'Գործակալի webhook-ին անհրաժեշտ է հրապարակային https URL։',
    'An agent can only join projects the person who connected it is on.':
      'Գործակալը կարող է միանալ միայն այն նախագծերին, որոնցում է իրեն միացրած մարդը։',
    'Choose projects you are on.': 'Ընտրեք նախագծեր, որոնցում Դուք եք։',
    'They’re no longer in this workspace.': 'Նրանք այլևս այս աշխատանքային տարածքում չեն։',
    'You are no longer in this workspace.': 'Դուք այլևս այս աշխատանքային տարածքում չեք։',
    'Connected tools can’t change how you sign in.': 'Միացված գործիքները չեն կարող փոխել, թե ինչպես եք մուտք գործում։',
    'This sign-in method isn’t set up.': 'Մուտքի այս եղանակը կարգավորված չէ։',
    'Only the Tuff app can do this.': 'Միայն Tuff հավելվածը կարող է դա անել։',
    'Start again.': 'Սկսեք նորից։',
    'This took too long. Try again.': 'Չափազանց երկար տևեց։ Նորից փորձեք։',
    'That account already signs in to another Tuff account.': 'Այդ հաշիվն արդեն օգտագործվում է այլ Tuff հաշիվ մուտք գործելու համար։',
    'This is how you sign in. Set a password before removing it.': 'Սա մուտքի Ձեր եղանակն է։ Սահմանեք գաղտնաբառ՝ նախքան այն հեռացնելը։',
    'Enter a valid email address.': 'Մուտքագրեք վավեր էլ. հասցե։',
    'That’s already your email address.': 'Սա արդեն Ձեր էլ. հասցեն է։',
    'Too many links sent this hour. Try again later.': 'Այս ժամին չափազանց շատ հղումներ են ուղարկվել։ Նորից փորձեք ավելի ուշ։',
    'There’s no pending email change.': 'Էլ. հասցեի սպասող փոփոխություն չկա։',
    'Your password is what’s asked for.': 'Պահանջվում է Ձեր գաղտնաբառը։',
    'There is no second factor to turn off.': 'Անջատելու երկրորդ գործոն չկա։',
    'Too many codes sent this hour. Try again later.': 'Այս ժամին չափազանց շատ կոդեր են ուղարկվել։ Նորից փորձեք ավելի ուշ։',
    'Two-factor authentication is already on.': 'Երկքայլ նույնականացումն արդեն միացված է։',
    'Enter your password.': 'Մուտքագրեք Ձեր գաղտնաբառը։',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Կարգավորեք երկքայլ նույնականացումը Ձեր դիտարկիչի «Հաշիվ» բաժնում կամ թարմացրեք հավելվածը։',
    'Enter the code we emailed you.': 'Մուտքագրեք այն կոդը, որը մենք ուղարկեցինք Ձեր էլ. փոստին։',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Նախ անջատեք երկքայլ նույնականացումը։ Ձեզ անհրաժեշտ կլինի Ձեր գաղտնաբառը։',
    'Choose a valid time zone.': 'Ընտրեք վավեր ժամային գոտի։',
    'You’ve just downloaded your data. Try again in an hour.': 'Դուք հենց նոր ներբեռնեցիք Ձեր տվյալները։ Նորից փորձեք մեկ ժամից։',
    'You’re the last owner of this server. Add another owner first.':
      'Դուք այս սերվերի վերջին սեփականատերն եք։ Նախ ավելացրեք այլ սեփականատեր։',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'Այս սերվերում գրանցումը փակ է։ Խնդրեք հրավեր այստեղի որևէ մեկից։',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Այս աշխատանքային տարածքը ջնջելու դեպքում սերվերը կմնա առանց սեփականատիրոջ, ով կարող է մուտք գործել։ Նախ ավելացրեք այլ սեփականատեր սերվերի կարգավորումներում։',
    'That account hasn’t confirmed its email yet.': 'Այդ հաշիվը դեռ չի հաստատել իր էլ. հասցեն։',
    'No account has that email.': 'Այդ էլ. հասցեով հաշիվ չկա։',
    'The server needs at least one owner.': 'Սերվերին անհրաժեշտ է առնվազն մեկ սեփականատեր։',
    'Your account has no email.': 'Ձեր հաշիվն էլ. հասցե չունի։',
    'Hand over the workspaces you own first.': 'Նախ փոխանցեք Ձեր սեփական աշխատանքային տարածքները։',
    /* Leaving. */
    'You’re not in any workspace.': 'Դուք ոչ մի աշխատանքային տարածքում չեք։',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Դուք դեռ ոչ մի աշխատանքային տարածքում չեք։ Մուտք գործեք վեբում՝ նորը ստեղծելու կամ հրավեր ընդունելու համար։',
    'You can’t leave a direct message, but you can hide it.': 'Անձնական հաղորդագրությունը հնարավոր չէ լքել, բայց կարող եք թաքցնել այն։',
    'You’re the only one in this channel. Delete it instead.': 'Այս ալիքում միայն Դուք եք։ Փոխարենը ջնջեք այն։',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Այս աշխատանքային տարածքի սեփականատերը Դուք եք։ Լքելուց առաջ փոխանցեք այն մեկ ուրիշին։',
    'This workspace isn’t waiting for an answer.': 'Այս աշխատանքային տարածքը պատասխանի չի սպասում։',
    'Say join or leave.': 'Նշեք join կամ leave։',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Այս աշխատանքային տարածքի սեփականատերը Դուք եք, ուստի չեք կարող լքել այն։ Միացեք դրան՝ այն փոխանցելու համար։',
    'Connected tools can’t turn on notifications.': 'Միացված գործիքները չեն կարող միացնել ծանուցումները։',
    'Connected tools can’t send notifications.': 'Միացված գործիքները չեն կարող ծանուցումներ ուղարկել։',
    'Connected tools can’t turn off notifications.': 'Միացված գործիքները չեն կարող անջատել ծանուցումները։',
    'Connected tools can add people to a channel but not take anyone out.':
      'Միացված գործիքները կարող են մարդկանց ավելացնել ալիքում, բայց չեն կարող որևէ մեկին հեռացնել։',
    'Sign in again to turn on notifications on this device.': 'Մուտք գործեք նորից՝ այս սարքում ծանուցումները միացնելու համար։',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Այսօր չափազանց շատ նոր աշխատանքային տարածքներ են ստեղծվել։ Նորից փորձեք վաղը։',
    'That address was just taken. Try another one.': 'Այդ հասցեն հենց նոր զբաղեցվեց։ Փորձեք մեկ ուրիշը։',
    'That can’t be used as an address.': 'Սա չի կարող օգտագործվել որպես հասցե։',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'Աշխատանքային տարածքն ունի մեկ սեփականատեր։ Փոխանցեք այն աշխատանքային տարածքի կարգավորումներում։',
    'You can’t change your own role or permissions.': 'Դուք չեք կարող փոխել Ձեր սեփական դերը կամ իրավունքները։',
    'You can’t remove yourself.': 'Դուք չեք կարող հեռացնել ինքներդ Ձեզ։',
    'Connected tools can’t invite people.': 'Միացված գործիքները չեն կարող մարդկանց հրավիրել։',
    'You don’t have permission to invite people.': 'Դուք մարդկանց հրավիրելու իրավունք չունեք։',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'Աշխատանքային տարածքն ունի մեկ սեփականատեր։ Հրավիրեք նրան որպես անդամ, ապա փոխանցեք աշխատանքային տարածքը դրա կարգավորումներում։',
    'Choose at least one project for these permissions.': 'Ընտրեք առնվազն մեկ նախագիծ այս իրավունքների համար։',
    'You can only give these permissions on projects you manage.': 'Այս իրավունքները կարող եք տալ միայն Ձեր կառավարած նախագծերում։',
    'Only the owner can set what someone may do in the workspace.':
      'Միայն սեփականատերը կարող է որոշել, թե ինչ կարող է անել մարդն աշխատանքային տարածքում։',
    'Only the owner can hand the workspace over.': 'Միայն սեփականատերը կարող է փոխանցել աշխատանքային տարածքը։',
    'Choose who to hand it to.': 'Ընտրեք, թե ում փոխանցել։',
    'You’re the owner already.': 'Դուք արդեն սեփականատերն եք։',
    'They aren’t in this workspace any more.': 'Նրանք այլևս այս աշխատանքային տարածքում չեն։',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Միայն Դուք կարող եք գործակալ միացնել՝ այստեղ մուտք գործած։',
    'You don’t have permission to connect agents.': 'Դուք գործակալներ միացնելու իրավունք չունեք։',
    'This connection link isn’t valid.': 'Միացման այս հղումը վավեր չէ։',
    'You don’t manage this agent.': 'Դուք չեք կառավարում այս գործակալին։',
    'Connected tools can’t manage tokens.': 'Միացված գործիքները չեն կարող կառավարել թոքենները։',
    'You don’t have permission to manage tokens.': 'Դուք թոքենները կառավարելու իրավունք չունեք։',
    'Tokens for specific projects aren’t available yet.': 'Առանձին նախագծերի թոքենները դեռ հասանելի չեն։',
    'Connected tools can’t revoke tokens.': 'Միացված գործիքները չեն կարող չեղարկել թոքենները։',
    'Webhooks need a public https URL.': 'Webhook-ներին անհրաժեշտ է հրապարակային https URL։',
    'Give the webhook a name.': 'Տվեք webhook-ին անուն։',
    'A room can have 20 webhooks.': 'Չատը կարող է ունենալ 20 webhook։',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Ընտրեք, թե ինչն է ուղարկում դրան, և ցուցակ։',
    'Only a project’s channel can have a webhook that creates tasks.': 'Միայն նախագծի ալիքը կարող է ունենալ առաջադրանքներ ստեղծող webhook։',
    'Use a signing secret of 16 characters or more.': 'Օգտագործեք 16 կամ ավելի նիշանոց ստորագրման գաղտնի բանալի։',
    'Choose a list of this project that doesn’t finish tasks.': 'Ընտրեք այս նախագծի ցուցակ, որը չի կատարում առաջադրանքները։',
    'This webhook doesn’t take a signing secret.': 'Այս webhook-ը ստորագրման գաղտնի բանալի չի ընդունում։',
    'Paste the secret the tool shows you.': 'Տեղադրեք այն գաղտնի բանալին, որը ցույց է տալիս գործիքը։',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Կուրսոր չէ',
    'You can’t change your own permissions.': 'Դուք չեք կարող փոխել Ձեր սեփական իրավունքները։',
    'Owners already have every permission.': 'Սեփականատերերն արդեն ունեն բոլոր իրավունքները։',
    'A subtask can’t have subtasks.': 'Ենթաառաջադրանքը չի կարող ունենալ ենթաառաջադրանքներ։',
    'A task with subtasks can’t be a subtask.': 'Ենթաառաջադրանքներ ունեցող առաջադրանքը չի կարող լինել ենթաառաջադրանք։',
    'A subtask repeats with its task.': 'Ենթաառաջադրանքը կրկնվում է իր առաջադրանքի հետ։',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Ժամ սահմանելու համար առաջադրանքը պետք է կրկնվի ըստ օրերի, ոչ թե կատարելուց հետո հաշված։',
    'This task doesn’t run at a time.': 'Այս առաջադրանքը որոշակի ժամի չի գործարկվում։',
    'No agent is on this task.': 'Այս առաջադրանքում գործակալ չկա։',
    'A trial run can’t be paused. Stop it instead.': 'Փորձնական գործարկմանը հնարավոր չէ դադար տալ։ Փոխարենը կանգնեցրեք այն։',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Այստեղ ոչ մի գործակալ հիմա չի կարող փորձնական անել։ Հնարավոր է՝ մեկն արդեն աշխատում է այս առաջադրանքի վրա, կամ նրա runner-ը չի կարող փորձնական անել։',
    'An agent can run at most 20 tasks at a time.': 'Գործակալը կարող է միաժամանակ գործարկել առավելագույնը 20 առաջադրանք։',
    'A workspace can have at most 200 tasks that run at a time.':
      'Աշխատանքային տարածքը կարող է ունենալ առավելագույնը 200 առաջադրանք, որոնք գործարկվում են որոշակի ժամի։',
    'It ran less than 15 minutes ago. Try again in a few minutes.': 'Այն գործարկվել է 15 րոպեից պակաս առաջ։ Նորից փորձեք մի քանի րոպեից։',
    'That label belongs to another project.': 'Այդ պիտակը պատկանում է այլ նախագծի։',
    'Slack isn’t set up on this server.': 'Slack-ը կարգավորված չէ այս սերվերում։',
    'That link has run out. Connect Slack again.': 'Այդ հղման ժամկետն անցել է։ Միացրեք Slack-ը նորից։',
    'Slack didn’t confirm it. Try again.': 'Slack-ը չհաստատեց դա։ Նորից փորձեք։',
    'That Slack workspace is connected to another Tuff workspace.':
      'Այդ Slack աշխատանքային տարածքը միացված է այլ Tuff աշխատանքային տարածքի։',
    'Slack didn’t answer. Try again in a moment.': 'Slack-ը չպատասխանեց։ Նորից փորձեք մի պահից։',
    'Connect Slack in the workspace’s settings first.': 'Նախ միացրեք Slack-ը աշխատանքային տարածքի կարգավորումներում։',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack-ը դադարեց ընդունել Tuff-ը։ Սեփականատերը նորից միացնում է այն Կարգավորումներում։',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff-ը չի կարող հրապարակել այդ ալիքում։ Փակ ալիքում նախ ավելացրեք հավելվածը։',
    'GitHub isn’t set up on this server.': 'GitHub-ը կարգավորված չէ այս սերվերում։',
    'That link has run out. Connect GitHub again.': 'Այդ հղման ժամկետն անցել է։ Միացրեք GitHub-ը նորից։',
    'That installation isn’t one this workspace started.': 'Այդ տեղադրումը չի սկսվել այս աշխատանքային տարածքից։',
    'That GitHub account is connected to another workspace.': 'Այդ GitHub հաշիվը միացված է այլ աշխատանքային տարածքի։',
    'Connect GitHub in the workspace’s settings first.': 'Նախ միացրեք GitHub-ը աշխատանքային տարածքի կարգավորումներում։',
    'The Tuff app can’t see that repository.': 'Tuff հավելվածը չի տեսնում այդ պահոցը։',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Հաստատելու համար մուտքագրեք պահոցի լրիվ անունը․ այն հրապարակային է, և այդպիսին կլինի նաև դրա հետ համաժամեցված ամեն ինչ։',
    'GitHub didn’t confirm it. Try again.': 'GitHub-ը չհաստատեց դա։ Նորից փորձեք։',
    'That GitHub account is linked to somebody else.': 'Այդ GitHub հաշիվը կապված է մեկ ուրիշի հետ։',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Նախ միացրեք Ձեր սեփական GitHub-ը հաշվի կարգավորումներում, որպեսզի Tuff-ը տեսնի, որ այս տեղադրումը Ձերն է։',
    'Connect your own GitHub with access to that repository to link it.':
      'Այդ պահոցը կապելու համար միացրեք Ձեր սեփական GitHub-ը՝ դրա մուտքով։',
    'Waiting for GitHub. Try again in a moment.': 'Սպասում ենք GitHub-ին։ Նորից փորձեք մի պահից։',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Միայն Դուք կարող եք միաձուլել՝ այստեղ մուտք գործած։',
    'Connect your GitHub to merge from Tuff.': 'Միացրեք Ձեր GitHub-ը՝ Tuff-ից միաձուլելու համար։',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Նշեք merge: true, եղանակը (squash, merge կամ rebase) և head commit-ը։',
    'This can’t be merged now.': 'Սա հիմա հնարավոր չէ միաձուլել։',
    'New commits were pushed. Look again before merging.': 'Նոր commit-ներ են ավելացվել։ Նորից ստուգեք՝ նախքան միաձուլելը։',
    'This repository doesn’t allow that way of merging.': 'Այս պահոցը թույլ չի տալիս միաձուլման այդ եղանակը։',
    'Couldn’t reach GitHub. Try again.': 'Չհաջողվեց կապվել GitHub-ի հետ։ Նորից փորձեք։',
    'GitHub refused the merge.': 'GitHub-ը մերժեց միաձուլումը։',
    'GitHub didn’t merge it.': 'GitHub-ը չմիաձուլեց այն։',
    'Your GitHub can’t see this repository.': 'Ձեր GitHub-ը չի տեսնում այս պահոցը։',
    'This isn’t the project’s repository.': 'Սա նախագծի պահոցը չէ։',
    'Your GitHub can’t merge into this repository.': 'Ձեր GitHub-ը չի կարող միաձուլել այս պահոցում։',
    'GitHub doesn’t have this pull request.': 'GitHub-ում այս pull request-ը չկա։',
    'This pull request isn’t into the project’s repository.': 'Այս pull request-ը նախագծի պահոցի համար չէ։',
    'This pull request is already merged.': 'Այս pull request-ն արդեն միաձուլված է։',
    'This pull request is closed.': 'Այս pull request-ը փակված է։',
    'This pull request is a draft.': 'Այս pull request-ը սևագիր է։',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Այս pull request-ը fork-ից է։ Միաձուլեք այն GitHub-ում, եթե դա եք ուզում։',
    'This pull request has conflicts. Resolve them on GitHub first.': 'Այս pull request-ն ունի կոնֆլիկտներ։ Նախ լուծեք դրանք GitHub-ում։',
    'Checks failed on this pull request.': 'Այս pull request-ի ստուգումները ձախողվել են։',
    'Checks are still running on this pull request.': 'Այս pull request-ի ստուգումները դեռ ընթացքում են։',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub-ը դեռ ստուգում է այս pull request-ը կոնֆլիկտների համար։ Նորից փորձեք մի պահից։',
    'This branch is behind its base. Update it on GitHub first.': 'Այս ճյուղը հետ է իր հիմքից։ Նախ թարմացրեք այն GitHub-ում։',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'GitHub-ի ճյուղի պաշտպանությունը դեռ թույլ չի տալիս միաձուլել սա։',
    'Only whoever installed the app on GitHub can connect it.': 'Միայն նա, ով տեղադրել է հավելվածը GitHub-ում, կարող է միացնել այն։',
    'That repository is linked to another project.': 'Այդ պահոցը կապված է այլ նախագծի։',
    'A sample project can’t be linked to a repository.': 'Օրինակ նախագիծը հնարավոր չէ կապել պահոցի։',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Ընտրեք GitLab կամ Gitea և նշեք պահոցի հասցեն ու մուտքի թոքենը։',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'Սա պահոցի հասցե չէ։ Օգտագործեք այսպիսի հասցե՝ https://gitlab.com/group/project',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff-ն այստեղից չի կարող հասնել մասնավոր ցանցի հասցեներին։',
    'Use an https address.': 'Օգտագործեք https հասցե։',
    'Couldn’t reach that server. Check the address and try again.': 'Չհաջողվեց կապվել այդ սերվերի հետ։ Ստուգեք հասցեն և նորից փորձեք։',
    'That token wasn’t accepted.': 'Այդ թոքենը չընդունվեց։',
    'Couldn’t find that repository with this token.': 'Այս թոքենով այդ պահոցը չգտնվեց։',
    'That server didn’t accept the request. Try again.': 'Սերվերը չընդունեց հարցումը։ Նորից փորձեք։',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Webhook ավելացնելու համար թոքենին անհրաժեշտ է Maintainer դերը (Gitea-ում՝ ադմինիստրատորի իրավունքներ)։',
    'This project is linked to a GitHub repository. Unlink it first.': 'Այս նախագիծը կապված է GitHub-ի պահոցի։ Նախ անջատեք այն։',
    'This project already has a repository. Disconnect it first.': 'Այս նախագիծն արդեն ունի պահոց։ Նախ անջատեք այն։',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Այս նախագիծը կապված է GitLab-ի կամ Gitea-ի պահոցի։ Նախ անջատեք այն։',
    'Somebody you chose isn’t on this project.': 'Ձեր ընտրած մարդկանցից մեկն այս նախագծում չէ։',
    'A project needs at least one tool.': 'Նախագծին անհրաժեշտ է առնվազն մեկ գործիք։',
    'A link starts with http:// or https://.': 'Հղումը սկսվում է http://-ով կամ https://-ով։',
    'An agent can’t be on an event.': 'Գործակալը չի կարող լինել միջոցառման մասնակից։',
    'An all-day event has days, not times.': 'Ամբողջ օրվա միջոցառումն ունի օրեր, ոչ թե ժամեր։',
    'An all-day event needs its first day.': 'Ամբողջ օրվա միջոցառմանն անհրաժեշտ է իր առաջին օրը։',
    'An event is never done: it repeats from its first day.': 'Միջոցառումը երբեք կատարված չէ․ այն կրկնվում է իր առաջին օրվանից։',
    'An event lasts a year at most.': 'Միջոցառումը տևում է առավելագույնը մեկ տարի։',
    'Choose dates within 25 years of today.': 'Ընտրեք ամսաթվեր այսօրվանից 25 տարվա սահմաններում։',
    'A repeating event has to end before it starts again.': 'Կրկնվող միջոցառումը պետք է ավարտվի, նախքան նորից սկսվելը։',
    'An event needs its start and its end.': 'Միջոցառմանն անհրաժեշտ են իր սկիզբը և ավարտը։',
    'An event with times has no days of its own.': 'Ժամերով միջոցառումը սեփական օրեր չունի։',
    'Not a reminder this event can have.': 'Այս միջոցառումը չի կարող ունենալ այդպիսի հիշեցում։',
    'Not a time zone.': 'Սա ժամային գոտի չէ։',
    'This event can’t be saved as it is.': 'Այս միջոցառումը հնարավոր չէ պահել այնպես, ինչպես կա։',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'Այս միջոցառումը փոխվել է այն կարդալուց հետո։ Կարդացեք նորից և գրեք նշումները կամ մասնակիցներին ըստ այն բանի, ինչ կա հիմա։',
    'You can put up to 20 reactions on a task.': 'Առաջադրանքին կարող եք դնել մինչև 20 արձագանք։',
    'The end is before the start.': 'Ավարտը սկզբից առաջ է։',
    'That sprint belongs to another project.': 'Այդ սպրինտը պատկանում է այլ նախագծի։',
    'A task can’t wait on itself.': 'Առաջադրանքը չի կարող սպասել ինքն իրեն։',
    'That would make a loop: it already waits on this task.': 'Դա շրջան կստեղծեր․ այն արդեն սպասում է այս առաջադրանքին։',
    'A task can wait on fifty things at most.': 'Առաջադրանքը կարող է սպասել առավելագույնը հիսուն բանի։',
    'That project is archived.': 'Այդ նախագիծն արխիվացված է։',
    'That list belongs to another project.': 'Այդ ցուցակը պատկանում է այլ նախագծի։',
    'A subtask is copied with its task.': 'Ենթաառաջադրանքը պատճենվում է իր առաջադրանքի հետ։',
    'Couldn’t move the task there. Try again.': 'Չհաջողվեց տեղափոխել առաջադրանքն այնտեղ։ Նորից փորձեք։',
    'Couldn’t put the task there. Try again.': 'Չհաջողվեց տեղադրել առաջադրանքն այնտեղ։ Նորից փորձեք։',
    'The end date can’t be before the start date.': 'Ավարտի ամսաթիվը չի կարող լինել սկզբի ամսաթվից առաջ։',
    'A copied comment keeps the words it was copied with.': 'Պատճենված մեկնաբանությունը պահպանում է այն բառերը, որոնցով պատճենվել է։',
    'A task with more than 1,000 comments can’t be copied with them.':
      '1000-ից ավելի մեկնաբանություն ունեցող առաջադրանքը չի կարող պատճենվել դրանց հետ։',
    'Choose another list to move the tasks to.': 'Ընտրեք այլ ցուցակ՝ առաջադրանքներն այնտեղ տեղափոխելու համար։',
    'Choose where to move this list’s tasks.': 'Ընտրեք, թե ուր տեղափոխել այս ցուցակի առաջադրանքները։',
    'Import isn’t available yet.': 'Ներմուծումը դեռ հասանելի չէ։',
    'Unknown source': 'Անհայտ աղբյուր',
    'Couldn’t read that export. Check the file and try again.': 'Չհաջողվեց կարդալ այդ արտահանումը։ Ստուգեք ֆայլը և նորից փորձեք։',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'Անձնական չատը հնարավոր չէ ջնջել, բայց կարող եք լքել այն։',
    'You can only import into an empty chat.': 'Ներմուծել կարելի է միայն դատարկ չատ։',
    'Only files from Slack can be imported.': 'Կարելի է ներմուծել միայն Slack-ի ֆայլեր։',
    'Couldn’t get that file from Slack.': 'Չհաջողվեց ստանալ այդ ֆայլը Slack-ից։',
    'That id is taken': 'Այդ ID-ն զբաղված է',
    'One emoji': 'Մեկ էմոջի',
    'Only messages in a project can become tasks or posts.':
      'Միայն նախագծի հաղորդագրությունները կարող են դառնալ առաջադրանքներ կամ հայտարարություններ։',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Չափազանց շատ պատկերներ են վերբեռնվել։ Նորից փորձեք ավելի ուշ։',
    /* An agent renamed. */
    'Give it a name.': 'Տվեք դրան անուն։',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Ընտրեք իրադարձություններ ցուցակից։',
    'Turn the webhook on to send a test.': 'Միացրեք webhook-ը՝ փորձնական ուղարկելու համար։',
    'Too many tests. Try again later.': 'Չափազանց շատ փորձնականներ։ Նորից փորձեք ավելի ուշ։',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'Աշխատանքային տարածքը կարող է ունենալ մինչև 20 webhook։ Նախ ջնջեք մեկը, որն այլևս չեք օգտագործում։',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Authorization վերնագիրը պետք է լինի պարզ տեքստի մեկ տող՝ մինչև 1 ԿԲ։',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'Routine-ի URL-ը https://api.anthropic.com/v1/claude_code/routines/…/fire է։',
    'A Claude Code routine needs its token.': 'Claude Code routine-ին անհրաժեշտ է իր թոքենը։',
    'This agent has no webhook.': 'Այս գործակալը webhook չունի։',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Միայն հղումն ունի փոխելու հասցե։',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Այսօր չափազանց շատ հրավերներ են ուղարկվել։ Նորից փորձեք վաղը։',
    'Couldn’t send the invitation. Try again.': 'Չհաջողվեց ուղարկել հրավերը։ Նորից փորձեք։',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'Այս հրավերի էլ. հասցեն վավեր չէ։ Չեղարկեք այն և նորից հրավիրեք։',
    'You can only invite people onto projects you are on.': 'Կարող եք մարդկանց հրավիրել միայն այն նախագծերում, որոնցում Դուք եք։',
    'Use a PNG, JPEG, GIF or WebP image.': 'Օգտագործեք PNG, JPEG, GIF կամ WebP պատկեր։',
    'Pick one of the faces.': 'Ընտրեք դեմքերից մեկը։',
    'Images can be up to 2 MB.': 'Պատկերները կարող են լինել մինչև 2 ՄԲ։',
    'Only this server’s owners can create workspaces.': 'Միայն այս սերվերի սեփականատերերը կարող են աշխատանքային տարածքներ ստեղծել։',
    'Choose at least one person on this project.': 'Ընտրեք առնվազն մեկ մարդու այս նախագծից։',
    'This is too long to send. Make it shorter or split it up.': 'Սա չափազանց երկար է ուղարկելու համար։ Կրճատեք այն կամ բաժանեք մասերի։',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'Սա չափազանց երկար է պահելու համար։ Կրճատեք այն կամ դրա մի մասը տեղափոխեք փաստաթուղթ։',
    'This workspace is full.': 'Այս աշխատանքային տարածքը լցված է։',
    'Something changed in the meantime. Nothing was deleted. Try again.': 'Այդ ընթացքում ինչ-որ բան փոխվեց։ Ոչինչ չջնջվեց։ Նորից փորձեք։',
    'This workspace is out of storage.': 'Այս աշխատանքային տարածքի պահոցը սպառված է։',
    'No file': 'Ֆայլ չկա',
    'The display version can be up to 2 MB.': 'Ցուցադրման տարբերակը կարող է լինել մինչև 2 ՄԲ։',
    'Use a JPEG or WebP image.': 'Օգտագործեք JPEG կամ WebP պատկեր։',
    'Only images can have a display version.': 'Միայն պատկերները կարող են ունենալ ցուցադրման տարբերակ։',
    'Give 1 to 100 file ids, separated by commas.': 'Նշեք 1-ից 100 ֆայլի ID՝ ստորակետերով բաժանված։',
    'This is a document, not an uploaded file. Read it with read_doc.': 'Սա փաստաթուղթ է, ոչ թե վերբեռնված ֆայլ։ Կարդացեք այն read_doc-ով։',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Նշեք նախագիծ կամ չատ և 1-ից 50 առաջադրանքի նշան, օրինակ՝ ACM-41, ստորակետերով բաժանված։',
    'Only a written document can be shared to the web.': 'Միայն գրավոր փաստաթուղթը կարելի է կիսել համացանցում։',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Սևագիրը ժամանակացույց չունի։',
    'Publish it before anyone can reply.': 'Հրապարակեք այն, որպեսզի որևէ մեկը կարողանա պատասխանել։',
    /* Seen by. */
    'Only a written document says who saw it.': 'Միայն գրավոր փաստաթուղթն է ցույց տալիս, թե ով է այն տեսել։',
    'A draft isn’t seen by anyone yet.': 'Սևագիրը դեռ ոչ ոք չի տեսել։',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Նախքան համացանցում կիսելը հրապարակեք այս փաստաթուղթը նախագծի բոլոր մասնակիցների համար։',
    'Only a written document can be kept to some people.': 'Միայն գրավոր փաստաթուղթը կարելի է սահմանափակել որոշ մարդկանցով։',
    'Choose people who are on this project.': 'Ընտրեք մարդկանց, ովքեր այս նախագծում են։',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'Միայն գրավոր փաստաթուղթը կարելի է սահմանափակել որոշ խմբագիրներով։',
    'Choose people who can see this document.': 'Ընտրեք մարդկանց, ովքեր կարող են տեսնել այս փաստաթուղթը։',
    // A list an agent takes.
    'Choose an agent on this project.': 'Ընտրեք գործակալ այս նախագծից։',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Ընտրեք, թե ով կարող է նրան աշխատանք տալ։',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Ընտրեք մինչև 100 մարդ։',
    'Choose a CLI from the list.': 'Ընտրեք CLI ցուցակից։',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'Մոդելի ID-ն կարող է պարունակել միայն տառեր, թվանշաններ, կետեր, գծիկներ, երկու կետեր, թեք գծեր և ընդգծումներ։',
    'Choose how hard it thinks.': 'Ընտրեք, թե որքան ջանք է այն ծախսում մտածելու վրա։',
    'Choose from 1 to 8 at once.': 'Ընտրեք 1-ից 8՝ միաժամանակ։',
    'Keep the description under 255 characters.': 'Նկարագրությունը պետք է լինի 255 նիշից պակաս։',
    'Keep the instructions under 4,000 characters.': 'Հրահանգները պետք է լինեն 4000 նիշից պակաս։',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Այս գործակալը միաժամանակ գործարկում է այնքան առաջադրանք, որքան ընդունում է։ Նորից փորձեք մի պահից։',
    'A list that finishes tasks can’t have an agent.': 'Առաջադրանքները կատարող ցուցակը չի կարող ունենալ գործակալ։',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Այս հղումն այլ հաշվի համար է։ Մուտք գործեք այն հաշիվ, որը խնդրել է փոփոխությունը, ապա հաստատեք։',
    'Open this link in a browser and confirm the change there.': 'Բացեք այս հղումը դիտարկիչում և հաստատեք փոփոխությունն այնտեղ։',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Բացեք այս հղումը դիտարկիչում, որտեղ մուտք եք գործել փոփոխությունը խնդրած հաշիվ, և հաստատեք այն այնտեղ։',
    'Open this link in a browser and approve the change there.': 'Բացեք այս հղումը դիտարկիչում և հաստատեք փոփոխությունն այնտեղ։',
    'Open the link from the email and press Confirm.': 'Բացեք նամակի հղումը և սեղմեք Հաստատել։',
    'a list is taken only by an agent of its workspace': 'ցուցակը կարող է վերցնել միայն իր աշխատանքային տարածքի գործակալը',
    'Only a written document holds pictures and files.': 'Միայն գրավոր փաստաթուղթն է պարունակում պատկերներ և ֆայլեր։',
    'Only a written document can be a template.': 'Միայն գրավոր փաստաթուղթը կարող է լինել ձևանմուշ։',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'Միայն գրավոր փաստաթուղթը կարող է լինել հրահանգներ գործակալների համար։',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Նախ հրապարակեք այս փաստաթուղթը նախագծի բոլոր մասնակիցների համար։ Գործակալները կարդում են միայն այն, ինչ կարող է կարդալ ամբողջ նախագիծը։',
    'Not yours to say what agents read here.': 'Դուք չեք որոշում, թե ինչ են կարդում գործակալներն այստեղ։',
    'A project can have up to 20 documents for agents.': 'Նախագիծը կարող է ունենալ մինչև 20 փաստաթուղթ գործակալների համար։',
    'Only a written document has a colour and an icon.': 'Միայն գրավոր փաստաթուղթն ունի գույն և պատկերակ։',
    'A folder takes a colour, not an icon.': 'Թղթապանակն ընդունում է գույն, ոչ թե պատկերակ։',
    'Say which file is to go for good.': 'Նշեք, թե որ ֆայլն է ընդմիշտ ջնջվելու։',
    'No such template.': 'Այդպիսի ձևանմուշ չկա։',
    'This document isn’t shared.': 'Այս փաստաթուղթը կիսված չէ։',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Այդ բառերն այլևս փաստաթղթում չեն։',
    'Choose some words to comment on.': 'Ընտրեք բառեր՝ մեկնաբանելու համար։',
    'Only a comment on words in a document is resolved.': 'Լուծված է նշվում միայն փաստաթղթի բառերի մեկնաբանությունը։',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Այս փաստաթուղթը փոխվել է այն կարդալուց հետո։ Կարդացեք այն նորից, ապա կատարեք փոփոխությունը։',
    'This document is too large to add more. Remove something first.':
      'Այս փաստաթուղթը չափազանց մեծ է՝ ավելին ավելացնելու համար։ Նախ ինչ-որ բան հեռացրեք։',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Ուղարկեք body կամ edits, ոչ երկուսը միասին։',
    'Only a written document’s words can be edited.': 'Կարելի է խմբագրել միայն գրավոր փաստաթղթի բառերը։',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'Այս edit_id-ն վերջին տասը րոպեում օգտագործվել է այլ խմբագրումների համար։ Տվեք այս խմբագրումներին նոր edit_id։',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'Այս առաջադրանքը փոխվել է այն կարդալուց հետո։ Կարդացեք այն նորից և գրեք նկարագրությունն այն բանի վրա, ինչ հիմա կա։',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'Այս հայտարարությունը փոխվել է այն կարդալուց հետո։ Կարդացեք այն նորից և գրեք տեքստն այն բանի վրա, ինչ հիմա կա։',
    'Send the whole set or what to add and take off, not both.':
      'Ուղարկեք ամբողջ հավաքածուն կամ այն, ինչ ավելացնել և հեռացնել, ոչ երկուսը միասին։',
    'Read the document first and send its rev as base_rev.': 'Նախ կարդացեք փաստաթուղթը և ուղարկեք դրա rev-ը որպես base_rev։',
    'Couldn’t move it there. Try again.': 'Չհաջողվեց տեղափոխել այն այնտեղ։ Նորից փորձեք։',
    'No preview for that link.': 'Այդ հղման նախադիտում չկա։',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'Այս նախագծում առաջադրանքը կարող է ունենալ մեկ պատասխանատու։ Ավելին ավելացնելու համար միացրեք «Մի քանի մարդ մեկ առաջադրանքում»-ը նախագծի կարգավորումներում։',
    /* A client older than the server. */
    'Update the server': 'Թարմացրեք սերվերը',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'այլ նախագծի ցուցակ',
    'a sprint from another project': 'այլ նախագծի սպրինտ',
    'a task from another project': 'այլ նախագծի առաջադրանք',
    'a folder from another project': 'այլ նախագծի թղթապանակ',
    'Say on: true or false.': 'Նշեք on՝ true կամ false։',
    'Only an agent with a runner can do this.': 'Դա կարող է անել միայն runner ունեցող գործակալը։',
    'Only whoever connected this agent or the owner can change this.': 'Սա կարող է փոխել միայն այս գործակալին միացնողը կամ սեփականատերը։',
    'a copied comment keeps the words it was copied with': 'Պատճենված մեկնաբանությունը պահպանում է այն բառերը, որոնցով պատճենվել է։',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'թղթապանակ չէ',
    'a deleted folder': 'ջնջված թղթապանակ',
    'a folder inside itself': 'թղթապանակ՝ ինքն իր մեջ',
    'folders nested too deep': 'չափազանց խորը ներդրված թղթապանակներ',
    'A folder can’t go inside itself or a folder in it.': 'Թղթապանակը չի կարող տեղադրվել ինքն իր մեջ կամ իր մեջ եղած թղթապանակում։',
    'Folders go four levels deep at most.': 'Թղթապանակները կարող են ունենալ առավելագույնը չորս մակարդակ։',
    'That isn’t a folder.': 'Սա թղթապանակ չէ։',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Խնդրեք format=md կամ format=html։',
    'This is an uploaded file. Download it as it is.': 'Սա վերբեռնված ֆայլ է։ Ներբեռնեք այն այնպես, ինչպես կա։',
    'A link has nothing to download.': 'Հղումը ներբեռնելու բան չունի։',
    'A folder can’t be downloaded.': 'Թղթապանակը հնարավոր չէ ներբեռնել։',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Դուք հենց նոր շատ եք ներբեռնել։ Նորից փորձեք մեկ ժամից։',
    'Another download is still being made. Try again in a moment.': 'Այլ ներբեռնում դեռ պատրաստվում է։ Նորից փորձեք մի պահից։',
    'A folder holds files, not words.': 'Թղթապանակը պարունակում է ֆայլեր, ոչ թե բառեր։',
    'a message from another room': 'հաղորդագրություն այլ չատից',
    'a comment on something else': 'մեկնաբանություն այլ բանի վրա',
    'not said yet': 'դեռ ասված չէ',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Կարգավորման այս հղումը չի աշխատում։ Օգտագործեք սերվերի մատյանի կամ setup.sh-ի հղումը։',
    'This server already has an owner. Sign in.': 'Այս սերվերն արդեն սեփականատեր ունի։ Մուտք գործեք։',
    'Fill in every field.': 'Լրացրեք բոլոր դաշտերը։',
    'Enter an email address to send it to.': 'Մուտքագրեք էլ. հասցե, որին ուղարկել։',
    'Enter your name, your email and a password of at least 12 characters.':
      'Մուտքագրեք Ձեր անունը, էլ. հասցեն և առնվազն 12 նիշանոց գաղտնաբառ։',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Այս սերվերը կարգավորված է այլ էլ. հասցեի համար։ Օգտագործեք OWNER_EMAIL-ում նշվածը։',
    'That’s the development account. Use your own email.': 'Սա մշակման հաշիվն է։ Օգտագործեք Ձեր սեփական էլ. հասցեն։',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Գրեք ուղարկողին որպես tuff@example.com կամ Tuff <tuff@example.com>։',
    'That isn’t a Resend API key.': 'Սա Resend-ի API բանալի չէ։',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Գրեք սերվերը որպես smtp.example.com՝ առանց smtp://-ի կամ պորտի։',
    'Use port 465, 587, 25 or 2525.': 'Օգտագործեք 465, 587, 25 կամ 2525 պորտը։',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Առանց TLS-ի Tuff-ն ուղարկում է միայն այս մեքենայի կամ դրա սեփական ցանցի սերվերի միջոցով՝ առանց օգտատիրոջ կամ գաղտնաբառի։',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'Փոստը սահմանվում է սերվերի միջավայրով։ Փոխեք SMTP_URL-ը կամ RESEND_API_KEY-ն այնտեղ։',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Մուտքագրեք գաղտնաբառը։ Այն նորից կպահանջվի, երբ փոխվի սերվերը կամ օգտատերը։',
    'Enter the API key.': 'Մուտքագրեք API բանալին։',
    'Couldn’t find that server. Check its name.': 'Չհաջողվեց գտնել այդ սերվերը։ Ստուգեք դրա անունը։',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Այդ սերվերը փակ ցանցում է։ Tuff-ն ուղարկում է միայն հրապարակային փոստային սերվերներին, եթե սերվերում սահմանված չէ SMTP_ALLOW_PRIVATE=1։',
    'Not allowed.': 'Թույլատրված չէ։',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'Միայն նա, ով միացրել է այս գործակալին, կարող է նրան լիարժեք մուտք տալ։',
    'This connection can only read. Whoever connected it can give it full access.':
      'Այս կապը կարող է միայն կարդալ։ Այն միացրածը կարող է տալ լիարժեք մուտք։',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Սեսիան չի կարող սկսվել «run:»-ով։ Այդ տողերը գրում է runner-ը։',
    'One report can say at most 1,000,000,000 tokens and $10,000.':
      'Մեկ հաշվետվությունը կարող է նշել առավելագույնը 1 000 000 000 թոքեն և $10 000։',
    'Give tokens, dollars or both, or null to take the budget off.':
      'Նշեք թոքեններ, դոլարներ կամ երկուսը, կամ null՝ բյուջեն հեռացնելու համար։',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Միայն գործակալն է հիշողություն պահում՝ իր սեփական թոքենի միջոցով։',
    'Say what to remember.': 'Ասեք, թե ինչ հիշել։',
    'Only someone who can stop this agent here can restart it.':
      'Միայն նա, ով կարող է այստեղ կանգնեցնել այս գործակալին, կարող է վերագործարկել այն։',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `Այդ ֆայլը չափազանց մեծ է։ Ֆայլերը կարող են լինել մինչև ${m[1]!.replace('.', ',')} ՄԲ։`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `Միաժամանակ կարող եք ունենալ ${m[1]} թոքեն։ Չեղարկեք մեկը, որը չեք օգտագործում՝ նորը ստեղծելու համար։`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `Նախագիծը կարող է ունենալ մինչև ${m[1]} ցուցակ։ Հեռացրեք մեկը, որը չեք օգտագործում՝ նորն ավելացնելու համար։`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `Նախագիծը կարող է ունենալ մինչև ${m[1]} պիտակ։ Հեռացրեք մեկը, որը չեք օգտագործում՝ նորն ավելացնելու համար։`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `Միացված գործիքը կարող է պատճենել ժամում ${m[1]} նախագիծ։ Նորից փորձեք ավելի ուշ։`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `Ձեր հիշողությունը լցված է․ այն պահում է մինչև ${number(m[1]!)} նիշ։ Վերագրեք այն ավելի կարճ update_doc-ով՝ պահելով այն, ինչ դեռ կարևոր է, ապա նորից հիշեք։`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Մեկ տողը պետք է լինի ${number(m[1]!)} նիշից պակաս։`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Չհաջողվեց կապվել՝ ${m[1]}։ Նորից փորձեք ավելի ուշ։`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `Այս գործակալն աշխատանք է ընդունում միայն այս մարդկանցից՝ ${m[1]} և ևս ${m[2]} հոգի։`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Այս գործակալն աշխատանք է ընդունում միայն այս մարդուց՝ ${m[1]}։`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old-ը դատարկ է․ նշեք փոխարինվող բառերը։`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old-ը և new-ն յուրաքանչյուրը առավելագույնը ${m[2]} նիշ են։ Ավելիի համար գրեք ամբողջ տեքստը։`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]}․ սա ընդգրկում է մեկից ավելի պարբերություն, վերնագիր, ցուցակի տարր կամ բջիջ։ Փոխեք մեկ բլոկ ամեն անգամ՝ մեկ խմբագրում յուրաքանչյուրի համար, կամ ամբողջ տեքստը։`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]}․ սա տեքստում չկա։ old-ը համեմատվում է բառերի հետ այնպես, ինչպես դրանք կարդացվում են, ճշգրիտ՝ ներառյալ բացատներն ու մեծատառերը, առանց Markdown-ի (առանց **, backtick-ների, #-ի կամ հղումների հասցեների)։ Կարդացեք այն նորից և պատճենեք բառերը։`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]}․ սա տեքստում կա ${m[3]} անգամ։ Նշեք շրջակա ավելի շատ բառեր, որպեսզի այն գտնվի մեկ անգամ, կամ փոխանցեք all: true՝ բոլորը փոխարինելու համար։`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}Սա կփոխարիներ ${m[2]} տեղ․ մեկ կանչը փոխարինում է առավելագույնը ${m[3]}։`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'Տեքստը չափազանց մեծ կդառնար պահելու համար։ Փոխեք ավելի քիչ տեղեր կամ ավելի քիչ բառերով։',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => 'Տեղերից երկուսը հատում են նույն նշումը կամ առաջադրանքը։ Նշեք յուրաքանչյուրի շրջակա բառերը, որպեսզի դրանք գտնվեն առանձին։',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `Միաժամանակ առավելագույնը ${m[1]} խմբագրում։`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} Փաստաթուղթը փոխվել է այն կարդալուց հետո․ կարդացեք այն նորից։`,
    ],
  ],
}
