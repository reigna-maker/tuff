import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `Մուտք գործել՝ ${name}`,
  email: 'Էլ. հասցե',
  sendCode: 'Ուղարկել ինձ կոդ էլ. փոստով',
  sentTo: (email: string) => `Մենք կոդ ուղարկեցինք ${email} հասցեին։ Այն գործում է տասը րոպե։`,
  noCode: 'Չե՞ք ստացել։ Ստուգեք հասցեն կամ խնդրեք Ձեզ հրավիրած մարդուն ավելացնել այն։',
  code: 'Կոդը նամակից',
  signIn: 'Մուտք գործել',
  otherAddress: 'Օգտագործել այլ էլ. հասցե',
  newCode: 'Ուղարկել նոր կոդ',
  appCode: 'Կոդ Ձեր հավելվածից կամ պահուստային կոդ',
  wrongCode: 'Այդ կոդը չաշխատեց։ Ստուգեք այն կամ խնդրեք նորը։',
  tooMany: 'Չափազանց շատ փորձեր։ Նորից փորձեք մի քանի րոպեից։',
  couldNotSend: 'Չհաջողվեց ուղարկել կոդը։ Նորից փորձեք։',
  tuffAccount: 'Օգտագործել Ձեր Compound հաշիվը',
  notIn: (name: string) => `Այս հաշիվը «${name}» աշխատանքային տարածքում չէ։`,
  providerFailed: 'Այդ եղանակով մուտքն այստեղ չաշխատեց։ Օգտագործեք Ձեր էլ. փոստին եկած կոդը։',
  expired: 'Ձեր սեսիան ավարտվել է։ Նորից մուտք գործեք։',
  security: 'Մուտք և անվտանգություն',
  securityHint: 'Ձեր գաղտնաբառը, երկքայլ վավերացումը, սարքերը և միացված հավելվածները փոխվում են Compound-ում։',
  openTuff: 'Բացել',
}
