import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Rejoindre ${where}`,
  yourName: 'Votre nom',
  email: 'Adresse e-mail',
  joinButton: 'Rejoindre',
  joining: 'Un instant…',
  enterBoth: 'Saisissez votre nom et votre adresse e-mail.',
  enterName: 'Saisissez votre nom.',
  sentTo: (email: string) => `Nous avons envoyé un code à ${email}. Saisissez-le pour rejoindre l’espace. Il est valable dix minutes.`,
  code: 'Code reçu par e-mail',
  appCode: 'Code de votre application, ou code de secours',
  wrongCode: 'Ce code n’a pas fonctionné. Vérifiez-le, ou demandez-en un nouveau.',
  otherAddress: 'Utiliser une autre adresse e-mail',
  newCode: 'Envoyer un nouveau code',
  tooMany: 'Trop de tentatives. Réessayez dans quelques minutes.',
  couldntJoin: 'Impossible de rejoindre l’espace de travail. Réessayez.',
  confirmFirst: 'Confirmez d’abord votre adresse e-mail. Ouvrez le lien que nous vous avons envoyé, puis revenez à cette invitation.',
  noLonger: 'Cette invitation n’est plus valide. Demandez-en une nouvelle à la personne qui vous a invité.',
  sameEmail: 'Vous utilisez déjà Compound ? Utilisez la même adresse e-mail.',
}
