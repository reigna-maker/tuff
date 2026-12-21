import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Modifica ${m[1]}: ` : '')

/* A number as Italy writes it: four digits together, more in groups of three with a dot. */
const number = (written: string) => {
  const digits = written.replace(/,/g, '')
  return digits.length > 4 ? written.replace(/,/g, '.') : digits
}

/**
 * The Italian for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order.
 */
export const ERRORS_IT: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Ripristina il progetto dall’archivio prima di condividerne la bacheca.',
    'Turn on Tasks before sharing the board.': 'Attiva Attività prima di condividere la bacheca.',
    'Use a password of 8 to 200 characters.': 'Usa una password da 8 a 200 caratteri.',
    'Share the board to the web first.': 'Prima condividi la bacheca sul web.',
    'This board isn’t shared.': 'Questa bacheca non è condivisa.',
    'Enter the password to see this board.': 'Inserisci la password per vedere questa bacheca.',
    'Too many tries. Try again later.': 'Troppi tentativi. Riprova più tardi.',
    'Wrong password.': 'Password errata.',
    /* A whole workspace moved. */
    'An export is already being made.': 'È già in corso un’esportazione.',
    'Choose the .zip Tuff made.': 'Scegli il file .zip creato da Tuff.',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'Impossibile leggere il file. Scegli il file .zip creato da Tuff.',
    'Only the owner can export the workspace.': 'Solo il proprietario può esportare l’area di lavoro.',
    'Part of the archive is missing.': 'Manca una parte dell’archivio.',
    'That archive is too large to import here.': 'Questo archivio è troppo grande per essere importato qui.',
    'That isn’t a Tuff archive.': 'Non è un archivio di Tuff.',
    'The file is still being read. Try again in a moment.': 'Il file è ancora in lettura. Riprova tra un momento.',
    'There’s nothing in that archive to import.': 'In questo archivio non c’è niente da importare.',
    'These people were already invited.': 'Queste persone sono già state invitate.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'Questo archivio proviene da una versione più recente di Tuff. Aggiorna questo server e riprova.',
    'You can export three times a day. Try again tomorrow.': 'Puoi esportare tre volte al giorno. Riprova domani.',
    /* Mark all as read. */
    'One to five hundred room ids': 'Indica da 1 a 500 identificativi di conversazione.',
    'A schedule’s time is set by a person, in Tuff.': 'L’orario di una pianificazione lo imposta una persona, in Tuff.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Qui non si usano password. Accedi con un codice inviato alla tua email.',
    'Open Tuff at usetuff.com to change this.': 'Apri Tuff su usetuff.com per cambiarlo.',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Questa pagina non esiste.',
    'This page is paused. Try again later.': 'Questa pagina è in pausa. Riprova più tardi.',
    'Send your request from the page.': 'Invia la tua richiesta dalla pagina.',
    'This page has had a lot of requests today. Try again tomorrow.': 'Questa pagina ha ricevuto molte richieste oggi. Riprova domani.',
    'Couldn’t check that you’re a person. Try again.': 'Impossibile verificare che tu sia una persona. Riprova.',
    'Enter your email address.': 'Inserisci il tuo indirizzo email.',
    'Too many requests. Try again later.': 'Troppe richieste. Riprova più tardi.',
    'Add a title for your request.': 'Aggiungi un titolo alla tua richiesta.',
    'Enter your email address to send this.': 'Inserisci il tuo indirizzo email per inviarla.',
    'This link has expired or was already used.': 'Questo link è scaduto o è già stato usato.',
    'Couldn’t send your request. Try again.': 'Impossibile inviare la tua richiesta. Riprova.',
    'That address is taken.': 'Questo indirizzo è già in uso.',
    'A page’s name and intro can’t contain web or email addresses.':
      'Il nome e l’introduzione di una pagina non possono contenere indirizzi web o email.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'L’indirizzo precedente di questa pagina rimanda qui ancora per 30 giorni. Dopo potrai cambiarlo di nuovo.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Usa da 3 a 40 lettere minuscole, numeri e trattini.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Inserisci un codice dalla tua app di autenticazione.',
    'That didn’t send. Write to hello@usetuff.com.': 'Invio non riuscito. Scrivi a hello@usetuff.com.',
    'Connected tools can’t import.': 'Gli strumenti collegati non possono importare.',
    'That doesn’t look like a Linear API key.': 'Non sembra una chiave API di Linear.',
    'Linear didn’t accept that key.': 'Linear non ha accettato questa chiave.',
    'Linear asked us to wait. Try again in a minute.': 'Linear ci ha chiesto di attendere. Riprova tra un minuto.',
    'Couldn’t reach Linear. Try again.': 'Impossibile raggiungere Linear. Riprova.',
    /* An agent's run. */
    'This run is not running.': 'Questa esecuzione non è in corso.',
    'This run has finished.': 'Questa esecuzione è terminata.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      'Si può mettere in pausa solo un’esecuzione che lavora su un’attività tramite un runner.',
    'This run is not paused.': 'Questa esecuzione non è in pausa.',
    'This agent can’t work on this task now.': 'Questo agente non può lavorare su questa attività ora.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'Questo agente ha troppo lavoro in attesa. Riprova più tardi; resta in pausa.',
    'The agent is paused on this task. Press Continue to let it go on.':
      'L’agente è in pausa su questa attività. Premi Riprendi per farlo continuare.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'Il runner di questo agente è già in attesa di lavoro. Riprova tra un momento.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Indica il task_id o il conversation_id.',
    'This agent is reached by a runner: stop its run instead.': 'Questo agente funziona con un runner: interrompi la sua esecuzione.',
    'Enter your Jira site, like acme.atlassian.net.': 'Inserisci il tuo sito Jira, ad esempio acme.atlassian.net.',
    'Enter the email and API token you use for Jira.': 'Inserisci l’email e il token API che usi per Jira.',
    'Jira didn’t accept that email and token.': 'Jira non ha accettato questa email e questo token.',
    'Jira couldn’t find that.': 'Jira non l’ha trovato.',
    'Jira asked us to wait. Try again in a minute.': 'Jira ci ha chiesto di attendere. Riprova tra un minuto.',
    'Couldn’t reach Jira. Try again.': 'Impossibile raggiungere Jira. Riprova.',
    'That doesn’t look like an Asana token.': 'Non sembra un token di Asana.',
    'Asana didn’t accept that token.': 'Asana non ha accettato questo token.',
    'Asana couldn’t find that.': 'Asana non l’ha trovato.',
    'Asana asked us to wait. Try again in a minute.': 'Asana ci ha chiesto di attendere. Riprova tra un minuto.',
    'Couldn’t reach Asana. Try again.': 'Impossibile raggiungere Asana. Riprova.',
    'That doesn’t look like a Plane API key.': 'Non sembra una chiave API di Plane.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Inserisci la tua area di lavoro di Plane, come in app.plane.so/tua-area.',
    'Plane didn’t accept that key.': 'Plane non ha accettato questa chiave.',
    'Plane couldn’t find that workspace.': 'Plane non ha trovato questa area di lavoro.',
    'Plane asked us to wait. Try again in a minute.': 'Plane ci ha chiesto di attendere. Riprova tra un minuto.',
    'Couldn’t reach Plane. Try again.': 'Impossibile raggiungere Plane. Riprova.',
    'That doesn’t look like a ClickUp API token.': 'Non sembra un token API di ClickUp.',
    'ClickUp didn’t accept that token.': 'ClickUp non ha accettato questo token.',
    'ClickUp couldn’t find those lists.': 'ClickUp non ha trovato queste liste.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp ci ha chiesto di attendere. Riprova tra un minuto.',
    'Couldn’t reach ClickUp. Try again.': 'Impossibile raggiungere ClickUp. Riprova.',
    'Choose between one and fifty lists.': 'Scegli da una a cinquanta liste.',
    'Choose at least one project.': 'Scegli almeno un progetto.',
    'Choose at least one team.': 'Scegli almeno un team.',
    'An import is already running.': 'È già in corso un’importazione.',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Scegli persone che fanno parte di questa area di lavoro.',
    'That isn’t the file this import started with.': 'Non è il file con cui è iniziata questa importazione.',
    'Imports from a file are started from the web app.': 'Le importazioni da file si avviano dall’app web.',
    'You don’t have permission to create projects.': 'Non hai l’autorizzazione per creare progetti.',
    'Only the workspace owner can import.': 'Solo il proprietario dell’area di lavoro può importare.',
    'Choose a time for the reminder.': 'Scegli un orario per il promemoria.',
    'That isn’t a valid time.': 'Questo orario non è valido.',
    'That time has passed.': 'Quest’ora è già passata.',
    'Only a muted room can come back on by itself.': 'Solo una conversazione silenziata può riattivarsi da sola.',
    'You have too many reminders set. Remove some first.': 'Hai troppi promemoria impostati. Prima rimuovine qualcuno.',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Scegli quando inviarlo.',
    'You have too many scheduled messages. Send or delete some first.':
      'Hai troppi messaggi programmati. Prima inviane o eliminane qualcuno.',
    'You can’t send messages in that room.': 'Non puoi inviare messaggi in quella chat.',
    'The message it replies to was deleted.': 'Il messaggio a cui risponde è stato eliminato.',
    'This project is still being imported. Try again when it’s done.':
      'Questo progetto è ancora in fase di importazione. Riprova quando è terminata.',
    'Some rows could not be read.': 'Non è stato possibile leggere alcune righe.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': 'È troppo da importare in una volta. Importane meno alla volta.',
    'This text is too complex to read. Simplify it and try again.': 'Questo testo è troppo complesso da leggere. Semplificalo e riprova.',
    'Too much is being read right now. Try again in a moment.': 'In questo momento si sta leggendo troppo. Riprova tra un momento.',
    'Too many requests. Try again tomorrow.': 'Troppe richieste. Riprova domani.',
    'Too many attempts. Try again in a few minutes.': 'Troppi tentativi. Riprova tra qualche minuto.',
    'Too many attempts. Try again in a minute.': 'Troppi tentativi. Riprova tra un minuto.',
    'Too many requests. Try again in a minute.': 'Troppe richieste. Riprova tra un minuto.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Si stanno leggendo troppi link. Riprova tra un momento.',
    'Couldn’t create that workspace. Try again.': 'Impossibile creare questa area di lavoro. Riprova.',
    'Enter the code from your authenticator app.': 'Inserisci il codice della tua app di autenticazione.',
    'That code didn’t match. Try again.': 'Il codice non corrisponde. Riprova.',
    'Confirm your email first. Check your inbox for the link.': 'Prima conferma la tua email. Cerca il link nella tua casella di posta.',
    'They haven’t confirmed their email yet.': 'Questa persona non ha ancora confermato la sua email.',
    'That email address already has an account.': 'Esiste già un account con questo indirizzo email.',
    'This link has already been used or has expired.': 'Questo link è già stato usato o è scaduto.',
    'This invitation is no longer valid.': 'Questo invito non è più valido.',
    'This link is no longer valid.': 'Questo link non è più valido.',
    'This invitation is for a different email address.': 'Questo invito è per un altro indirizzo email.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Accetta questo invito dal link nella sua email.',
    'That email already has an account. Use its password to join.':
      'Esiste già un account con questa email. Usa la sua password per unirti.',
    'Your password needs at least 12 characters.': 'La tua password deve avere almeno 12 caratteri.',
    'Connected tools can’t join workspaces.': 'Gli strumenti collegati non possono unirsi ad aree di lavoro.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Inserisci il tuo nome.',
    'Connected tools can’t change your password.': 'Gli strumenti collegati non possono cambiare la tua password.',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Puoi gestire il link del calendario solo da Tuff, dopo aver effettuato l’accesso.',
    'Fill in both passwords.': 'Compila entrambe le password.',
    'Use at least 12 characters.': 'Usa almeno 12 caratteri.',
    'Your account doesn’t have a password yet.': 'Il tuo account non ha ancora una password.',
    'That didn’t match. Try again.': 'Non corrisponde. Riprova.',
    'Connected tools can’t change your email address.': 'Gli strumenti collegati non possono cambiare il tuo indirizzo email.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Solo il proprietario, o qualcuno a cui il proprietario lo consente, può collegare un agente.',
    'No workspace at that address.': 'Nessuna area di lavoro a questo indirizzo.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Si risponde solo a una domanda con opzioni.',
    'No such choice.': 'Questa opzione non esiste.',
    'Someone already answered this question.': 'Qualcuno ha già risposto a questa domanda.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Questo agente accetta risposte scritte solo dalle persone da cui accetta lavoro. Scegli una delle sue risposte.',
    'An approval is answered with a choice.': 'A un’approvazione si risponde con un’opzione.',
    'A board keeps no templates.': 'Una bacheca non conserva modelli.',
    'Only an agent asks a question with choices.': 'Solo un agente fa domande con opzioni.',
    'No one who can see this task can be asked.': 'Non si può chiedere a nessuno che veda questa attività.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Sono richiesti what (da 1 a 200 caratteri), kind (ad esempio github.merge) e ref.',
    'Only an agent asks for approval.': 'Solo un agente chiede un’approvazione.',
    'No one who may approve this can see this task.': 'Nessuno che possa approvarlo vede questa attività.',
    'Only the agent that asked closes its question.': 'Solo l’agente che ha fatto la domanda può chiuderla.',
    'This question is closed already.': 'Questa domanda è già chiusa.',
    'An approval keeps the words it was asked with.': 'Un’approvazione conserva le parole con cui è stata chiesta.',
    'This question was closed without an answer.': 'Questa domanda è stata chiusa senza risposta.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Indica cosa stai facendo, o null per smettere di mostrarlo.',
    'A thread needs its conversation_id.': 'Un thread ha bisogno del suo conversation_id.',
    'Its owner’s account is gone, so there is nobody to give it back to.':
      'L’account del suo proprietario non esiste più, quindi non c’è nessuno a cui restituirlo.',
    'The workspace wasn’t deleted. Try again.': 'L’area di lavoro non è stata eliminata. Riprova.',
    'It isn’t deleted, or its thirty days are over.': 'Non è eliminato, oppure i suoi trenta giorni sono passati.',
    'Only the owner can delete the workspace.': 'Solo il proprietario può eliminare l’area di lavoro.',
    'Type the workspace’s name as it’s written.': 'Digita il nome dell’area di lavoro esattamente come è scritto.',
    'An agent’s webhook needs a public https URL.': 'Il webhook di un agente ha bisogno di un URL https pubblico.',
    'An agent can only join projects the person who connected it is on.':
      'Un agente può unirsi solo ai progetti di cui fa parte la persona che l’ha collegato.',
    'Choose projects you are on.': 'Scegli progetti di cui fai parte.',
    'They’re no longer in this workspace.': 'Questa persona non fa più parte di questa area di lavoro.',
    'You are no longer in this workspace.': 'Non fai più parte di questa area di lavoro.',
    'Connected tools can’t change how you sign in.': 'Gli strumenti collegati non possono cambiare il modo in cui accedi.',
    'This sign-in method isn’t set up.': 'Questo metodo di accesso non è configurato.',
    'Only the Tuff app can do this.': 'Solo l’app di Tuff può farlo.',
    'Start again.': 'Ricomincia.',
    'This took too long. Try again.': 'Ci è voluto troppo tempo. Riprova.',
    'That account already signs in to another Tuff account.': 'Questo account si usa già per accedere a un altro account Tuff.',
    'This is how you sign in. Set a password before removing it.': 'È il modo in cui accedi. Imposta una password prima di rimuoverlo.',
    'Enter a valid email address.': 'Inserisci un indirizzo email valido.',
    'That’s already your email address.': 'È già il tuo indirizzo email.',
    'Too many links sent this hour. Try again later.': 'Troppi link inviati in quest’ora. Riprova più tardi.',
    'There’s no pending email change.': 'Non c’è nessun cambio di email in sospeso.',
    'Your password is what’s asked for.': 'È richiesta la tua password.',
    'There is no second factor to turn off.': 'Non c’è nessun secondo fattore da disattivare.',
    'Too many codes sent this hour. Try again later.': 'Troppi codici inviati in quest’ora. Riprova più tardi.',
    'Two-factor authentication is already on.': 'L’autenticazione a due fattori è già attiva.',
    'Enter your password.': 'Inserisci la tua password.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Configura l’autenticazione a due fattori da Account nel browser, oppure aggiorna l’app.',
    'Enter the code we emailed you.': 'Inserisci il codice che ti abbiamo inviato via email.',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Prima disattiva l’autenticazione a due fattori. Ti servirà la password.',
    'Choose a valid time zone.': 'Scegli un fuso orario valido.',
    'You’ve just downloaded your data. Try again in an hour.': 'Hai appena scaricato i tuoi dati. Riprova tra un’ora.',
    'You’re the last owner of this server. Add another owner first.':
      'Sei l’ultimo proprietario di questo server. Prima aggiungi un altro proprietario.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'Le registrazioni sono chiuse su questo server. Chiedi un invito a qualcuno che lo usa.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Eliminando questa area di lavoro il server resterebbe senza proprietari in grado di accedere. Prima aggiungi un altro proprietario nelle Impostazioni del server.',
    'That account hasn’t confirmed its email yet.': 'Questo account non ha ancora confermato la sua email.',
    'No account has that email.': 'Nessun account ha questa email.',
    'The server needs at least one owner.': 'Il server ha bisogno di almeno un proprietario.',
    'Your account has no email.': 'Il tuo account non ha un’email.',
    'Hand over the workspaces you own first.': 'Prima cedi le aree di lavoro di cui sei proprietario.',
    /* Leaving. */
    'You’re not in any workspace.': 'Non fai parte di nessuna area di lavoro.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Non fai ancora parte di nessuna area di lavoro. Accedi dal web per crearne una o accettare un invito.',
    'You can’t leave a direct message, but you can hide it.': 'Non puoi uscire da un messaggio diretto, ma puoi nasconderlo.',
    'You’re the only one in this channel. Delete it instead.': 'Sei l’unica persona in questo canale. Eliminalo.',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Sei il proprietario di questa area di lavoro. Cedila a un’altra persona prima di uscire.',
    'This workspace isn’t waiting for an answer.': 'Questa area di lavoro non è in attesa di una risposta.',
    'Say join or leave.': 'Indica join o leave.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Sei il proprietario di questa area di lavoro, quindi non puoi uscirne. Unisciti per cederla.',
    'Connected tools can’t turn on notifications.': 'Gli strumenti collegati non possono attivare le notifiche.',
    'Connected tools can’t send notifications.': 'Gli strumenti collegati non possono inviare notifiche.',
    'Connected tools can’t turn off notifications.': 'Gli strumenti collegati non possono disattivare le notifiche.',
    'Connected tools can add people to a channel but not take anyone out.':
      'Gli strumenti collegati possono aggiungere persone a un canale, ma non rimuovere nessuno.',
    'Sign in again to turn on notifications on this device.': 'Accedi di nuovo per attivare le notifiche su questo dispositivo.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Troppe nuove aree di lavoro oggi. Riprova domani.',
    'That address was just taken. Try another one.': 'Questo indirizzo è appena stato preso. Provane un altro.',
    'That can’t be used as an address.': 'Non può essere usato come indirizzo.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'Un’area di lavoro ha un solo proprietario. Cedila nelle impostazioni dell’area di lavoro.',
    'You can’t change your own role or permissions.': 'Non puoi cambiare il tuo ruolo o le tue autorizzazioni.',
    'You can’t remove yourself.': 'Non puoi rimuovere te stesso.',
    'Connected tools can’t invite people.': 'Gli strumenti collegati non possono invitare persone.',
    'You don’t have permission to invite people.': 'Non hai l’autorizzazione per invitare persone.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'Un’area di lavoro ha un solo proprietario. Invita questa persona come membro, poi cedile l’area di lavoro nelle impostazioni.',
    'Choose at least one project for these permissions.': 'Scegli almeno un progetto per queste autorizzazioni.',
    'You can only give these permissions on projects you manage.': 'Puoi dare queste autorizzazioni solo nei progetti che gestisci.',
    'Only the owner can set what someone may do in the workspace.':
      'Solo il proprietario può decidere cosa può fare una persona nell’area di lavoro.',
    'Only the owner can hand the workspace over.': 'Solo il proprietario può cedere l’area di lavoro.',
    'Choose who to hand it to.': 'Scegli a chi cederla.',
    'You’re the owner already.': 'Sei già il proprietario.',
    'They aren’t in this workspace any more.': 'Questa persona non fa più parte di questa area di lavoro.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Solo tu puoi collegare un agente, con l’accesso effettuato qui.',
    'You don’t have permission to connect agents.': 'Non hai l’autorizzazione per collegare agenti.',
    'This connection link isn’t valid.': 'Questo link di collegamento non è valido.',
    'You don’t manage this agent.': 'Non gestisci questo agente.',
    'Connected tools can’t manage tokens.': 'Gli strumenti collegati non possono gestire i token.',
    'You don’t have permission to manage tokens.': 'Non hai l’autorizzazione per gestire i token.',
    'Tokens for specific projects aren’t available yet.': 'I token per progetti specifici non sono ancora disponibili.',
    'Connected tools can’t revoke tokens.': 'Gli strumenti collegati non possono revocare i token.',
    'Webhooks need a public https URL.': 'I webhook hanno bisogno di un URL https pubblico.',
    'Give the webhook a name.': 'Dai un nome al webhook.',
    'A room can have 20 webhooks.': 'Una conversazione può avere 20 webhook.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Scegli cosa gli invia dati e una lista.',
    'Only a project’s channel can have a webhook that creates tasks.':
      'Solo il canale di un progetto può avere un webhook che crea attività.',
    'Use a signing secret of 16 characters or more.': 'Usa un segreto di firma di almeno 16 caratteri.',
    'Choose a list of this project that doesn’t finish tasks.': 'Scegli una lista di questo progetto che non completa le attività.',
    'This webhook doesn’t take a signing secret.': 'Questo webhook non accetta un segreto di firma.',
    'Paste the secret the tool shows you.': 'Incolla il segreto che ti mostra lo strumento.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Questo cursore non è valido.',
    'You can’t change your own permissions.': 'Non puoi cambiare le tue autorizzazioni.',
    'Owners already have every permission.': 'I proprietari hanno già tutte le autorizzazioni.',
    'A subtask can’t have subtasks.': 'Una sottoattività non può avere sottoattività.',
    'A task with subtasks can’t be a subtask.': 'Un’attività con sottoattività non può essere una sottoattività.',
    'A subtask repeats with its task.': 'Una sottoattività si ripete con la sua attività.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Per avere un orario, l’attività deve ripetersi in giorni fissi, non a partire dal completamento.',
    'This task doesn’t run at a time.': 'Questa attività non viene eseguita a un orario.',
    'No agent is on this task.': 'Nessun agente è su questa attività.',
    'A trial run can’t be paused. Stop it instead.': 'Una prova non può essere messa in pausa. Interrompila.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Nessun agente qui può fare una prova ora. Forse uno sta già lavorando su questa attività, o il suo runner non può fare prove.',
    'An agent can run at most 20 tasks at a time.': 'Un agente può eseguire al massimo 20 attività a un orario.',
    'A workspace can have at most 200 tasks that run at a time.':
      'Un’area di lavoro può avere al massimo 200 attività eseguite a un orario.',
    'It ran less than 15 minutes ago. Try again in a few minutes.': 'È stata eseguita meno di 15 minuti fa. Riprova tra qualche minuto.',
    'That label belongs to another project.': 'Questa etichetta appartiene a un altro progetto.',
    'Slack isn’t set up on this server.': 'Slack non è configurato su questo server.',
    'That link has run out. Connect Slack again.': 'Questo link è scaduto. Collega di nuovo Slack.',
    'Slack didn’t confirm it. Try again.': 'Slack non l’ha confermato. Riprova.',
    'That Slack workspace is connected to another Tuff workspace.':
      'Questa area di lavoro Slack è collegata a un’altra area di lavoro Tuff.',
    'Slack didn’t answer. Try again in a moment.': 'Slack non ha risposto. Riprova tra un momento.',
    'Connect Slack in the workspace’s settings first.': 'Prima collega Slack nelle impostazioni dell’area di lavoro.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack ha smesso di accettare Tuff. Il proprietario deve collegarlo di nuovo nelle Impostazioni.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff non può pubblicare in quel canale. In un canale privato, prima aggiungi l’app.',
    'GitHub isn’t set up on this server.': 'GitHub non è configurato su questo server.',
    'That link has run out. Connect GitHub again.': 'Questo link è scaduto. Collega di nuovo GitHub.',
    'That installation isn’t one this workspace started.': 'Questa installazione non è stata avviata da questa area di lavoro.',
    'That GitHub account is connected to another workspace.': 'Questo account GitHub è collegato a un’altra area di lavoro.',
    'Connect GitHub in the workspace’s settings first.': 'Prima collega GitHub nelle impostazioni dell’area di lavoro.',
    'The Tuff app can’t see that repository.': 'L’app di Tuff non ha accesso a questo repository.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Digita il nome completo del repository per confermare: è pubblico, e lo sarà anche tutto ciò che vi viene sincronizzato.',
    'GitHub didn’t confirm it. Try again.': 'GitHub non l’ha confermato. Riprova.',
    'That GitHub account is linked to somebody else.': 'Questo account GitHub è collegato a un’altra persona.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Prima collega il tuo account GitHub nelle impostazioni dell’account, così Tuff può vedere che questa installazione è tua.',
    'Connect your own GitHub with access to that repository to link it.':
      'Collega il tuo account GitHub con accesso a questo repository per collegarlo.',
    'Waiting for GitHub. Try again in a moment.': 'In attesa di GitHub. Riprova tra un momento.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Solo tu puoi unire, con l’accesso effettuato qui.',
    'Connect your GitHub to merge from Tuff.': 'Collega il tuo account GitHub per unire da Tuff.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Indica merge: true, un metodo (squash, merge o rebase) e il commit di testa.',
    'This can’t be merged now.': 'Non può essere unita ora.',
    'New commits were pushed. Look again before merging.': 'Sono stati inviati nuovi commit. Ricontrolla prima di unire.',
    'This repository doesn’t allow that way of merging.': 'Questo repository non consente questo metodo di unione.',
    'Couldn’t reach GitHub. Try again.': 'Impossibile raggiungere GitHub. Riprova.',
    'GitHub refused the merge.': 'GitHub ha rifiutato l’unione.',
    'GitHub didn’t merge it.': 'GitHub non l’ha unita.',
    'Your GitHub can’t see this repository.': 'Il tuo account GitHub non ha accesso a questo repository.',
    'This isn’t the project’s repository.': 'Questo non è il repository del progetto.',
    'Your GitHub can’t merge into this repository.': 'Il tuo account GitHub non può unire in questo repository.',
    'GitHub doesn’t have this pull request.': 'GitHub non ha questa pull request.',
    'This pull request isn’t into the project’s repository.': 'Questa pull request non è verso il repository del progetto.',
    'This pull request is already merged.': 'Questa pull request è già stata unita.',
    'This pull request is closed.': 'Questa pull request è chiusa.',
    'This pull request is a draft.': 'Questa pull request è una bozza.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Questa pull request viene da un fork. Uniscila su GitHub se è quello che vuoi.',
    'This pull request has conflicts. Resolve them on GitHub first.': 'Questa pull request ha conflitti. Prima risolvili su GitHub.',
    'Checks failed on this pull request.': 'I controlli di questa pull request non sono riusciti.',
    'Checks are still running on this pull request.': 'I controlli di questa pull request sono ancora in corso.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub sta ancora controllando se questa pull request ha conflitti. Riprova tra un momento.',
    'This branch is behind its base. Update it on GitHub first.':
      'Questo branch è indietro rispetto alla base. Prima aggiornalo su GitHub.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'La protezione del branch di GitHub non consente ancora di unirla.',
    'Only whoever installed the app on GitHub can connect it.': 'Solo chi ha installato l’app su GitHub può collegarla.',
    'That repository is linked to another project.': 'Questo repository è collegato a un altro progetto.',
    'A sample project can’t be linked to a repository.': 'Un progetto di esempio non può essere collegato a un repository.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Scegli GitLab o Gitea e indica l’indirizzo del repository e un token di accesso.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'Questo non è l’indirizzo di un repository. Usane uno come https://gitlab.com/group/project.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff non può raggiungere indirizzi di una rete privata da qui.',
    'Use an https address.': 'Usa un indirizzo https.',
    'Couldn’t reach that server. Check the address and try again.': 'Impossibile raggiungere quel server. Controlla l’indirizzo e riprova.',
    'That token wasn’t accepted.': 'Quel token non è stato accettato.',
    'Couldn’t find that repository with this token.': 'Impossibile trovare quel repository con questo token.',
    'That server didn’t accept the request. Try again.': 'Quel server non ha accettato la richiesta. Riprova.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Il token deve avere il ruolo Maintainer (diritti di amministratore su Gitea) per aggiungere un webhook.',
    'This project is linked to a GitHub repository. Unlink it first.':
      'Questo progetto è collegato a un repository GitHub. Scollegalo prima.',
    'This project already has a repository. Disconnect it first.': 'Questo progetto ha già un repository. Scollegalo prima.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Questo progetto è collegato a un repository GitLab o Gitea. Scollegalo prima.',
    'Somebody you chose isn’t on this project.': 'Una delle persone scelte non fa parte di questo progetto.',
    'A project needs at least one tool.': 'Un progetto ha bisogno di almeno uno strumento.',
    'A link starts with http:// or https://.': 'Un link inizia con http:// o https://.',
    'An agent can’t be on an event.': 'Un agente non può partecipare a un evento.',
    'An all-day event has days, not times.': 'Un evento di un giorno intero ha giorni, non orari.',
    'An all-day event needs its first day.': 'Un evento di un giorno intero ha bisogno del suo primo giorno.',
    'An event is never done: it repeats from its first day.': 'Un evento non si completa mai: si ripete dal suo primo giorno.',
    'An event lasts a year at most.': 'Un evento dura al massimo un anno.',
    'Choose dates within 25 years of today.': 'Scegli date entro 25 anni da oggi.',
    'A repeating event has to end before it starts again.': 'Un evento ricorrente deve finire prima di ricominciare.',
    'An event needs its start and its end.': 'Un evento ha bisogno di un inizio e di una fine.',
    'An event with times has no days of its own.': 'Un evento con orari non ha giorni propri.',
    'Not a reminder this event can have.': 'Questo evento non può avere questo promemoria.',
    'Not a time zone.': 'Non è un fuso orario.',
    'This event can’t be saved as it is.': 'Questo evento non può essere salvato così com’è.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'Questo evento è cambiato dopo che l’hai letto. Rileggilo e scrivi le note o le persone in base a ciò che dice ora.',
    'You can put up to 20 reactions on a task.': 'Puoi aggiungere fino a 20 reazioni a un’attività.',
    'The end is before the start.': 'La fine è prima dell’inizio.',
    'That sprint belongs to another project.': 'Questo sprint appartiene a un altro progetto.',
    'A task can’t wait on itself.': 'Un’attività non può attendere se stessa.',
    'That would make a loop: it already waits on this task.': 'Si creerebbe un ciclo: attende già questa attività.',
    'A task can wait on fifty things at most.': 'Un’attività può attendere al massimo cinquanta cose.',
    'That project is archived.': 'Questo progetto è archiviato.',
    'That list belongs to another project.': 'Questa lista appartiene a un altro progetto.',
    'A subtask is copied with its task.': 'Una sottoattività viene copiata con la sua attività.',
    'Couldn’t move the task there. Try again.': 'Impossibile spostare lì l’attività. Riprova.',
    'Couldn’t put the task there. Try again.': 'Impossibile mettere lì l’attività. Riprova.',
    'The end date can’t be before the start date.': 'La data di fine non può essere prima della data di inizio.',
    'A copied comment keeps the words it was copied with.': 'Un commento copiato mantiene le parole con cui è stato copiato.',
    'A task with more than 1,000 comments can’t be copied with them.':
      'Un’attività con più di 1.000 commenti non può essere copiata con essi.',
    'Choose another list to move the tasks to.': 'Scegli un’altra lista in cui spostare le attività.',
    'Choose where to move this list’s tasks.': 'Scegli dove spostare le attività di questa lista.',
    'Import isn’t available yet.': 'L’importazione non è ancora disponibile.',
    'Unknown source': 'Origine sconosciuta.',
    'Couldn’t read that export. Check the file and try again.': 'Impossibile leggere questa esportazione. Controlla il file e riprova.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'Non puoi eliminare una conversazione diretta, ma puoi uscirne.',
    'You can only import into an empty chat.': 'Puoi importare solo in una chat vuota.',
    'Only files from Slack can be imported.': 'Si possono importare solo file di Slack.',
    'Couldn’t get that file from Slack.': 'Impossibile ottenere questo file da Slack.',
    'That id is taken': 'Questo identificativo è già in uso.',
    'One emoji': 'Una sola emoji.',
    'Only messages in a project can become tasks or posts.': 'Solo i messaggi di un progetto possono diventare attività o annunci.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Troppe immagini caricate. Riprova più tardi.',
    /* An agent renamed. */
    'Give it a name.': 'Dagli un nome.',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Scegli gli eventi dall’elenco.',
    'Turn the webhook on to send a test.': 'Attiva il webhook per inviare una prova.',
    'Too many tests. Try again later.': 'Troppe prove. Riprova più tardi.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'Un’area di lavoro può avere fino a 20 webhook. Prima eliminane uno che non usi più.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'L’intestazione Authorization deve essere una riga di testo semplice, fino a 1 KB.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'L’URL di una routine è https://api.anthropic.com/v1/claude_code/routines/…/fire.',
    'A Claude Code routine needs its token.': 'Una routine di Claude Code ha bisogno del suo token.',
    'This agent has no webhook.': 'Questo agente non ha un webhook.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Solo un link ha un indirizzo da cambiare.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Troppi inviti inviati oggi. Riprova domani.',
    'Couldn’t send the invitation. Try again.': 'Impossibile inviare l’invito. Riprova.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'L’indirizzo email di questo invito non è valido. Revocalo e invita di nuovo.',
    'You can only invite people onto projects you are on.': 'Puoi invitare persone solo nei progetti di cui fai parte.',
    'Use a PNG, JPEG, GIF or WebP image.': 'Usa un’immagine PNG, JPEG, GIF o WebP.',
    'Pick one of the faces.': 'Scegli uno dei volti.',
    'Images can be up to 2 MB.': 'Le immagini possono pesare fino a 2 MB.',
    'Only this server’s owners can create workspaces.': 'Solo i proprietari di questo server possono creare aree di lavoro.',
    'Choose at least one person on this project.': 'Scegli almeno una persona di questo progetto.',
    'This is too long to send. Make it shorter or split it up.': 'È troppo lungo da inviare. Accorcialo o dividilo.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'È troppo lungo da salvare. Accorcialo o sposta una parte in un documento.',
    'This workspace is full.': 'Questa area di lavoro è piena.',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      'Nel frattempo è cambiato qualcosa. Non è stato eliminato niente. Riprova.',
    'This workspace is out of storage.': 'Questa area di lavoro ha esaurito lo spazio di archiviazione.',
    'No file': 'Nessun file.',
    'The display version can be up to 2 MB.': 'La versione da mostrare può pesare fino a 2 MB.',
    'Use a JPEG or WebP image.': 'Usa un’immagine JPEG o WebP.',
    'Only images can have a display version.': 'Solo le immagini possono avere una versione da mostrare.',
    'Give 1 to 100 file ids, separated by commas.': 'Indica da 1 a 100 identificativi di file, separati da virgole.',
    'This is a document, not an uploaded file. Read it with read_doc.': 'È un documento, non un file caricato. Leggilo con read_doc.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Indica un progetto o una conversazione, e da 1 a 50 identificativi di attività come ACM-41, separati da virgole.',
    'Only a written document can be shared to the web.': 'Solo un documento scritto può essere condiviso sul web.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Una bozza non può essere programmata.',
    'Publish it before anyone can reply.': 'Pubblicalo prima che qualcuno possa rispondere.',
    /* Seen by. */
    'Only a written document says who saw it.': 'Solo un documento scritto indica chi l’ha visto.',
    'A draft isn’t seen by anyone yet.': 'Nessun altro vede ancora una bozza.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Pubblica questo documento per tutti nel progetto prima di condividerlo sul web.',
    'Only a written document can be kept to some people.': 'Solo un documento scritto può essere riservato ad alcune persone.',
    'Choose people who are on this project.': 'Scegli persone che fanno parte di questo progetto.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.': 'Solo un documento scritto può limitare chi lo modifica.',
    'Choose people who can see this document.': 'Scegli persone che possono vedere questo documento.',
    // A list an agent takes.
    'Choose an agent on this project.': 'Scegli un agente di questo progetto.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Scegli chi può dargli lavoro.',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Scegli fino a 100 persone.',
    'Choose a CLI from the list.': 'Scegli una CLI dall’elenco.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'L’ID di un modello può contenere solo lettere, cifre, punti, trattini, due punti, barre e trattini bassi.',
    'Choose how hard it thinks.': 'Scegli quanto ragiona.',
    'Choose from 1 to 8 at once.': 'Scegli da 1 a 8 alla volta.',
    'Keep the description under 255 characters.': 'La descrizione deve avere meno di 255 caratteri.',
    'Keep the instructions under 4,000 characters.': 'Le istruzioni devono avere meno di 4000 caratteri.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Questo agente sta già eseguendo tutte le attività che accetta alla volta. Riprova tra un momento.',
    'A list that finishes tasks can’t have an agent.': 'Una lista che completa le attività non può avere un agente.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Questo link è per un altro account. Accedi all’account che ha richiesto la modifica, poi conferma.',
    'Open this link in a browser and confirm the change there.': 'Apri questo link in un browser e conferma lì la modifica.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Apri questo link in un browser con l’accesso all’account che ha richiesto la modifica, e confermala lì.',
    'Open this link in a browser and approve the change there.': 'Apri questo link in un browser e approva lì la modifica.',
    'Open the link from the email and press Confirm.': 'Apri il link dell’email e premi Conferma.',
    'a list is taken only by an agent of its workspace': 'Solo un agente di questa area di lavoro può occuparsi di una lista.',
    'Only a written document holds pictures and files.': 'Solo un documento scritto può contenere immagini e file.',
    'Only a written document can be a template.': 'Solo un documento scritto può essere un modello.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'Solo un documento scritto può contenere le istruzioni per gli agenti.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Prima pubblica questo documento per tutti nel progetto. Gli agenti leggono solo ciò che può leggere l’intero progetto.',
    'Not yours to say what agents read here.': 'Non spetta a te decidere cosa leggono gli agenti qui.',
    'A project can have up to 20 documents for agents.': 'Un progetto può avere fino a 20 documenti per gli agenti.',
    'Only a written document has a colour and an icon.': 'Solo un documento scritto ha un colore e un’icona.',
    'A folder takes a colour, not an icon.': 'Una cartella accetta un colore, non un’icona.',
    'Say which file is to go for good.': 'Indica quale file eliminare definitivamente.',
    'No such template.': 'Questo modello non esiste.',
    'This document isn’t shared.': 'Questo documento non è condiviso.',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Questo testo non è più nel documento.',
    'Choose some words to comment on.': 'Seleziona il testo da commentare.',
    'Only a comment on words in a document is resolved.': 'Si può risolvere solo un commento su un testo di un documento.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Questo documento è cambiato da quando è stato letto. Leggilo di nuovo, poi fai la modifica.',
    'This document is too large to add more. Remove something first.':
      'Questo documento è troppo grande per aggiungere altro. Prima rimuovi qualcosa.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Invia un contenuto o delle modifiche, non entrambi.',
    'Only a written document’s words can be edited.': 'Si può modificare solo il testo di un documento scritto.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'Questo edit_id è stato usato per altre modifiche negli ultimi dieci minuti. Dai un nuovo edit_id a queste modifiche.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'Questa attività è cambiata dopo che l’hai letta. Leggila di nuovo e scrivi la descrizione su ciò che dice ora.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'Questo annuncio è cambiato dopo che l’hai letto. Leggilo di nuovo e scrivi il contenuto su ciò che dice ora.',
    'Send the whole set or what to add and take off, not both.': 'Invia l’insieme completo o cosa aggiungere e togliere, non entrambi.',
    'Read the document first and send its rev as base_rev.': 'Prima leggi il documento e invia la sua rev come base_rev.',
    'Couldn’t move it there. Try again.': 'Impossibile spostarlo lì. Riprova.',
    'No preview for that link.': 'Nessuna anteprima per questo link.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'Un’attività di questo progetto può avere un solo assegnatario. Per aggiungerne altri, attiva Più persone su un’attività nelle impostazioni del progetto.',
    /* A client older than the server. */
    'Update the server': 'Aggiorna il server.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'Questa lista appartiene a un altro progetto.',
    'a sprint from another project': 'Questo sprint appartiene a un altro progetto.',
    'a task from another project': 'Questa attività appartiene a un altro progetto.',
    'a folder from another project': 'Questa cartella appartiene a un altro progetto.',
    'Say on: true or false.': 'Indica on: true o false.',
    'Only an agent with a runner can do this.': 'Solo un agente con un runner può farlo.',
    'Only whoever connected this agent or the owner can change this.':
      'Solo chi ha collegato questo agente o il proprietario può modificarlo.',
    'a copied comment keeps the words it was copied with': 'Un commento copiato mantiene le parole con cui è stato copiato.',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'Non è una cartella.',
    'a deleted folder': 'Questa cartella è stata eliminata.',
    'a folder inside itself': 'Una cartella non può stare dentro se stessa.',
    'folders nested too deep': 'Le cartelle possono avere al massimo quattro livelli.',
    'A folder can’t go inside itself or a folder in it.': 'Una cartella non può andare dentro se stessa o in una cartella che contiene.',
    'Folders go four levels deep at most.': 'Le cartelle possono avere al massimo quattro livelli.',
    'That isn’t a folder.': 'Non è una cartella.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Richiedi format=md o format=html.',
    'This is an uploaded file. Download it as it is.': 'È un file caricato. Scaricalo così com’è.',
    'A link has nothing to download.': 'Un link non ha niente da scaricare.',
    'A folder can’t be downloaded.': 'Una cartella non può essere scaricata.',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Hai appena scaricato molto. Riprova tra un’ora.',
    'Another download is still being made. Try again in a moment.': 'Un altro download è ancora in preparazione. Riprova tra un momento.',
    'A folder holds files, not words.': 'Una cartella contiene file, non testo.',
    'a message from another room': 'Questo messaggio appartiene a un’altra conversazione.',
    'a comment on something else': 'Questo commento riguarda un’altra cosa.',
    'not said yet': 'Un messaggio non può avere una data futura.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Questo link di configurazione non funziona. Usa il link dal log del server o da setup.sh.',
    'This server already has an owner. Sign in.': 'Questo server ha già un proprietario. Accedi.',
    'Fill in every field.': 'Compila tutti i campi.',
    'Enter an email address to send it to.': 'Inserisci l’indirizzo email a cui inviarlo.',
    'Enter your name, your email and a password of at least 12 characters.':
      'Inserisci il tuo nome, la tua email e una password di almeno 12 caratteri.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Questo server è configurato per un’altra email. Usa quella in OWNER_EMAIL.',
    'That’s the development account. Use your own email.': 'È l’account di sviluppo. Usa la tua email.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Scrivi il mittente come tuff@example.com o Tuff <tuff@example.com>.',
    'That isn’t a Resend API key.': 'Non è una chiave API di Resend.',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Scrivi il server come smtp.example.com, senza smtp:// né porta.',
    'Use port 465, 587, 25 or 2525.': 'Usa la porta 465, 587, 25 o 2525.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Senza TLS, Tuff invia solo tramite un server su questa macchina o sulla sua rete, senza utente né password.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'La posta è definita dall’ambiente del server. Cambia lì SMTP_URL o RESEND_API_KEY.',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Inserisci la password. Viene richiesta di nuovo quando cambia il server o l’utente.',
    'Enter the API key.': 'Inserisci la chiave API.',
    'Couldn’t find that server. Check its name.': 'Impossibile trovare questo server. Controlla il nome.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Questo server è su una rete privata. Tuff invia solo a server di posta pubblici, a meno che sul server non sia impostato SMTP_ALLOW_PRIVATE=1.',
    'Not allowed.': 'Non consentito.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'Solo chi ha collegato questo agente può dargli accesso completo.',
    'This connection can only read. Whoever connected it can give it full access.':
      'Questo collegamento può solo leggere. Chi l’ha collegato può dargli accesso completo.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Una sessione non può iniziare con “run:”. Quelle righe le scrive il runner.',
    'One report can say at most 1,000,000,000 tokens and $10,000.':
      'Un resoconto può indicare al massimo 1.000.000.000 di token e 10.000 $.',
    'Give tokens, dollars or both, or null to take the budget off.': 'Indica token, dollari o entrambi, o null per rimuovere il budget.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Solo un agente conserva una memoria, con il proprio token.',
    'Say what to remember.': 'Indica cosa ricordare.',
    'Only someone who can stop this agent here can restart it.': 'Solo chi può fermare questo agente qui può riavviarlo.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `Questo file è troppo grande. I file possono pesare fino a ${m[1]!.replace('.', ',')} MB.`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) => `Puoi avere ${m[1]} token alla volta. Revocane uno che non usi per crearne un altro.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) => `Un progetto può avere fino a ${m[1]} liste. Rimuovine una che non usi per aggiungerne un’altra.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) => `Un progetto può avere fino a ${m[1]} etichette. Rimuovine una che non usi per aggiungerne un’altra.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) => `Uno strumento collegato può copiare ${m[1]} progetti all’ora. Riprova più tardi.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `La tua memoria è piena: contiene fino a ${number(m[1]!)} caratteri. Riscrivila più corta con update_doc, tenendo ciò che conta ancora, poi ricorda di nuovo.`,
    ],
    [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Ogni riga deve avere meno di ${number(m[1]!)} caratteri.`],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Impossibile raggiungere ${m[1]}. Riprova più tardi.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) => `Questo agente accetta lavoro solo da ${m[1]} e ${m[2] === '1' ? 'da un’altra persona' : `da altre ${m[2]} persone`}.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Questo agente accetta lavoro solo da ${m[1]}.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old è vuoto: indica le parole da sostituire.`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) => `${edit(m)}old e new hanno al massimo ${m[2]} caratteri ciascuno. Per testi più lunghi, scrivi l’intero contenuto.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} occupa più di un paragrafo, titolo, elemento di elenco o cella. Cambia un blocco alla volta: una modifica per ciascuno, o l’intero contenuto.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} non è nel contenuto. old viene confrontato con le parole così come si leggono, esattamente — spazi e maiuscole inclusi, senza Markdown (niente **, apici inversi, # o indirizzi dei link). Leggilo di nuovo e copia le parole.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} compare ${m[3]} volte nel contenuto. Includi più parole intorno perché venga trovato una sola volta, o passa all: true per sostituirle tutte.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) => `${edit(m)}Si sostituirebbero ${m[2]} punti; una chiamata ne sostituisce al massimo ${m[3]}.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'Il contenuto diventerebbe troppo grande da salvare. Cambia meno punti, o con meno parole.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () =>
        'Due dei punti tagliano la stessa menzione o attività. Includi le parole intorno a ciascuno perché vengano trovati separatamente.',
    ],
    [/^At most (\d+) edits at once\.$/, (m) => `Al massimo ${m[1]} modifiche alla volta.`],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} Il documento è cambiato da quando è stato letto: leggilo di nuovo.`,
    ],
  ],
}
