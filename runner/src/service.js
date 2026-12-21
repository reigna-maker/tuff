/**
 * As a service: a launchd agent on macOS or a systemd user unit on Linux,
 * started at sign-in with the settings file. The token goes in that file
 * (readable by this user alone), never in the service's command line,
 * where any process on the machine could read it.
 */
import { execFileSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { configPath, PATH_KEYS, readFile } from './settings.js'

/** The default settings file's service, named as it always was. */
export const LABEL = 'com.usetuff.runner'
export const UNIT = 'tuff-runner.service'

export const plistPath = (home, label = LABEL) => join(home, 'Library', 'LaunchAgents', `${label}.plist`)
export const unitPath = (home, unit = UNIT) => join(home, '.config', 'systemd', 'user', unit)
export const logPath = (home, name = null) => join(home, 'Library', 'Logs', name ? `tuff-runner-${name}.log` : 'tuff-runner.log')

/* A launchd label and a systemd unit hold letters, digits, `_`, `.` and
   `-` safely; `@` makes a systemd template and `\` an escape, so neither
   is kept. Capped well under a file name's 255 bytes. */
const MAX_NAME = 64
const hash = (file) => createHash('sha256').update(file).digest('hex').slice(0, 8)

/**
 * The service one settings file runs as. The default file keeps the names
 * it always had, so an existing install is the same service; any other
 * file is named after itself — `runner-codex.json` is
 * `com.usetuff.runner.runner-codex` and `tuff-runner-runner-codex.service`
 * — so several agents on one machine are several services. A file called
 * `runner.json` somewhere else, or one whose name keeps nothing, takes
 * eight characters of its full path's hash too: two folders that each hold
 * a `runner.json` are two services, not one the second install refuses.
 */
export function serviceFor({ home, file }) {
  const abs = resolve(file)
  if (abs === configPath(home)) {
    return { file: abs, name: null, label: LABEL, unit: UNIT, plist: plistPath(home), unitFile: unitPath(home), log: logPath(home) }
  }
  let name = basename(abs)
    .replace(/\.json$/i, '')
    .replace(/[^A-Za-z0-9_.-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/\.{2,}/g, '.')
    .slice(0, MAX_NAME)
    .replace(/^[-.]+|[-.]+$/g, '')
  if (!name || name.toLowerCase() === 'runner') name = `${name || 'config'}-${hash(abs)}`
  const label = `${LABEL}.${name}`
  const unit = `tuff-runner-${name}.service`
  return { file: abs, name, label, unit, plist: plistPath(home, label), unitFile: unitPath(home, unit), log: logPath(home, name) }
}

/**
 * The settings file an installed service runs, read from its `--config`;
 * null when there is no such file or it names none.
 */
export function configOf(path) {
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    return null
  }
  if (path.endsWith('.plist')) {
    const m = text.match(/<string>--config<\/string>\s*<string>([^<]*)<\/string>/)
    return m ? unxml(m[1]) : null
  }
  const line = text.match(/^ExecStart=(.*)$/m)
  if (!line) return null
  const args = [...line[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\(.)|%%/g, (all, c) => (all === '%%' ? '%' : c)))
  const i = args.indexOf('--config')
  return i >= 0 && i + 1 < args.length ? args[i + 1] : null
}

const unxml = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')

/* The same settings file: the same path once resolved, or, both there,
   the same file once links are followed — a home reached through a link
   is not another file. */
function same(a, b) {
  if (resolve(a) === resolve(b)) return true
  try {
    return realpathSync(a) === realpathSync(b)
  } catch {
    return false
  }
}

/* A path as a shell takes it back, for a command the person copies. */
const shq = (s) => (/^[A-Za-z0-9_./~@%+=:,-]+$/.test(s) ? s : `'${s.replace(/'/g, "'\\''")}'`)

/**
 * Why this file may not have this service: the service's file is there and
 * runs another settings file. Said with which file it is and what to do,
 * and nothing has been touched when it is.
 */
function taken(svc, path, verb) {
  const other = configOf(path)
  if (!other || same(other, svc.file)) return null
  const lines = [`${svc.label} is already installed for another settings file, ${other}. Nothing was changed.`]
  if (svc.name === null) {
    lines.push(`Move that one to a service of its own first, with: tuff-runner install --config ${shq(other)}. Then run this again.`)
  } else if (verb === 'install') {
    lines.push(
      `To run both, give ${svc.file} another name. To replace that one, remove it first: tuff-runner uninstall --config ${shq(other)}`,
    )
  } else {
    lines.push(`To remove that one, run: tuff-runner uninstall --config ${shq(other)}`)
  }
  return lines
}

/** Exit code that means "fix the settings": the service is not restarted for it. */
export const EX_CONFIG = 78

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const quoteUnit = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/%/g, '%%')}"`

