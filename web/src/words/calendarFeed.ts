import { say } from '../data/words.js'

/** Settings › Calendar: your calendar link — `ui/account/calendarLink.tsx`. */
export const CALENDAR_FEED = say('calendarFeed', 'CALENDAR_FEED', {
  head: 'Calendar link',
  about:
    'A private link to your tasks with dates and the events you’re on in this workspace. Subscribe to it in Google Calendar, Apple Calendar or Outlook.',
  get: 'Get link',
  onSince: (day: string) => `On since ${day}`,
  lastRead: (when: string) => `last read ${when}`,
  notReadYet: 'not read by a calendar yet',
  newLink: 'Get new link',
  turnOff: 'Turn off',
  copyItNow: 'Copy this link now. You won’t see it again.',
  oldStopped: 'The old link no longer works.',
  anyone: 'Anyone with this link can see the titles and dates of these tasks and events.',
  copy: 'Copy',
  copied: 'Copied',
  openInApp: 'Open in calendar app',
  googleHow: 'Google Calendar: next to Other calendars, choose + › From URL and paste the link.',
  appleHow: 'Apple Calendar: choose Open in calendar app on your iPhone or Mac.',
  failed: 'Couldn’t change your calendar link. Try again.',
  securityOn: 'Calendar link is on',
  openSettings: 'Calendar settings',
  unreadStops: 'A link no calendar reads for 90 days stops working.',
  alsoTurnsOff: 'Signing out of other devices also turns off your calendar link.',
})
