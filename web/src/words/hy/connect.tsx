import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'Միացնել գործակալ — Compound',
  badLink: 'Միացման այս հղումը վավեր չէ։ Սկսեք նորից Ձեր գործակալից։',
  didntWork: 'Չստացվեց։ Նորից փորձեք։',
  connectAnAgent: 'Միացնել գործակալ',
  signInFirst: 'Նախ մուտք գործեք Compound, ապա կվերադառնաք այստեղ՝ թույլատրելու համար։',
  signIn: 'Մուտք գործել',
  connectNamed: (agent: string) => `Միացնել՝ ${agent}`,
  wants: (agent: ReactNode) => <>{agent} ուզում է աշխատել Compound-ում Ձեր անունից։</>,
  goesTo: (host: ReactNode) => <>Եթե թույլատրեք, կանցնեք {host}։ Եթե չեք ճանաչում այդ հասցեն, չեղարկեք։</>,
  workspace: 'Աշխատանքային տարածք',
  canChange: 'Կարող է կարդալ և փոխել Ձեր նախագծերը, առաջադրանքները, փաստաթղթերն ու չատերը, ինչպես Դուք։',
  cantDelete: 'Չի կարող որևէ բան ջնջել կամ փոխել աշխատանքային տարածքի կարգավորումները։',
  underYourName: 'Նրա արածը երևում է Ձեր անունով։ Անջատեք այն ցանկացած պահի Ձեր հաշվի «Թոքեններ» բաժնում։',
  signInAs: 'Մուտք գործել որպես',
  you: (name: string) => `${name} (Դուք)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} ուզում է աշխատել Compound-ում որպես {agent}։
    </>
  ),
  agentCanChange: (agent: string) => `Աշխատում է միայն այս գործակալի նախագծերում և նրա իրավունքներով՝ ${agent}։`,
  agentUnderName: (agent: string) =>
    `Նրա արածը երևում է գործակալի անունով՝ ${agent}։ Անջատեք այն ցանկացած պահի գործակալի էջում՝ «Մարդիկ և գործակալներ» բաժնում։`,
  access: 'Մուտք',
  fullAccess: 'Լիարժեք մուտք',
  readOnly: 'Միայն կարդալ',
  canOnlyRead: 'Կարող է կարդալ Ձեր նախագծերը, առաջադրանքները, փաստաթղթերն ու չատերը, ինչպես Դուք։ Չի կարող որևէ բան փոխել։',
  agentCanRead: (agent: string) => `Միայն կարդում է այս գործակալի նախագծերում՝ ${agent}։ Չի կարող որևէ բան փոխել։`,
  agentOnlyReads: (agent: string) => `${agent} կարող է միայն կարդալ։ Այն միացրած մարդը կարող է փոխել դա գործակալի էջում։`,
  allow: 'Թույլատրել',
  cancel: 'Չեղարկել',
}
