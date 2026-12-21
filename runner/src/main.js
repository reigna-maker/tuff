/** The command: run, install, uninstall, release, --help, --version. */
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { release } from './held.js'
import { createRunner } from './runner.js'
import { install, uninstall } from './service.js'
import { configPath, load, parseFlags, SettingsError, settingsFile } from './settings.js'

export const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

export const HELP = `Tuff runner ${VERSION} — waits for work given to your Tuff agent and starts
a fresh Claude Code, Codex, Grok Build, Cursor, Antigravity or OpenCode
process on this machine for each piece.

  TUFF_TOKEN=tok_… npx -y @usetuff/runner
  TUFF_TOKEN=tok_… npx -y @usetuff/runner install

  tuff-runner [settings]            run in this terminal
  tuff-runner install [settings]    run at every sign-in (macOS, Linux)
  tuff-runner uninstall [--config <file>]
                                    stop running that settings file at sign-in
  tuff-runner release               let runs start again in a folder an earlier
                                    careful run changed, once you have checked it

Settings (flags win over ${configPath('~').replace(homedir(), '~')}):
  --token <token>       the agent's token — better in TUFF_TOKEN, off the command line
  --server <address>    default https://usetuff.com
  --cli claude|codex|grok|cursor|opencode|agy  default claude
  --dir <folder>        where the agent works; default this folder
  --max <n>             runs at once, 1 to 8; default 8, and the agent's
                        "How many at once" in Tuff caps it too
  --preset careful      edits accepted, everything else asks (the default)
  --claude-path <path>  this copy of Claude Code, not the one found
  --codex-path <path>   this copy of Codex, not the one found
  --agy-path <path>     this copy of Antigravity, not the one found
  --grok-path <path>    this copy of Grok Build, not the one found
  --cursor-path <path>  this copy of Cursor's CLI, not the one found
  --opencode-path <path>  this copy of OpenCode, not the one found
  --config <file>       another settings file, for another agent here;
                        installed, it is a service of its own

Only in the settings file:
  "preset": "trusted"   no questions at all — for a machine you are willing
                        to have the agent act freely on
  "send_output": true   send every thought and text whole, and each tool's
                        output, to Tuff, cut to 4 KB
  "isolate_mcp": false  under trusted, let a run load your own MCP servers too
`

/** Said when the token came on the command line, where `ps` and the shell's history keep it. */
export const TOKEN_HINT =
  'The token on the command line can be read by other programs here and stays in your shell history. Next time set TUFF_TOKEN instead, or run install once, which keeps it in a file only you can read.'

/**
 * Run the command. Answers the exit code; the runner itself resolves it
 * when it is stopped with Ctrl-C or refused by Tuff.
 */
export async function main(args, { env = process.env, log = (l) => console.log(l), cwd = process.cwd(), deps = {}, onRunner } = {}) {
  let parsed
  try {
    parsed = parseFlags(args)
  } catch (e) {
    log(e.message)
    return 2
  }
  const { values, positionals } = parsed
  if (values.version) {
    log(VERSION)
    return 0
  }
  if (values.help) {
    log(HELP)
    return 0
  }
  const home = env.HOME || homedir()
  const cmd = positionals[0] ?? 'run'
  if (positionals.length > 1 || !['run', 'install', 'uninstall', 'release'].includes(cmd)) {
    log(`Unknown command: ${positionals.join(' ')}. See tuff-runner --help.`)
    return 2
  }
  /* The file's path alone: its service is found without a token or the rest of the settings. */
  if (cmd === 'uninstall') return uninstall({ home, file: settingsFile({ values, home, cwd }), log, ...deps.service })
  /* What an earlier careful run changed, let go (`held.js`): said, so it is let go knowingly. */
  if (cmd === 'release') {
    const { held, broken } = release(home)
    if (broken) log('The list of held folders could not be read; it is reset, and runs start again.')
    else if (!held.length) log('Nothing is held.')
    else {
      for (const h of held) log(`Let go: ${h.path}`)
      log('Runs start again in those folders.')
    }
    return 0
  }

  let settings
  try {
    settings = load({ values, env, home, cwd })
  } catch (e) {
    if (e instanceof SettingsError) {
      log(e.message)
      return 78
    }
    throw e
  }
  if (values.token !== undefined) log(TOKEN_HINT)
  if (cmd === 'install') return install({ settings, home, version: VERSION, log, ...deps.service })

  const runner = createRunner(settings, { version: VERSION, log, env, ...deps })
  onRunner?.(runner)
  return runner.start()
}
