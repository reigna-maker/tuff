import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorization վերնագիր',
  hint: 'Այն ստացողի համար, որը պահանջում է իր սեփական բանալին։ Ուղարկվում է յուրաքանչյուր առաքման հետ և այլևս չի ցուցադրվում։',
  set: 'Սահմանված է',
  notSet: 'Սահմանված չէ',
  add: 'Ավելացնել',
  replace: 'Փոխարինել',
  remove: 'Հեռացնել',
  save: 'Պահել',
  cancel: 'Չեղարկել',
  placeholder: 'Bearer …',
  bad: 'Օգտագործեք մեկ տող պարզ տեքստ՝ մինչև 1 ԿԲ։',
  couldnt: 'Չհաջողվեց պահել վերնագիրը։ Նորից փորձեք։',
  routine: 'Claude Code-ի ռուտին',
  routineUrl: 'Ռուտինի URL',
  routineUrlHint: 'Ռուտինի API գործարկիչից՝ claude.ai/code/routines էջում։',
  routineRights:
    'Երբ ռուտինի համար միացնեք Compound-ի MCP կոնեկտորը, մուտք գործեք որպես այս գործակալը։ Այդպես այն կաշխատի այս գործակալի իրավունքներով և նախագծերով։ Եթե մուտք գործեք որպես Դուք, այն կունենա Ձեր բոլոր իրավունքները։',
  routineToken: 'Ռուտինի թոքեն',
  routineTokenHint: 'Ուղարկվում է որպես Authorization։ Մինչև 30 գործարկում ժամում․ Compound-ն ավելին չի ուղարկում։',
  routineBadUrl: 'Օգտագործեք ռուտինի URL-ը՝ https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Մինչև 30 գործարկում ժամում։',
  routineMade:
    'Պատճենեք թոքենը հիմա․ այն այլևս չի ցուցադրվի։ Ռուտինը կարդում և պատասխանում է Compound-ի MCP կոնեկտորի միջոցով կամ այս թոքենով։',
}
