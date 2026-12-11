import { say } from '../data/words.js'

/** What the web's own way to the server says when it fails — `data/api.ts`. */
export const API = say('api', 'API', {
  notOnBoard: 'A board can’t do that.',
  notAnswering: 'Compound isn’t answering right now. Try again in a moment.',
  couldNotSignIn: 'Could not sign in',
  couldNotJoin: 'Couldn’t join. Try again.',
})
