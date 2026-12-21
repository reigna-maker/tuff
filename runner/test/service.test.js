/* Every test here writes into a temp HOME and hands install a fake `exec`:
   launchctl and systemctl are never run. */
import assert from 'node:assert/strict'
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { main, TOKEN_HINT } from '../src/main.js'
import { command, configOf, LABEL, plist, plistPath, serviceFor, UNIT, unit, unitPath } from '../src/service.js'
import { configPath } from '../src/settings.js'
import { tmp } from './helpers.js'

function setup(platform) {
  const home = tmp()
  const dir = tmp()
  const out = []
  const ran = []
  const exec = (cmd, args) => ran.push([cmd, ...args])
  const deps = { service: { platform, exec, uid: 501, node: '/usr/local/bin/node', script: '/opt/tuff/bin/runner.js' } }
  const go = (args) => main(args, { env: { HOME: home }, log: (l) => out.push(l), cwd: dir, deps })
  return { home, dir, out, ran, go, deps }
}

test('install on macOS writes a launchd agent and a settings file only this user can read', async () => {
  const { home, dir, ran, go } = setup('darwin')
  assert.equal(await go(['install', '--token', 'tuff_secret', '--cli', 'codex', '--max', '2']), 0)
  const p = plistPath(home)
  assert.equal(p, join(home, 'Library', 'LaunchAgents', 'com.usetuff.runner.plist'))
  const plist = readFileSync(p, 'utf8')
  assert.match(plist, new RegExp(`<string>${LABEL}</string>`))
  assert.match(
    plist,
    /<string>\/usr\/local\/bin\/node<\/string>\s*<string>\/opt\/tuff\/bin\/runner\.js<\/string>\s*<string>--config<\/string>/,
  )
  assert.match(plist, /<key>RunAtLoad<\/key>\s*<true\/>/)
  assert.ok(!plist.includes('tuff_secret'), 'the token is not in the plist')

  const settings = JSON.parse(readFileSync(configPath(home), 'utf8'))
  assert.deepEqual(settings, { server: 'https://usetuff.com', token: 'tuff_secret', cli: 'codex', dir, max: 2 })
  assert.equal(statSync(configPath(home)).mode & 0o777, 0o600)
  assert.deepEqual(ran, [
    ['launchctl', 'bootout', `gui/501/${LABEL}`],
    ['launchctl', 'bootstrap', 'gui/501', p],
  ])
})

test('install keeps what the settings file already says, trusted included, and never writes it from a flag', async () => {
  const { home, go } = setup('darwin')
  await go(['install', '--token', 'a'])
  const { writeFileSync } = await import('node:fs')
  writeFileSync(configPath(home), JSON.stringify({ token: 'a', preset: 'trusted', send_output: true }))
  await go(['install', '--token', 'b'])
  const s = JSON.parse(readFileSync(configPath(home), 'utf8'))
  assert.equal(s.preset, 'trusted')
  assert.equal(s.send_output, true)
  assert.equal(s.token, 'b')
})

test('install with --preset careful over a trusted file writes careful, and says so', async () => {
  const { home, out, go } = setup('darwin')
  mkdirSync(join(home, '.config', 'tuff'), { recursive: true })
  writeFileSync(configPath(home), JSON.stringify({ token: 'a', preset: 'trusted', send_output: true }))
  assert.equal(await go(['install', '--preset', 'careful']), 0)
  const s = JSON.parse(readFileSync(configPath(home), 'utf8'))
  assert.equal(s.preset, 'careful')
  assert.equal(s.send_output, true, 'the rest of the file is kept')
  assert.ok(
    out.some((l) => /"preset": "trusted"/.test(l) && /careful now/.test(l)),
    out.join('\n'),
  )
  /* Careful does not stop what is sent: said, with the file to change. */
  assert.ok(
    out.some((l) => l.startsWith('send_output stays on') && l.includes(configPath(home))),
    out.join('\n'),
  )
  assert.ok(!out.some((l) => /run with no questions/.test(l)))
})

