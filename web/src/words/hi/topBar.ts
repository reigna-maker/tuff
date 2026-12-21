import type * as en from '../topBar.js'
import type { Words } from '../../data/words.js'

/* A role by the name a person reads — the glossary's. */
const ROLES: Record<string, string> = {
  owner: 'मालिक',
  admin: 'एडमिन',
  member: 'सदस्य',
  guest: 'मेहमान',
  client: 'क्लाइंट',
}

export const TOP_BAR: Words<typeof en.TOP_BAR> = {
  back: 'वापस जाएं',
  notifications: 'सूचनाएं',
  unread: (n: number) => `सूचनाएं, ${n} नहीं पढ़ी गईं`,
  newElsewhere: 'दूसरे वर्कस्पेस में नई सूचनाएं',
  newThere: 'नई सूचनाएं',
  domainStopped: 'आपके डोमेन ने काम करना बंद कर दिया',
  yourAccount: 'आपका खाता',
  active: 'ऐक्टिव',
  away: 'दूर',
  busy: 'परेशान न करें',
  help: 'मदद',
  opensAt: (where: string) => `${where} को नए टैब में खोलता है`,
  role: (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
}
