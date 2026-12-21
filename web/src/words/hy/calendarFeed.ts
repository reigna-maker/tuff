import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Օրացույցի հղում',
  about:
    'Անձնական հղում այս աշխատանքային տարածքում ամսաթիվ ունեցող ձեր առաջադրանքներին և այն միջոցառումներին, որոնց մասնակցում եք։ Բաժանորդագրվեք Google Calendar-ում, Apple Calendar-ում կամ Outlook-ում։',
  get: 'Ստանալ հղումը',
  onSince: (day: string) => `Միացված է ${day}-ից`,
  lastRead: (when: string) => `վերջին ընթերցումը՝ ${when}`,
  notReadYet: 'օրացույցը դեռ չի կարդացել',
  newLink: 'Ստանալ նոր հղում',
  turnOff: 'Անջատել',
  copyItNow: 'Պատճենեք այս հղումը հիմա։ Այն այլևս չեք տեսնի։',
  oldStopped: 'Հին հղումն այլևս չի աշխատում։',
  anyone: 'Այս հղումն ունեցող յուրաքանչյուր ոք կարող է տեսնել այս առաջադրանքների և միջոցառումների անվանումներն ու ամսաթվերը։',
  copy: 'Պատճենել',
  copied: 'Պատճենված է',
  openInApp: 'Բացել օրացույցի հավելվածում',
  googleHow: 'Google Calendar․ «Այլ օրացույցներ»-ի կողքին ընտրեք + › «URL-ից» և տեղադրեք հղումը։',
  appleHow: 'Apple Calendar․ iPhone-ում կամ Mac-ում ընտրեք «Բացել օրացույցի հավելվածում»։',
  failed: 'Չհաջողվեց փոխել օրացույցի հղումը։ Կրկին փորձեք։',
  securityOn: 'Օրացույցի հղումը միացված է',
  openSettings: 'Օրացույցի կարգավորումներ',
  unreadStops: 'Հղումը, որը ոչ մի օրացույց չի կարդում 90 օր, դադարում է աշխատել։',
  alsoTurnsOff: 'Մյուս սարքերից դուրս գալը կանջատի նաև ձեր օրացույցի հղումը։',
}