test('install with --preset careful over a preset it cannot read rewrites it, and says so', async () => {
  const { home, out, go } = setup('darwin')
  mkdirSync(join(home, '.config', 'tuff'), { recursive: true })
  writeFileSync(configPath(home), JSON.stringify({ token: 'a', preset: 'Trusted' }))
  assert.equal(await go(['install', '--preset', 'careful']), 0)
  assert.equal(JSON.parse(readFileSync(configPath(home), 'utf8')).preset, 'careful')
  assert.ok(
    out.some((l) => /"preset": "Trusted"/.test(l) && /careful now/.test(l)),
    out.join('\n'),
  )
  assert.ok(!out.some((l) => /send_output/.test(l)), 'nothing is sent, so nothing is said of it')
})

test('install with no preset flag over a trusted file keeps trusted; --preset trusted is refused and changes nothing', async () => {
  const { home, out, go } = setup('darwin')
  mkdirSync(join(home, '.config', 'tuff'), { recursive: true })
  writeFileSync(configPath(home), JSON.stringify({ token: 'a', preset: 'trusted' }))
  assert.equal(await go(['install']), 0)
  assert.equal(JSON.parse(readFileSync(configPath(home), 'utf8')).preset, 'trusted')
  assert.ok(!out.some((l) => /says careful now/.test(l)))
  assert.ok(out.includes('The settings file says "preset": "trusted": the service will run with no questions.'), out.join('\n'))

  writeFileSync(configPath(home), JSON.stringify({ token: 'a' }))
  assert.notEqual(await go(['install', '--preset', 'trusted']), 0)
  assert.equal(JSON.parse(readFileSync(configPath(home), 'utf8')).preset, undefined)
})

test('install keeps every CLI path given, Grok Build and Cursor included', async () => {
  const { home, go } = setup('darwin')
  const paths = {
    claude_path: '/opt/cli/claude',
    codex_path: '/opt/cli/codex',
    agy_path: '/opt/cli/agy',
    grok_path: '/opt/cli/grok',
    cursor_path: '/opt/cli/cursor-agent',
  }
  const flags = Object.entries(paths).flatMap(([k, v]) => [`--${k.replace('_', '-')}`, v])
  assert.equal(await go(['install', '--token', 't', ...flags]), 0)
  const s = JSON.parse(readFileSync(configPath(home), 'utf8'))
  for (const [k, v] of Object.entries(paths)) assert.equal(s[k], v, k)
})

test('install writes the settings as a new 600 file renamed into place, and replaces a link there rather than writing through it', async () => {
  const { home, out, go } = setup('darwin')
  const elsewhere = join(tmp(), 'victim.json')
  writeFileSync(elsewhere, '{"keep": true}\n', { mode: 0o644 })
  mkdirSync(join(home, '.config', 'tuff'), { recursive: true })
  symlinkSync(elsewhere, configPath(home))
  assert.equal(await go(['install']), 78, 'no token yet')
  out.length = 0
  const env = { HOME: home, TUFF_TOKEN: 'tuff_from_env' }
  assert.equal(await main(['install'], { env, log: (l) => out.push(l), cwd: home, deps: setup('darwin').deps }), 0)
  assert.ok(!lstatSync(configPath(home)).isSymbolicLink(), 'the link is replaced')
  assert.equal(readFileSync(elsewhere, 'utf8'), '{"keep": true}\n', 'and what it pointed at is untouched')
  assert.equal(statSync(configPath(home)).mode & 0o777, 0o600)
  assert.equal(JSON.parse(readFileSync(configPath(home), 'utf8')).token, 'tuff_from_env')
  assert.deepEqual(
    readdirSync(join(home, '.config', 'tuff')).filter((n) => n.endsWith('.tmp')),
    [],
    'no temporary file is left',
  )
  assert.ok(!out.some((l) => l === TOKEN_HINT), 'a token from the environment needs no hint')
})

