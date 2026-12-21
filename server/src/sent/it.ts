import type { Sent } from './en.js'
import { one } from './grammar.js'

/** What Tuff sends out, in Italian — the English's keys, `en.ts`. */
export const SENT_IT: Sent = {
  letter: {
    colon: ':',
    noteColon: ':',
    fallback: 'Se il pulsante non funziona, apri questo link:',
  },
  mailCode: {
    subject: (code: string) => `${code} è il tuo codice Tuff`,
    code: (code: string) => `Il tuo codice è ${code}. È valido per dieci minuti.`,
    whoTwofaOff:
      'Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di disattivare l’autenticazione a due fattori. Se non sei stato tu, non condividere il codice e disconnetti gli altri dispositivi dal tuo account.',
    whoTwofa:
      'Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di attivare l’autenticazione a due fattori. Se non sei stato tu, non condividere il codice e disconnetti gli altri dispositivi dal tuo account.',
    whoWays:
      'Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di aggiungere o rimuovere un modo di accedere. Se non sei stato tu, non condividere il codice e disconnetti gli altri dispositivi dal tuo account.',
    whoMail:
      'Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di cambiare il modo in cui questo server invia le email. Se non sei stato tu, non condividere il codice e disconnetti gli altri dispositivi dal tuo account.',
    whoLeave:
      'Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di eliminarlo o di trasferire un’area di lavoro. Se non sei stato tu, non condividere il codice e disconnetti gli altri dispositivi dal tuo account.',
    whoExport:
      'Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di esportare un’intera area di lavoro di cui sei proprietario. Se non sei stato tu, non condividere il codice e disconnetti gli altri dispositivi dal tuo account.',
    open: 'Apri Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `La tua esportazione di ${name} è pronta`,
    ready: (mb: number) => `L’intera area di lavoro è in un file di ${mb} MB. Puoi scaricarlo da Impostazioni per 7 giorni.`,
    who: 'Se non l’hai esportata tu, cambia la password e disconnetti gli altri dispositivi dal tuo account.',
    open: 'Apri Impostazioni',
  },
  factorOn: {
    subject: 'Autenticazione a due fattori attiva sul tuo account Tuff',
    what: 'Ora, per accedere al tuo account Tuff, serve un codice da un’app di autenticazione.',
    then: 'Se non sei stato tu, reimposta la password dalla pagina di accesso entro sette giorni. Così l’autenticazione a due fattori viene disattivata e tutti vengono disconnessi.',
    open: 'Apri Tuff',
  },
  wayIn: {
    addedSubject: (name: string) => `Ora puoi accedere al tuo account Tuff con ${name}`,
    removedSubject: (name: string) => `${name} è stato rimosso dal tuo account Tuff`,
    added: (who: string) => `${who} è stato aggiunto come modo di accedere al tuo account Tuff.`,
    removed: (who: string) => `Non puoi più accedere al tuo account Tuff con ${who}.`,
    then: 'Se non sei stato tu, cambia la password e disconnetti gli altri dispositivi dalle impostazioni dell’account.',
    open: 'Apri Tuff',
  },
  emailTaken: {
    subject: 'Tentativo di usare questa email per un altro account Tuff',
    what: 'Qualcuno ha chiesto di cambiare l’email di un account Tuff con questo indirizzo. Questo indirizzo ha già un account, quindi non è cambiato nulla.',
    then: 'Se volevi usare questo indirizzo, accedi direttamente con quello. Se non sei stato tu, non devi fare nulla.',
    signIn: 'Accedi',
  },
  emailConfirm: {
    subject: 'Conferma la tua nuova email per Tuff',
    what: 'Qualcuno ha chiesto di cambiare l’email di un account Tuff con questo indirizzo.',
    then: 'Conferma la modifica per accedere d’ora in poi con questo indirizzo. Il link scade tra 24 ore. Se non sei stato tu, ignora questa email e non cambierà nulla.',
    forward: 'Non inoltrare questa email a nessuno.',
    confirm: 'Conferma la nuova email',
  },
  emailApprove: {
    subject: 'Approva una nuova email per il tuo account Tuff',
    what: (to: string) => `Qualcuno che ha effettuato l’accesso al tuo account Tuff ha chiesto di cambiarne l’email in ${to}.`,
    then: 'Se sei stato tu, approva la modifica e invieremo un link al nuovo indirizzo per completarla. Se non sei stato tu, ignora questa email e non cambierà nulla. Poi vai su Account e disconnetti i dispositivi che non sono tuoi.',
    approve: 'Approva la modifica',
  },
  emailChanged: {
    subject: 'L’email del tuo account Tuff è stata cambiata',
    what: (masked: string) => `L’email del tuo account Tuff è stata cambiata in ${masked}.`,
    thenSupport: (support: string) =>
      `Se sei stato tu, non devi fare nulla. Altrimenti scrivi a ${support} da questo indirizzo e la ripristineremo.`,
    thenOwner: 'Se sei stato tu, non devi fare nulla. Altrimenti avvisa il proprietario di questo server.',
    signIn: 'Accedi',
  },
  emailNowSignsIn: {
    subject: 'Ora questa email accede a un account Tuff',
    what: (name: string) => `Ora questo indirizzo accede all’account Tuff ${name}.`,
    thenSupport: (support: string) => `Se non sei stato tu, non usare quell’account e scrivi a ${support} da questo indirizzo.`,
    thenOwner: 'Se non sei stato tu, non usare quell’account e avvisa il proprietario di questo server.',
    signIn: 'Accedi',
  },
  passwordChanged: {
    subject: 'La password del tuo account Tuff è stata cambiata',
    what: 'La password del tuo account Tuff è appena stata cambiata e gli altri tuoi dispositivi sono stati disconnessi.',
    then: 'Se non sei stato tu, reimposta subito la password e controlla i dispositivi in Account.',
    reset: 'Reimposta password',
  },
  alreadyHere: {
    subject: 'Hai già un account Tuff',
    what: 'Qualcuno ha provato a registrarsi a Tuff con questo indirizzo email, ma ha già un account.',
    how: (origin: string) => `Accedi con questo indirizzo. Se hai dimenticato la password, impostane una nuova su ${origin}/forgot.`,
    then: 'Se non sei stato tu, non è cambiato nulla e non devi fare niente.',
    signIn: 'Accedi',
  },
  choosePassword: {
    subject: 'Conferma la tua email per Tuff',
    what: 'Ti diamo il benvenuto in Tuff. Conferma la tua email e scegli una password per completare la registrazione.',
    then: 'Il link scade tra 24 ore. Se non ti sei registrato a Tuff, ignora questa email. Non succede nulla finché il link non viene usato.',
    confirm: 'Scegli una password',
  },
  resetLink: {
    subject: 'Imposta una nuova password per Tuff',
    what: 'Qualcuno ha chiesto di impostare una nuova password per il tuo account Tuff.',
    then: 'Il link scade tra 1 ora e si può usare una sola volta. Se non sei stato tu, ignora questa email e non cambierà nulla.',
    set: 'Imposta una nuova password',
  },
  passwordReset: {
    subject: 'La password del tuo account Tuff è stata reimpostata',
    reset:
      'La password del tuo account Tuff è appena stata reimpostata. Tutti i dispositivi sono stati disconnessi e i token degli strumenti collegati sono stati revocati.',
    set: 'È appena stata impostata una password per il tuo account Tuff. Tutti i dispositivi sono stati disconnessi.',
    thenSupport: (support: string) => `Se non sei stato tu, reimposta di nuovo la password e scrivi a ${support}.`,
    thenOwner: 'Se non sei stato tu, reimposta di nuovo la password e avvisa il proprietario di questo server.',
    again: 'Reimposta password',
  },
  setupTest: {
    subject: 'Un’email di prova da Tuff',
    line: 'L’invio di email dal tuo server Tuff funziona. L’hai inviata dalla schermata di configurazione.',
    open: 'Apri Tuff',
  },
  instanceTest: {
    subject: 'Un’email di prova da Tuff',
    line: 'L’invio di email dal tuo server Tuff funziona. Hai richiesto questa email in Impostazioni del server.',
    open: 'Apri Tuff',
  },
  handOver: {
    open: 'Apri Tuff',
    yours: 'la tua area di lavoro',
    them: 'questa persona',
    gaveSubject: 'Hai trasferito un’area di lavoro su Tuff',
    gave: (who: string, where: string) =>
      `Hai trasferito la proprietà di “${where}” a ${who}. Ora sei membro, in tutti i progetti che potevi aprire.`,
    gaveThen: 'Se non sei stato tu, chiedile di restituirtela e cambia la password.',
    tookSubject: 'Ti è stata trasferita un’area di lavoro su Tuff',
    took: (where: string) => `Ora la proprietà di “${where}” è tua: i suoi membri e tutti i suoi progetti.`,
  },
  workspaceDeleted: {
    open: 'Apri Tuff',
    subject: 'Un’area di lavoro è stata eliminata su Tuff',
    mineSubject: 'Hai eliminato un’area di lavoro su Tuff',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} ha eliminato l’area di lavoro “${place}”. I suoi progetti, attività, chat e file sono stati eliminati insieme a lei.`
        : `L’area di lavoro “${place}” è stata eliminata. I suoi progetti, attività, chat e file sono stati eliminati insieme a lei.`,
    yoursStay: 'Il tuo account e le altre aree di lavoro di cui fai parte non sono stati toccati.',
    mine: (place: string) => `Hai eliminato l’area di lavoro “${place}”. Tutti i suoi membri sono stati avvisati.`,
    backSupport: (support: string) =>
      `La conserviamo per 30 giorni. Per recuperarla, scrivi a ${support}. Se non sei stato tu, scrivici subito e cambia la password.`,
    backOwner:
      'Non viene eliminata definitivamente subito. Per recuperarla, chiedi al proprietario di questo server. Se non sei stato tu, avvisalo subito e cambia la password.',
  },
  testPush: {
    reach: 'Le notifiche arrivano su questo dispositivo.',
  },
  someone: {
    somebody: 'Qualcuno',
  },
  lines: {
    commented: (who: string) => `${who} ha commentato`,
    addedYou: (who: string) => `${who} ti ha aggiunto`,
    sharedYou: (who: string) => `${who} ha condiviso un documento con te`,
    posted: (who: string) => `${who} ha pubblicato un annuncio`,
    replied: (who: string) => `${who} ha risposto in un thread`,
    gaveYou: (who: string) => `${who} te l’ha assegnata`,
    hookGaveYou: (hook: string) => `Il webhook ${hook} te l’ha assegnata`,
    finished: (who: string) => `${who} l’ha completata`,
    reopened: (who: string) => `${who} l’ha riaperta`,
    moved: (who: string, list: string) => `${who} l’ha spostata in ${list}`,
    gave: (who: string, to: string) => `${who} l’ha assegnata a ${to}`,
    tookOff: (who: string, off: string | null) =>
      off ? `${who} ha tolto ${off} dall’attività` : `${who} ha tolto l’assegnatario dall’attività`,
    dated: (who: string, day: string) => `${who} ha impostato la scadenza al ${day}`,
    undated: (who: string) => `${who} ha rimosso la scadenza`,
    wrote: (who: string) => `${who} ha scritto nella descrizione`,
    dueTomorrow: 'Scade domani',
    overdue: (day: string) => `In ritardo dal ${day}`,
    reminder: 'Promemoria',
    unsent: 'Un messaggio programmato non è stato inviato',
    unblocked: (done: string, task: string) => `${done} è completata — puoi iniziare ${task}`,
    deployFailed: (environment: string) => `Deploy su ${environment} non riuscito`,
    deployFailedAgent: 'Un deploy di questa attività non è riuscito',
    asked: (who: string) => `${who} ha fatto una domanda`,
    askedYou: (who: string) => `${who} ti ha fatto una domanda`,
    answered: (who: string) => `${who} ha risposto alla tua domanda`,
    askedApproval: (who: string, what: string) => `${who} ha chiesto un’approvazione: ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} chiede la tua approvazione: ${what}`,
    approvalGitPush: 'gli permette di fare push sul remoto, una volta',
    approvalBranchDelete: 'gli permette di eliminare un branch sul remoto, una volta',
    approvalGithubMerge: 'gli permette di fare il merge di una pull request, una volta',
    handedOff: 'Gli agenti se la sono passata 3 volte. Dai un’occhiata.',
    addedToEvent: (who: string) => `${who} ti ha aggiunto a un evento`,
    movedEvent: (who: string, day: string) => (day ? `${who} ha spostato un evento al ${day}` : `${who} ha spostato un evento`),
    cancelledEvent: (who: string) => `${who} ha annullato un evento`,
    linkedEvent: (who: string) => `${who} ha cambiato il link di un evento`,
    startsNow: 'Inizia ora',
    startsInMinutes: (n: number) => `Inizia tra ${n} ${one(n, 'it') ? 'minuto' : 'minuti'}`,
    startsInHours: (n: number) => `Inizia tra ${n} ${one(n, 'it') ? 'ora' : 'ore'}`,
    tomorrowAt: (time: string) => (/^0?1[:.]/.test(time) ? `Domani all’${time}` : `Domani alle ${time}`),
    today: 'Oggi',
    tomorrow: 'Domani',
    scheduledRun: 'È l’ora della sua esecuzione programmata',
    handoffCap: 'Gli agenti si sono passati il lavoro 60 volte nell’ultima ora, quindi sono stati messi in pausa. Dai un’occhiata.',
    aiBudgetWarned: 'È stato usato l’80% del budget AI di questo mese',
    aiBudgetReached:
      'Il budget AI di questo mese è esaurito. Gli agenti non avvieranno nuove esecuzioni finché non viene aumentato o il mese non finisce.',
  },
  why: {
    mentioned: 'Ti ha menzionato',
    assigned: 'Assegnata a te',
    subscribed: 'Novità',
    messaged: 'Ti ha inviato un messaggio',
    joined: 'Ha accettato il tuo invito',
    posted: 'Nuovo annuncio',
    replied: 'Ha risposto in un thread',
    due: 'In scadenza',
    added: 'Ti ha aggiunto a un progetto',
    shared: 'Ha condiviso un documento con te',
    reminder: 'Promemoria',
    unblocked: 'Pronta per iniziare',
    asked: 'Ti ha fatto una domanda',
    unsent: 'Messaggio non inviato',
    deploy_failed: 'Deploy non riuscito',
    signed_in: 'Nuovo accesso',
    calendar_link_made: 'Link del calendario creato',
    calendar_link_stopped: 'Link del calendario disattivato',
    aMessage: 'Un messaggio',
    something: 'Senza titolo',
  },
  signIn: {
    newSignIn: 'Nuovo accesso',
    unknownDevice: 'Dispositivo sconosciuto',
    app: 'App Tuff',
    on: (browser: string, system: string) => `${browser} su ${system}`,
    subject: 'Nuovo accesso al tuo account Tuff',
    what: (where: string, when: string) => `È stato effettuato l’accesso al tuo account Tuff da ${where}, ${when}.`,
    then: 'Se sei stato tu, non devi fare nulla. Altrimenti disconnetti quel dispositivo in Account e cambia la password.',
    review: 'Controlla i dispositivi',
  },
  calendarLink: {
    madeLine:
      'È stato creato un link privato alle tue attività e ai tuoi eventi. Non sei stato tu? Disattivalo in Impostazioni › Calendario.',
    unreadLine:
      'Nessun calendario lo ha letto per 90 giorni, quindi è stato disattivato. Ottieni un nuovo link in Impostazioni › Calendario.',
    signedOutLine: 'L’uscita da tutti i dispositivi lo ha disattivato. Ottieni un nuovo link in Impostazioni › Calendario.',
    madeSubject: 'È stato creato un link del calendario per il tuo account Tuff',
    madeWhat:
      'È stato appena creato un link privato del calendario alle tue attività e ai tuoi eventi su Tuff. Chiunque abbia il link può vederne i titoli e le date.',
    madeThen: 'Se non sei stato tu, disattivalo in Impostazioni › Calendario ed esci dagli altri dispositivi.',
    stoppedSubject: 'Il tuo link del calendario Tuff è stato disattivato',
    stoppedUnread:
      'Nessun calendario ha letto il tuo link del calendario Tuff per 90 giorni, quindi è stato disattivato. La tua app calendario non riceverà più nuove attività ed eventi da questo link.',
    stoppedSignedOut:
      'L’uscita da tutti i dispositivi ha disattivato anche il tuo link del calendario Tuff. La tua app calendario non riceverà più nuove attività ed eventi da questo link.',
    stoppedThen: 'Per rivederli nel calendario, ottieni un nuovo link in Impostazioni › Calendario e iscriviti di nuovo.',
    open: 'Apri le impostazioni del calendario',
  },
  digest: {
    subject: (n: number) => (one(n, 'it') ? 'Una cosa ti aspetta su Tuff' : `${n} cose ti aspettano su Tuff`),
    subjectBranded: (n: number) => (one(n, 'it') ? 'Una cosa ti aspetta' : `${n} cose ti aspettano`),
    hi: (name: string) => `Ciao ${name}, ecco cosa non hai ancora letto.`,
    more: (n: number, where: string) => `E altre ${n} in ${where}.`,
    stop: 'Non ricevere più queste email',
    colon: ':',
    daily: 'Un’email al giorno, con ciò che non hai letto.',
  },
  invite: {
    subject: 'Invito a unirti a un’area di lavoro su Tuff',
    subjectBranded: 'Invito a unirti a un’area di lavoro',
    someone: 'Qualcuno',
    theirs: 'la sua area di lavoro',
    invited: (sender: string, ws: string) => `${sender} ti ha invitato a unirti a “${ws}” su Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} ti ha invitato a unirti a “${ws}”.`,
    project: (names: string[]) =>
      names.length === 1
        ? `Avrai accesso al progetto “${names[0]}”.`
        : `Avrai accesso a questi progetti: ${names.map((n) => `“${n}”`).join(', ')}.`,
    expires: (n: number) => `L’invito scade tra ${n} ${one(n, 'it') ? 'giorno' : 'giorni'}.`,
    join: 'Accetta l’invito',
    sentWith: 'Inviato con Tuff.',
  },
  feedback: {
    subject: 'Conferma la tua richiesta',
    asked: (page: string) => `Qualcuno con questo indirizzo ha inviato una richiesta dalla pagina di feedback di ${page}.`,
    why: 'Apri il link per vederla e confermarla, così arriverà al team. Il link è valido per due giorni.',
    button: 'Conferma richiesta',
    notYou: 'Se non l’hai chiesto tu, ignora questa email.',
  },
  feedbackArrived: {
    line: 'Nuova richiesta dalla pagina di feedback',
  },
}
