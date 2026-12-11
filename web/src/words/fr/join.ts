import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Rejoindre — Compound',
  docTitleIn: (workspace: string) => `Rejoindre — ${workspace}`,
  couldntJoin: 'Impossible de rejoindre l’espace de travail. Réessayez.',
  enterAll: 'Saisissez votre nom, votre adresse e-mail et votre mot de passe.',
  codeMismatch: 'Ce code ne correspond pas.',
  confirmFirst:
    'Confirmez d’abord votre adresse e-mail. Ouvrez le lien que nous vous avons envoyé pour choisir un mot de passe, puis rejoignez l’espace.',
  confirmFirstNoMail:
    'Votre adresse e-mail n’est pas confirmée, et ce serveur ne peut pas encore envoyer d’e-mails. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails, ou de vous inviter à nouveau.',
  noLonger: 'Ce lien n’est plus valide',
  noLongerBody:
    'Il a déjà été utilisé, il a expiré ou il a été annulé. Demandez-en un nouveau à la personne qui vous a envoyé l’invitation.',
  theWorkspace: 'l’espace de travail',
  alreadyIn: (where: string) => `Vous êtes déjà dans ${where}`,
  signedInAnd: (name: string, where: string) =>
    `Vous êtes connecté en tant que ${name}, et ${where} fait partie de vos espaces de travail.`,
  open: (where: string) => `Ouvrir ${where}`,
  join: (where: string) => `Rejoindre ${where}`,
  signedInAs: (name: string, email: string) => `Vous êtes connecté en tant que ${name} (${email}).`,
  sentTo: (email: string) => `Cette invitation a été envoyée à ${email}.`,
  joining: 'Un instant…',
  anotherAccount: 'Utiliser un autre compte',
  newOrNot:
    'Première fois sur Compound ? Choisissez un mot de passe. Vous avez déjà un compte ? Utilisez son adresse e-mail et son mot de passe.',
  yourName: 'Votre nom',
  email: 'Adresse e-mail',
  code: 'Code de votre application, ou code de secours',
  joinButton: 'Rejoindre',
}
