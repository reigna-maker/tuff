import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'Միանալ — Compound',
  docTitleIn: (workspace: string) => `Միանալ — ${workspace}`,
  couldntJoin: 'Չհաջողվեց միանալ։ Նորից փորձեք։',
  enterAll: 'Մուտքագրեք Ձեր անունը, էլ. հասցեն և գաղտնաբառը։',
  codeMismatch: 'Այդ կոդը չի համապատասխանում։',
  confirmFirst: 'Նախ հաստատեք Ձեր էլ. հասցեն։ Բացեք մեր ուղարկած հղումը՝ գաղտնաբառ ընտրելու համար, ապա միացեք։',
  confirmFirstNoMail:
    'Ձեր էլ. հասցեն հաստատված չէ, իսկ այս սերվերը դեռ չի կարող նամակներ ուղարկել։ Խնդրեք սերվերի սեփականատիրոջը կարգավորել էլ. փոստը կամ նորից հրավիրել Ձեզ։',
  noLonger: 'Այս հղումն այլևս վավեր չէ',
  noLongerBody: 'Այն արդեն օգտագործվել է, ժամկետն անցել է, կամ այն չեղարկվել է։ Խնդրեք նորը Ձեզ հրավիրած մարդուց։',
  theWorkspace: 'աշխատանքային տարածքը',
  alreadyIn: (where: string) => `Դուք արդեն այստեղ եք՝ ${where}`,
  signedInAnd: (name: string, where: string) => `Մուտք եք գործել որպես ${name}, և «${where}» աշխատանքային տարածքն արդեն Ձերն է։`,
  open: (where: string) => `Բացել՝ ${where}`,
  join: (where: string) => `Միանալ՝ ${where}`,
  signedInAs: (name: string, email: string) => `Մուտք եք գործել որպես ${name} (${email})։`,
  sentTo: (email: string) => `Այս հրավերն ուղարկվել է ${email} հասցեին։`,
  joining: 'Միանում եք…',
  anotherAccount: 'Օգտագործել այլ հաշիվ',
  newOrNot: 'Առաջին անգա՞մ եք Compound-ում։ Ընտրեք գաղտնաբառ։ Արդեն ունե՞ք հաշիվ։ Օգտագործեք դրա էլ. հասցեն և գաղտնաբառը։',
  yourName: 'Ձեր անունը',
  email: 'Էլ. հասցե',
  code: 'Կոդ Ձեր հավելվածից կամ պահուստային կոդ',
  joinButton: 'Միանալ',
}
