/**
 * Everything Tuff sends out, in English — `docs/specs/languages.md`,
 * "Mail and pushes": every letter, every push, and the line a note carries,
 * which the inbox, the push and the digest read as it was written.
 *
 * The English is the source of the keys. Every other language is a file
 * beside this one, `<code>.ts`, typed `Sent`: a key left out, one added or
 * a function given other arguments does not compile, and
 * `server/test/sent-languages.test.ts` holds each to the English's
 * placeholders, links and addresses. `sentIn` (`index.ts`) picks one.
 *
 * Each group is what one letter or one kind of push says. A letter's
 * groups say where it is sent from.
 */
export const SENT = {
  /* What a letter adds of its own — `mail.ts`. */
  letter: {
    colon: ':',
    /* A note says it with a plain space, as it always did. */
    noteColon: ':',
    fallback: 'If the button doesn’t work, open this link:',
  },
  /* Six digits for something that cannot be taken back — `auth/address.ts`. */
  mailCode: {
    subject: (code: string) => `${code} is your Tuff code`,
    code: (code: string) => `Your code is ${code}. It works for ten minutes.`,
    whoTwofaOff:
      'Someone signed in to your Tuff account asked to turn off two-factor authentication. If this wasn’t you, don’t share the code, and sign out your other devices from your account.',
    whoTwofa:
      'Someone signed in to your Tuff account asked to turn on two-factor authentication. If this wasn’t you, don’t share the code, and sign out your other devices from your account.',
    whoWays:
      'Someone signed in to your Tuff account asked to add or remove a way to sign in. If this wasn’t you, don’t share the code, and sign out your other devices from your account.',
    whoMail:
      'Someone signed in to your Tuff account asked to change how this server sends email. If this wasn’t you, don’t share the code, and sign out your other devices from your account.',
    whoLeave:
      'Someone signed in to your Tuff account asked to delete it or to hand a workspace over. If this wasn’t you, don’t share the code, and sign out your other devices from your account.',
    whoExport:
      'Someone signed in to your Tuff account asked to export a whole workspace you own. If this wasn’t you, don’t share the code, and sign out your other devices from your account.',
    open: 'Open Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `Your export of ${name} is ready`,
    ready: (mb: number) => `The whole workspace is in one file of ${mb} MB. You can download it from Settings for 7 days.`,
    who: 'If you didn’t export it, change your password and sign out your other devices from your account.',
    open: 'Open Settings',
  },
  /* Two-factor authentication turned on — `auth/address.ts`. */
  factorOn: {
    subject: 'Two-factor authentication is on for your Tuff account',
    what: 'Signing in to your Tuff account now asks for a code from an authenticator app.',
    then: 'If this wasn’t you, reset your password from the sign-in page within seven days. That turns two-factor authentication off and signs everyone out.',
    open: 'Open Tuff',
  },
  /* A way to sign in added or removed — `auth/address.ts`. `name` is the
       provider's; `who` the provider with the account there, `Google (ana@…)`. */
  wayIn: {
    addedSubject: (name: string) => `${name} can now sign in to your Tuff account`,
    removedSubject: (name: string) => `${name} was removed from your Tuff account`,
    added: (who: string) => `${who} was added as a way to sign in to your Tuff account.`,
    removed: (who: string) => `${who} can no longer sign in to your Tuff account.`,
    then: 'If this wasn’t you, change your password and sign out your other devices from your account settings.',
    open: 'Open Tuff',
  },
  /* A change of address to one that has an account already, told to that account — `auth/address.ts`. */
  emailTaken: {
    subject: 'Someone tried to use this email for another Tuff account',
    what: 'Someone asked to change the email of a Tuff account to this address. This address already has an account, so nothing changed.',
    then: 'If you meant to use this address, sign in with it instead. If this wasn’t you, you don’t need to do anything.',
    signIn: 'Sign in',
  },
  /* The link to a new address — `auth/address.ts`. */
  emailConfirm: {
    subject: 'Confirm your new email for Tuff',
    what: 'Someone asked to change the email of a Tuff account to this address.',
    then: 'Confirm the change to sign in with this address from now on. The link expires in 24 hours. If this wasn’t you, ignore this email and nothing will change.',
    /* A review: the account that asked can confirm it, so a
           forwarded letter hands the address over. */
    forward: 'Don’t forward this email to anyone.',
    confirm: 'Confirm the new email',
  },
  /* The current address's yes, for an account with nothing to type — `auth/address.ts`. */
  emailApprove: {
    subject: 'Approve a new email for your Tuff account',
    what: (to: string) => `Someone signed in to your Tuff account asked to change its email to ${to}.`,
    then: 'If this was you, approve the change and we’ll send a link to the new address to finish. If it wasn’t you, ignore this email and nothing will change. Then go to Account and sign out any devices that aren’t yours.',
    approve: 'Approve the change',
  },
  /* Told to the old address once the change is made — `auth/address.ts`.
       `thenSupport` with the service's address, `thenOwner` on a server of one's own. */
  emailChanged: {
    subject: 'Your Tuff email was changed',
    what: (masked: string) => `The email for your Tuff account was changed to ${masked}.`,
    thenSupport: (support: string) =>
      `If this was you, you don’t need to do anything. If it wasn’t, email ${support} from this address and we’ll change it back.`,
    thenOwner: 'If this was you, you don’t need to do anything. If it wasn’t, tell the owner of this server.',
    signIn: 'Sign in',
  },
  /* Told to the new address once it signs in to an account — `auth/address.ts`. */
  emailNowSignsIn: {
    subject: 'This email now signs in to a Tuff account',
    what: (name: string) => `This address now signs in to the Tuff account ${name}.`,
    thenSupport: (support: string) => `If this wasn’t you, don’t use that account, and email ${support} from this address.`,
    thenOwner: 'If this wasn’t you, don’t use that account, and tell the owner of this server.',
    signIn: 'Sign in',
  },
  /* The password changed from Account — `http/password.ts`. */
  passwordChanged: {
    subject: 'Your Tuff password was changed',
    what: 'The password for your Tuff account was just changed, and your other devices were signed out.',
    then: 'If this wasn’t you, reset your password now and check the devices under Account.',
    reset: 'Reset password',
  },
  /* Signing up with an address that has a confirmed account — `http/access.ts`. */
  alreadyHere: {
    subject: 'You already have a Tuff account',
    what: 'Someone tried to sign up for Tuff with this email address, but it already has an account.',
    how: (origin: string) => `Sign in with this address. If you’ve forgotten your password, set a new one at ${origin}/forgot.`,
    then: 'If this wasn’t you, nothing has changed and you don’t need to do anything.',
    signIn: 'Sign in',
  },
  /* Confirming an address and choosing its password in one step — `http/access.ts`. */
  choosePassword: {
    subject: 'Confirm your email for Tuff',
    what: 'Welcome to Tuff. Confirm your email and choose a password to finish signing up.',
    then: 'The link expires in 24 hours. If you didn’t sign up for Tuff, ignore this email. Nothing happens until the link is used.',
    confirm: 'Choose a password',
  },
  /* A reset link — `http/access.ts`. */
  resetLink: {
    subject: 'Set a new password for Tuff',
    what: 'Someone asked to set a new password for your Tuff account.',
    then: 'The link expires in 1 hour and can only be used once. If this wasn’t you, ignore this email and nothing will change.',
    set: 'Set a new password',
  },
  /* Told after a reset — `http/access.ts`: `reset` over a password it had, `set` the first. */
  passwordReset: {
    subject: 'Your Tuff password was reset',
    reset: 'The password for your Tuff account was just reset. Every device was signed out, and tokens for connected tools were revoked.',
    set: 'A password was just set for your Tuff account. Every device was signed out.',
    thenSupport: (support: string) => `If this wasn’t you, reset your password again and email ${support}.`,
    thenOwner: 'If this wasn’t you, reset your password again and tell the owner of this server.',
    again: 'Reset password',
  },
  /* The setup screen's test letter — `http/setup.ts`. */
  setupTest: {
    subject: 'A test email from Tuff',
    line: 'Email from your Tuff server works. You sent this from the setup screen.',
    open: 'Open Tuff',
  },
  /* Server settings' test letter — `http/instance.ts`. */
  instanceTest: {
    subject: 'A test letter from Tuff',
    line: 'Mail from your Tuff server works. You asked for this letter in Server settings.',
    open: 'Open Tuff',
  },
  /* A workspace handed over, to both owners — `http/ownership.ts`. `took`
       is the core's; the service says the plan as well (`edition.planMail`). */
  handOver: {
    open: 'Open Tuff',
    yours: 'your workspace',
    them: 'them',
    gaveSubject: 'You handed over a workspace on Tuff',
    gave: (who: string, where: string) => `You made ${who} the owner of “${where}”. You’re a member now, on every project you could open.`,
    gaveThen: 'If this wasn’t you, ask them to hand it back and change your password.',
    tookSubject: 'You’re the owner of a workspace on Tuff',
    took: (where: string) => `You’re now the owner of “${where}”: its people and every project in it.`,
  },
  /* A workspace deleted, to everybody in it — `http/ownership.ts`. `mine`
       is the core's; the service says the plan as well (`edition.planMail`). */
  workspaceDeleted: {
    open: 'Open Tuff',
    subject: 'A workspace was deleted on Tuff',
    mineSubject: 'You deleted a workspace on Tuff',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} deleted the workspace “${place}”. Its projects, tasks, chats and files are gone with it.`
        : `The workspace “${place}” was deleted. Its projects, tasks, chats and files are gone with it.`,
    yoursStay: 'Your account, and any other workspace you’re in, are untouched.',
    mine: (place: string) => `You deleted the workspace “${place}”. Everybody in it has been told.`,
    /* The service's own address, or on your own server its owner, who
           can bring it back before the clear-out — whose days are theirs
           to set (`PURGE_AFTER_DAYS`), so no number is promised there. */
    backSupport: (support: string) =>
      `We keep it for 30 days. To bring it back, write to ${support}. If this wasn’t you, write to us now and change your password.`,
    backOwner:
      'It isn’t gone for good straight away. To bring it back, ask the owner of this server. If this wasn’t you, tell them now and change your password.',
  },
  /* A device's test push — `http/push.ts`. */
  testPush: {
    reach: 'Notifications reach this device.',
  },
  /* For somebody with no name — `notify.ts`'s `doer`. */
  someone: {
    somebody: 'Somebody',
  },
  /* What a note says happened, written once for each reader — `notify.ts`'s `LINES`.
     The inbox, the push and the digest read it as it was written. A task is
     feminine in French: *terminée*, *attribuée*. */
  lines: {
    commented: (who: string) => `${who} commented`,
    addedYou: (who: string) => `${who} added you`,
    /* Chosen for a document. */
    sharedYou: (who: string) => `${who} shared a document with you`,
    posted: (who: string) => `${who} posted`,
    replied: (who: string) => `${who} replied in a thread`,
    gaveYou: (who: string) => `${who} gave it to you`,
    /* A task an incoming webhook made and gave its list's agent — the hook
             by its name and tool, `Errors (Sentry)`. */
    hookGaveYou: (hook: string) => `Webhook ${hook} gave it to you`,
    finished: (who: string) => `${who} finished it`,
    reopened: (who: string) => `${who} reopened it`,
    moved: (who: string, list: string) => `${who} moved it to ${list}`,
    gave: (who: string, to: string) => `${who} gave it to ${to}`,
    tookOff: (who: string, off: string | null) => `${who} took ${off ?? 'the assignee'} off it`,
    dated: (who: string, day: string) => `${who} set the due date to ${day}`,
    undated: (who: string) => `${who} took the due date off`,
    wrote: (who: string) => `${who} wrote in the description`,
    dueTomorrow: 'Due tomorrow',
    overdue: (day: string) => `Overdue since ${day}`,
    reminder: 'Reminder',
    /* No room and no words — the room
             may be one the person can no longer read the name of. */
    unsent: 'A scheduled message wasn’t sent',
    /* The handles, never a title, so a lock
             screen says no more than the inbox's subject does. */
    unblocked: (done: string, task: string) => `${done} is done — you can start ${task}`,
    /* The environment, GitHub's word for
             where it went, and never the pull request's title. */
    deployFailed: (environment: string) => `Deploy to ${environment} failed`,
    /* What an agent woken by it is told: no environment, which is
             GitHub's text and nobody here wrote. */
    deployFailedAgent: 'A deploy of this task failed',
    /* Never the question itself: a push
             puts the line on a lock screen. */
    asked: (who: string) => `${who} asked a question`,
    askedYou: (who: string) => `${who} asked you a question`,
    answered: (who: string) => `${who} answered your question`,
    /* Never what it asks to do, for the same reason. */
    askedApproval: (who: string, what: string) => `${who} asked for approval: ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} asks for your approval: ${what}`,
    /* What an approval of a kind the runner holds lets the agent do — the
             server's words, never the agent's; any other kind is its key. */
    approvalGitPush: 'lets it push to the remote, once',
    approvalBranchDelete: 'lets it delete a branch on the remote, once',
    approvalGithubMerge: 'lets it merge a pull request, once',
    handedOff: 'Agents handed this back and forth 3 times. Take a look.',
    /* An event's participants. Never its name:
             a push puts the line on a lock screen, and the title says it. */
    addedToEvent: (who: string) => `${who} added you to an event`,
    movedEvent: (who: string, day: string) => (day ? `${who} moved an event to ${day}` : `${who} moved an event`),
    cancelledEvent: (who: string) => `${who} cancelled an event`,
    /* Its link changed — the security review of 2 December 2026: where
             everybody joins is not changed without a word to them. */
    linkedEvent: (who: string) => `${who} changed the link of an event`,
    /* Before it starts.
             Never its name either: the title says it. French from
             Google Agenda's and Apple's. */
    startsNow: 'Starts now',
    startsInMinutes: (n: number) => (n === 1 ? 'Starts in 1 minute' : `Starts in ${n} minutes`),
    startsInHours: (n: number) => (n === 1 ? 'Starts in 1 hour' : `Starts in ${n} hours`),
    tomorrowAt: (time: string) => `Tomorrow at ${time}`,
    today: 'Today',
    tomorrow: 'Tomorrow',
    /* A task's time came, to the agent it wakes.
             An agent reads it; nobody's phone does. */
    scheduledRun: 'It’s time for its scheduled run',
    handoffCap: 'Agents handed work to each other 60 times in the last hour, so they were paused. Take a look.',
    /* A project's AI budget. The project's
             name is the push's title; the line says the rest. */
    aiBudgetWarned: '80% of this month’s AI budget is used',
    aiBudgetReached: 'This month’s AI budget is used up. Agents won’t start new runs until it’s raised or the month ends.',
  },
  /* A push's body where the note has no line of its own, and what stands in
     for a missing title — `push.ts`. A task is feminine in French. */
  why: {
    mentioned: 'Mentioned you',
    assigned: 'Assigned to you',
    subscribed: 'New activity',
    messaged: 'Sent you a message',
    joined: 'Accepted your invitation',
    posted: 'New announcement',
    replied: 'Replied in a thread',
    due: 'Due soon',
    added: 'Added you to a project',
    shared: 'Shared a document with you',
    reminder: 'Reminder',
    unblocked: 'Ready to start',
    asked: 'Asked you a question',
    unsent: 'Message not sent',
    deploy_failed: 'Deploy failed',
    signed_in: 'New sign-in',
    calendar_link_made: 'Calendar link made',
    calendar_link_stopped: 'Calendar link stopped',
    /* What stands in for a title there is none of. */
    aMessage: 'A message',
    something: 'Something',
  },
  /* A sign-in on a new device: its note, its push and its letter — `newSignIn.ts`. */
  signIn: {
    newSignIn: 'New sign-in',
    unknownDevice: 'Unknown device',
    app: 'Tuff app',
    on: (browser: string, system: string) => `${browser} on ${system}`,
    subject: 'New sign-in to your Tuff account',
    what: (where: string, when: string) => `Your Tuff account was signed in on ${where}, ${when}.`,
    then: 'If this was you, there’s nothing to do. If it wasn’t, sign out of that device in Account and change your password.',
    review: 'Review devices',
  },
  /* A calendar link made, or stopped by itself: its note, its push and its letter — `calendarNotice.ts`. */
  calendarLink: {
    madeLine: 'A private link to your tasks and events was made. Not you? Turn it off in Settings › Calendar.',
    unreadLine: 'No calendar read it for 90 days, so it was turned off. Get a new link in Settings › Calendar.',
    signedOutLine: 'Signing out of every device turned it off. Get a new link in Settings › Calendar.',
    madeSubject: 'A calendar link was made for your Tuff account',
    madeWhat: 'A private calendar link to your Tuff tasks and events was just made. Anyone with the link can see their titles and dates.',
    madeThen: 'If this wasn’t you, turn it off in Settings › Calendar and sign out of your other devices.',
    stoppedSubject: 'Your Tuff calendar link stopped',
    stoppedUnread:
      'No calendar read your Tuff calendar link for 90 days, so it was turned off. Your calendar app won’t get new tasks and events from it.',
    stoppedSignedOut:
      'Signing out of every device also turned off your Tuff calendar link. Your calendar app won’t get new tasks and events from it.',
    stoppedThen: 'To see them in your calendar again, get a new link in Settings › Calendar and subscribe to it.',
    open: 'Open calendar settings',
  },
  /* One letter a day with what was not read — `digest.ts`. */
  digest: {
    subject: (n: number) => (n === 1 ? 'One thing is waiting for you on Tuff' : `${n} things are waiting for you on Tuff`),
    /* A workspace's name is never in a subject: it is what anybody who
             wanted to look like somebody else would choose. */
    subjectBranded: (n: number) => (n === 1 ? 'One thing is waiting for you' : `${n} things are waiting for you`),
    hi: (name: string) => `Hi ${name}, this is what you haven’t read yet.`,
    more: (n: number, where: string) => `And ${n} more in ${where}.`,
    stop: 'Stop these emails',
    colon: ':',
    daily: 'One email a day, for what you haven’t read.',
  },
  /* An invitation: a note from a person, in the sender's language — `http/invites.ts`. */
  invite: {
    /* A person's note, not an announcement: "You're invited" is how
               a sale opens, and Gmail reads the subject too. */
    subject: 'Invitation to join a workspace on Tuff',
    /* A branded workspace's: the same, with nobody's name — the
             workspace's least of all, which is what a stranger would type
             to look like somebody else. */
    subjectBranded: 'Invitation to join a workspace',
    someone: 'Someone',
    theirs: 'their workspace',
    invited: (sender: string, ws: string) => `${sender} invited you to join “${ws}” on Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} invited you to join “${ws}”.`,
    project: (names: string[]) =>
      names.length === 1
        ? `You’ll have access to the project “${names[0]}”.`
        : `You’ll have access to these projects: ${names.map((n) => `“${n}”`).join(', ')}.`,
    expires: (n: number) => `The invitation expires in ${n} ${n === 1 ? 'day' : 'days'}.`,
    join: 'Accept the invitation',
    /* A branded invitation's foot: the product it was sent with, so a
             letter that opens a password form under a stranger's uploaded logo
             always says whose form it is. */
    sentWith: 'Sent with Tuff.',
  },
  /* The link that confirms a request from a feedback page — `http/feedback.ts`. */
  feedback: {
    /* Neutral, and from Tuff: a page's name in the From or the subject
             would let anybody with a page write "PayPal" where an inbox
             puts its trust. The name is in the body only. */
    subject: 'Confirm your request',
    /* Never what they wrote: a mail from our address carries no text a
             stranger chose. The confirm page shows it, to whoever opens the link. */
    asked: (page: string) => `Someone using this address sent a request on the ${page} feedback page.`,
    why: 'Open the link to see it and confirm it, so the team gets it. The link works for two days.',
    button: 'Confirm request',
    notYou: 'If you didn’t ask for this, ignore this email.',
  },
  /* The note a follower of the page gets for it. */
  feedbackArrived: {
    line: 'New request from the feedback page',
  },
}

/** What every language writes: the English's keys, each with the same arguments. */
export type Sent = typeof SENT
