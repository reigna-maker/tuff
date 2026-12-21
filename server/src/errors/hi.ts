import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `बदलाव ${m[1]}: ` : '')

/**
 * The Hindi for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order. Numbers are kept
 * as the English writes them: Latin digits, as Indian screens use them.
 */
export const ERRORS_HI: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'बोर्ड शेयर करने से पहले इस प्रोजेक्ट को आर्काइव से निकालें।',
    'Turn on Tasks before sharing the board.': 'बोर्ड शेयर करने से पहले टास्क चालू करें।',
    'Use a password of 8 to 200 characters.': '8 से 200 अक्षरों का पासवर्ड डालें।',
    'Share the board to the web first.': 'पहले बोर्ड को वेब पर शेयर करें।',
    'This board isn’t shared.': 'यह बोर्ड शेयर नहीं किया गया है।',
    'Enter the password to see this board.': 'यह बोर्ड देखने के लिए पासवर्ड डालें।',
    'Too many tries. Try again later.': 'बहुत ज़्यादा कोशिशें। बाद में फिर से कोशिश करें।',
    'Wrong password.': 'पासवर्ड गलत है।',
    /* A whole workspace moved. */
    'An export is already being made.': 'एक्सपोर्ट पहले से बन रहा है।',
    'Choose the .zip Tuff made.': 'Tuff की बनाई हुई .zip फ़ाइल चुनें।',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'यह फ़ाइल पढ़ी नहीं जा सकी। Tuff की बनाई हुई .zip फ़ाइल चुनें।',
    'Only the owner can export the workspace.': 'वर्कस्पेस को सिर्फ़ मालिक एक्सपोर्ट कर सकते हैं।',
    'Part of the archive is missing.': 'आर्काइव का कुछ हिस्सा गायब है।',
    'That archive is too large to import here.': 'यह आर्काइव यहां इंपोर्ट करने के लिए बहुत बड़ा है।',
    'That isn’t a Tuff archive.': 'यह Tuff का आर्काइव नहीं है।',
    'The file is still being read. Try again in a moment.': 'फ़ाइल अभी पढ़ी जा रही है। थोड़ी देर में फिर से कोशिश करें।',
    'There’s nothing in that archive to import.': 'इस आर्काइव में इंपोर्ट करने के लिए कुछ नहीं है।',
    'These people were already invited.': 'इन लोगों को पहले ही न्योता भेजा जा चुका है।',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'यह आर्काइव Tuff के नए वर्शन का है। इस सर्वर को अपडेट करें और फिर से कोशिश करें।',
    'You can export three times a day. Try again tomorrow.': 'आप दिन में तीन बार एक्सपोर्ट कर सकते हैं। कल फिर से कोशिश करें।',
    /* Mark all as read. */
    'One to five hundred room ids': '1 से 500 चैट ID दें।',
    'A schedule’s time is set by a person, in Tuff.': 'शेड्यूल का समय कोई व्यक्ति Tuff में तय करता है।',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'यहां पासवर्ड का इस्तेमाल नहीं होता। अपने ईमेल पर भेजे गए कोड से साइन इन करें।',
    'Open Tuff at usetuff.com to change this.': 'इसे बदलने के लिए usetuff.com पर Tuff खोलें।',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'यह पेज मौजूद नहीं है।',
    'This page is paused. Try again later.': 'यह पेज अभी रोका गया है। बाद में फिर से कोशिश करें।',
    'Send your request from the page.': 'अपना अनुरोध पेज से भेजें।',
    'This page has had a lot of requests today. Try again tomorrow.': 'इस पेज पर आज बहुत सारे अनुरोध आ चुके हैं। कल फिर से कोशिश करें।',
    'Couldn’t check that you’re a person. Try again.': 'यह जांचा नहीं जा सका कि आप इंसान हैं। फिर से कोशिश करें।',
    'Enter your email address.': 'अपना ईमेल पता डालें।',
    'Too many requests. Try again later.': 'बहुत ज़्यादा अनुरोध। बाद में फिर से कोशिश करें।',
    'Add a title for your request.': 'अपने अनुरोध का टाइटल जोड़ें।',
    'Enter your email address to send this.': 'इसे भेजने के लिए अपना ईमेल पता डालें।',
    'This link has expired or was already used.': 'इस लिंक की समय-सीमा खत्म हो गई है या इसका इस्तेमाल हो चुका है।',
    'Couldn’t send your request. Try again.': 'आपका अनुरोध भेजा नहीं जा सका। फिर से कोशिश करें।',
    'That address is taken.': 'यह पता पहले से लिया जा चुका है।',
    'A page’s name and intro can’t contain web or email addresses.': 'पेज के नाम और परिचय में वेब या ईमेल पते नहीं हो सकते।',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'इस पेज का पिछला पता 30 दिन तक यहीं आता रहेगा। उसके बाद आप इसे फिर से बदल सकते हैं।',
    'Use 3 to 40 lowercase letters, numbers and dashes.': '3 से 40 छोटे अक्षर, अंक और डैश इस्तेमाल करें।',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'अपने ऑथेंटिकेटर ऐप से कोड डालें।',
    'That didn’t send. Write to hello@usetuff.com.': 'यह भेजा नहीं जा सका। hello@usetuff.com पर लिखें।',
    'Connected tools can’t import.': 'कनेक्ट किए गए टूल इंपोर्ट नहीं कर सकते।',
    'That doesn’t look like a Linear API key.': 'यह Linear की API कुंजी जैसी नहीं लगती।',
    'Linear didn’t accept that key.': 'Linear ने यह कुंजी स्वीकार नहीं की।',
    'Linear asked us to wait. Try again in a minute.': 'Linear ने इंतज़ार करने को कहा है। एक मिनट बाद फिर से कोशिश करें।',
    'Couldn’t reach Linear. Try again.': 'Linear से संपर्क नहीं हो सका। फिर से कोशिश करें।',
    /* An agent's run. */
    'This run is not running.': 'यह रन अभी नहीं चल रहा है।',
    'This run has finished.': 'यह रन पूरा हो चुका है।',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      'सिर्फ़ वही रन रोका जा सकता है जो runner के ज़रिए किसी टास्क पर काम कर रहा हो।',
    'This run is not paused.': 'यह रन रुका हुआ नहीं है।',
    'This agent can’t work on this task now.': 'यह एजेंट अभी इस टास्क पर काम नहीं कर सकता।',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'इस एजेंट के पास बहुत ज़्यादा काम बाकी है। बाद में फिर से कोशिश करें; तब तक यह रुका रहेगा।',
    'The agent is paused on this task. Press Continue to let it go on.': 'एजेंट इस टास्क पर रुका हुआ है। इसे आगे बढ़ने देने के लिए जारी रखें दबाएं।',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'इस एजेंट का runner पहले से काम का इंतज़ार कर रहा है। थोड़ी देर में फिर से कोशिश करें।',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'task_id या conversation_id बताएं।',
    'This agent is reached by a runner: stop its run instead.': 'यह एजेंट runner के ज़रिए चलता है: इसके बजाय इसका रन रोकें।',
    'Enter your Jira site, like acme.atlassian.net.': 'अपनी Jira साइट डालें, जैसे acme.atlassian.net।',
    'Enter the email and API token you use for Jira.': 'वह ईमेल और API टोकन डालें जो आप Jira के लिए इस्तेमाल करते हैं।',
    'Jira didn’t accept that email and token.': 'Jira ने यह ईमेल और टोकन स्वीकार नहीं किया।',
    'Jira couldn’t find that.': 'Jira को यह नहीं मिला।',
    'Jira asked us to wait. Try again in a minute.': 'Jira ने इंतज़ार करने को कहा है। एक मिनट बाद फिर से कोशिश करें।',
    'Couldn’t reach Jira. Try again.': 'Jira से संपर्क नहीं हो सका। फिर से कोशिश करें।',
    'That doesn’t look like an Asana token.': 'यह Asana का टोकन नहीं लगता।',
    'Asana didn’t accept that token.': 'Asana ने यह टोकन स्वीकार नहीं किया।',
    'Asana couldn’t find that.': 'Asana को यह नहीं मिला।',
    'Asana asked us to wait. Try again in a minute.': 'Asana ने इंतज़ार करने को कहा है। एक मिनट बाद फिर से कोशिश करें।',
    'Couldn’t reach Asana. Try again.': 'Asana से संपर्क नहीं हो सका। फिर से कोशिश करें।',
    'That doesn’t look like a Plane API key.': 'यह Plane की API कुंजी जैसी नहीं लगती।',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.': 'अपना Plane वर्कस्पेस डालें, जैसे app.plane.so/your-workspace में है।',
    'Plane didn’t accept that key.': 'Plane ने यह कुंजी स्वीकार नहीं की।',
    'Plane couldn’t find that workspace.': 'Plane को यह वर्कस्पेस नहीं मिला।',
    'Plane asked us to wait. Try again in a minute.': 'Plane ने इंतज़ार करने को कहा है। एक मिनट बाद फिर से कोशिश करें।',
    'Couldn’t reach Plane. Try again.': 'Plane से संपर्क नहीं हो सका। फिर से कोशिश करें।',
    'That doesn’t look like a ClickUp API token.': 'यह ClickUp का API टोकन नहीं लगता।',
    'ClickUp didn’t accept that token.': 'ClickUp ने यह टोकन स्वीकार नहीं किया।',
    'ClickUp couldn’t find those lists.': 'ClickUp को ये सूचियां नहीं मिलीं।',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp ने इंतज़ार करने को कहा है। एक मिनट बाद फिर से कोशिश करें।',
    'Couldn’t reach ClickUp. Try again.': 'ClickUp से संपर्क नहीं हो सका। फिर से कोशिश करें।',
    'Choose between one and fifty lists.': 'एक से पचास सूचियां चुनें।',
    'Choose at least one project.': 'कम से कम एक प्रोजेक्ट चुनें।',
    'Choose at least one team.': 'कम से कम एक टीम चुनें।',
    'An import is already running.': 'एक इंपोर्ट पहले से चल रहा है।',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'ऐसे लोग चुनें जो इस वर्कस्पेस में हैं।',
    'That isn’t the file this import started with.': 'यह वह फ़ाइल नहीं है जिससे यह इंपोर्ट शुरू हुआ था।',
    'Imports from a file are started from the web app.': 'फ़ाइल से इंपोर्ट वेब ऐप से शुरू किए जाते हैं।',
    'You don’t have permission to create projects.': 'आपको प्रोजेक्ट बनाने की अनुमति नहीं है।',
    'Only the workspace owner can import.': 'सिर्फ़ वर्कस्पेस के मालिक इंपोर्ट कर सकते हैं।',
    'Choose a time for the reminder.': 'रिमाइंडर का समय चुनें।',
    'That isn’t a valid time.': 'यह मान्य समय नहीं है।',
    'That time has passed.': 'यह समय बीत चुका है।',
    'Only a muted room can come back on by itself.': 'सिर्फ़ म्यूट की गई चैट अपने आप फिर से चालू हो सकती है।',
    'You have too many reminders set. Remove some first.': 'आपके बहुत ज़्यादा रिमाइंडर सेट हैं। पहले कुछ हटाएं।',
    /* Scheduled messages. */
    'Choose a time to send it.': 'इसे भेजने का समय चुनें।',
    'You have too many scheduled messages. Send or delete some first.': 'आपके बहुत ज़्यादा शेड्यूल किए गए मैसेज हैं। पहले कुछ भेजें या मिटाएं।',
    'You can’t send messages in that room.': 'आप इस चैट में मैसेज नहीं भेज सकते।',
    'The message it replies to was deleted.': 'जिस मैसेज का यह जवाब है, वह मिटा दिया गया है।',
    'This project is still being imported. Try again when it’s done.': 'यह प्रोजेक्ट अभी इंपोर्ट हो रहा है। पूरा होने पर फिर से कोशिश करें।',
    'Some rows could not be read.': 'कुछ पंक्तियां पढ़ी नहीं जा सकीं।',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': 'एक बार में इंपोर्ट करने के लिए यह बहुत ज़्यादा है। एक बार में कम इंपोर्ट करें।',
    'This text is too complex to read. Simplify it and try again.': 'यह टेक्स्ट पढ़ने के लिए बहुत उलझा हुआ है। इसे आसान बनाएं और फिर से कोशिश करें।',
    'Too much is being read right now. Try again in a moment.': 'अभी बहुत कुछ पढ़ा जा रहा है। थोड़ी देर में फिर से कोशिश करें।',
    'Too many requests. Try again tomorrow.': 'बहुत ज़्यादा अनुरोध। कल फिर से कोशिश करें।',
    'Too many attempts. Try again in a few minutes.': 'बहुत ज़्यादा कोशिशें। कुछ मिनट बाद फिर से कोशिश करें।',
    'Too many attempts. Try again in a minute.': 'बहुत ज़्यादा कोशिशें। एक मिनट बाद फिर से कोशिश करें।',
    'Too many requests. Try again in a minute.': 'बहुत ज़्यादा अनुरोध। एक मिनट बाद फिर से कोशिश करें।',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'बहुत सारे लिंक पढ़े जा रहे हैं। थोड़ी देर में फिर से कोशिश करें।',
    'Couldn’t create that workspace. Try again.': 'यह वर्कस्पेस नहीं बन सका। फिर से कोशिश करें।',
    'Enter the code from your authenticator app.': 'अपने ऑथेंटिकेटर ऐप का कोड डालें।',
    'That code didn’t match. Try again.': 'यह कोड मेल नहीं खाया। फिर से कोशिश करें।',
    'Confirm your email first. Check your inbox for the link.': 'पहले अपने ईमेल की पुष्टि करें। लिंक के लिए अपना इनबॉक्स देखें।',
    'They haven’t confirmed their email yet.': 'इन्होंने अभी तक अपने ईमेल की पुष्टि नहीं की है।',
    'That email address already has an account.': 'इस ईमेल पते से पहले से एक खाता है।',
    'This link has already been used or has expired.': 'इस लिंक का इस्तेमाल हो चुका है या इसकी समय-सीमा खत्म हो गई है।',
    'This invitation is no longer valid.': 'यह न्योता अब मान्य नहीं है।',
    'This link is no longer valid.': 'यह लिंक अब मान्य नहीं है।',
    'This invitation is for a different email address.': 'यह न्योता किसी दूसरे ईमेल पते के लिए है।',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'यह न्योता उसके ईमेल में दिए गए लिंक से स्वीकार करें।',
    'That email already has an account. Use its password to join.': 'इस ईमेल से पहले से एक खाता है। जुड़ने के लिए उसका पासवर्ड इस्तेमाल करें।',
    'Your password needs at least 12 characters.': 'आपके पासवर्ड में कम से कम 12 वर्ण होने चाहिए।',
    'Connected tools can’t join workspaces.': 'कनेक्ट किए गए टूल वर्कस्पेस में नहीं जुड़ सकते।',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'अपना नाम डालें।',
    'Connected tools can’t change your password.': 'कनेक्ट किए गए टूल आपका पासवर्ड नहीं बदल सकते।',
    'You can only manage your calendar link from Tuff itself, signed in.': 'अपने कैलेंडर लिंक को आप सिर्फ़ Tuff में साइन इन करके ही मैनेज कर सकते हैं।',
    'Fill in both passwords.': 'दोनों पासवर्ड भरें।',
    'Use at least 12 characters.': 'कम से कम 12 वर्ण इस्तेमाल करें।',
    'Your account doesn’t have a password yet.': 'आपके खाते में अभी कोई पासवर्ड नहीं है।',
    'That didn’t match. Try again.': 'यह मेल नहीं खाया। फिर से कोशिश करें।',
    'Connected tools can’t change your email address.': 'कनेक्ट किए गए टूल आपका ईमेल पता नहीं बदल सकते।',
    'Only the owner, or somebody the owner allows, can connect an agent.': 'सिर्फ़ मालिक, या जिन्हें मालिक अनुमति दें, एजेंट कनेक्ट कर सकते हैं।',
    'No workspace at that address.': 'इस पते पर कोई वर्कस्पेस नहीं है।',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'सिर्फ़ विकल्पों वाले सवाल का जवाब दिया जाता है।',
    'No such choice.': 'ऐसा कोई विकल्प नहीं है।',
    'Someone already answered this question.': 'इस सवाल का जवाब कोई पहले ही दे चुका है।',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'यह एजेंट लिखे हुए जवाब सिर्फ़ उन्हीं लोगों से लेता है जिनसे यह काम लेता है। इसके जवाबों में से एक चुनें।',
    'An approval is answered with a choice.': 'मंज़ूरी का जवाब एक विकल्प चुनकर दिया जाता है।',
    'A board keeps no templates.': 'बोर्ड में टेंप्लेट नहीं रखे जाते।',
    'Only an agent asks a question with choices.': 'विकल्पों वाला सवाल सिर्फ़ एजेंट पूछता है।',
    'No one who can see this task can be asked.': 'इस टास्क को देख सकने वाले किसी से भी पूछा नहीं जा सकता।',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.': 'what (1–200 वर्ण), kind (जैसे github.merge) और ref चाहिए।',
    'Only an agent asks for approval.': 'मंज़ूरी सिर्फ़ एजेंट मांगता है।',
    'No one who may approve this can see this task.': 'इसे मंज़ूरी दे सकने वाला कोई भी इस टास्क को नहीं देख सकता।',
    'Only the agent that asked closes its question.': 'सवाल सिर्फ़ वही एजेंट बंद करता है जिसने उसे पूछा था।',
    'This question is closed already.': 'यह सवाल पहले ही बंद हो चुका है।',
    'An approval keeps the words it was asked with.': 'मंज़ूरी में वही शब्द रहते हैं जिनसे वह मांगी गई थी।',
    'This question was closed without an answer.': 'यह सवाल बिना जवाब के बंद हो गया।',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'बताएं कि आप क्या कर रहे हैं, या रोकने के लिए null दें।',
    'A thread needs its conversation_id.': 'थ्रेड के लिए उसका conversation_id ज़रूरी है।',
    'Its owner’s account is gone, so there is nobody to give it back to.': 'इसके मालिक का खाता अब नहीं है, इसलिए इसे लौटाने के लिए कोई नहीं है।',
    'The workspace wasn’t deleted. Try again.': 'वर्कस्पेस नहीं मिटाया गया। फिर से कोशिश करें।',
    'It isn’t deleted, or its thirty days are over.': 'यह मिटाया नहीं गया है, या इसके तीस दिन पूरे हो चुके हैं।',
    'Only the owner can delete the workspace.': 'वर्कस्पेस को सिर्फ़ मालिक मिटा सकते हैं।',
    'Type the workspace’s name as it’s written.': 'वर्कस्पेस का नाम ठीक वैसे ही लिखें जैसा लिखा है।',
    'An agent’s webhook needs a public https URL.': 'एजेंट के webhook के लिए सार्वजनिक https URL ज़रूरी है।',
    'An agent can only join projects the person who connected it is on.': 'एजेंट सिर्फ़ उन्हीं प्रोजेक्ट में जुड़ सकता है जिनमें उसे कनेक्ट करने वाला व्यक्ति है।',
    'Choose projects you are on.': 'ऐसे प्रोजेक्ट चुनें जिनमें आप हैं।',
    'They’re no longer in this workspace.': 'ये अब इस वर्कस्पेस में नहीं हैं।',
    'You are no longer in this workspace.': 'आप अब इस वर्कस्पेस में नहीं हैं।',
    'Connected tools can’t change how you sign in.': 'कनेक्ट किए गए टूल आपके साइन इन करने का तरीका नहीं बदल सकते।',
    'This sign-in method isn’t set up.': 'साइन इन का यह तरीका सेट अप नहीं है।',
    'Only the Tuff app can do this.': 'यह सिर्फ़ Tuff ऐप कर सकता है।',
    'Start again.': 'फिर से शुरू करें।',
    'This took too long. Try again.': 'इसमें बहुत ज़्यादा समय लगा। फिर से कोशिश करें।',
    'That account already signs in to another Tuff account.': 'इस खाते से पहले से किसी दूसरे Tuff खाते में साइन इन होता है।',
    'This is how you sign in. Set a password before removing it.': 'आप इसी से साइन इन करते हैं। इसे हटाने से पहले पासवर्ड सेट करें।',
    'Enter a valid email address.': 'मान्य ईमेल पता डालें।',
    'That’s already your email address.': 'यह पहले से आपका ईमेल पता है।',
    'Too many links sent this hour. Try again later.': 'इस घंटे बहुत ज़्यादा लिंक भेजे गए हैं। बाद में फिर से कोशिश करें।',
    'There’s no pending email change.': 'ईमेल का कोई बदलाव बाकी नहीं है।',
    'Your password is what’s asked for.': 'यहां आपका पासवर्ड चाहिए।',
    'There is no second factor to turn off.': 'बंद करने के लिए कोई दूसरा चरण नहीं है।',
    'Too many codes sent this hour. Try again later.': 'इस घंटे बहुत ज़्यादा कोड भेजे गए हैं। बाद में फिर से कोशिश करें।',
    'Two-factor authentication is already on.': 'दो-चरणीय सत्यापन पहले से चालू है।',
    'Enter your password.': 'अपना पासवर्ड डालें।',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'अपने ब्राउज़र में खाता से दो-चरणीय सत्यापन सेट अप करें, या ऐप अपडेट करें।',
    'Enter the code we emailed you.': 'हमने आपको ईमेल से जो कोड भेजा है, उसे डालें।',
    'Turn off two-factor authentication first. You’ll need your password.': 'पहले दो-चरणीय सत्यापन बंद करें। इसके लिए आपका पासवर्ड चाहिए होगा।',
    'Choose a valid time zone.': 'मान्य टाइम ज़ोन चुनें।',
    'You’ve just downloaded your data. Try again in an hour.': 'आपने अभी-अभी अपना डेटा डाउनलोड किया है। एक घंटे बाद फिर से कोशिश करें।',
    'You’re the last owner of this server. Add another owner first.': 'आप इस सर्वर के आखिरी मालिक हैं। पहले कोई दूसरा मालिक जोड़ें।',
    'Sign-up is closed on this server. Ask someone here for an invitation.': 'इस सर्वर पर साइन अप बंद है। यहां किसी से न्योता मांगें।',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'इस वर्कस्पेस को मिटाने से इस सर्वर पर साइन इन कर सकने वाला कोई मालिक नहीं बचेगा। पहले सर्वर सेटिंग में कोई दूसरा मालिक जोड़ें।',
    'That account hasn’t confirmed its email yet.': 'इस खाते के ईमेल की अभी तक पुष्टि नहीं हुई है।',
    'No account has that email.': 'इस ईमेल का कोई खाता नहीं है।',
    'The server needs at least one owner.': 'सर्वर का कम से कम एक मालिक होना चाहिए।',
    'Your account has no email.': 'आपके खाते में कोई ईमेल नहीं है।',
    'Hand over the workspaces you own first.': 'पहले अपने वर्कस्पेस किसी और को सौंपें।',
    /* Leaving. */
    'You’re not in any workspace.': 'आप किसी वर्कस्पेस में नहीं हैं।',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'आप अभी किसी वर्कस्पेस में नहीं हैं। नया बनाने या न्योता स्वीकार करने के लिए वेब पर साइन इन करें।',
    'You can’t leave a direct message, but you can hide it.': 'आप डायरेक्ट मैसेज नहीं छोड़ सकते, लेकिन उसे छिपा सकते हैं।',
    'You’re the only one in this channel. Delete it instead.': 'इस चैनल में सिर्फ़ आप हैं। इसके बजाय इसे मिटाएं।',
    'You own this workspace. Hand it over to someone else before you leave.': 'आप इस वर्कस्पेस के मालिक हैं। छोड़ने से पहले इसे किसी और को सौंपें।',
    'This workspace isn’t waiting for an answer.': 'यह वर्कस्पेस किसी जवाब का इंतज़ार नहीं कर रहा है।',
    'Say join or leave.': 'join या leave बताएं।',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'आप इस वर्कस्पेस के मालिक हैं, इसलिए इसे छोड़ नहीं सकते। इसे सौंपने के लिए इसमें जुड़ें।',
    'Connected tools can’t turn on notifications.': 'कनेक्ट किए गए टूल सूचनाएं चालू नहीं कर सकते।',
    'Connected tools can’t send notifications.': 'कनेक्ट किए गए टूल सूचनाएं नहीं भेज सकते।',
    'Connected tools can’t turn off notifications.': 'कनेक्ट किए गए टूल सूचनाएं बंद नहीं कर सकते।',
    'Connected tools can add people to a channel but not take anyone out.':
      'कनेक्ट किए गए टूल चैनल में लोगों को जोड़ सकते हैं, लेकिन किसी को हटा नहीं सकते।',
    'Sign in again to turn on notifications on this device.': 'इस डिवाइस पर सूचनाएं चालू करने के लिए फिर से साइन इन करें।',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'आज बहुत ज़्यादा नए वर्कस्पेस बने हैं। कल फिर से कोशिश करें।',
    'That address was just taken. Try another one.': 'यह पता अभी-अभी ले लिया गया। कोई दूसरा आज़माएं।',
    'That can’t be used as an address.': 'इसे पते के तौर पर इस्तेमाल नहीं किया जा सकता।',
    'A workspace has one owner. Hand it over in the workspace’s settings.': 'वर्कस्पेस का एक ही मालिक होता है। इसे वर्कस्पेस की सेटिंग में सौंपें।',
    'You can’t change your own role or permissions.': 'आप अपनी भूमिका या अनुमतियां खुद नहीं बदल सकते।',
    'You can’t remove yourself.': 'आप खुद को नहीं हटा सकते।',
    'Connected tools can’t invite people.': 'कनेक्ट किए गए टूल लोगों को न्योता नहीं भेज सकते।',
    'You don’t have permission to invite people.': 'आपको लोगों को न्योता भेजने की अनुमति नहीं है।',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'वर्कस्पेस का एक ही मालिक होता है। इन्हें सदस्य के तौर पर न्योता भेजें, फिर वर्कस्पेस की सेटिंग में इसे सौंपें।',
    'Choose at least one project for these permissions.': 'इन अनुमतियों के लिए कम से कम एक प्रोजेक्ट चुनें।',
    'You can only give these permissions on projects you manage.': 'आप ये अनुमतियां सिर्फ़ उन्हीं प्रोजेक्ट में दे सकते हैं जिन्हें आप मैनेज करते हैं।',
    'Only the owner can set what someone may do in the workspace.': 'वर्कस्पेस में कोई क्या कर सकता है, यह सिर्फ़ मालिक तय कर सकते हैं।',
    'Only the owner can hand the workspace over.': 'वर्कस्पेस को सिर्फ़ मालिक सौंप सकते हैं।',
    'Choose who to hand it to.': 'चुनें कि इसे किसे सौंपना है।',
    'You’re the owner already.': 'आप पहले से मालिक हैं।',
    'They aren’t in this workspace any more.': 'ये अब इस वर्कस्पेस में नहीं हैं।',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'एजेंट सिर्फ़ आप ही यहां साइन इन करके कनेक्ट कर सकते हैं।',
    'You don’t have permission to connect agents.': 'आपको एजेंट कनेक्ट करने की अनुमति नहीं है।',
    'This connection link isn’t valid.': 'यह कनेक्शन लिंक मान्य नहीं है।',
    'You don’t manage this agent.': 'आप इस एजेंट को मैनेज नहीं करते।',
    'Connected tools can’t manage tokens.': 'कनेक्ट किए गए टूल टोकन मैनेज नहीं कर सकते।',
    'You don’t have permission to manage tokens.': 'आपको टोकन मैनेज करने की अनुमति नहीं है।',
    'Tokens for specific projects aren’t available yet.': 'खास प्रोजेक्ट के लिए टोकन अभी उपलब्ध नहीं हैं।',
    'Connected tools can’t revoke tokens.': 'कनेक्ट किए गए टूल टोकन रद्द नहीं कर सकते।',
    'Webhooks need a public https URL.': 'Webhook के लिए सार्वजनिक https URL ज़रूरी है।',
    'Give the webhook a name.': 'Webhook को नाम दें।',
    'A room can have 20 webhooks.': 'एक चैट में 20 webhook हो सकते हैं।',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'चुनें कि इसे क्या भेजेगा, और एक सूची चुनें।',
    'Only a project’s channel can have a webhook that creates tasks.': 'टास्क बनाने वाला webhook सिर्फ़ प्रोजेक्ट के चैनल में हो सकता है।',
    'Use a signing secret of 16 characters or more.': '16 या उससे ज़्यादा वर्णों का साइनिंग सीक्रेट इस्तेमाल करें।',
    'Choose a list of this project that doesn’t finish tasks.': 'इस प्रोजेक्ट की ऐसी सूची चुनें जो टास्क पूरे नहीं करती।',
    'This webhook doesn’t take a signing secret.': 'यह webhook साइनिंग सीक्रेट नहीं लेता।',
    'Paste the secret the tool shows you.': 'टूल जो सीक्रेट दिखाता है, उसे पेस्ट करें।',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'यह कर्सर नहीं है',
    'You can’t change your own permissions.': 'आप अपनी अनुमतियां खुद नहीं बदल सकते।',
    'Owners already have every permission.': 'मालिकों के पास पहले से हर अनुमति है।',
    'A subtask can’t have subtasks.': 'सबटास्क के सबटास्क नहीं हो सकते।',
    'A task with subtasks can’t be a subtask.': 'जिस टास्क के सबटास्क हों, वह सबटास्क नहीं बन सकता।',
    'A subtask repeats with its task.': 'सबटास्क अपने टास्क के साथ दोहराया जाता है।',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'समय तय करने के लिए टास्क को तय दिनों पर दोहराया जाना चाहिए, पूरा होने के बाद से गिनकर नहीं।',
    'This task doesn’t run at a time.': 'यह टास्क किसी तय समय पर नहीं चलता।',
    'No agent is on this task.': 'इस टास्क पर कोई एजेंट नहीं है।',
    'A trial run can’t be paused. Stop it instead.': 'ट्रायल रन रोका नहीं जा सकता। इसके बजाय इसे बंद करें।',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'यहां कोई एजेंट अभी ट्रायल नहीं कर सकता। हो सकता है कोई पहले से इस टास्क पर काम कर रहा हो, या उसका runner ट्रायल न कर सके।',
    'An agent can run at most 20 tasks at a time.': 'एक एजेंट एक साथ ज़्यादा से ज़्यादा 20 टास्क चला सकता है।',
    'A workspace can have at most 200 tasks that run at a time.': 'एक वर्कस्पेस में तय समय पर चलने वाले ज़्यादा से ज़्यादा 200 टास्क हो सकते हैं।',
    'It ran less than 15 minutes ago. Try again in a few minutes.': 'यह 15 मिनट से कम समय पहले चला था। कुछ मिनट बाद फिर से कोशिश करें।',
    'That label belongs to another project.': 'यह लेबल किसी दूसरे प्रोजेक्ट का है।',
    'Slack isn’t set up on this server.': 'इस सर्वर पर Slack सेट अप नहीं है।',
    'That link has run out. Connect Slack again.': 'इस लिंक की समय-सीमा खत्म हो गई है। Slack फिर से कनेक्ट करें।',
    'Slack didn’t confirm it. Try again.': 'Slack ने इसकी पुष्टि नहीं की। फिर से कोशिश करें।',
    'That Slack workspace is connected to another Tuff workspace.': 'यह Slack वर्कस्पेस किसी दूसरे Tuff वर्कस्पेस से कनेक्ट है।',
    'Slack didn’t answer. Try again in a moment.': 'Slack ने जवाब नहीं दिया। थोड़ी देर में फिर से कोशिश करें।',
    'Connect Slack in the workspace’s settings first.': 'पहले वर्कस्पेस की सेटिंग में Slack कनेक्ट करें।',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack ने Tuff को स्वीकार करना बंद कर दिया है। मालिक इसे सेटिंग में फिर से कनेक्ट करते हैं।',
    'Tuff can’t post in that channel. In a private channel, add the app first.': 'Tuff उस चैनल में पोस्ट नहीं कर सकता। प्राइवेट चैनल में पहले ऐप जोड़ें।',
    'GitHub isn’t set up on this server.': 'इस सर्वर पर GitHub सेट अप नहीं है।',
    'That link has run out. Connect GitHub again.': 'इस लिंक की समय-सीमा खत्म हो गई है। GitHub फिर से कनेक्ट करें।',
    'That installation isn’t one this workspace started.': 'यह इंस्टॉलेशन इस वर्कस्पेस ने शुरू नहीं किया था।',
    'That GitHub account is connected to another workspace.': 'यह GitHub खाता किसी दूसरे वर्कस्पेस से कनेक्ट है।',
    'Connect GitHub in the workspace’s settings first.': 'पहले वर्कस्पेस की सेटिंग में GitHub कनेक्ट करें।',
    'The Tuff app can’t see that repository.': 'Tuff ऐप यह रिपॉज़िटरी नहीं देख सकता।',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'पुष्टि करने के लिए रिपॉज़िटरी का पूरा नाम लिखें: यह सार्वजनिक है, और इससे सिंक होने वाली हर चीज़ भी सार्वजनिक होगी।',
    'GitHub didn’t confirm it. Try again.': 'GitHub ने इसकी पुष्टि नहीं की। फिर से कोशिश करें।',
    'That GitHub account is linked to somebody else.': 'यह GitHub खाता किसी और से जुड़ा है।',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'पहले खाता सेटिंग में अपना GitHub कनेक्ट करें, ताकि Tuff देख सके कि यह इंस्टॉलेशन आपका है।',
    'Connect your own GitHub with access to that repository to link it.':
      'इस रिपॉज़िटरी को जोड़ने के लिए अपना ऐसा GitHub कनेक्ट करें जिसके पास इसका ऐक्सेस हो।',
    'Waiting for GitHub. Try again in a moment.': 'GitHub का इंतज़ार है। थोड़ी देर में फिर से कोशिश करें।',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'मर्ज सिर्फ़ आप ही यहां साइन इन करके कर सकते हैं।',
    'Connect your GitHub to merge from Tuff.': 'Tuff से मर्ज करने के लिए अपना GitHub कनेक्ट करें।',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'merge: true, तरीका (squash, merge या rebase) और head commit बताएं।',
    'This can’t be merged now.': 'इसे अभी मर्ज नहीं किया जा सकता।',
    'New commits were pushed. Look again before merging.': 'नए commit पुश हुए हैं। मर्ज करने से पहले फिर से देखें।',
    'This repository doesn’t allow that way of merging.': 'यह रिपॉज़िटरी मर्ज करने के इस तरीके की अनुमति नहीं देती।',
    'Couldn’t reach GitHub. Try again.': 'GitHub से संपर्क नहीं हो सका। फिर से कोशिश करें।',
    'GitHub refused the merge.': 'GitHub ने मर्ज करने से मना कर दिया।',
    'GitHub didn’t merge it.': 'GitHub ने इसे मर्ज नहीं किया।',
    'Your GitHub can’t see this repository.': 'आपका GitHub यह रिपॉज़िटरी नहीं देख सकता।',
    'This isn’t the project’s repository.': 'यह प्रोजेक्ट की रिपॉज़िटरी नहीं है।',
    'Your GitHub can’t merge into this repository.': 'आपका GitHub इस रिपॉज़िटरी में मर्ज नहीं कर सकता।',
    'GitHub doesn’t have this pull request.': 'GitHub पर यह pull request नहीं है।',
    'This pull request isn’t into the project’s repository.': 'यह pull request प्रोजेक्ट की रिपॉज़िटरी के लिए नहीं है।',
    'This pull request is already merged.': 'यह pull request पहले से मर्ज हो चुका है।',
    'This pull request is closed.': 'यह pull request बंद है।',
    'This pull request is a draft.': 'यह pull request ड्राफ़्ट है।',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'यह pull request एक fork से आया है। अगर आप चाहें तो इसे GitHub पर मर्ज करें।',
    'This pull request has conflicts. Resolve them on GitHub first.': 'इस pull request में कॉन्फ़्लिक्ट हैं। पहले इन्हें GitHub पर सुलझाएं।',
    'Checks failed on this pull request.': 'इस pull request की जांच फ़ेल हो गई।',
    'Checks are still running on this pull request.': 'इस pull request की जांच अभी चल रही है।',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub अभी इस pull request में कॉन्फ़्लिक्ट जांच रहा है। थोड़ी देर में फिर से कोशिश करें।',
    'This branch is behind its base. Update it on GitHub first.': 'यह ब्रांच अपने बेस से पीछे है। पहले इसे GitHub पर अपडेट करें।',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'GitHub का ब्रांच प्रोटेक्शन अभी इसे मर्ज करने की अनुमति नहीं देता।',
    'Only whoever installed the app on GitHub can connect it.': 'इसे सिर्फ़ वही कनेक्ट कर सकते हैं जिन्होंने GitHub पर ऐप इंस्टॉल किया था।',
    'That repository is linked to another project.': 'यह रिपॉज़िटरी किसी दूसरे प्रोजेक्ट से जुड़ी है।',
    'A sample project can’t be linked to a repository.': 'सैंपल प्रोजेक्ट को रिपॉज़िटरी से नहीं जोड़ा जा सकता।',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'GitLab या Gitea चुनें, और रिपॉज़िटरी का पता और ऐक्सेस टोकन दें।',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'यह रिपॉज़िटरी का पता नहीं है। https://gitlab.com/group/project जैसा पता डालें।',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff यहां से प्राइवेट नेटवर्क के पतों तक नहीं पहुंच सकता।',
    'Use an https address.': 'https पता इस्तेमाल करें।',
    'Couldn’t reach that server. Check the address and try again.': 'उस सर्वर से संपर्क नहीं हो सका। पता जांचें और फिर से कोशिश करें।',
    'That token wasn’t accepted.': 'यह टोकन स्वीकार नहीं किया गया।',
    'Couldn’t find that repository with this token.': 'इस टोकन से वह रिपॉज़िटरी नहीं मिली।',
    'That server didn’t accept the request. Try again.': 'उस सर्वर ने अनुरोध स्वीकार नहीं किया। फिर से कोशिश करें।',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'webhook जोड़ने के लिए टोकन के पास Maintainer भूमिका (Gitea पर एडमिन अधिकार) होनी चाहिए।',
    'This project is linked to a GitHub repository. Unlink it first.': 'यह प्रोजेक्ट GitHub रिपॉज़िटरी से जुड़ा है। पहले इसे अलग करें।',
    'This project already has a repository. Disconnect it first.': 'इस प्रोजेक्ट के पास पहले से एक रिपॉज़िटरी है। पहले उसे डिस्कनेक्ट करें।',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'यह प्रोजेक्ट GitLab या Gitea रिपॉज़िटरी से जुड़ा है। पहले उसे डिस्कनेक्ट करें।',
    'Somebody you chose isn’t on this project.': 'आपने जिन्हें चुना, उनमें से कोई इस प्रोजेक्ट में नहीं है।',
    'A project needs at least one tool.': 'प्रोजेक्ट में कम से कम एक टूल होना चाहिए।',
    'A link starts with http:// or https://.': 'लिंक http:// या https:// से शुरू होता है।',
    'An agent can’t be on an event.': 'एजेंट किसी इवेंट में शामिल नहीं हो सकता।',
    'An all-day event has days, not times.': 'पूरे दिन के इवेंट में दिन होते हैं, समय नहीं।',
    'An all-day event needs its first day.': 'पूरे दिन के इवेंट का पहला दिन ज़रूरी है।',
    'An event is never done: it repeats from its first day.': 'इवेंट कभी पूरा नहीं होता: यह अपने पहले दिन से दोहराया जाता है।',
    'An event lasts a year at most.': 'इवेंट ज़्यादा से ज़्यादा एक साल का हो सकता है।',
    'Choose dates within 25 years of today.': 'आज से 25 साल के अंदर की तारीखें चुनें।',
    'A repeating event has to end before it starts again.': 'दोहराए जाने वाले इवेंट को फिर से शुरू होने से पहले खत्म होना चाहिए।',
    'An event needs its start and its end.': 'इवेंट की शुरुआत और अंत ज़रूरी हैं।',
    'An event with times has no days of its own.': 'समय वाले इवेंट के अपने दिन नहीं होते।',
    'Not a reminder this event can have.': 'इस इवेंट में ऐसा रिमाइंडर नहीं हो सकता।',
    'Not a time zone.': 'यह टाइम ज़ोन नहीं है।',
    'This event can’t be saved as it is.': 'यह इवेंट इस रूप में सेव नहीं हो सकता।',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'आपके पढ़ने के बाद यह इवेंट बदल गया है। इसे फिर से पढ़ें और अभी जो लिखा है, उसके आधार पर नोट या लोग लिखें।',
    'You can put up to 20 reactions on a task.': 'आप एक टास्क पर ज़्यादा से ज़्यादा 20 प्रतिक्रियाएं दे सकते हैं।',
    'The end is before the start.': 'अंत शुरुआत से पहले है।',
    'That sprint belongs to another project.': 'यह स्प्रिंट किसी दूसरे प्रोजेक्ट का है।',
    'A task can’t wait on itself.': 'टास्क खुद पर निर्भर नहीं हो सकता।',
    'That would make a loop: it already waits on this task.': 'इससे एक चक्र बन जाएगा: वह पहले से इस टास्क पर निर्भर है।',
    'A task can wait on fifty things at most.': 'एक टास्क ज़्यादा से ज़्यादा पचास चीज़ों पर निर्भर हो सकता है।',
    'That project is archived.': 'यह प्रोजेक्ट संग्रहित है।',
    'That list belongs to another project.': 'यह सूची किसी दूसरे प्रोजेक्ट की है।',
    'A subtask is copied with its task.': 'सबटास्क अपने टास्क के साथ कॉपी होता है।',
    'Couldn’t move the task there. Try again.': 'टास्क को वहां नहीं ले जाया जा सका। फिर से कोशिश करें।',
    'Couldn’t put the task there. Try again.': 'टास्क को वहां नहीं रखा जा सका। फिर से कोशिश करें।',
    'The end date can’t be before the start date.': 'खत्म होने की तारीख शुरू होने की तारीख से पहले नहीं हो सकती।',
    'A copied comment keeps the words it was copied with.': 'कॉपी की गई टिप्पणी में वही शब्द रहते हैं जिनके साथ वह कॉपी हुई थी।',
    'A task with more than 1,000 comments can’t be copied with them.':
      '1,000 से ज़्यादा टिप्पणियों वाले टास्क को टिप्पणियों के साथ कॉपी नहीं किया जा सकता।',
    'Choose another list to move the tasks to.': 'टास्क ले जाने के लिए कोई दूसरी सूची चुनें।',
    'Choose where to move this list’s tasks.': 'चुनें कि इस सूची के टास्क कहां ले जाने हैं।',
    'Import isn’t available yet.': 'इंपोर्ट अभी उपलब्ध नहीं है।',
    'Unknown source': 'अनजान स्रोत',
    'Couldn’t read that export. Check the file and try again.': 'यह एक्सपोर्ट पढ़ा नहीं जा सका। फ़ाइल जांचें और फिर से कोशिश करें।',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'आप डायरेक्ट चैट नहीं मिटा सकते, लेकिन उसे छोड़ सकते हैं।',
    'You can only import into an empty chat.': 'आप सिर्फ़ खाली चैट में इंपोर्ट कर सकते हैं।',
    'Only files from Slack can be imported.': 'सिर्फ़ Slack की फ़ाइलें इंपोर्ट की जा सकती हैं।',
    'Couldn’t get that file from Slack.': 'Slack से वह फ़ाइल नहीं मिल सकी।',
    'That id is taken': 'यह ID पहले से ली जा चुकी है',
    'One emoji': 'एक इमोजी',
    'Only messages in a project can become tasks or posts.': 'सिर्फ़ प्रोजेक्ट के मैसेज टास्क या घोषणा बन सकते हैं।',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'बहुत ज़्यादा इमेज अपलोड हुई हैं। बाद में फिर से कोशिश करें।',
    /* An agent renamed. */
    'Give it a name.': 'इसे एक नाम दें।',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'सूची से इवेंट चुनें।',
    'Turn the webhook on to send a test.': 'टेस्ट भेजने के लिए webhook चालू करें।',
    'Too many tests. Try again later.': 'बहुत ज़्यादा टेस्ट। बाद में फिर से कोशिश करें।',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'एक वर्कस्पेस में ज़्यादा से ज़्यादा 20 webhook हो सकते हैं। पहले कोई ऐसा मिटाएं जिसे आप अब इस्तेमाल नहीं करते।',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Authorization हेडर सादे टेक्स्ट की एक पंक्ति होना चाहिए, ज़्यादा से ज़्यादा 1 KB।',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'routine का URL https://api.anthropic.com/v1/claude_code/routines/…/fire होता है।',
    'A Claude Code routine needs its token.': 'Claude Code routine के लिए उसका टोकन ज़रूरी है।',
    'This agent has no webhook.': 'इस एजेंट का कोई webhook नहीं है।',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'बदलने के लिए पता सिर्फ़ लिंक में होता है।',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'आज बहुत ज़्यादा न्योते भेजे गए हैं। कल फिर से कोशिश करें।',
    'Couldn’t send the invitation. Try again.': 'न्योता भेजा नहीं जा सका। फिर से कोशिश करें।',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'इस न्योते का ईमेल पता मान्य नहीं है। इसे रद्द करें और फिर से न्योता भेजें।',
    'You can only invite people onto projects you are on.': 'आप लोगों को सिर्फ़ उन्हीं प्रोजेक्ट में न्योता भेज सकते हैं जिनमें आप हैं।',
    'Use a PNG, JPEG, GIF or WebP image.': 'PNG, JPEG, GIF या WebP इमेज इस्तेमाल करें।',
    'Pick one of the faces.': 'चेहरों में से एक चुनें।',
    'Images can be up to 2 MB.': 'इमेज ज़्यादा से ज़्यादा 2 MB की हो सकती हैं।',
    'Only this server’s owners can create workspaces.': 'वर्कस्पेस सिर्फ़ इस सर्वर के मालिक बना सकते हैं।',
    'Choose at least one person on this project.': 'इस प्रोजेक्ट से कम से कम एक व्यक्ति चुनें।',
    'This is too long to send. Make it shorter or split it up.': 'भेजने के लिए यह बहुत लंबा है। इसे छोटा करें या हिस्सों में बांटें।',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'सेव करने के लिए यह बहुत लंबा है। इसे छोटा करें या इसका कुछ हिस्सा किसी दस्तावेज़ में ले जाएं।',
    'This workspace is full.': 'यह वर्कस्पेस भर गया है।',
    'Something changed in the meantime. Nothing was deleted. Try again.': 'इस बीच कुछ बदल गया। कुछ भी नहीं मिटाया गया। फिर से कोशिश करें।',
    'This workspace is out of storage.': 'इस वर्कस्पेस का स्टोरेज भर गया है।',
    'No file': 'कोई फ़ाइल नहीं',
    'The display version can be up to 2 MB.': 'दिखाने वाला वर्शन ज़्यादा से ज़्यादा 2 MB का हो सकता है।',
    'Use a JPEG or WebP image.': 'JPEG या WebP इमेज इस्तेमाल करें।',
    'Only images can have a display version.': 'दिखाने वाला वर्शन सिर्फ़ इमेज का हो सकता है।',
    'Give 1 to 100 file ids, separated by commas.': 'कॉमा से अलग की गई 1 से 100 फ़ाइल ID दें।',
    'This is a document, not an uploaded file. Read it with read_doc.': 'यह दस्तावेज़ है, अपलोड की गई फ़ाइल नहीं। इसे read_doc से पढ़ें।',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'एक प्रोजेक्ट या चैट दें, और कॉमा से अलग किए गए 1 से 50 टास्क हैंडल, जैसे ACM-41।',
    'Only a written document can be shared to the web.': 'सिर्फ़ लिखा हुआ दस्तावेज़ वेब पर शेयर किया जा सकता है।',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'ड्राफ़्ट का कोई शेड्यूल नहीं होता।',
    'Publish it before anyone can reply.': 'कोई जवाब दे सके, इससे पहले इसे पब्लिश करें।',
    /* Seen by. */
    'Only a written document says who saw it.': 'किसने देखा, यह सिर्फ़ लिखा हुआ दस्तावेज़ बताता है।',
    'A draft isn’t seen by anyone yet.': 'ड्राफ़्ट अभी किसी ने नहीं देखा है।',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'वेब पर शेयर करने से पहले यह दस्तावेज़ प्रोजेक्ट के सभी लोगों के लिए पब्लिश करें।',
    'Only a written document can be kept to some people.': 'सिर्फ़ लिखे हुए दस्तावेज़ को कुछ लोगों तक सीमित रखा जा सकता है।',
    'Choose people who are on this project.': 'ऐसे लोग चुनें जो इस प्रोजेक्ट में हैं।',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'सिर्फ़ लिखे हुए दस्तावेज़ में बदलाव कुछ लोगों तक सीमित रखा जा सकता है।',
    'Choose people who can see this document.': 'ऐसे लोग चुनें जो यह दस्तावेज़ देख सकते हैं।',
    // A list an agent takes.
    'Choose an agent on this project.': 'इस प्रोजेक्ट का कोई एजेंट चुनें।',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'चुनें कि इसे काम कौन दे सकता है।',
    /* An agent's settings. */
    'Choose up to 100 people.': 'ज़्यादा से ज़्यादा 100 लोग चुनें।',
    'Choose a CLI from the list.': 'सूची से कोई CLI चुनें।',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'मॉडल की ID में सिर्फ़ अक्षर, अंक, बिंदु, डैश, कोलन, स्लैश और अंडरस्कोर हो सकते हैं।',
    'Choose how hard it thinks.': 'चुनें कि यह कितना गहराई से सोचे।',
    'Choose from 1 to 8 at once.': 'एक साथ 1 से 8 चुनें।',
    'Keep the description under 255 characters.': 'ब्योरा 255 वर्णों से कम रखें।',
    'Keep the instructions under 4,000 characters.': 'निर्देश 4,000 वर्णों से कम रखें।',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'यह एजेंट एक साथ जितने टास्क ले सकता है, उतने चला रहा है। थोड़ी देर में फिर से कोशिश करें।',
    'A list that finishes tasks can’t have an agent.': 'टास्क पूरे करने वाली सूची में एजेंट नहीं हो सकता।',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'यह लिंक किसी दूसरे खाते के लिए है। जिस खाते ने बदलाव मांगा था, उसमें साइन इन करें, फिर पुष्टि करें।',
    'Open this link in a browser and confirm the change there.': 'यह लिंक ब्राउज़र में खोलें और वहां बदलाव की पुष्टि करें।',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'यह लिंक ऐसे ब्राउज़र में खोलें जिसमें बदलाव मांगने वाले खाते से साइन इन है, और वहां इसकी पुष्टि करें।',
    'Open this link in a browser and approve the change there.': 'यह लिंक ब्राउज़र में खोलें और वहां बदलाव को मंज़ूरी दें।',
    'Open the link from the email and press Confirm.': 'ईमेल का लिंक खोलें और पुष्टि करें दबाएं।',
    'a list is taken only by an agent of its workspace': 'सूची सिर्फ़ उसी वर्कस्पेस का एजेंट ले सकता है',
    'Only a written document holds pictures and files.': 'इमेज और फ़ाइलें सिर्फ़ लिखे हुए दस्तावेज़ में रखी जा सकती हैं।',
    'Only a written document can be a template.': 'सिर्फ़ लिखा हुआ दस्तावेज़ टेंप्लेट बन सकता है।',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'सिर्फ़ लिखा हुआ दस्तावेज़ एजेंटों के लिए निर्देश बन सकता है।',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'पहले यह दस्तावेज़ प्रोजेक्ट के सभी लोगों के लिए पब्लिश करें। एजेंट सिर्फ़ वही पढ़ते हैं जो पूरा प्रोजेक्ट पढ़ सकता है।',
    'Not yours to say what agents read here.': 'यहां एजेंट क्या पढ़ें, यह आप तय नहीं कर सकते।',
    'A project can have up to 20 documents for agents.': 'एक प्रोजेक्ट में एजेंटों के लिए ज़्यादा से ज़्यादा 20 दस्तावेज़ हो सकते हैं।',
    'Only a written document has a colour and an icon.': 'रंग और आइकॉन सिर्फ़ लिखे हुए दस्तावेज़ का होता है।',
    'A folder takes a colour, not an icon.': 'फ़ोल्डर का रंग होता है, आइकॉन नहीं।',
    'Say which file is to go for good.': 'बताएं कि कौन-सी फ़ाइल हमेशा के लिए मिटानी है।',
    'No such template.': 'ऐसा कोई टेंप्लेट नहीं है।',
    'This document isn’t shared.': 'यह दस्तावेज़ शेयर नहीं किया गया है।',
    /* A comment on words. */
    'Those words are no longer in the document.': 'ये शब्द अब दस्तावेज़ में नहीं हैं।',
    'Choose some words to comment on.': 'टिप्पणी करने के लिए कुछ शब्द चुनें।',
    'Only a comment on words in a document is resolved.': 'सिर्फ़ दस्तावेज़ के शब्दों पर की गई टिप्पणी हल की जाती है।',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'पढ़े जाने के बाद यह दस्तावेज़ बदल गया है। इसे फिर से पढ़ें, फिर बदलाव करें।',
    'This document is too large to add more. Remove something first.': 'यह दस्तावेज़ इतना बड़ा है कि इसमें और कुछ नहीं जोड़ा जा सकता। पहले कुछ हटाएं।',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'body या edits भेजें, दोनों नहीं।',
    'Only a written document’s words can be edited.': 'सिर्फ़ लिखे हुए दस्तावेज़ के शब्दों में बदलाव किया जा सकता है।',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'पिछले दस मिनट में यह edit_id दूसरे बदलावों के लिए इस्तेमाल हुआ था। इन बदलावों को नया edit_id दें।',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'आपके पढ़ने के बाद यह टास्क बदल गया है। इसे फिर से पढ़ें और अभी जो लिखा है, उसके आधार पर ब्योरा लिखें।',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'आपके पढ़ने के बाद यह घोषणा बदल गई है। इसे फिर से पढ़ें और अभी जो लिखा है, उसके आधार पर टेक्स्ट लिखें।',
    'Send the whole set or what to add and take off, not both.': 'पूरा सेट भेजें या सिर्फ़ यह कि क्या जोड़ना और हटाना है, दोनों नहीं।',
    'Read the document first and send its rev as base_rev.': 'पहले दस्तावेज़ पढ़ें और उसका rev, base_rev के तौर पर भेजें।',
    'Couldn’t move it there. Try again.': 'इसे वहां नहीं ले जाया जा सका। फिर से कोशिश करें।',
    'No preview for that link.': 'इस लिंक का कोई प्रीव्यू नहीं है।',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'इस प्रोजेक्ट में एक टास्क का एक ही ज़िम्मेदार हो सकता है। ज़्यादा जोड़ने के लिए प्रोजेक्ट की सेटिंग में “एक टास्क पर कई लोग” चालू करें।',
    /* A client older than the server. */
    'Update the server': 'सर्वर अपडेट करें',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'किसी दूसरे प्रोजेक्ट की सूची',
    'a sprint from another project': 'किसी दूसरे प्रोजेक्ट का स्प्रिंट',
    'a task from another project': 'किसी दूसरे प्रोजेक्ट का टास्क',
    'a folder from another project': 'किसी दूसरे प्रोजेक्ट का फ़ोल्डर',
    'Say on: true or false.': 'on बताएं: true या false।',
    'Only an agent with a runner can do this.': 'यह सिर्फ़ runner वाला एजेंट कर सकता है।',
    'Only whoever connected this agent or the owner can change this.': 'इसे सिर्फ़ इस एजेंट को कनेक्ट करने वाले या मालिक बदल सकते हैं।',
    'a copied comment keeps the words it was copied with': 'कॉपी की गई टिप्पणी में वही शब्द रहते हैं जिनके साथ वह कॉपी हुई थी।',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'फ़ोल्डर नहीं है',
    'a deleted folder': 'मिटाया गया फ़ोल्डर',
    'a folder inside itself': 'खुद के अंदर फ़ोल्डर',
    'folders nested too deep': 'बहुत गहराई तक एक-दूसरे में रखे फ़ोल्डर',
    'A folder can’t go inside itself or a folder in it.': 'फ़ोल्डर खुद के अंदर या अपने अंदर के किसी फ़ोल्डर में नहीं जा सकता।',
    'Folders go four levels deep at most.': 'फ़ोल्डर ज़्यादा से ज़्यादा चार स्तर तक अंदर जा सकते हैं।',
    'That isn’t a folder.': 'यह फ़ोल्डर नहीं है।',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'format=md या format=html मांगें।',
    'This is an uploaded file. Download it as it is.': 'यह अपलोड की गई फ़ाइल है। इसे जैसी है वैसी ही डाउनलोड करें।',
    'A link has nothing to download.': 'लिंक में डाउनलोड करने के लिए कुछ नहीं होता।',
    'A folder can’t be downloaded.': 'फ़ोल्डर डाउनलोड नहीं किया जा सकता।',
    'You’ve downloaded a lot just now. Try again in an hour.': 'आपने अभी-अभी बहुत कुछ डाउनलोड किया है। एक घंटे बाद फिर से कोशिश करें।',
    'Another download is still being made. Try again in a moment.': 'एक और डाउनलोड अभी तैयार हो रहा है। थोड़ी देर में फिर से कोशिश करें।',
    'A folder holds files, not words.': 'फ़ोल्डर में फ़ाइलें होती हैं, शब्द नहीं।',
    'a message from another room': 'किसी दूसरी चैट का मैसेज',
    'a comment on something else': 'किसी और चीज़ पर टिप्पणी',
    'not said yet': 'अभी कहा नहीं गया',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'यह सेटअप लिंक काम नहीं करता। सर्वर के लॉग या setup.sh वाला लिंक इस्तेमाल करें।',
    'This server already has an owner. Sign in.': 'इस सर्वर का पहले से एक मालिक है। साइन इन करें।',
    'Fill in every field.': 'हर फ़ील्ड भरें।',
    'Enter an email address to send it to.': 'जिस ईमेल पते पर भेजना है, उसे डालें।',
    'Enter your name, your email and a password of at least 12 characters.': 'अपना नाम, अपना ईमेल और कम से कम 12 वर्णों का पासवर्ड डालें।',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'यह सर्वर किसी दूसरे ईमेल के लिए सेट अप है। OWNER_EMAIL वाला ईमेल इस्तेमाल करें।',
    'That’s the development account. Use your own email.': 'यह डेवलपमेंट खाता है। अपना ईमेल इस्तेमाल करें।',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'भेजने वाले को tuff@example.com या Tuff <tuff@example.com> के रूप में लिखें।',
    'That isn’t a Resend API key.': 'यह Resend की API कुंजी नहीं है।',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'सर्वर को smtp.example.com के रूप में लिखें, smtp:// या पोर्ट के बिना।',
    'Use port 465, 587, 25 or 2525.': 'पोर्ट 465, 587, 25 या 2525 इस्तेमाल करें।',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'TLS के बिना Tuff सिर्फ़ इसी मशीन या इसके अपने नेटवर्क के सर्वर से भेजता है, बिना यूज़र या पासवर्ड के।',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'मेल सर्वर के एनवायरनमेंट से सेट होता है। वहां SMTP_URL या RESEND_API_KEY बदलें।',
    'Enter the password. It’s asked again when the server or the user changes.': 'पासवर्ड डालें। सर्वर या यूज़र बदलने पर यह फिर से मांगा जाता है।',
    'Enter the API key.': 'API कुंजी डालें।',
    'Couldn’t find that server. Check its name.': 'वह सर्वर नहीं मिला। उसका नाम जांचें।',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'वह सर्वर प्राइवेट नेटवर्क पर है। जब तक सर्वर पर SMTP_ALLOW_PRIVATE=1 सेट न हो, Tuff सिर्फ़ सार्वजनिक मेल सर्वर पर भेजता है।',
    'Not allowed.': 'इसकी अनुमति नहीं है।',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'इस एजेंट को पूरा ऐक्सेस सिर्फ़ इसे कनेक्ट करने वाले ही दे सकते हैं।',
    'This connection can only read. Whoever connected it can give it full access.':
      'यह कनेक्शन सिर्फ़ पढ़ सकता है। इसे कनेक्ट करने वाले इसे पूरा ऐक्सेस दे सकते हैं।',
    'A session can’t start with “run:”. Those lines are written by the runner.': 'सेशन “run:” से शुरू नहीं हो सकता। ये पंक्तियां runner लिखता है।',
    'One report can say at most 1,000,000,000 tokens and $10,000.': 'एक रिपोर्ट में ज़्यादा से ज़्यादा 1,000,000,000 टोकन और $10,000 हो सकते हैं।',
    'Give tokens, dollars or both, or null to take the budget off.': 'टोकन, डॉलर या दोनों दें, या बजट हटाने के लिए null दें।',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'मेमोरी सिर्फ़ एजेंट रखता है, अपने टोकन से।',
    'Say what to remember.': 'बताएं कि क्या याद रखना है।',
    'Only someone who can stop this agent here can restart it.': 'इस एजेंट को यहां सिर्फ़ वही फिर से शुरू कर सकते हैं जो इसे रोक सकते हैं।',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [/^That file is too big\. Files can be up to (.+) MB\.$/, (m) => `यह फ़ाइल बहुत बड़ी है। फ़ाइलें ज़्यादा से ज़्यादा ${m[1]} MB की हो सकती हैं।`],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `आपके पास एक समय में ${m[1]} टोकन हो सकते हैं। नया बनाने के लिए कोई ऐसा टोकन रद्द करें जिसे आप इस्तेमाल नहीं करते।`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `एक प्रोजेक्ट में ज़्यादा से ज़्यादा ${m[1]} सूचियां हो सकती हैं। नई जोड़ने के लिए कोई ऐसी सूची हटाएं जिसे आप इस्तेमाल नहीं करते।`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `एक प्रोजेक्ट में ज़्यादा से ज़्यादा ${m[1]} लेबल हो सकते हैं। नया जोड़ने के लिए कोई ऐसा लेबल हटाएं जिसे आप इस्तेमाल नहीं करते।`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `कनेक्ट किया गया टूल एक घंटे में ${m[1]} प्रोजेक्ट कॉपी कर सकता है। बाद में फिर से कोशिश करें।`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `आपकी मेमोरी भर गई है: इसमें ज़्यादा से ज़्यादा ${m[1]} वर्ण आ सकते हैं। update_doc से इसे छोटा करके फिर से लिखें, जो अब भी ज़रूरी है उसे रखते हुए, फिर दोबारा याद रखें।`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `एक पंक्ति ${m[1]} वर्णों से कम रखें।`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `${m[1]} से संपर्क नहीं हो सका। बाद में फिर से कोशिश करें।`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [/^This agent takes work only from (.+) and (\d+) others?\.$/, (m) => `यह एजेंट सिर्फ़ ${m[1]} और ${m[2]} और लोगों से काम लेता है।`],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `यह एजेंट सिर्फ़ ${m[1]} से काम लेता है।`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old खाली है: बदले जाने वाले शब्द दें।`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old और new में से हर एक ज़्यादा से ज़्यादा ${m[2]} वर्णों का हो सकता है। इससे ज़्यादा के लिए पूरा body लिखें।`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} एक से ज़्यादा पैराग्राफ़, हेडिंग, सूची के आइटम या सेल में फैला है। एक बार में एक ब्लॉक बदलें: हर एक के लिए एक बदलाव, या पूरा body।`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} body में नहीं है। old को शब्दों से ठीक वैसे ही मिलाया जाता है जैसे वे पढ़े जाते हैं — स्पेस और कैपिटल अक्षरों समेत, Markdown के बिना (न **, न backtick, न #, न लिंक के पते)। इसे फिर से पढ़ें और शब्द कॉपी करें।`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) => `${edit(m)}${m[2]} body में ${m[3]} बार है। इसके आसपास के और शब्द दें ताकि यह एक ही बार मिले, या हर एक को बदलने के लिए all: true दें।`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}इससे ${m[2]} जगहें बदल जाएंगी; एक कॉल ज़्यादा से ज़्यादा ${m[3]} जगहें बदलता है।`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'इससे body इतना बड़ा हो जाएगा कि सेव नहीं हो सकेगा। कम जगहें बदलें, या कम शब्दों से।',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => 'दो जगहें एक ही मेंशन या टास्क को काटती हैं। हर एक के आसपास के शब्द दें ताकि वे अलग-अलग मिलें।',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `एक बार में ज़्यादा से ज़्यादा ${m[1]} बदलाव।`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} पढ़े जाने के बाद दस्तावेज़ बदल गया है: इसे फिर से पढ़ें।`,
    ],
  ],
}
