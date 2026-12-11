import { say } from '../data/words.js'

/**
 * The receiver's own key on a webhook, and a Claude Code routine —
 * `ui/WebhookKey.tsx`, the connect window and the webhooks list.
 */
export const WEBHOOK_KEY = say('webhookKey', 'WEBHOOK_KEY', {
  head: 'Authorization header',
  hint: 'For a receiver that asks for its own key. Sent with every delivery and never shown again.',
  set: 'Set',
  notSet: 'Not set',
  add: 'Add',
  replace: 'Replace',
  remove: 'Remove',
  save: 'Save',
  cancel: 'Cancel',
  placeholder: 'Bearer …',
  bad: 'Use one line of plain text, up to 1 KB.',
  couldnt: 'Couldn’t save the header. Try again.',
  /* A Claude Code routine. */
  routine: 'Claude Code routine',
  routineUrl: 'Routine URL',
  routineUrlHint: 'From the routine’s API trigger at claude.ai/code/routines.',
  routineRights:
    'When you connect Compound’s MCP connector for the routine, sign in as this agent. Then it works with this agent’s rights and projects. Signed in as you, it has all of yours.',
  routineToken: 'Routine token',
  routineTokenHint: 'Sent as Authorization. Up to 30 runs an hour; Compound sends no more.',
  routineBadUrl: 'Use the routine’s URL: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Up to 30 runs an hour.',
  routineMade:
    'Copy the token now — it won’t be shown again. The routine reads and answers through Compound’s MCP connector, or with this token.',
})
