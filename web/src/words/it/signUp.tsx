import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Inizia — Compound',
  tooMany: 'Troppi tentativi. Attendi qualche minuto e riprova.',
  couldntCreate: 'Impossibile creare il tuo account. Controlla i campi e riprova.',
  couldntReach: 'Impossibile raggiungere Compound. Controlla la connessione e riprova.',
  checkEmail: 'Controlla la tua email.',
  differentEmail: 'Usa un’altra email',
  start: 'Crea un’area di lavoro.',
  yourName: 'Il tuo nome',
  email: 'Email',
  notAnEmail: 'Non sembra un indirizzo email.',
  creating: 'Invio in corso…',
  create: 'Continua',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Ti invieremo via email un link per confermare la tua email e scegliere una password. Continuando, accetti i {terms} e l’{privacy}.
    </>
  ),
  terms: 'termini',
  privacy: 'informativa sulla privacy',
  haveAccount: 'Hai già un account?',
  signIn: 'Accedi',
  noMailTitle: 'L’email non è configurata.',
  noMail:
    'Questo server non può ancora inviare email, quindi non può inviare il link che ti serve per registrarti. Chiedi a qualcuno qui di invitarti.',
  closedTitle: 'Le registrazioni sono chiuse.',
  closed: 'Questo server accetta persone solo su invito. Chiedi a qualcuno qui di invitarti.',
}
