import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `Միանալ՝ ${where}`,
  yourName: 'Ձեր անունը',
  email: 'Էլ. հասցե',
  joinButton: 'Միանալ',
  joining: 'Միանում եք…',
  enterBoth: 'Մուտքագրեք Ձեր անունը և էլ. հասցեն։',
  enterName: 'Մուտքագրեք Ձեր անունը։',
  sentTo: (email: string) => `Մենք կոդ ուղարկեցինք ${email} հասցեին։ Մուտքագրեք այն՝ միանալու համար։ Այն գործում է տասը րոպե։`,
  code: 'Կոդը նամակից',
  appCode: 'Կոդ Ձեր հավելվածից կամ պահուստային կոդ',
  wrongCode: 'Այդ կոդը չաշխատեց։ Ստուգեք այն կամ խնդրեք նորը։',
  otherAddress: 'Օգտագործել այլ էլ. հասցե',
  newCode: 'Ուղարկել նոր կոդ',
  tooMany: 'Չափազանց շատ փորձեր։ Նորից փորձեք մի քանի րոպեից։',
  couldntJoin: 'Չհաջողվեց միանալ։ Նորից փորձեք։',
  confirmFirst: 'Նախ հաստատեք Ձեր էլ. հասցեն։ Բացեք մեր ուղարկած հղումը և վերադարձեք այս հրավերին։',
  noLonger: 'Այս հրավերն այլևս վավեր չէ։ Խնդրեք նորը Ձեզ հրավիրած մարդուց։',
  sameEmail: 'Արդեն օգտագործո՞ւմ եք Compound։ Մուտքագրեք նույն էլ. հասցեն։',
}
