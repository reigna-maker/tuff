/**
 * Asking for a star on GitHub, on a server of one's own.
 *
 * Only a link: nothing here, on the server or in the browser, asks GitHub
 * anything. When the sidebar's card is due is counted on this browser,
 * from the first time the app was drawn here, because when the server was
 * claimed is its owners' to read and nobody else's.
 */

/** The open-source edition's repository. */
export const REPO = 'https://github.com/usetuff/tuff'

/** When this browser first drew the app for this server. */
const SEEN = 'star-seen'
/** That the card was closed or its button pressed: never again here. */
const ASKED = 'star-asked'

const WEEK = 7 * 24 * 60 * 60 * 1000

type Store = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Whether the sidebar's card is due on this browser: a week since it first
 * drew the app here, and never put away. The first call writes the first
 * sight down and answers no. A store that refuses answers no as well —
 * asking every time on a browser that cannot remember the answer is the
 * greater harm.
 */
export function starDue(now = Date.now(), store: Store = localStorage): boolean {
  try {
    if (store.getItem(ASKED) !== null) return false
    const seen = Date.parse(store.getItem(SEEN) ?? '')
    if (Number.isNaN(seen)) {
      store.setItem(SEEN, new Date(now).toISOString())
      return false
    }
    return now - seen >= WEEK
  } catch {
    return false
  }
}

/** The card put away on this browser, by its cross or its button. */
export function starAsked(now = Date.now(), store: Store = localStorage) {
  try {
    store.setItem(ASKED, new Date(now).toISOString())
  } catch {
    // Not kept. A store that refuses this refused the first sight too, so
    // the card is not due on the next load either.
  }
}
