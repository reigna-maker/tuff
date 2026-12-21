/**
 * What a runner's CLI is called on the screen.
 * Products' own names, the same in every
 * tongue. One the product does not know yet is said by its word.
 */
const CLI_NAME: Record<string, string> = {
  claude: 'Claude Code',
  codex: 'Codex',
  agy: 'Antigravity',
  gemini: 'Gemini CLI',
  grok: 'Grok Build',
  cursor: 'Cursor',
  opencode: 'OpenCode',
}
export const cliName = (name: string) => CLI_NAME[name] ?? name

/**
 * Each CLI's own way to open a session again in a terminal, as its
 * documentation gives it — what a finished run's block copies, so the
 * person picks the conversation up where the agent left it. Cursor's runs are its ACP
 * sessions, which its `--resume` is not documented to open, so its id is
 * copied alone, as is any CLI not named here.
 */
const RESUME: Record<string, (id: string) => string> = {
  claude: (id) => `claude --resume ${id}`,
  codex: (id) => `codex resume ${id}`,
  agy: (id) => `agy --conversation ${id}`,
  grok: (id) => `grok --resume ${id}`,
}

/** A session id as the runner sends one: a UUID, and nothing a shell would read as more. */
const SESSION = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * What continues a run's session: the command, or the id alone where the
 * CLI has none. Null without a session, or with one that is not a UUID —
 * text a person pastes into a terminal is built from nothing else.
 */
export function resumeOf(cli: string | null | undefined, session: string | null | undefined): { text: string; command: boolean } | null {
  if (!session || !SESSION.test(session)) return null
  const id = session.toLowerCase()
  const make = cli ? RESUME[cli] : undefined
  return make ? { text: make(id), command: true } : { text: id, command: false }
}
