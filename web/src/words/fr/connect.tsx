import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Connecter un agent — Compound',
  badLink: 'Ce lien de connexion n’est pas valide. Recommencez depuis votre agent.',
  didntWork: 'Cela n’a pas fonctionné. Réessayez.',
  connectAnAgent: 'Connecter un agent',
  signInFirst: 'Connectez-vous d’abord à Compound, puis vous reviendrez ici pour l’autoriser.',
  signIn: 'Se connecter',
  connectNamed: (agent: string) => `Connecter ${agent}`,
  wants: (agent: ReactNode) => <>{agent} souhaite travailler dans Compound en votre nom.</>,
  goesTo: (host: ReactNode) => <>En autorisant, vous serez envoyé vers {host}. Si vous ne connaissez pas cette adresse, annulez.</>,
  workspace: 'Espace de travail',
  canChange: 'Il peut lire et modifier vos projets, tâches, documents et discussions, comme vous.',
  cantDelete: 'Il ne peut rien supprimer ni modifier les paramètres de l’espace de travail.',
  underYourName: 'Ce qu’il fait apparaît sous votre nom. Déconnectez-le à tout moment dans Jetons, sous Compte.',
  signInAs: 'Se connecter en tant que',
  you: (name: string) => `${name} (vous)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} souhaite travailler dans Compound en tant que {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `Il travaille seulement dans les projets de ${agent}, avec les droits de ${agent}.`,
  agentUnderName: (agent: string) =>
    `Ce qu’il fait apparaît sous le nom de ${agent}. Déconnectez-le à tout moment sur la page de ${agent}, dans Personnes et agents.`,
  access: 'Accès',
  fullAccess: 'Accès complet',
  readOnly: 'Lecture seule',
  canOnlyRead: 'Il peut lire vos projets, tâches, documents et discussions, comme vous. Il ne peut rien modifier.',
  agentCanRead: (agent: string) => `Il lit seulement dans les projets de ${agent}. Il ne peut rien modifier.`,
  agentOnlyReads: (agent: string) => `${agent} peut seulement lire. La personne qui l’a connecté peut changer cela sur sa page.`,
  allow: 'Autoriser',
  cancel: 'Annuler',
}