test('a token given with --token still works, with one line saying where it is better kept', async () => {
  const { out, go } = setup('darwin')
  assert.equal(await go(['install', '--token', 'tuff_secret']), 0)
  assert.equal(out.filter((l) => l === TOKEN_HINT).length, 1)
  assert.match(TOKEN_HINT, /TUFF_TOKEN/)
  assert.match(TOKEN_HINT, /install/)
})

test('install on Linux writes a systemd user unit', async () => {
  const { home, ran, go } = setup('linux')
  assert.equal(await go(['install', '--token', 'tuff_secret']), 0)
  const p = unitPath(home)
  assert.equal(p, join(home, '.config', 'systemd', 'user', 'tuff-runner.service'))
  const unit = readFileSync(p, 'utf8')
  assert.match(unit, /^ExecStart="\/usr\/local\/bin\/node" "\/opt\/tuff\/bin\/runner\.js" "--config" ".*runner\.json"$/m)
  assert.match(unit, /^WantedBy=default\.target$/m)
  assert.match(unit, /^RestartPreventExitStatus=78$/m)
  assert.ok(!unit.includes('tuff_secret'))
  assert.deepEqual(ran, [
    ['systemctl', '--user', 'daemon-reload'],
    ['systemctl', '--user', 'enable', '--now', UNIT],
  ])
})

test('uninstall takes it away', async () => {
  const mac = setup('darwin')
  await mac.go(['install', '--token', 't'])
  assert.equal(await mac.go(['uninstall']), 0)
  assert.ok(!existsSync(plistPath(mac.home)))
  const linux = setup('linux')
  await linux.go(['install', '--token', 't'])
  assert.equal(await linux.go(['uninstall']), 0)
  assert.ok(!existsSync(unitPath(linux.home)))
})

test('Windows is said not to be supported yet', async () => {
  const { out, ran, go } = setup('win32')
  assert.equal(await go(['install', '--token', 't']), 1)
  assert.match(out.join('\n'), /macOS and Linux for now/)
  assert.deepEqual(ran, [])
})

test('started through npx, the service asks npx for the same version rather than a cache path', () => {
  const node = process.execPath
  const args = command({
    node,
    script: '/Users/x/.npm/_npx/abc/node_modules/@usetuff/runner/bin/runner.js',
    version: '0.1.0',
    config: '/c.json',
  })
  const npxBeside = existsSync(join(node, '..', 'npx'))
  if (npxBeside) assert.deepEqual(args.slice(1), ['-y', '@usetuff/runner@0.1.0', '--config', '/c.json'])
  assert.deepEqual(command({ node, script: '/opt/r/bin/runner.js', version: '0.1.0', config: '/c.json' }), [
    node,
    '/opt/r/bin/runner.js',
    '--config',
    '/c.json',
  ])
})

test('the default settings file keeps its names; any other file is a service named after itself', () => {
  const home = '/Users/anna'
  const def = serviceFor({ home, file: configPath(home) })
  assert.deepEqual(def, {
    file: configPath(home),
    name: null,
    label: 'com.usetuff.runner',
    unit: 'tuff-runner.service',
    plist: join(home, 'Library', 'LaunchAgents', 'com.usetuff.runner.plist'),
    unitFile: join(home, '.config', 'systemd', 'user', 'tuff-runner.service'),
    log: join(home, 'Library', 'Logs', 'tuff-runner.log'),
  })
  assert.equal(serviceFor({ home, file: `${home}/.config/tuff/../tuff/runner.json` }).name, null, 'the same file spelled another way')

  const codex = serviceFor({ home, file: `${home}/.config/tuff/runner-codex.json` })
  assert.equal(codex.label, 'com.usetuff.runner.runner-codex')
  assert.equal(codex.unit, 'tuff-runner-runner-codex.service')
  assert.equal(codex.plist, join(home, 'Library', 'LaunchAgents', 'com.usetuff.runner.runner-codex.plist'))
  assert.equal(codex.unitFile, join(home, '.config', 'systemd', 'user', 'tuff-runner-runner-codex.service'))
  assert.equal(codex.log, join(home, 'Library', 'Logs', 'tuff-runner-runner-codex.log'))
})

