import type { Sent } from './en.js'
import { one } from './grammar.js'

/** What Tuff sends out, in French — the English's keys, `en.ts`. */
export const SENT_FR: Sent = {
  letter: {
    colon: ' :',
    noteColon: ' :',
    fallback: 'Si le bouton ne fonctionne pas, ouvrez ce lien :',
  },
  mailCode: {
    subject: (code: string) => `${code} est votre code Tuff`,
    code: (code: string) => `Votre code est ${code}. Il est valable dix minutes.`,
    whoTwofaOff:
      'Une personne connectée à votre compte Tuff a demandé à désactiver l’authentification à deux facteurs. Si ce n’était pas vous, ne communiquez pas ce code et déconnectez vos autres appareils depuis votre compte.',
    whoTwofa:
      'Une personne connectée à votre compte Tuff a demandé à activer l’authentification à deux facteurs. Si ce n’était pas vous, ne communiquez pas ce code et déconnectez vos autres appareils depuis votre compte.',
    whoWays:
      'Une personne connectée à votre compte Tuff a demandé à ajouter ou à retirer un moyen de connexion. Si ce n’était pas vous, ne communiquez pas ce code et déconnectez vos autres appareils depuis votre compte.',
    whoMail:
      'Une personne connectée à votre compte Tuff a demandé à modifier la façon dont ce serveur envoie les e-mails. Si ce n’était pas vous, ne communiquez pas ce code et déconnectez vos autres appareils depuis votre compte.',
    whoLeave:
      'Une personne connectée à votre compte Tuff a demandé à le supprimer ou à transférer un espace de travail. Si ce n’était pas vous, ne communiquez pas ce code et déconnectez vos autres appareils depuis votre compte.',
    whoExport:
      'Une personne connectée à votre compte Tuff a demandé à exporter un espace de travail entier dont vous êtes propriétaire. Si ce n’était pas vous, ne communiquez pas ce code et déconnectez vos autres appareils depuis votre compte.',
    open: 'Ouvrir Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `Votre exportation de ${name} est prête`,
    ready: (mb: number) =>
      `Tout l’espace de travail tient dans un fichier de ${mb} Mo. Vous pouvez le télécharger depuis les Paramètres pendant 7 jours.`,
    who: 'Si vous n’êtes pas à l’origine de cette exportation, changez votre mot de passe et déconnectez vos autres appareils depuis votre compte.',
    open: 'Ouvrir les Paramètres',
  },
  factorOn: {
    subject: 'L’authentification à deux facteurs est activée sur votre compte Tuff',
    what: 'La connexion à votre compte Tuff demande maintenant un code d’une application d’authentification.',
    then: 'Si ce n’était pas vous, réinitialisez votre mot de passe depuis la page de connexion dans les sept jours. Cela désactive l’authentification à deux facteurs et déconnecte tout le monde.',
    open: 'Ouvrir Tuff',
  },
  wayIn: {
    addedSubject: (name: string) => `${name} peut maintenant vous connecter à votre compte Tuff`,
    removedSubject: (name: string) => `${name} a été retiré de votre compte Tuff`,
    added: (who: string) => `${who} a été ajouté comme moyen de connexion à votre compte Tuff.`,
    removed: (who: string) => `${who} ne peut plus vous connecter à votre compte Tuff.`,
    then: 'Si ce n’était pas vous, changez votre mot de passe et déconnectez vos autres appareils depuis les paramètres de votre compte.',
    open: 'Ouvrir Tuff',
  },
  emailTaken: {
    subject: 'Quelqu’un a essayé d’utiliser cette adresse pour un autre compte Tuff',
    what: 'Quelqu’un a demandé à remplacer l’adresse e-mail d’un compte Tuff par celle-ci. Un compte existe déjà avec cette adresse, donc rien n’a changé.',
    then: 'Si vous vouliez utiliser cette adresse, connectez-vous plutôt avec elle. Si ce n’était pas vous, vous n’avez rien à faire.',
    signIn: 'Se connecter',
  },
  emailConfirm: {
    subject: 'Confirmez votre nouvelle adresse e-mail pour Tuff',
    what: 'Quelqu’un a demandé à remplacer l’adresse e-mail d’un compte Tuff par celle-ci.',
    then: 'Confirmez le changement pour vous connecter désormais avec cette adresse. Le lien expire dans 24 heures. Si ce n’était pas vous, ignorez cet e-mail et rien ne changera.',
    forward: 'Ne transférez cet e-mail à personne.',
    confirm: 'Confirmer la nouvelle adresse',
  },
  emailApprove: {
    subject: 'Approuvez une nouvelle adresse e-mail pour votre compte Tuff',
    what: (to: string) => `Une personne connectée à votre compte Tuff a demandé à remplacer son adresse e-mail par ${to}.`,
    then: 'Si c’était vous, approuvez le changement et nous enverrons un lien à la nouvelle adresse pour terminer. Si ce n’était pas vous, ignorez cet e-mail et rien ne changera. Allez ensuite dans Compte et déconnectez les appareils qui ne sont pas les vôtres.',
    approve: 'Approuver le changement',
  },
  emailChanged: {
    subject: 'L’adresse e-mail de votre compte Tuff a été modifiée',
    what: (masked: string) => `L’adresse e-mail de votre compte Tuff a été remplacée par ${masked}.`,
    thenSupport: (support: string) =>
      `Si c’était vous, vous n’avez rien à faire. Sinon, écrivez à ${support} depuis cette adresse et nous rétablirons l’ancienne.`,
    thenOwner: 'Si c’était vous, vous n’avez rien à faire. Sinon, prévenez le propriétaire de ce serveur.',
    signIn: 'Se connecter',
  },
  emailNowSignsIn: {
    subject: 'Cette adresse e-mail permet maintenant de se connecter à un compte Tuff',
    what: (name: string) => `Cette adresse permet maintenant de se connecter au compte Tuff ${name}.`,
    thenSupport: (support: string) => `Si ce n’était pas vous, n’utilisez pas ce compte, et écrivez à ${support} depuis cette adresse.`,
    thenOwner: 'Si ce n’était pas vous, n’utilisez pas ce compte, et prévenez le propriétaire de ce serveur.',
    signIn: 'Se connecter',
  },
  passwordChanged: {
    subject: 'Le mot de passe de votre compte Tuff a été modifié',
    what: 'Le mot de passe de votre compte Tuff vient d’être modifié, et vos autres appareils ont été déconnectés.',
    then: 'Si ce n’était pas vous, réinitialisez votre mot de passe maintenant et vérifiez les appareils dans Compte.',
    reset: 'Réinitialiser le mot de passe',
  },
  alreadyHere: {
    subject: 'Vous avez déjà un compte Tuff',
    what: 'Quelqu’un a essayé de s’inscrire à Tuff avec cette adresse e-mail, mais un compte existe déjà.',
    how: (origin: string) =>
      `Connectez-vous avec cette adresse. Si vous avez oublié votre mot de passe, choisissez-en un nouveau sur ${origin}/forgot.`,
    then: 'Si ce n’était pas vous, rien n’a changé et vous n’avez rien à faire.',
    signIn: 'Se connecter',
  },
  choosePassword: {
    subject: 'Confirmez votre adresse e-mail pour Tuff',
    what: 'Bienvenue sur Tuff. Confirmez votre adresse e-mail et choisissez un mot de passe pour terminer votre inscription.',
    then: 'Le lien expire dans 24 heures. Si vous ne vous êtes pas inscrit à Tuff, ignorez cet e-mail. Rien ne se passe tant que le lien n’est pas utilisé.',
    confirm: 'Choisir un mot de passe',
  },
  resetLink: {
    subject: 'Choisissez un nouveau mot de passe pour Tuff',
    what: 'Quelqu’un a demandé à changer le mot de passe de votre compte Tuff.',
    then: 'Le lien expire dans 1 heure et ne peut servir qu’une fois. Si ce n’était pas vous, ignorez cet e-mail et rien ne changera.',
    set: 'Choisir un nouveau mot de passe',
  },
  passwordReset: {
    subject: 'Le mot de passe de votre compte Tuff a été réinitialisé',
    reset:
      'Le mot de passe de votre compte Tuff vient d’être réinitialisé. Tous les appareils ont été déconnectés, et les jetons des outils connectés ont été révoqués.',
    set: 'Un mot de passe vient d’être défini pour votre compte Tuff. Tous les appareils ont été déconnectés.',
    thenSupport: (support: string) => `Si ce n’était pas vous, réinitialisez de nouveau votre mot de passe et écrivez à ${support}.`,
    thenOwner: 'Si ce n’était pas vous, réinitialisez de nouveau votre mot de passe et prévenez le propriétaire de ce serveur.',
    again: 'Réinitialiser le mot de passe',
  },
  setupTest: {
    subject: 'Un e-mail de test de Tuff',
    line: 'L’envoi d’e-mails de votre serveur Tuff fonctionne. Vous l’avez envoyé depuis l’écran de configuration.',
    open: 'Ouvrir Tuff',
  },
  instanceTest: {
    subject: 'Un e-mail de test de Tuff',
    line: 'L’envoi d’e-mails de votre serveur Tuff fonctionne. Vous avez demandé cet e-mail depuis les paramètres du serveur.',
    open: 'Ouvrir Tuff',
  },
  handOver: {
    open: 'Ouvrir Tuff',
    yours: 'votre espace de travail',
    them: 'cette personne',
    gaveSubject: 'Vous avez transféré un espace de travail sur Tuff',
    gave: (who: string, where: string) =>
      `Vous avez fait de ${who} le propriétaire de « ${where} ». Vous êtes désormais membre, sur tous les projets que vous pouviez ouvrir.`,
    gaveThen: 'Si ce n’était pas vous, demandez-lui de vous le rendre et changez votre mot de passe.',
    tookSubject: 'Vous êtes propriétaire d’un espace de travail sur Tuff',
    took: (where: string) => `Vous êtes désormais propriétaire de « ${where} » : ses membres et tous ses projets.`,
  },
  workspaceDeleted: {
    open: 'Ouvrir Tuff',
    subject: 'Un espace de travail a été supprimé sur Tuff',
    mineSubject: 'Vous avez supprimé un espace de travail sur Tuff',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} a supprimé l’espace de travail « ${place} ». Ses projets, tâches, discussions et fichiers ont disparu avec lui.`
        : `L’espace de travail « ${place} » a été supprimé. Ses projets, tâches, discussions et fichiers ont disparu avec lui.`,
    yoursStay: 'Votre compte et vos autres espaces de travail ne sont pas touchés.',
    mine: (place: string) => `Vous avez supprimé l’espace de travail « ${place} ». Tous ses membres ont été prévenus.`,
    backSupport: (support: string) =>
      `Nous le gardons 30 jours. Pour le récupérer, écrivez à ${support}. Si ce n’était pas vous, écrivez-nous tout de suite et changez votre mot de passe.`,
    backOwner:
      'Il n’est pas supprimé définitivement tout de suite. Pour le récupérer, demandez au propriétaire de ce serveur. Si ce n’était pas vous, prévenez-le tout de suite et changez votre mot de passe.',
  },
  testPush: {
    reach: 'Les notifications arrivent sur cet appareil.',
  },
  someone: {
    somebody: 'Quelqu’un',
  },
  lines: {
    commented: (who: string) => `${who} a commenté`,
    addedYou: (who: string) => `${who} vous a ajouté`,
    sharedYou: (who: string) => `${who} a partagé un document avec vous`,
    posted: (who: string) => `${who} a publié une annonce`,
    replied: (who: string) => `${who} a répondu dans un fil de discussion`,
    gaveYou: (who: string) => `${who} vous l’a attribuée`,
    hookGaveYou: (hook: string) => `Le webhook ${hook} vous l’a attribuée`,
    finished: (who: string) => `${who} l’a terminée`,
    reopened: (who: string) => `${who} l’a rouverte`,
    moved: (who: string, list: string) => `${who} l’a déplacée dans ${list}`,
    gave: (who: string, to: string) => `${who} l’a attribuée à ${to}`,
    tookOff: (who: string, off: string | null) => (off ? `${who} a retiré ${off} de la tâche` : `${who} a retiré le responsable`),
    dated: (who: string, day: string) => `${who} a fixé l’échéance au ${day}`,
    undated: (who: string) => `${who} a retiré l’échéance`,
    wrote: (who: string) => `${who} a écrit dans la description`,
    dueTomorrow: 'Échéance demain',
    overdue: (day: string) => `En retard depuis le ${day}`,
    reminder: 'Rappel',
    unsent: 'Un message programmé n’a pas été envoyé',
    unblocked: (done: string, task: string) => `${done} est terminée — vous pouvez commencer ${task}`,
    deployFailed: (environment: string) => `Échec du déploiement sur ${environment}`,
    deployFailedAgent: 'Un déploiement de cette tâche a échoué',
    asked: (who: string) => `${who} a posé une question`,
    askedYou: (who: string) => `${who} vous pose une question`,
    answered: (who: string) => `${who} a répondu à votre question`,
    askedApproval: (who: string, what: string) => `${who} a demandé une autorisation : ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} vous demande votre autorisation : ${what}`,
    approvalGitPush: 'lui permet de pousser vers le dépôt distant, une fois',
    approvalBranchDelete: 'lui permet de supprimer une branche distante, une fois',
    approvalGithubMerge: 'lui permet de fusionner une pull request, une fois',
    handedOff: 'Des agents se sont passé ceci 3 fois de suite. Jetez-y un œil.',
    addedToEvent: (who: string) => `${who} vous a ajouté à un événement`,
    movedEvent: (who: string, day: string) => (day ? `${who} a déplacé un événement au ${day}` : `${who} a déplacé un événement`),
    cancelledEvent: (who: string) => `${who} a annulé un événement`,
    linkedEvent: (who: string) => `${who} a modifié le lien d’un événement`,
    startsNow: 'Commence maintenant',
    startsInMinutes: (n: number) => (n === 1 ? 'Commence dans 1 minute' : `Commence dans ${n} minutes`),
    startsInHours: (n: number) => (n === 1 ? 'Commence dans 1 heure' : `Commence dans ${n} heures`),
    tomorrowAt: (time: string) => `Demain à ${time}`,
    today: 'Aujourd’hui',
    tomorrow: 'Demain',
    scheduledRun: 'C’est l’heure de son exécution programmée',
    handoffCap: 'Des agents se sont passé du travail 60 fois en une heure, ils ont donc été mis en pause. Jetez-y un œil.',
    aiBudgetWarned: '80 % du budget IA du mois est utilisé',
    aiBudgetReached:
      'Le budget IA du mois est épuisé. Les agents ne lanceront plus d’exécutions avant qu’il soit augmenté ou que le mois se termine.',
  },
  why: {
    mentioned: 'Vous a mentionné',
    assigned: 'Vous a été attribuée',
    subscribed: 'Nouvelle activité',
    messaged: 'Vous a envoyé un message',
    joined: 'A accepté votre invitation',
    posted: 'Nouvelle annonce',
    replied: 'A répondu dans un fil de discussion',
    due: 'Échéance proche',
    added: 'Vous a ajouté à un projet',
    shared: 'A partagé un document avec vous',
    reminder: 'Rappel',
    unblocked: 'Prête à commencer',
    asked: 'Vous pose une question',
    unsent: 'Message non envoyé',
    deploy_failed: 'Échec du déploiement',
    signed_in: 'Nouvelle connexion',
    calendar_link_made: 'Lien de calendrier créé',
    calendar_link_stopped: 'Lien de calendrier désactivé',
    aMessage: 'Un message',
    something: 'Sans titre',
  },
  signIn: {
    newSignIn: 'Nouvelle connexion',
    unknownDevice: 'Appareil inconnu',
    app: 'App Tuff',
    on: (browser: string, system: string) => `${browser} sur ${system}`,
    subject: 'Nouvelle connexion à votre compte Tuff',
    what: (where: string, when: string) => `Votre compte Tuff a été connecté sur ${where}, ${when}.`,
    then: 'Si c’était vous, vous n’avez rien à faire. Sinon, déconnectez cet appareil dans Compte et changez votre mot de passe.',
    review: 'Voir les appareils',
  },
  calendarLink: {
    madeLine: 'Un lien privé vers vos tâches et événements a été créé. Ce n’était pas vous ? Désactivez-le dans Paramètres › Calendrier.',
    unreadLine:
      'Aucun calendrier ne l’a lu depuis 90 jours, il a donc été désactivé. Obtenez un nouveau lien dans Paramètres › Calendrier.',
    signedOutLine: 'La déconnexion de tous les appareils l’a désactivé. Obtenez un nouveau lien dans Paramètres › Calendrier.',
    madeSubject: 'Un lien de calendrier a été créé pour votre compte Tuff',
    madeWhat:
      'Un lien de calendrier privé vers vos tâches et événements Tuff vient d’être créé. Toute personne disposant du lien peut voir leurs titres et leurs dates.',
    madeThen: 'Si ce n’était pas vous, désactivez-le dans Paramètres › Calendrier et déconnectez vos autres appareils.',
    stoppedSubject: 'Votre lien de calendrier Tuff a été désactivé',
    stoppedUnread:
      'Aucun calendrier n’a lu votre lien de calendrier Tuff depuis 90 jours, il a donc été désactivé. Votre application de calendrier ne recevra plus de nouvelles tâches ni de nouveaux événements par ce lien.',
    stoppedSignedOut:
      'La déconnexion de tous vos appareils a aussi désactivé votre lien de calendrier Tuff. Votre application de calendrier ne recevra plus de nouvelles tâches ni de nouveaux événements par ce lien.',
    stoppedThen: 'Pour les revoir dans votre calendrier, obtenez un nouveau lien dans Paramètres › Calendrier et abonnez-vous-y.',
    open: 'Ouvrir les paramètres du calendrier',
  },
  digest: {
    subject: (n: number) => (one(n, 'fr') ? 'Un élément vous attend sur Tuff' : `${n} éléments vous attendent sur Tuff`),
    subjectBranded: (n: number) => (one(n, 'fr') ? 'Un élément vous attend' : `${n} éléments vous attendent`),
    hi: (name: string) => `Bonjour ${name}, voici ce que vous n’avez pas encore lu.`,
    more: (n: number, where: string) => `Et ${n} de plus dans ${where}.`,
    stop: 'Ne plus recevoir ces e-mails',
    colon: ' :',
    daily: 'Un e-mail par jour, pour ce que vous n’avez pas lu.',
  },
  invite: {
    subject: 'Invitation à rejoindre un espace de travail sur Tuff',
    subjectBranded: 'Invitation à rejoindre un espace de travail',
    someone: 'Quelqu’un',
    theirs: 'son espace de travail',
    invited: (sender: string, ws: string) => `${sender} vous invite à rejoindre « ${ws} » sur Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} vous invite à rejoindre « ${ws} ».`,
    project: (names: string[]) =>
      names.length === 1
        ? `Vous aurez accès au projet « ${names[0]} ».`
        : `Vous aurez accès à ces projets : ${names.map((n) => `« ${n} »`).join(', ')}.`,
    expires: (n: number) => `L’invitation expire dans ${n} ${one(n, 'fr') ? 'jour' : 'jours'}.`,
    join: 'Accepter l’invitation',
    sentWith: 'Envoyé avec Tuff.',
  },
  feedback: {
    subject: 'Confirmez votre demande',
    asked: (page: string) => `Quelqu’un a envoyé une demande depuis cette adresse sur la page de retours de ${page}.`,
    why: 'Ouvrez le lien pour la voir et la confirmer, afin que l’équipe la reçoive. Le lien est valable deux jours.',
    button: 'Confirmer la demande',
    notYou: 'Si vous n’avez rien demandé, ignorez cet e-mail.',
  },
  feedbackArrived: {
    line: 'Nouvelle demande depuis la page de retours',
  },
}
