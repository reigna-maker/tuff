/*
 * Compound's own screens' words.
 *
 * English only, kept beside the screens rather than in web/src/words/:
 * Compound is used in English, and Tuff's language test holds every file
 * there to every one of its languages.
 */

export const FINISH = {
  markComplete: 'Mark complete',
  completed: 'Completed',
  partial: 'Partially complete',
  paused: 'Paused',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
  more: 'More ways to mark it',
  menu: {
    complete: 'Mark complete',
    partial: 'Mark partially complete',
    incomplete: 'Mark incomplete',
    paused: 'Mark paused',
    cancelled: 'Mark cancelled',
    rejected: 'Mark rejected',
  },
  /* Said under a choice whose column the project does not have yet. */
  willAdd: (name: string) => `Adds a “${name}” column`,
  couldNotAdd: 'Couldn’t add that column. You may not be allowed to change this project’s columns.',
} as const