/**
 * What the service runs. Started through `npx`, this file sits in npx's
 * cache, which is cleared now and then, so the service asks npx for this
 * same version again; installed any other way, it runs this file.
 */
export function command({
  node = process.execPath,
  script = fileURLToPath(new URL('../bin/runner.js', import.meta.url)),
  version,
  config,
}) {
  const npx = join(dirname(node), 'npx')
  const fromNpx = script.includes(`${sep}_npx${sep}`) && existsSync(npx)
  const args = fromNpx ? [npx, '-y', `@usetuff/runner@${version}`] : [node, script]
  return [...args, '--config', config]
}

/* A service starts with almost nothing on its PATH; node's own folder is
   what `npx`'s first line needs, and the rest is where the CLIs usually
   are. The runner still asks the login shell for anything not found. */
const servicePath = (node, home) =>
  [dirname(node), join(home, '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':')

export function plist({ args, home, node, label = LABEL, log = logPath(home) }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${xml(label)}</string>
  <key>ProgramArguments</key>
  <array>
${args.map((a) => `    <string>${xml(a)}</string>`).join('\n')}
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>${xml(servicePath(node, home))}</string>
  </dict>
  <key>WorkingDirectory</key>
  <string>${xml(home)}</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <dict>
    <key>SuccessfulExit</key>
    <false/>
  </dict>
  <key>ThrottleInterval</key>
  <integer>60</integer>
  <key>StandardOutPath</key>
  <string>${xml(log)}</string>
  <key>StandardErrorPath</key>
  <string>${xml(log)}</string>
</dict>
</plist>
`
}

export function unit({ args, home, node, name = null }) {
  return `[Unit]
Description=Tuff runner${name ? ` (${name})` : ''} — takes your Tuff agent's work and runs it here
After=network-online.target

[Service]
ExecStart=${args.map(quoteUnit).join(' ')}
WorkingDirectory=${home}
Environment=${quoteUnit(`PATH=${servicePath(node, home)}`)}
Restart=on-failure
RestartSec=10
RestartPreventExitStatus=${EX_CONFIG}

[Install]
WantedBy=default.target
`
}

/**
 * A file only this user can read, holding the token from its first byte:
 * written as a new file beside it — created, never opened if it is there,
 * mode 600 — and renamed over the old one. Writing the old file in place
 * would leave the token readable for as long as its old mode lasted, and
 * would write through a link at that path to wherever it points; a rename
 * replaces the link itself.
 */
export function writePrivate(file, text) {
  const temp = join(dirname(file), `.${basename(file)}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`)
  try {
    writeFileSync(temp, text, { mode: 0o600, flag: 'wx' })
    renameSync(temp, file)
  } catch (e) {
    rmSync(temp, { force: true })
    throw e
  }
}

/* Stop a service and take its file away. Quiet: one that is not loaded
   is not an error. */
function remove({ platform, label, unit, path, uid, exec }) {
  if (platform === 'darwin') {
    try {
      exec('launchctl', ['bootout', `gui/${uid}/${label}`], { quiet: true })
    } catch {}
  } else {
    try {
      exec('systemctl', ['--user', 'disable', '--now', unit], { quiet: true })
    } catch {}
  }
  if (existsSync(path)) {
    rmSync(path)
    return true
  }
  return false
}

/* Up to 0.8.0 every settings file was installed as the default's service:
   the default service, when it runs this other file, is this file's own. */
function earlier(svc, home, platform) {
  if (svc.name === null) return null
  const path = platform === 'darwin' ? plistPath(home) : unitPath(home)
  const other = configOf(path)
  /* The default file's own service is never moved, even for a link to it. */
  return other && resolve(other) !== configPath(home) && same(other, svc.file) ? { label: LABEL, unit: UNIT, path } : null
}

/**
 * Write the settings given on the command line into the settings file
 * (over what it had), then the service, then load it. Each settings file
 * is its own service (`serviceFor`), and one installed for another file is
 * refused before anything is written. `exec` runs launchctl or systemctl
 * and is passed in, so a test never touches the machine's own services.
 */
export function install({
  settings,
  home,
  platform = process.platform,
  version,
  node = process.execPath,
  script,
  uid = process.getuid?.(),
  exec = run,
  log,
}) {
  if (platform !== 'darwin' && platform !== 'linux') {
    log('Running as a service is for macOS and Linux for now. On Windows, start it in a terminal: npx -y @usetuff/runner')
    return 1
  }
  const svc = serviceFor({ home, file: settings.file })
  const refused = taken(svc, platform === 'darwin' ? svc.plist : svc.unitFile, 'install')
  if (refused) {
    for (const l of refused) log(l)
    return 1
  }
  const file = svc.file
  const kept = readFile(file)
  const next = { ...kept, server: settings.server, token: settings.token, cli: settings.cli, dir: settings.dir, max: settings.max }
  /* Every CLI's path given, from the list the settings check: a list of
     its own here dropped Grok's and Cursor's. */
  for (const k of PATH_KEYS) if (settings[k]) next[k] = settings[k]
  /* `--preset careful` over a file that says another preset: careful is
     what the run here used, and the service, started with the file alone,
     would have gone back to trusted. Only careful is ever written — trusted
     is the file's alone, and a preset that came out trusted came from the
     file, so it is there already. A file with no preset is careful
     already, and is left as it was written. */
  if (settings.preset === 'careful' && kept.preset !== undefined && kept.preset !== 'careful') {
    next.preset = 'careful'
    log(`The settings file said "preset": ${JSON.stringify(kept.preset)}. It says careful now, as asked.`)
    /* Careful narrows what the agent may do, not what leaves the machine. */
    if (kept.send_output === true) log(`send_output stays on; take it out of ${file} to stop sending tool output.`)
  }
  /* Install is the moment somebody should hear it: from here the service
     runs it at every sign-in, with nobody watching a terminal. */
  if (settings.preset === 'trusted') log(`The settings file says "preset": "trusted": the service will run with no questions.`)
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  writePrivate(file, `${JSON.stringify(next, null, 2)}\n`)

  const args = command({ node, script, version, config: file })
  const old = earlier(svc, home, platform)
  if (old && remove({ platform, ...old, uid, exec })) log(`Removed ${old.path}, which ran these settings before as ${old.label}.`)
  if (platform === 'darwin') {
    const p = svc.plist
    mkdirSync(dirname(p), { recursive: true })
    mkdirSync(dirname(svc.log), { recursive: true })
    writeFileSync(p, plist({ args, home, node, label: svc.label, log: svc.log }))
    log(`Wrote ${p}`)
    try {
      exec('launchctl', ['bootout', `gui/${uid}/${svc.label}`], { quiet: true })
    } catch {}
    exec('launchctl', ['bootstrap', `gui/${uid}`, p])
    log(`It starts now and at every sign-in. Its log: ${svc.log}`)
  } else {
    const p = svc.unitFile
    mkdirSync(dirname(p), { recursive: true })
    writeFileSync(p, unit({ args, home, node, name: svc.name }))
    log(`Wrote ${p}`)
    exec('systemctl', ['--user', 'daemon-reload'])
    exec('systemctl', ['--user', 'enable', '--now', svc.unit])
    log(`It starts now and at every sign-in. Its log: journalctl --user -u ${svc.unit}`)
  }
  log(`Settings are in ${file}.`)
  return 0
}

/**
 * Stop the service of one settings file and take it away — the default
 * file's when none is given — and no other. Only the file's path is
 * needed: nothing in it is read, so a file with no token still finds its
 * service. A service of that name installed for another file is refused,
 * as install refuses it; the default service is the default's to remove
 * whatever it runs, as it always was.
 */
export function uninstall({ home, file = configPath(home), platform = process.platform, uid = process.getuid?.(), exec = run, log }) {
  if (platform !== 'darwin' && platform !== 'linux') {
    log('There is no service to remove on this system.')
    return 1
  }
  const svc = serviceFor({ home, file })
  const path = platform === 'darwin' ? svc.plist : svc.unitFile
  const refused = svc.name !== null && taken(svc, path, 'uninstall')
  if (refused) {
    for (const l of refused) log(l)
    return 1
  }
  const gone = []
  if (remove({ platform, label: svc.label, unit: svc.unit, path, uid, exec })) gone.push(path)
  const old = earlier(svc, home, platform)
  if (old && remove({ platform, ...old, uid, exec })) gone.push(old.path)
  if (platform === 'linux') {
    try {
      exec('systemctl', ['--user', 'daemon-reload'], { quiet: true })
    } catch {}
  }
  for (const p of gone) log(`Removed ${p}`)
  if (!gone.length) log(`No service was installed for ${svc.file}.`)
  return 0
}

function run(cmd, args, { quiet = false } = {}) {
  execFileSync(cmd, args, { stdio: quiet ? 'ignore' : 'inherit' })
}