test('a name launchd and systemd cannot hold is made safe, and a runner.json elsewhere is told apart by its path', () => {
  const home = '/Users/anna'
  const name = (file) => serviceFor({ home, file }).name
  assert.equal(name('/w/my agent@work!.json'), 'my-agent-work')
  assert.equal(name('/w/--lead\\\\x.JSON'), 'lead-x')
  assert.equal(name('/w/a..b.json'), 'a.b')
  assert.equal(name('/w/codex'), 'codex', 'a file not ending in .json keeps its name')
  assert.equal(name(`/w/${'x'.repeat(300)}.json`).length, 64)
  for (const n of [name('/w/my agent@work!.json'), name('/w/--lead\\\\x.JSON')]) {
    assert.match(serviceFor({ home, file: `/w/${n}.json` }).unit, /^tuff-runner-[A-Za-z0-9_.-]+\.service$/)
  }

  const a = name('/Users/anna/code/a/runner.json')
  const b = name('/Users/anna/code/b/runner.json')
  assert.match(a, /^runner-[0-9a-f]{8}$/)
  assert.match(b, /^runner-[0-9a-f]{8}$/)
  assert.notEqual(a, b)
  assert.equal(name('/Users/anna/code/a/Runner.json').toLowerCase().startsWith('runner-'), true)
  assert.match(name('/w/日本.json'), /^config-[0-9a-f]{8}$/, 'a name that keeps nothing')
})

test('install with --config writes that file’s own service beside the default’s, and installing it again replaces only its own', async () => {
  const { home, dir, ran, out, go } = setup('darwin')
  assert.equal(await go(['install', '--token', 'a']), 0)
  const def = readFileSync(plistPath(home), 'utf8')
  const file = join(dir, 'runner-codex.json')
  ran.length = 0
  assert.equal(await go(['install', '--token', 'b', '--config', 'runner-codex.json']), 0)
  const svc = serviceFor({ home, file })
  const p = readFileSync(svc.plist, 'utf8')
  assert.match(p, /<string>com\.usetuff\.runner\.runner-codex<\/string>/)
  assert.ok(p.includes(`<string>--config</string>\n    <string>${file}</string>`))
  assert.ok(p.includes(`<string>${join(home, 'Library', 'Logs', 'tuff-runner-runner-codex.log')}</string>`))
  assert.equal(readFileSync(plistPath(home), 'utf8'), def, 'the default service is untouched')
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).token, 'b')
  assert.equal(JSON.parse(readFileSync(configPath(home), 'utf8')).token, 'a')
  assert.deepEqual(ran, [
    ['launchctl', 'bootout', 'gui/501/com.usetuff.runner.runner-codex'],
    ['launchctl', 'bootstrap', 'gui/501', svc.plist],
  ])
  assert.ok(out.includes(`It starts now and at every sign-in. Its log: ${svc.log}`), out.join('\n'))

  ran.length = 0
  assert.equal(await go(['install', '--token', 'c', '--config', file]), 0)
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).token, 'c')
  assert.deepEqual(ran, [
    ['launchctl', 'bootout', 'gui/501/com.usetuff.runner.runner-codex'],
    ['launchctl', 'bootstrap', 'gui/501', svc.plist],
  ])
  assert.equal(readFileSync(plistPath(home), 'utf8'), def)
})

