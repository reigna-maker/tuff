import { RUNNER_CLIS_OFFERED } from '@tracker/shared-schema'
import { cliName } from '../data/clis.js'
import { site } from '../data/words.js'

/**
 * Which CLI an agent reached by a runner starts.
 * The logic both pickers share: the Runtime tab's select and
 * the Mac app's card after *Run on this Mac* (`cloud/ui/Desktop.tsx`),
 * which lists the same CLIs as rows so a missing one can carry its link to
 * help. Kept out of `AgentSettings.tsx`, which reads the edition at load,
 * so the Mac app's pieces can import it without a cycle.
 */

/* How each CLI is put on a computer — said under the picker when it is missing there, and in help. */
export const INSTALL: Record<string, string> = {
  claude: 'npm install -g @anthropic-ai/claude-code',
  codex: 'npm install -g @openai/codex',
  grok: 'curl -fsSL https://x.ai/cli/install.sh | bash',
  agy: 'curl -fsSL https://antigravity.google/cli/install.sh | bash',
  cursor: 'curl https://cursor.com/install -fsS | bash',
  opencode: 'npm install -g opencode-ai',
}

/* Where each installer puts it, for a fix said without the path (to whoever does not manage the agent). */
const PUT: Record<string, string> = { agy: '~/.local/bin/agy' }

/**
 * The way back for a copy that is there and won't start,
 * Antigravity's self-update cut off halfway. Its installer will not write
 * over a copy already there, so the fix moves it aside first and installs
 * again; the runner finds the new one within a minute.
 */
export function reinstall(cli: string, path?: string | null): string {
  const install = INSTALL[cli] ?? ''
  const at = path || PUT[cli]
  if (!at) return install
  const q = (s: string) => (/^[\w./~+-]+$/.test(s) ? s : `'${s.replace(/'/g, `'\\''`)}'`)
  return `mv ${q(at)} ${q(`${at}.broken`)} && ${install}`
}

/** The help article on installing one, and signing in to it — `cloud/words/help.tsx`. */
export const INSTALL_HELP = 'install-ai'

/**
 * A CLI's section of that article: its heading's anchor, which help makes
 * from the heading's words (`anchor` in `cloud/ui/Help.tsx`). The heading
 * is the product's name, the same in every tongue, so the address is too.
 */
export const installAnchor = (cli: string) =>
  cliName(cli)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** The address of that article, at a CLI's section, or at its top without one — in the reader's tongue. */
export const installHelp = (cli?: string) => site(`/help/${INSTALL_HELP}${cli ? `#${installAnchor(cli)}` : ''}`)

/** The CLIs a person is offered, by name, in their order — what a line naming them all says. */
export const offeredNames = (): string[] => RUNNER_CLIS_OFFERED.map((c) => cliName(c))

export type CliOffer = {
  id: string
  /** The product's name. */
  name: string
  /** As the runner found it; null when it was not, or before anything was said. */
  version: string | null
  /** Whether the runner found it, ready to run. */
  found: boolean
  /** Whether the runner found it there and the system would not start it: not found, and said so, not "how to install". */
  broken: boolean
  /** Where a broken one is, when the reader may see it — for the fix. */
  path: string | null
  /** Whether it cannot be picked: missing where the runner looked, and not the one already chosen. */
  disabled: boolean
}

/**
 * Every CLI a run can be started with today (`RUNNER_CLIS_OFFERED`),
 * always, in the same order for every agent, and the chosen one even when
 * it is not among them: one its runner found with its version, one it did
 * not unpickable — so the choice is seen to exist before the CLI is
 * installed. Before its runner has said anything (`heard` false), all of
 * them can be picked. A CLI too old to run counts as not found; so does
 * one there that will not start, said as broken.
 */
export function cliOffers({
  cli,
  clis,
  heard,
}: {
  cli: string
  clis: readonly {
    name: string
    version?: string | null | undefined
    outdated?: boolean | undefined
    broken?: boolean | undefined
    path?: string | undefined
  }[]
  heard: boolean
}): CliOffer[] {
  const found = new Map(clis.filter((c) => !c.outdated).map((c) => [c.name, c]))
  const broken = new Map(clis.filter((c) => c.broken).map((c) => [c.name, c]))
  return [...new Set<string>([...(RUNNER_CLIS_OFFERED as readonly string[]), cli])].map((id) => {
    const c = found.get(id)
    const b = c ? undefined : broken.get(id)
    return {
      id,
      name: cliName(id),
      version: c?.version ?? null,
      found: Boolean(c),
      broken: Boolean(b),
      path: b?.path ?? null,
      disabled: heard && !c && id !== cli,
    }
  })
}
