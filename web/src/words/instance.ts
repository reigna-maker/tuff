import { say } from '../data/words.js'

/** Your own server's owner screen — `ui/Instance.tsx`. */
export const INSTANCE = say('instance', 'INSTANCE', {
  title: 'Server settings',

  signUp: 'Sign-up',
  anyone: 'Anyone can create an account',
  anyoneHint: 'Off: people join when someone invites them.',

  owners: 'Owners',
  ownersHint: 'Owners see this page. The server always keeps at least one.',
  you: 'You',
  remove: 'Remove',
  addPlaceholder: 'Email of an existing account',
  add: 'Add owner',
  noAccount: 'No account has that email.',
  unconfirmed: 'That account hasn’t confirmed its email yet.',
  lastOwner: 'The server needs at least one owner.',

  email: 'Email',
  mailOn: 'Email is set up.',
  mailOff: 'Email isn’t set up, so no emails are sent.',
  testLetter: 'Send a test email',
  testHint: 'It goes to your own email.',
  sent: 'Sent. Check your inbox.',
  sentToLog: 'Written to the server’s log.',
  notSent: 'Couldn’t send it. Check the server’s log.',
  /* Setting mail up here. */
  connect: 'Connect',
  save: 'Save',
  saving: 'Saving…',
  savedSaid: 'Saved.',
  disconnect: 'Disconnect',
  /* Proving it is them before mail changes. */
  proveIt: 'To save or disconnect, confirm it’s you.',
  yourPassword: 'Your password',
  codeFromAuthenticator: 'Code from your authenticator app',
  codeFromEmail: 'Code from your email',
  notThem: 'That didn’t match. Try again.',

  version: 'Version',
  running: (v: string) => `Version ${v}`,
  checkOn: 'Compound checks for new versions once a day.',
  checkOff: 'Checking for new versions is off.',
  unreleased: 'A development build. It doesn’t check for new versions.',
  isOut: (v: string) => `Version ${v} is out`,
  securityUpdate: 'Security update',
  howToUpdate: 'To update, run this on the server:',
  releaseNotes: 'Release notes',
  updateAvailable: 'A security update is available',
  /* After an update. */
  updatedFromTo: (from: string, to: string) => `Updated from version ${from} to ${to}`,
  updatedTo: (to: string) => `Updated to version ${to}`,
  backupAt: 'Backup from before the update:',
  noChanges: 'No database changes, so no backup was needed.',
  backupSkipped: 'No backup was taken: SKIP_PRE_MIGRATION_BACKUP is set.',
  noBackup: 'No backup was taken: no backup folder is set (BACKUP_DIR).',
  backupNotAVolume: 'No backup was taken: the backup folder isn’t a volume, so a backup there would be lost with the container.',
  backupPostgresNewer: 'No backup was taken: the database runs a newer Postgres than this version can back up.',
  changes: (n: number) => (n === 1 ? '1 database change' : `${n} database changes`),
  dismiss: 'Dismiss',

  tooMany: 'Too many attempts. Try again in a few minutes.',
  failed: 'Couldn’t save that. Try again.',
})
