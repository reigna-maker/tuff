import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Connectez-vous à ${name}`,
  email: 'E-mail',
  sendCode: 'M’envoyer un code par e-mail',
  sentTo: (email: string) => `Nous avons envoyé un code à ${email}. Il est valable dix minutes.`,
  noCode: 'Pas d’e-mail ? Vérifiez l’adresse, ou demandez à la personne qui vous a invité de l’ajouter.',
  code: 'Code reçu par e-mail',
  signIn: 'Se connecter',
  otherAddress: 'Utiliser une autre adresse e-mail',
  newCode: 'Envoyer un nouveau code',
  appCode: 'Code de votre application, ou code de secours',
  wrongCode: 'Ce code n’a pas fonctionné. Vérifiez-le, ou demandez-en un nouveau.',
  tooMany: 'Trop de tentatives. Réessayez dans quelques minutes.',
  couldNotSend: 'Impossible d’envoyer le code. Réessayez.',
  tuffAccount: 'Utilisez votre compte Compound',
  notIn: (name: string) => `Ce compte ne fait pas partie de ${name}.`,
  providerFailed: 'Cette connexion n’a pas fonctionné ici. Utilisez plutôt un code reçu par e-mail.',
  expired: 'Votre connexion a expiré. Reconnectez-vous.',
  security: 'Connexion et sécurité',
  securityHint:
    'Votre mot de passe, l’authentification à deux facteurs, vos appareils et vos applications connectées se modifient sur Compound.',
  openTuff: 'Ouvrir',
}
