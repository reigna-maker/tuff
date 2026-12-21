import { say } from '../data/words.js'

/** A project's board anybody can see by its link — `ui/PublicBoard.tsx`. */
export const PUBLIC_BOARD = say('publicBoard', 'PUBLIC_BOARD', {
  notSharedTitle: 'Not shared — Tuff',
  notShared: 'This board isn’t shared.',
  notSharedBody: 'The link may have been turned off, or the project archived or deleted.',
  /* The password page says nothing of the project behind it. */
  lockedTitle: 'Password needed — Tuff',
  locked: 'Enter the password',
  lockedBody: 'Ask whoever sent you this link for the password.',
  password: 'Password',
  unlock: 'View board',
  wrongPassword: 'Wrong password.',
  tooMany: 'Too many tries. Try again later.',
  couldntLoad: 'Couldn’t load the board. Try again.',
  viewOnly: 'View only',
  steps: 'Steps',
  close: 'Close',
  taskGone: 'This task isn’t on the board any more.',
})

/** Its section in a project's settings, and the globe that says it is on — `ui/BoardSharing.tsx`. */
export const BOARD_SHARING = say('publicBoard', 'BOARD_SHARING', {
  head: 'Share board to web',
  on: 'Share board to web',
  hint: 'Anyone with the link can see the board and open its tasks without signing in. They can’t change anything.',
  managersOnly: 'Only people who manage this project can change this.',
  archived: 'Unarchive the project to share its board.',
  link: 'Link',
  copy: 'Copy',
  copied: 'Copied',
  open: 'Open',
  password: 'Password',
  noPassword: 'None. Anyone with the link can see the board.',
  hasPassword: 'Set. The board asks for it first.',
  setPassword: 'Set password',
  change: 'Change',
  remove: 'Remove',
  newPassword: 'New password',
  save: 'Save',
  cancel: 'Cancel',
  tooShort: 'Use at least 8 characters.',
  couldntSave: 'Couldn’t save. Try again.',
  /* The globe beside a project's name. */
  shared: 'Board shared to the web',
})
