import { say } from '../data/words.js'

/**
 * The ask for a star on GitHub, on a server of one's own — the sidebar's
 * card (`ui/StarCard.tsx`) and the line at the foot of the owner's screen
 * (`ui/Instance.tsx`).
 */
export const STAR = say('star', 'STAR', {
  said: 'Tuff is open source. A star on GitHub helps others find it.',
  star: 'Star on GitHub',
  close: 'Close',
})