test('on Linux each settings file is its own unit, its log under its own name', async () => {
  const { home, dir, ran, out, go } = setup('linux')
  assert.equal(await go(['install', '--token', 'a']), 0)
  ran.length = 0
  assert.equal(await go(['install', '--token', 'b', '--config', 'runner-codex.json']), 0)
  const p = join(home, '.config', 'systemd', 'user', 'tuff-runner-runner-codex.service')
  const u = readFileSync(p, 'utf8')
  assert.ok(u.includes(`"--config" "${join(dir, 'runner-codex.json')}"`))
  assert.match(u, /^Description=Tuff runner \(runner-codex\) — /m)
  assert.ok(existsSync(unitPath(home)))
  assert.deepEqual(ran, [
    ['systemctl', '--user', 'daemon-reload'],
    ['systemctl', '--user', 'enable', '--now', 'tuff-runner-runner-codex.service'],
  ])
  assert.ok(out.includes('It starts now and at every sign-in. Its log: journalctl --user -u tuff-runner-runner-codex.service'))
})

for (const platform of ['darwin', 'linux']) {
  test(`a service already installed for another file of the same name is refused, and nothing is written (${platform})`, async () => {
    const { home, ran, out, go } = setup(platform)
    const a = join(tmp(), 'runner-codex.json')
    const b = join(tmp(), 'with space', 'runner-codex.json')
    assert.equal(await go(['install', '--token', 'a', '--config', a]), 0)
    const svc = serviceFor({ home, file: a })
    const path = platform === 'darwin' ? svc.plist : svc.unitFile
    const before = readFileSync(path, 'utf8')
    ran.length = 0
    out.length = 0
    assert.equal(await go(['install', '--token', 'b', '--config', b]), 1)
    assert.ok(!existsSync(b), 'the settings file is not written')
    assert.ok(!existsSync(dirname(b)), 'nor its folder')
    assert.equal(readFileSync(path, 'utf8'), before)
    assert.deepEqual(ran, [])
    out.splice(out.indexOf(TOKEN_HINT), 1)
    assert.equal(out[0], `${svc.label} is already installed for another settings file, ${a}. Nothing was changed.`)
    assert.equal(out[1], `To run both, give ${b} another name. To replace that one, remove it first: tuff-runner uninstall --config ${a}`)

    /* Nor is it removed by the other file's uninstall. */
    out.length = 0
    assert.equal(await go(['uninstall', '--config', b]), 1)
    assert.equal(readFileSync(path, 'utf8'), before)
    assert.deepEqual(ran, [])
    assert.match(out[1], /^To remove that one, run: tuff-runner uninstall --config /)
  })
}

test('uninstall --config takes away that file’s service and no other, with no token or settings to read', async () => {
  const mac = setup('darwin')
  await mac.go(['install', '--token', 'a'])
  await mac.go(['install', '--token', 'b', '--config', 'runner-codex.json'])
  const file = join(mac.dir, 'runner-codex.json')
  const svc = serviceFor({ home: mac.home, file })
  rmSync(file)
  mac.ran.length = 0
  mac.out.length = 0
  assert.equal(await mac.go(['uninstall', '--config', file]), 0)
  assert.ok(!existsSync(svc.plist))
  assert.ok(existsSync(plistPath(mac.home)), 'the default service stays')
  assert.deepEqual(mac.ran, [['launchctl', 'bootout', 'gui/501/com.usetuff.runner.runner-codex']])
  assert.deepEqual(mac.out, [`Removed ${svc.plist}`])

  mac.out.length = 0
  assert.equal(await mac.go(['uninstall', '--config', file]), 0)
  assert.deepEqual(mac.out, [`No service was installed for ${file}.`])

  mac.ran.length = 0
  assert.equal(await mac.go(['uninstall']), 0)
  assert.ok(!existsSync(plistPath(mac.home)))
  assert.deepEqual(mac.ran, [['launchctl', 'bootout', `gui/501/${LABEL}`]])

  const linux = setup('linux')
  await linux.go(['install', '--token', 'a'])
  await linux.go(['install', '--token', 'b', '--config', 'runner-codex.json'])
  linux.ran.length = 0
  assert.equal(await linux.go(['uninstall', '--config', 'runner-codex.json']), 0)
  assert.ok(!existsSync(join(linux.home, '.config', 'systemd', 'user', 'tuff-runner-runner-codex.service')))
  assert.ok(existsSync(unitPath(linux.home)))
  assert.deepEqual(linux.ran, [
    ['systemctl', '--user', 'disable', '--now', 'tuff-runner-runner-codex.service'],
    ['systemctl', '--user', 'daemon-reload'],
  ])
})

