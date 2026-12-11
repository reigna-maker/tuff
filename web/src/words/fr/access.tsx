import type * as en from '../access.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'
import { one } from './grammar.js'

export const ACCESS: Words<typeof en.ACCESS> = {
  password: 'Mot de passe',
  hidePassword: 'Masquer le mot de passe',
  showPassword: 'Afficher le mot de passe',
  longEnough: 'Assez long',
  atLeastForNew: 'Au moins 12 caractères pour un nouveau compte',
  atLeast: 'Au moins 12 caractères',
  moreCharacters: (n: number) => `Encore ${n} caractère${one(n) ? '' : 's'}`,
  weSentTo: (email: ReactNode) => (
    <>Nous avons envoyé un lien à {email}. Ouvrez-le pour confirmer votre adresse e-mail et choisir un mot de passe.</>
  ),
  linkWorks: 'Le lien est valable 24 heures. Vous ne le trouvez pas ? Vérifiez vos spams, ou demandez-en un autre.',
  openInbox: (name: string) => `Ouvrir ${name}`,
  sending: 'Envoi…',
  sentSendAnotherIn: (s: number) => `Envoyé. Renvoyer dans ${s} s`,
  sendAnotherIn: (s: number) => `Renvoyer dans ${s} s`,
  sendAnother: 'Renvoyer',
  couldntSend: 'Impossible de l’envoyer. Patientez un instant et réessayez.',
  confirmingTitle: 'Confirmation de votre adresse e-mail — Compound',
  confirming: 'Confirmation…',
  confirmed: 'Adresse e-mail confirmée.',
  changed: 'Adresse e-mail modifiée.',
  approved: 'Modification approuvée.',
  taken: 'Adresse e-mail non modifiée.',
  gone: 'Ce lien n’est plus valide.',
  failed: 'Cela n’a pas fonctionné.',
  saidConfirmed: 'Votre adresse e-mail est confirmée. Connectez-vous pour continuer.',
  saidChanged: (email: string) => `Désormais, vous vous connectez avec ${email}, et les e-mails de Compound y sont envoyés.`,
  saidApproved: (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour terminer la modification.`,
  saidTaken: 'Cette adresse e-mail appartient déjà à un autre compte.',
  saidGoneMoving: 'Il a déjà été utilisé ou annulé, ou date de plus d’un jour. Demandez-en un nouveau dans Compte.',
  saidGone:
    'Il a déjà été utilisé, ou date de plus d’un jour. Inscrivez-vous de nouveau avec la même adresse e-mail pour en recevoir un nouveau.',
  saidFailed: 'Impossible de joindre Compound. Vérifiez votre connexion et rouvrez le lien.',
  openTuff: 'Ouvrir Compound',
  signIn: 'Se connecter',
  askConfirm: 'Confirmez votre nouvelle adresse e-mail.',
  saidAskConfirm: (email: string, name: string, now: string) =>
    `${email} deviendra l’adresse e-mail de votre compte Compound, ${name} (${now}). Vous vous connecterez désormais avec elle.`,
  saidAskConfirmNew: (email: string, name: string, now: string) =>
    `${email} deviendra l’adresse e-mail du compte Compound ${name} (${now}). Après votre confirmation, tout le monde sera déconnecté de ce compte, et nous vous enverrons un lien pour choisir un mot de passe.`,
  saidChangedChoose: (email: string) =>
    `Nous avons envoyé un lien à ${email}. Ouvrez-le pour choisir un mot de passe, puis connectez-vous avec ${email}.`,
  confirm: 'Confirmer',
  askApprove: 'Approuvez la nouvelle adresse e-mail.',
  saidAskApprove: (email: string, name: string, now: string) =>
    `Une personne connectée au compte Compound ${name} (${now}) a demandé à remplacer son adresse e-mail par ${email}. Si vous approuvez, nous enverrons un lien à cette adresse pour terminer.`,
  approve: 'Approuver',
  approving: 'Approbation…',
  signInToConfirm: 'Connectez-vous pour confirmer.',
  saidSignInToConfirm: (email: string, name: string, now: string) =>
    `Ce lien remplace l’adresse e-mail du compte Compound ${name} (${now}) par ${email}. Pour confirmer, connectez-vous à ce compte.`,
  saidOtherAccount: (email: string, name: string, now: string) =>
    `Vous êtes connecté à un autre compte. Ce lien remplace l’adresse e-mail du compte Compound ${name} (${now}) par ${email}. Pour confirmer, connectez-vous à ce compte.`,
  signInToAnother: 'Se connecter à un autre compte',
  ignoreIfNotYou: 'Si vous n’avez pas demandé ce changement, ignorez l’e-mail. Rien ne changera.',
  withGoogle: 'Continuer avec Google',
  withApple: 'Continuer avec Apple',
  withGithub: 'Continuer avec GitHub',
  withOwn: (name: string) => `Continuer avec ${name}`,
  orWithEmail: 'ou par e-mail',
  troubleConflict:
    'Un compte existe déjà avec cette adresse e-mail, et le fournisseur n’a pas confirmé qu’il vous appartient. Connectez-vous plutôt avec votre mot de passe.',
  troubleGithub: 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous comme d’habitude.',
  troubleNoEmail:
    'Votre compte GitHub n’a aucune adresse e-mail vérifiée. Ajoutez-en une sur GitHub, ou inscrivez-vous avec votre adresse e-mail.',
  troubleUnreachable: (name: string) => `Impossible de joindre ${name}. Réessayez dans quelques minutes.`,
  troubleNoAddress: (name: string) => `Votre compte ${name} n’a pas d’adresse e-mail. Demandez à la personne qui le gère d’en ajouter une.`,
  troubleExpired: 'Le délai est dépassé. Réessayez.',
  troubleOff: 'Ce mode de connexion n’est pas configuré.',
  troubleFailed: 'Impossible de vous connecter. Réessayez, ou connectez-vous avec votre adresse e-mail.',
  closedTitle: 'Les inscriptions sont fermées.',
  troubleClosed: 'Les inscriptions sont fermées sur ce serveur. Demandez une invitation à quelqu’un qui l’utilise.',
  troubleElsewhere:
    'Cette invitation est destinée à une autre adresse e-mail. Continuez avec le compte de cette adresse, ou inscrivez-vous avec elle ci-dessous.',
  forgotTitle: 'Mot de passe oublié — Compound',
  forgot: 'Mot de passe oublié ?',
  forgotSent: (email: string) =>
    `Si un compte existe pour ${email}, nous avons envoyé un lien pour définir un nouveau mot de passe. Il est valable une heure.`,
  forgotAsk: 'Saisissez votre adresse e-mail et nous vous enverrons un lien pour définir un nouveau mot de passe.',
  email: 'Adresse e-mail',
  sendLink: 'Envoyer le lien',
  forgotNoMail:
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer de lien pour réinitialiser votre mot de passe. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails dans les paramètres du serveur.',
  unconfirmedTitle: 'Votre adresse e-mail n’est pas confirmée.',
  unconfirmedNoMail:
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer le lien pour la confirmer. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails, ou de vous inviter à nouveau.',
  backToSignIn: 'Retour à la connexion',
  resetTitle: 'Nouveau mot de passe — Compound',
  reset: 'Définissez un nouveau mot de passe.',
  resetDone: 'Mot de passe modifié. Tous les appareils connectés avec l’ancien mot de passe ont été déconnectés.',
  resetGone: (askAgain: ReactNode) => <>Ce lien a déjà été utilisé ou a expiré. {askAgain}.</>,
  askNew: 'Demandez-en un nouveau',
  newPassword: 'Nouveau mot de passe',
  couldntSet: 'Impossible de définir le mot de passe. Réessayez.',
  setPassword: 'Définir le mot de passe',
  chooseTitle: 'Choisir un mot de passe — Compound',
  choose: 'Choisissez un mot de passe.',
  saidChoose:
    'Choisissez un mot de passe pour terminer votre inscription. Vous l’utiliserez avec votre adresse e-mail pour vous connecter.',
  chooseDone: 'Mot de passe défini. Connectez-vous pour continuer.',
}
