import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'Սկսել — Compound',
  tooMany: 'Չափազանց շատ փորձեր։ Սպասեք մի քանի րոպե և նորից փորձեք։',
  couldntCreate: 'Չհաջողվեց ստեղծել Ձեր հաշիվը։ Ստուգեք դաշտերը և նորից փորձեք։',
  couldntReach: 'Չհաջողվեց կապվել Compound-ի հետ։ Ստուգեք Ձեր կապը և նորից փորձեք։',
  checkEmail: 'Ստուգեք Ձեր էլ. փոստը։',
  differentEmail: 'Օգտագործել այլ էլ. հասցե',
  start: 'Ստեղծեք աշխատանքային տարածք։',
  yourName: 'Ձեր անունը',
  email: 'Էլ. հասցե',
  notAnEmail: 'Սա էլ. հասցեի նման չէ։',
  creating: 'Ուղարկվում է…',
  create: 'Շարունակել',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      Մենք Ձեզ կուղարկենք հղում՝ Ձեր էլ. հասցեն հաստատելու և գաղտնաբառ ընտրելու համար։ Շարունակելով՝ Դուք ընդունում եք {terms} և {privacy}։
    </>
  ),
  terms: 'օգտագործման պայմանները',
  privacy: 'գաղտնիության քաղաքականությունը',
  haveAccount: 'Արդեն ունե՞ք հաշիվ',
  signIn: 'Մուտք գործել',
  noMailTitle: 'Էլ. փոստը կարգավորված չէ։',
  noMail:
    'Այս սերվերը դեռ չի կարող նամակներ ուղարկել, ուստի չի կարող Ձեզ ուղարկել գրանցման համար անհրաժեշտ հղումը։ Խնդրեք այստեղից որևէ մեկին հրավիրել Ձեզ։',
  closedTitle: 'Գրանցումը փակ է։',
  closed: 'Այս սերվեր կարելի է մտնել միայն հրավերով։ Խնդրեք այստեղից որևէ մեկին հրավիրել Ձեզ։',
}