test('a file an earlier version installed under the default’s name moves to its own service, and the default asks it to first', async () => {
  const { home, dir, ran, out, go } = setup('darwin')
  const file = join(dir, 'runner-codex.json')
  writeFileSync(file, JSON.stringify({ token: 'b' }))
  /* As 0.8.0 wrote it: the default's label, running another file. */
  mkdirSync(dirname(plistPath(home)), { recursive: true })
  writeFileSync(
    plistPath(home),
    plist({ args: ['/usr/local/bin/node', '/opt/tuff/bin/runner.js', '--config', file], home, node: '/usr/local/bin/node' }),
  )
  const legacy = readFileSync(plistPath(home), 'utf8')

  assert.equal(await go(['install', '--token', 'a']), 1)
  assert.equal(readFileSync(plistPath(home), 'utf8'), legacy)
  assert.ok(!existsSync(configPath(home)), 'the default settings file is not written')
  assert.deepEqual(ran, [])
  out.splice(out.indexOf(TOKEN_HINT), 1)
  assert.equal(out[0], `${LABEL} is already installed for another settings file, ${file}. Nothing was changed.`)
  assert.equal(out[1], `Move that one to a service of its own first, with: tuff-runner install --config ${file}. Then run this again.`)

  out.length = 0
  assert.equal(await go(['install', '--config', file]), 0)
  assert.ok(!existsSync(plistPath(home)), 'the old service is gone')
  const svc = serviceFor({ home, file })
  assert.ok(existsSync(svc.plist))
  assert.deepEqual(ran, [
    ['launchctl', 'bootout', `gui/501/${LABEL}`],
    ['launchctl', 'bootout', `gui/501/${svc.label}`],
    ['launchctl', 'bootstrap', 'gui/501', svc.plist],
  ])
  assert.ok(out.includes(`Removed ${plistPath(home)}, which ran these settings before as ${LABEL}.`), out.join('\n'))

  assert.equal(await go(['install', '--token', 'a']), 0, 'the default installs now')

  /* Uninstalling the file removes such an old service too. */
  rmSync(svc.plist)
  writeFileSync(plistPath(home), legacy)
  out.length = 0
  assert.equal(await go(['uninstall', '--config', file]), 0)
  assert.ok(!existsSync(plistPath(home)))
  assert.deepEqual(out, [`Removed ${plistPath(home)}`])
})

test('the settings file a service runs is read back from its plist or unit, whatever its path holds', () => {
  const home = tmp()
  const node = '/usr/local/bin/node'
  for (const file of ['/a/b.json', `/a/with space/q"u'o&t<e>%s\\x.json`]) {
    const args = [node, '/opt/r.js', '--config', file]
    const p = join(home, 'x.plist')
    writeFileSync(p, plist({ args, home, node }))
    assert.equal(configOf(p), file)
    const u = join(home, 'x.service')
    writeFileSync(u, unit({ args, home, node }))
    assert.equal(configOf(u), file)
  }
  assert.equal(configOf(join(home, 'none.plist')), null)
})

test('a link to the default settings file is a file of its own and never moves the default service', async () => {
  const { home, dir, go } = setup('darwin')
  assert.equal(await go(['install', '--token', 'a']), 0)
  const def = readFileSync(plistPath(home), 'utf8')
  const link = join(dir, 'agent.json')
  symlinkSync(configPath(home), link)
  assert.equal(await go(['install', '--config', link]), 0)
  assert.equal(readFileSync(plistPath(home), 'utf8'), def)
  assert.ok(existsSync(serviceFor({ home, file: link }).plist))
})
