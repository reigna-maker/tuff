import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Commencer — Compound',
  tooMany: 'Trop de tentatives. Patientez quelques minutes et réessayez.',
  couldntCreate: 'Impossible de créer votre compte. Vérifiez les champs et réessayez.',
  couldntReach: 'Impossible de joindre Compound. Vérifiez votre connexion et réessayez.',
  checkEmail: 'Consultez vos e-mails.',
  differentEmail: 'Utiliser une autre adresse e-mail',
  start: 'Créez un espace de travail.',
  yourName: 'Votre nom',
  email: 'Adresse e-mail',
  notAnEmail: 'Cette adresse e-mail ne semble pas valide.',
  creating: 'Envoi…',
  create: 'Continuer',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Nous vous enverrons un lien pour confirmer votre adresse e-mail et choisir un mot de passe. En continuant, vous acceptez les {terms}{' '}
      et la {privacy}.
    </>
  ),
  terms: 'conditions d’utilisation',
  privacy: 'politique de confidentialité',
  haveAccount: 'Vous avez déjà un compte ?',
  signIn: 'Se connecter',
  noMailTitle: 'L’envoi d’e-mails n’est pas configuré.',
  noMail:
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer le lien nécessaire pour vous inscrire. Demandez à quelqu’un qui l’utilise de vous inviter.',
  closedTitle: 'Les inscriptions sont fermées.',
  closed: 'Ce serveur n’accepte de nouvelles personnes que sur invitation. Demandez à quelqu’un qui l’utilise de vous inviter.',
}
