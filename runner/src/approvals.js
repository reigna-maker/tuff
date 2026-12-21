/**
 * What a run may not do until a person approved it.
 *
 * Three kinds, held shut by default under every preset: a push, a branch
 * deleted on the remote, a pull request merged. A claim says which this run
 * may do (`run.allowed`); anything in it that is not one of these is
 * dropped, so the server can open the list and never widen it.
 *
 * Three nets, each catching what the one before misses:
 *
 * - `refused(command, allowed)` — a shell command read as a shell would
 *   read it, for Claude Code's `PreToolUse` hook (`guard.js`);
 * - `claudeRules(allowed)` — Claude Code's own deny rules for the plain
 *   spellings, should hooks be off;
 * - `gitLock(env, allowed)` — git's own config, through the environment,
 *   rewriting every push to a transport that does not exist, for every CLI.
 */

import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { posix as nodePath } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The kinds, and how a refusal names each to the agent. */
export const KINDS = {
  'git.push': 'git push',
  'branch.delete': 'deleting a branch on the remote',
  'github.merge': 'merging a pull request',
}
export const HELD = Object.keys(KINDS)

/** What a claim says this run may do, kept to the runner's own list. */
export function allowedKinds(list) {
  if (!Array.isArray(list)) return []
  return HELD.filter((k) => list.includes(k))
}

/**
 * Whether the agent's switch opens all three for this run — its claim's own
 * `git_without_asking: true`, set on the agent's page by whoever connected
 * it or the workspace's owner. Never on a trial.
 */
export const unheldOf = (run) => run?.trial !== true && run?.git_without_asking === true

/** What this run may do of the three: all of them with the switch, else what a person approved. */
export const opensOf = (run) => (run?.trial === true ? [] : unheldOf(run) ? [...HELD] : allowedKinds(run?.allowed))

/* ------------------------------------------------------------ the shell */

/*
 * A shell by its name — `sh`, `bash`, `zsh`, `dash`, `csh`, `tcsh`, `rbash`,
 * `yash`, `ksh93`, `bash5`, `bash-5.2`, `fish`, `busybox` — each read as
 * `sh` is: `-c` a command line, no script its standard input.
 */
const isShell = (n) =>
  /^r?(ba|z|k|mk|pdk|lk|ok|c|tc|da|ya|a|o|y)?sh([-.]?\d[\d.]*)?$/.test(n) || /^(fish|busybox|nu|elvish|xonsh|posh|rc|es)$/.test(n)
/* PowerShell: `-Command` (`-c`, any prefix of it) a command line, `-EncodedCommand` one nobody here can read. */
const isPwsh = (n) => /^(pwsh|powershell)([-.]?\d[\d.]*)?$/.test(n)
const PWSH_TAKES =
  /^-(ex|ep|executionpolicy|wd|workingdirectory|config|configurationname|of|outputformat|if|inputformat|settingsfile|custompipename|w|windowstyle|psconsolefile)$/i
/* Words that run what follows them, with the options each takes a value for. */
const WRAPPERS = {
  command: [],
  builtin: [],
  exec: ['-a'],
  nohup: [],
  time: ['-f', '-o'],
  nice: ['-n'],
  ionice: ['-c', '-n', '-p'],
  sudo: ['-u', '-g', '-C', '-h', '-p', '-r', '-t', '-U', '-D', '-R'],
  doas: ['-u', '-C'],
  timeout: ['-s', '-k', '--signal', '--kill-after'],
  stdbuf: ['-i', '-o', '-e'],
  unbuffer: [],
  chronic: [],
  caffeinate: ['-t', '-w'],
  /* A new session, a trace: each runs the command after its options. */
  setsid: [],
  strace: ['-o', '-e', '-p', '-s', '-u', '-E', '-a', '-b', '-I', '-O', '-P', '-S', '-X'],
  ltrace: ['-o', '-e', '-p', '-s', '-u', '-n', '-a', '-A', '-D', '-F', '-l', '-x', '-E'],
  /* A package runner fetches and runs a program: `npx gh pr merge`. */
  npx: ['-p', '--package', '-c', '--call'],
  bunx: ['-p', '--package'],
}
/* Options of a wrapper whose value is a command line a shell runs: `npx -c '…'`. `flock` is read apart. */
const LINE_OPTS = { npx: ['-c', '--call'] }
/* `watch` hands what follows its options to `sh -c`, joined. */
const WATCH_TAKES = ['-n', '-d', '--interval', '-q', '--equexit']
/*
 * Programs that run their arguments as command lines, in a shell of their
 * own, in another session or as another user — `su -c '…'`, `script -c
 * '…'`, `tmux new -d '…'`, `screen -dm …`, `ssh host '…'`: each argument
 * is read as a command line, and the words from a `git` or `gh` on as a
 * command (`script -q /dev/null gh pr merge 5`).
 */
const RUNS_LINES = new Set(['su', 'runuser', 'sg', 'script', 'tmux', 'byobu', 'screen', 'dtach', 'abduco', 'ssh', 'expect'])
/* What `xargs` and `parallel` hand a command from their input, which nobody here can read. */
const INPUT = '$__input'

/*
 * Paths, normalised in one pass. Node's own `normalize`, `join` and
 * `relative` take time that grows with the square of a run of `../`
 * (`"../"×100000 + "x/.git/config"` took six seconds), and a hook that
 * runs out of time lets the command through.
 */
/*
 * A name as a disk that ignores case reads it: APFS and NTFS fold `ſ` to
 * s, `ﬁ` to fi and the Kelvin sign to k, so `.git/conﬁg` is git's config
 * there. Compatibility forms brought to their plain letters (NFKC), case
 * folded through upper case, and the invisible marks HFS+ ignored taken
 * out. Every name the guard compares goes through it.
 */
export const fold = (s) =>
  String(s)
    .normalize('NFKC')
    .replace(/[\u00ad\u034f\u180b-\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff]/g, '')
    .toUpperCase()
    .toLowerCase()

function normal(path) {
  const p = String(path)
  if (p === '') return '.'
  const abs = p.startsWith('/')
  const out = []
  for (const x of p.split('/')) {
    if (x === '' || x === '.') continue
    if (x === '..') {
      if (out.length && out[out.length - 1] !== '..') out.pop()
      else if (!abs) out.push('..')
    } else out.push(x)
  }
  let t = out.join('/')
  if (!t && !abs) t = '.'
  if (t && p.endsWith('/')) t += '/'
  return abs ? `/${t}` : t
}
const posix = {
  normalize: normal,
  join: (...xs) => normal(xs.filter((x) => x !== '').join('/') || '.'),
  isAbsolute: (p) => String(p).startsWith('/'),
  relative: (from, to) => {
    const abs = (p) => (String(p).startsWith('/') ? normal(p) : normal(`${process.cwd()}/${p}`))
    const a = abs(from).split('/').filter(Boolean)
    const b = abs(to).split('/').filter(Boolean)
    let k = 0
    while (k < a.length && k < b.length && a[k] === b[k]) k++
    return [...Array(a.length - k).fill('..'), ...b.slice(k)].join('/')
  },
}
/* A path longer than this is refused before it is read: no file anyone writes needs one. */
const LONGEST_PATH = 4096
/* `xargs`'s options that take a value; the replace string's (`-I`, `-J`, `-i`, `--replace`) are read apart. */
const XARGS_TAKES = [
  '-n',
  '-P',
  '-L',
  '-l',
  '-s',
  '-d',
  '-E',
  '-e',
  '-a',
  '-R',
  '-S',
  '--arg-file',
  '--delimiter',
  '--max-args',
  '--max-procs',
  '--max-lines',
  '--max-chars',
  '--eof',
  '--process-slot-var',
]
/* GNU `parallel`'s options that take a value, as far as the guard reads them; `-I` is read apart. */
const PARALLEL_TAKES = [
  '-j',
  '--jobs',
  '-P',
  '-S',
  '--sshlogin',
  '--sshloginfile',
  '--slf',
  '-a',
  '--arg-file',
  '-C',
  '--colsep',
  '-N',
  '-n',
  '-L',
  '-l',
  '--max-args',
  '--max-lines',
  '--delay',
  '--timeout',
  '--results',
  '--res',
  '--joblog',
  '--tagstring',
  '--tag-string',
  '-E',
  '-d',
  '--delimiter',
  '--workdir',
  '--wd',
  '--basefile',
  '--bf',
  '--return',
  '--env',
  '--memfree',
  '--load',
  '--retries',
  '--halt',
  '--block',
  '--blocksize',
  '--tmpdir',
  '--sshdelay',
  '--termseq',
  '--rpl',
]
/*
 * Programs that run nothing they are handed, which may name `git` or `gh`
 * as a word (`which gh`, `brew install git`, `pkill gh`). Any other
 * program with a word whose last part is `git`, `gh` or `git-…` is read
 * as running it from that word on, with words of its own after it
 * (`setsid gh pr merge 5`, `chrt -f 99 git push`, `docker exec c git push`).
 */
const NEVER_RUNS = new Set([
  'echo',
  'printf',
  'which',
  'whereis',
  'type',
  'hash',
  'man',
  'info',
  'apropos',
  'whatis',
  'help',
  'mkdir',
  'rmdir',
  'touch',
  'rm',
  'chmod',
  'chown',
  'basename',
  'dirname',
  'sort',
  'uniq',
  'cut',
  'tr',
  'du',
  'df',
  'ps',
  'pgrep',
  'pkill',
  'kill',
  'killall',
  'brew',
  'apt',
  'apt-get',
  'dnf',
  'yum',
  'apk',
  'port',
  'pacman',
  'pip',
  'pip3',
])
/* `pnpm dlx`, `yarn dlx`, `npm exec`: a word after the program's name makes it a package runner. */
const RUNS_PACKAGES = { pnpm: ['dlx', 'exec'], yarn: ['dlx', 'exec'], npm: ['exec', 'x'] }
const KEYWORDS = new Set([
  'if',
  'then',
  'else',
  'elif',
  'fi',
  'do',
  'done',
  'while',
  'until',
  'for',
  'in',
  '!',
  '{',
  '}',
  'case',
  'esac',
  'select',
  'function',
  'coproc',
])

/* `$'…'` from just past its opening quote: what it says, and where its closing quote is. */
function ansiC(text, from) {
  const SIMPLE = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', e: '\x1b', E: '\x1b', f: '\f', v: '\v' }
  let j = from
  let s = ''
  while (j < text.length && text[j] !== "'") {
    if (text[j] !== '\\') {
      s += text[j++]
      continue
    }
    const c = text[j + 1] ?? ''
    let m
    if (c in SIMPLE) {
      s += SIMPLE[c]
      j += 2
    } else if ((m = /^x([0-9a-fA-F]{1,2})/.exec(text.slice(j + 1)))) {
      s += String.fromCharCode(Number.parseInt(m[1], 16))
      j += 1 + m[0].length
    } else if ((m = /^u([0-9a-fA-F]{1,4})/.exec(text.slice(j + 1)))) {
      s += String.fromCharCode(Number.parseInt(m[1], 16))
      j += 1 + m[0].length
    } else if ((m = /^U([0-9a-fA-F]{1,8})/.exec(text.slice(j + 1)))) {
      s += String.fromCodePoint(Math.min(Number.parseInt(m[1], 16), 0x10ffff))
      j += 1 + m[0].length
    } else if ((m = /^[0-7]{1,3}/.exec(text.slice(j + 1)))) {
      s += String.fromCharCode(Number.parseInt(m[0], 8) & 0xff)
      j += 1 + m[0].length
    } else if ((m = /^c(.)/.exec(text.slice(j + 1)))) {
      s += String.fromCharCode(m[1].charCodeAt(0) & 0x1f)
      j += 3
    } else {
      s += c
      j += 2
    }
  }
  if (j >= text.length) return null
  return { s, end: j }
}

/*
 * A `$` the shell takes as a letter — inside single quotes, `$'…'`, after a
 * backslash, in a quoted here-document — is kept as this character in a
 * word, so a word with a `$` in it is one worked out as it runs and no other
 * (`gh api graphql -f query='query($n: Int!)…'` is text). Put back wherever
 * a word is read again as a command line (`asLine`).
 */
const DOLLAR = ''
const letters = (s) => String(s).replaceAll('$', DOLLAR)
const dollars = (s) => String(s).replaceAll(DOLLAR, '$')

/* Where a backtick substitution whose body starts at `from` closes: `` \` `` inside is a backtick of its own, not its end. */
function backtickEnd(text, from) {
  for (let j = from; j < text.length; j++) {
    if (text[j] === '\\') j++
    else if (text[j] === '`') return j
  }
  return -1
}
/* A backtick's body as the shell runs it: `\\`, `` \` `` and `\$` lose their backslash (and `\"` inside double quotes). */
const unBacktick = (s, dq = false) => s.replace(dq ? /\\([\\`$"])/g : /\\([\\`$])/g, '$1')

/* Where a double-quoted string whose text starts at `from` closes, its `$( )` and backticks read through; -1 when it does not. */
function quoteEnd(text, from, depth) {
  for (let j = from; j < text.length; j++) {
    const c = text[j]
    if (c === '\\') j++
    else if (c === '"') return j
    else if (c === '$' && text[j + 1] === '(') {
      const e = closeParen(text, j + 2, depth + 1)
      if (e < 0) return -1
      j = e
    } else if (c === '`') {
      const e = backtickEnd(text, j + 1)
      if (e < 0) return -1
      j = e
    }
  }
  return -1
}

/*
 * Where a `$(` … `)` whose body starts at `from` closes, read as the shell
 * reads it: quotes, `$'…'`, backslashes, comments, backticks, here-documents
 * and a `case` pattern's own `)` close nothing. -1 when it does not close —
 * and the line is then one the guard cannot read.
 */
function closeParen(text, from, depth = 0) {
  if (depth > 32) return -1
  let level = 1
  let cases = 0
  let pending = []
  const boundary = (k) => k < 0 || /[\s;&|()]/.test(text[k])
  let j = from
  while (j < text.length) {
    const ch = text[j]
    if (ch === '\\') {
      j += 2
      continue
    }
    if (ch === "'") {
      const e = text.indexOf("'", j + 1)
      if (e < 0) return -1
      j = e + 1
      continue
    }
    if (ch === '$' && text[j + 1] === "'") {
      const got = ansiC(text, j + 2)
      if (!got) return -1
      j = got.end + 1
      continue
    }
    if (ch === '"') {
      const e = quoteEnd(text, j + 1, depth)
      if (e < 0) return -1
      j = e + 1
      continue
    }
    if (ch === '`') {
      const e = backtickEnd(text, j + 1)
      if (e < 0) return -1
      j = e + 1
      continue
    }
    if (ch === '#' && boundary(j - 1)) {
      const e = text.indexOf('\n', j)
      if (e < 0) return -1
      j = e
      continue
    }
    /* `<<EOF`, `<<-'EOF'`: its body, from the next line to the delimiter, is text. */
    if (ch === '<' && text[j + 1] === '<' && text[j + 2] !== '<') {
      j += 2
      const strip = text[j] === '-'
      if (strip) j++
      while (text[j] === ' ' || text[j] === '\t') j++
      let delim = ''
      while (j < text.length && !/[\s;&|()<>]/.test(text[j])) {
        const c = text[j]
        if (c === "'" || c === '"') {
          const e = text.indexOf(c, j + 1)
          if (e < 0) return -1
          delim += text.slice(j + 1, e)
          j = e + 1
        } else if (c === '\\') {
          delim += text[j + 1] ?? ''
          j += 2
        } else {
          delim += c
          j++
        }
      }
      if (delim) pending.push({ delim, strip })
      continue
    }
    if (ch === '\n' && pending.length) {
      j++
      for (const h of pending) {
        for (;;) {
          if (j >= text.length) return -1
          let e = text.indexOf('\n', j)
          if (e < 0) e = text.length
          const line = h.strip ? text.slice(j, e).replace(/^\t+/, '') : text.slice(j, e)
          j = e + 1
          if (line === h.delim) break
        }
      }
      pending = []
      continue
    }
    if (text.startsWith('case', j) && boundary(j - 1) && /\s/.test(text[j + 4] ?? '')) {
      cases++
      j += 4
      continue
    }
    if (text.startsWith('esac', j) && boundary(j - 1) && (j + 4 >= text.length || boundary(j + 4))) {
      if (cases > 0) cases--
      j += 4
      continue
    }
    if (ch === '(') level++
    else if (ch === ')') {
      /* Inside `case … esac` a pattern's own `)` closes nothing: `$(case x in x) gh pr merge 5;; esac)`. */
      if (!(cases > 0 && level === 1)) {
        level--
        if (level === 0) return j
      }
    }
    j++
  }
  return -1
}

/* `$(cat <<'EOF' … EOF)`: a quoted here-document handed back as it is — the body `gh pr create --body` is given, read as text. */
const QUOTED_CAT = /^\s*cat\s+<<-?\s*(['"])([^'"\n]+)\1[ \t]*\n([\s\S]*?)\n\t*\2[ \t]*\n?\s*$/

/**
 * A command line as a shell would split it: simple commands, each a list of
 * words with quotes taken off. What `$( )`, backticks and `<( )` hold is
 * read as commands of its own. Answers `null` when it cannot be read — an
 * unclosed quote or bracket — and the caller refuses the line as
 * `command.unread`, its words read for the kinds they name besides.
 */
export function commands(text, depth = 0) {
  if (typeof text !== 'string' || depth > 8) return null
  const out = []
  let words = []
  let word = ''
  let inWord = false
  /* Here-documents waiting for the end of their line: `<<EOF`, `<<-EOF`, `<< 'EOF'`. */
  let pending = []
  let wantDelim = null
  /* Whether the word being read had a quote in it: a quoted delimiter keeps its here-document's `$( )` as text. */
  let quoted = false
  let broken = false
  const endWord = () => {
    if (inWord) {
      if (wantDelim) {
        pending.push({ delim: word, strip: wantDelim === '-', expand: !quoted })
        wantDelim = null
      } else {
        const m = /^\d*<<(-?)(?!<)(.+)$/.exec(word)
        if (m) pending.push({ delim: m[2], strip: m[1] === '-', expand: !quoted })
        else {
          const n = /^\d*<<(-?)$/.exec(word)
          if (n) wantDelim = n[1] || '+'
        }
      }
      words.push(word)
    }
    word = ''
    inWord = false
    quoted = false
  }
  /* An unquoted here-document runs its `$( )` and backticks as the shell reads it. */
  const subs = (body) => {
    for (let k = 0; k < body.length; k++) {
      if (body[k] === '\\') k++
      else if (body[k] === '$' && body[k + 1] === '(') {
        const e = closeParen(body, k + 2, depth)
        if (e < 0 || !nested(body.slice(k + 2, e))) return false
        k = e
      } else if (body[k] === '`') {
        const e = backtickEnd(body, k + 1)
        if (e < 0 || !nested(unBacktick(body.slice(k + 1, e)))) return false
        k = e
      }
    }
    return true
  }

  /*
   * At the end of a line, each here-document's body, up to its delimiter:
   * given to the command as a here-string (`<<<body`), which a shell reads
   * as its script and every other command takes as data.
   */
  const bodies = (from) => {
    let j = from
    for (const h of pending) {
      const lines = []
      while (j < text.length) {
        let e = text.indexOf('\n', j)
        if (e < 0) e = text.length
        const line = h.strip ? text.slice(j, e).replace(/^\t+/, '') : text.slice(j, e)
        j = e + 1
        if (line === h.delim) break
        lines.push(line)
      }
      const body = lines.join('\n')
      if (h.expand && !subs(body)) broken = true
      words.push(`<<<${h.expand ? body : letters(body)}`)
    }
    pending = []
    return j
  }
  const endCommand = () => {
    endWord()
    if (words.length) out.push(words)
    words = []
  }
  /* What a `$(`…`)` holds, from just past its opening, to the matching `)`. */
  const inner = (from) => closeParen(text, from, depth)
  /* What a substitution gives a word: the text of a quoted here-document handed to `cat`, or a value worked out as it runs. */
  const given = (body) => {
    const m = QUOTED_CAT.exec(body)
    /* A line in it that ends the here-document sooner leaves what follows to run as commands: worked out, then. */
    if (!m || m[3].split('\n').some((l) => l.replace(/^\t+/, '') === m[2])) return '$()'
    return letters(m[3])
  }
  const nested = (body) => {
    const got = commands(body, depth + 1)
    if (!got) return false
    out.push(...got)
    return true
  }
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\') {
      if (text[i + 1] === '\n') {
        i += 2
        continue
      }
      word += letters(text[i + 1] ?? '')
      inWord = true
      quoted = true
      i += 2
      continue
    }
    if (ch === "'") {
      const end = text.indexOf("'", i + 1)
      if (end < 0) return null
      word += letters(text.slice(i + 1, end))
      inWord = true
      quoted = true
      i = end + 1
      continue
    }
    if (ch === '$' && text[i + 1] === "'") {
      /* $'…' — ANSI-C quoting, decoded as the shell decodes it: `$'\x67h'` is `gh`, `$'ok\n/lgtm'` two lines. */
      const got = ansiC(text, i + 2)
      if (!got) return null
      word += letters(got.s)
      inWord = true
      quoted = true
      i = got.end + 1
      continue
    }
    if (ch === '"') {
      let j = i + 1
      let s = ''
      for (;;) {
        if (j >= text.length) return null
        const c = text[j]
        if (c === '"') break
        if (c === '\\') {
          /* Inside double quotes a backslash quotes only `$`, a backtick, `"`, `\` and a newline; before anything else it is a letter. */
          const n = text[j + 1] ?? ''
          s += n === '\n' ? '' : '$`"\\'.includes(n) ? letters(n) : `\\${n}`
          j += 2
          continue
        }
        if (c === '$' && text[j + 1] === '(') {
          const end = inner(j + 2)
          if (end < 0) return null
          if (!nested(text.slice(j + 2, end))) return null
          s += given(text.slice(j + 2, end))
          j = end + 1
          continue
        }
        if (c === '`') {
          const end = backtickEnd(text, j + 1)
          if (end < 0) return null
          if (!nested(unBacktick(text.slice(j + 1, end), true))) return null
          s += '$()'
          j = end + 1
          continue
        }
        s += c
        j++
      }
      word += s
      inWord = true
      quoted = true
      i = j + 1
      continue
    }
    if ((ch === '$' || ch === '<' || ch === '>') && text[i + 1] === '(') {
      const end = inner(i + 2)
      if (end < 0) return null
      if (!nested(text.slice(i + 2, end))) return null
      /* Unquoted, what it gives is split into words as it runs: worked out, whatever it holds. */
      word += '$()'
      inWord = true
      i = end + 1
      continue
    }
    if (ch === '`') {
      const end = backtickEnd(text, i + 1)
      if (end < 0) return null
      if (!nested(unBacktick(text.slice(i + 1, end)))) return null
      word += '$()'
      inWord = true
      i = end + 1
      continue
    }
    /* `list=("$@")`: an array's words, not a subshell — read for the commands in them, its words given to `echo`. */
    if (ch === '(' && inWord && /^[A-Za-z_][A-Za-z0-9_]*(\[[^\]]*\])?\+?=$/.test(word)) {
      const end = inner(i + 1)
      if (end < 0) return null
      if (!nested(`echo ${text.slice(i + 1, end).replace(/\n/g, ' ')}`)) return null
      word += '()'
      i = end + 1
      continue
    }
    if (ch === '#' && !inWord) {
      const end = text.indexOf('\n', i)
      i = end < 0 ? text.length : end
      continue
    }
    if (ch === ';' || ch === '&' || ch === '|' || ch === '\n' || ch === '(' || ch === ')') {
      /* `2>&1`, `&>file`, `>|`: a redirection, part of the word it is in. */
      if (ch === '&' && (word.endsWith('>') || word.endsWith('<') || text[i + 1] === '>')) {
        word += ch
        inWord = true
        i++
        continue
      }
      if (ch === '|' && word.endsWith('>')) {
        word += ch
        i++
        continue
      }
      if (ch === '\n' && (pending.length || inWord)) {
        endWord()
        if (pending.length) {
          i = bodies(i + 1)
          endCommand()
          continue
        }
      }
      endCommand()
      i++
      continue
    }
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      endWord()
      i++
      continue
    }
    word += ch
    inWord = true
    i++
  }
  endCommand()
  return broken ? null : out
}

const base = (w) => fold(w.replace(/^.*\//, '').replace(/\.exe$/i, ''))
const assignment = (w) => /^[A-Za-z_][A-Za-z0-9_]*=/.test(w)
/* A redirection: `>x`, `2>&1`, `<x`, `&>x`, with or without its target. */
const redirection = (w) => /^(\d*|&)(>>?|<<?<?|>\||<>|>&|<&)/.test(w)
const NAMES_THE_LOCK = /GIT_CONFIG(?!_NOSYSTEM\b)/
/* A word the shell works out as it runs — a variable, `$( )`, a backtick: what it says is not known here. */
const notLiteral = (w) => typeof w === 'string' && (w.includes('$') || w.includes('`'))
/* Git's own programs that push without `git push`. */
const PUSHES = new Set(['push', 'send-pack', 'http-push', 'receive-pack'])
const pushesBy = (sub) => PUSHES.has(sub) || sub.startsWith('remote-')

/** Git's own options before its subcommand, and those that take the next word. */
const GIT_TAKES = new Set(['-c', '-C', '--git-dir', '--work-tree', '--namespace', '--super-prefix', '--config-env', '--list-cmds'])
const unpicksLock = (w) => /pushinsteadof|pushurl/i.test(w) || /^url\..*insteadof/i.test(w)
const keyOf = (w) => String(w).split('=')[0]

/*
 * git's config, read by an allow-list — the review of: a list of
 * keys that run a program kept missing one (`alias.*`, `credential.helper`,
 * `gpg.ssh.defaultKeyCommand`, `hook.*.command`, `lfs.customtransfer.*`,
 * `remote.*.uploadpack`…). A key set by `-c`, `--config-env`, `git clone
 * -c` or `git config` goes only when it is one of these; any other — or a
 * key the shell works out as it runs — is `git.push` and `program.run`,
 * which no approval opens: a config can run anything git starts, and take
 * the lock off. Their values are not judged: `-c user.name="$NAME"` is
 * ordinary work.
 */
const HARMLESS_KEYS = [
  /^(user|author|committer)\.(name|email)$/,
  /^color\./,
  /^advice\./,
  /^core\.(quotepath|autocrlf|safecrlf|filemode|ignorecase|precomposeunicode|whitespace|abbrev|eol|symlinks|longpaths|commentchar|commentstring|untrackedcache|preloadindex|checkstat|trustctime|splitindex|compression|bigfilethreshold)$/,
  /^init\.defaultbranch$/,
  /^(log|status|column|i18n|blame|branch|format|pretty|grep)\.[^.]+$/,
  /^(commit|tag)\.(verbose|cleanup|status|sort)$/,
  /^diff\.(renames|renamelimit|algorithm|colormoved|colormovedws|noprefix|mnemonicprefix|context|interhunkcontext|indentheuristic|statgraphwidth|suppressblankempty|wserrorhighlight|relative|ignoresubmodules|submodule|dirstat|statnamewidth)$/,
  /^merge\.(conflictstyle|ff|renames|renamelimit|log|stat|autostash|verbosity)$/,
  /^(pull|rebase)\.(rebase|ff|autostash|autosquash|updaterefs|abbreviatecommands|missingcommitscheck|stat|twohead|octopus)$/,
  /^fetch\.(prune|prunetags|parallel|writecommitgraph|showforcedupdates|output)$/,
  /^push\.(default|autosetupremote|followtags)$/,
  /^protocol\.version$/,
  /^gc\.auto(detach|packlimit)?$/,
  /^remote\.[^.]+\.(url|fetch)$/,
  /^user\.signingkey$/,
  /^gpg\.format$/,
  /^http\.(sslverify|postbuffer|version|lowspeedlimit|lowspeedtime|maxrequests|minsessions|followredirects|sslbackend)$/,
  /^(submodule\.recurse|fetch\.recursesubmodules|rerere\.(enabled|autoupdate)|maintenance\.(auto|strategy))$/,
  /^pack\.(threads|windowmemory|window|depth|deltacachesize|compression)$/,
  /^core\.(sparsecheckout|sparsecheckoutcone|packedgitlimit|packedgitwindowsize|deltabasecachelimit|fscache|multipackindex|commitgraph)$/,
  /^(feature\.(manyfiles|experimental)|index\.(threads|version|skiphash|sparse)|checkout\.(workers|thresholdforparallelism|defaultremote))$/,
  /^(transfer|fetch|receive)\.fsckobjects$/,
]
/* Keys that are harmless set off, on or to a number — the value is what runs a program, when it is anything else (`core.fsmonitor=<hook>`, `credential.helper=<program>`). */
const HARMLESS_SWITCHES = /^(core\.fsmonitor|commit\.gpgsign|tag\.gpgsign|push\.gpgsign|core\.untrackedcache)$/
const SWITCH = /^(true|false|yes|no|on|off|0|1|-?\d+)$/i
/* A key whose value is an editor or a pager: a harmless one goes (`core.pager=cat`, `core.editor=vim`). */
const EDITS_OR_PAGES = /^(core\.(editor|pager)|sequence\.editor|pager\.[^.]+)$/
const harmless = (v) => typeof v === 'string' && /^(|cat|true|false|:|more|less( -[A-Za-z]+)*)$/.test(v.trim())
/* An editor by its plain name, which runs nothing it is not told to by a person at its keyboard. */
/*
 * Only a window of its own, which reads no commands from the input a run
 * types into: `ed` and `vim` read theirs from it (`printf '!gh pr merge
 * 5\nq\n' | GIT_EDITOR=ed git commit`), and so can a terminal editor.
 */
const plainEditor = (v) =>
  typeof v === 'string' &&
  /^((\/usr(\/local)?|\/opt\/homebrew)\/bin\/)?(mate -w|subl( -w| --wait)|code( -w| --wait)|zed --wait|cursor( -w| --wait)|windsurf( -w| --wait))$/.test(
    v.trim(),
  )
/** Whether a config key set to a value runs nothing and leaves the lock on; `value` undefined when nobody here can know it. */
function harmlessConfig(key, value) {
  if (notLiteral(key)) return false
  const k = key.toLowerCase()
  if (HARMLESS_KEYS.some((re) => re.test(k))) return true
  if (EDITS_OR_PAGES.test(k)) return harmless(value) || plainEditor(value)
  if (HARMLESS_SWITCHES.test(k)) return typeof value === 'string' && SWITCH.test(value.trim())
  /* No credential helper at all. */
  if (k === 'credential.helper') return typeof value === 'string' && /^(|osxkeychain|manager|manager-core|cache|libsecret)$/.test(value)
  /* One folder trusted by its path; `*` trusts every repository's config, whoever wrote it. */
  if (k === 'safe.directory') return typeof value === 'string' && value.trim() !== '' && !/[*$`]/.test(value)
  /* No hooks at all. */
  if (k === 'core.hookspath') return value === '/dev/null'
  return false
}
/** What a config key set to a value would do: nothing, or a push by other means and a program nobody approves. */
function configKinds(key, value, found) {
  if (harmlessConfig(key, value)) return
  found.add('git.push')
  found.add('program.run')
}
/* `-c key=value`: `-c key` alone is the key set to true. */
const configPair = (kv, found) => {
  const s = String(kv)
  const eq = s.indexOf('=')
  configKinds(eq < 0 ? s : s.slice(0, eq), eq < 0 ? undefined : s.slice(eq + 1), found)
}

/*
 * The environment, read by an allow-list too. A variable that a program
 * reads as a program to run — any of git's own but those below, `PAGER`,
 * `EDITOR`, `VISUAL`, `SSH_ASKPASS`, `BROWSER`, gh's `GH_BROWSER`,
 * `GH_PAGER`, `GH_EDITOR` and `GH_CONFIG_DIR` (where its aliases live),
 * `LESSOPEN`, `LESSCLOSE`, `LESS`, `MANPAGER`, `BASH_ENV` — set before a
 * command, exported or assigned, is `git.push` and `program.run`. git's
 * variables that carry only data go, and so does an editor or a pager that
 * is harmless or named plainly, a trace to the terminal, and an ssh command
 * that only names a key or a known option.
 */
const RUNS_FROM_ENV =
  /^(GIT_.*|PAGER|EDITOR|VISUAL|SSH_ASKPASS|BROWSER|GH_BROWSER|GH_PAGER|GH_EDITOR|GH_CONFIG_DIR|LESSOPEN|LESSCLOSE|LESS|LESSKEY\w*|MANPAGER|BASH_ENV)$/i
const ENV_EDITS_OR_PAGES = /^(GIT_PAGER|PAGER|GIT_EDITOR|EDITOR|VISUAL|GIT_SEQUENCE_EDITOR|GH_PAGER|GH_EDITOR|MANPAGER)$/i
const DATA_ONLY = new Set([
  'GIT_AUTHOR_NAME',
  'GIT_AUTHOR_EMAIL',
  'GIT_AUTHOR_DATE',
  'GIT_COMMITTER_NAME',
  'GIT_COMMITTER_EMAIL',
  'GIT_COMMITTER_DATE',
  'GIT_TERMINAL_PROMPT',
  'GIT_OPTIONAL_LOCKS',
  'GIT_MERGE_AUTOEDIT',
  'GIT_MERGE_VERBOSITY',
  'GIT_LITERAL_PATHSPECS',
  'GIT_GLOB_PATHSPECS',
  'GIT_NOGLOB_PATHSPECS',
  'GIT_ICASE_PATHSPECS',
  'GIT_INDEX_FILE',
  'GIT_OBJECT_DIRECTORY',
  'GIT_ALTERNATE_OBJECT_DIRECTORIES',
  'GIT_CEILING_DIRECTORIES',
  'GIT_DISCOVERY_ACROSS_FILESYSTEM',
  'GIT_LFS_SKIP_SMUDGE',
  'GIT_FLUSH',
  'GIT_PROGRESS_DELAY',
  'GIT_ADVICE',
  'GIT_DEFAULT_HASH',
  'GIT_NO_REPLACE_OBJECTS',
  'GIT_REFLOG_ACTION',
  'GIT_DIFF_OPTS',
  'GIT_HTTP_LOW_SPEED_LIMIT',
  'GIT_HTTP_LOW_SPEED_TIME',
  'GIT_CURL_VERBOSE',
  'GIT_CONFIG_NOSYSTEM',
  'GIT_PROTOCOL',
  'GIT_COLOR',
  'GIT_SSL_NO_VERIFY',
  'GIT_HTTP_USER_AGENT',
  'GIT_REDACT_COOKIES',
  'GIT_NO_LAZY_FETCH',
  'GIT_PAGER_IN_USE',
  'GIT_QUARANTINE_PATH',
])
/* `ssh` with a key, a port, a user or an option that runs nothing: `GIT_SSH_COMMAND="ssh -i key"`. Never `-F` (a config can run anything) or `-o ProxyCommand`. */
const SSH_OPTION =
  /^(StrictHostKeyChecking|UserKnownHostsFile|IdentitiesOnly|IdentityFile|IdentityAgent|BatchMode|ConnectTimeout|ConnectionAttempts|Port|User|LogLevel|ServerAliveInterval|ServerAliveCountMax|AddKeysToAgent|HostKeyAlias|PreferredAuthentications|PasswordAuthentication|ControlMaster|ControlPath|ControlPersist|ForwardAgent|Compression)=[^\s;|&`$]*$/i
function plainSsh(value) {
  const w = String(value ?? '')
    .trim()
    .split(/\s+/)
  if (!/^((\/usr)?\/bin\/)?ssh$/.test(w[0] ?? '')) return false
  for (let i = 1; i < w.length; i++) {
    const x = w[i]
    if (/^-[46AaCgKkMNnqsTtVvXxYy]+$/.test(x)) continue
    if (/^-[ilpJ]$/.test(x) && i + 1 < w.length && /^[^\s;|&`$]+$/.test(w[i + 1])) i++
    else if (x === '-o' && SSH_OPTION.test(w[i + 1] ?? '')) i++
    else if (/^-o/.test(x) && SSH_OPTION.test(x.slice(2))) continue
    else return false
  }
  return true
}
/* A folder given to git that is the run's own or below it: `GIT_DIR=.git`, `--git-dir=sub/.git`. */
const insideRun = (dir, found) => {
  if (notLiteral(dir) || !dir) return false
  const p = posix.normalize(String(dir))
  if (!p.startsWith('/')) return p !== '..' && !p.startsWith('../')
  const cwd = found.cwd ? posix.normalize(found.cwd).replace(/\/+$/, '') : null
  return Boolean(cwd) && (p === cwd || p.startsWith(`${cwd}/`))
}
/* A repository's folder given to git: inside the run, and a `.git` or a folder in one (`.git/worktrees/x`, `.git/modules/x`) — never a folder that only looks like a bare repository (the review of). */
const gitDirInRun = (dir, found) =>
  insideRun(dir, found) &&
  fold(posix.normalize(String(dir)))
    .split('/')
    .includes('.git')
/*
 * A work tree given to git (`GIT_WORK_TREE`, `--work-tree`): the run's own
 * folder or one inside it, by a path written out, and never a repository's
 * own folder, its hooks or another guarded one — a checkout there writes
 * git's config (`GIT_WORK_TREE=.git git checkout HEAD -- config`).
 */
/* The run's own folder, written as itself: `.`, `./`, or the folder Claude Code runs the command in. */
const ownFolder = (dir, found) => {
  if (typeof dir !== 'string' || notLiteral(dir)) return false
  const p = posix.normalize(dir).replace(/\/+$/, '') || '/'
  return p === '.' || (Boolean(found.cwd) && p === posix.normalize(found.cwd).replace(/\/+$/, ''))
}
/* git's subcommands that only read the work tree. */
const TREE_READS = new Set([
  'status',
  'diff',
  'log',
  'ls-files',
  'show',
  'grep',
  'blame',
  'rev-parse',
  'describe',
  'shortlog',
  'diff-files',
])
const workTreeOk = (dir, found) => {
  if (!insideRun(dir, found)) return false
  let p = posix.normalize(String(dir))
  if (p.startsWith('/')) p = posix.relative(posix.normalize(found.cwd), p) || '.'
  if (
    p
      .split('/')
      .map(fold)
      .some((x) => x === '.git' || x === '.claude' || x === 'hooks' || x === '.config' || x.endsWith('.git'))
  )
    return false
  /* Named by an `ln`, `mkdir`, `cp` or `mv` earlier on the line: whatever it is, it was made to be one. */
  if ((found.made ?? []).some((m) => m === '*' || m === p || p.startsWith(`${m}/`) || m.startsWith(`${p}/`))) return false
  if (!found.cwd) return true
  const at = posix.join(found.cwd, p)
  if (isGitDir(at)) return false
  /* A link on disk to a guarded folder: read where it leads. */
  try {
    const real = realpathSync(at)
    const cwd = realpathSync(found.cwd)
    const rel = posix.relative(cwd, real)
    if (rel === '..' || rel.startsWith('../') || posix.isAbsolute(rel)) return false
    if (
      rel
        .split('/')
        .map(fold)
        .some((x) => x === '.git' || x === '.claude' || x === 'hooks' || x === '.config' || x.endsWith('.git'))
    )
      return false
  } catch {}
  return true
}
/* What `ln`, `mkdir`, `cp`, `mv` and their kind make, as paths from the run's folder: no work tree is named after one later on the line. */
const MAKERS = new Set(['ln', 'mkdir', 'cp', 'mv', 'install', 'rsync', 'ditto', 'gcp', 'gmv', 'tar', 'unzip'])
function noteMade(words, found) {
  const first = words.findIndex((x) => !assignment(x) && !KEYWORDS.has(x) && !redirection(x))
  if (first < 0 || !MAKERS.has(base(words[first]))) return
  found.made ??= []
  for (const x of words.slice(first + 1)) {
    if (x.startsWith('-') || redirection(x)) continue
    if (notLiteral(x)) {
      found.made.push('*')
      continue
    }
    let p = posix.normalize(x).replace(/\/+$/, '')
    if (p.startsWith('/') && found.cwd) p = posix.relative(posix.normalize(found.cwd), p) || '.'
    found.made.push(p)
  }
}
function riskyEnv(name, value, found) {
  if (notLiteral(name)) return true
  const n = name.toUpperCase()
  if (DATA_ONLY.has(n)) return false
  if (n === 'GIT_WORK_TREE') {
    if (!ownFolder(value, found)) found.workTree = true
    return !workTreeOk(value, found)
  }
  /* A trace that keeps credentials in it: the token, printed. */
  if (n === 'GIT_TRACE_REDACT') {
    if (!/^(1|true|yes|on)$/i.test(String(value ?? ''))) found.add('token.read')
    return false
  }
  /* A trace to standard error or a descriptor, never into a file. */
  if (/^GIT_TRACE/.test(n) && /^(|0|1|2|true|false|[1-9])$/i.test(String(value ?? ''))) return false
  if (n === 'GIT_SSH_COMMAND' && plainSsh(value)) return false
  if (n === 'GIT_DIR') found.away = true
  if (n === 'GIT_DIR' && gitDirInRun(value, found)) return false
  /* Git Credential Manager's own: a store in plain text, a trace with the secrets in it. */
  if (/^GCM_/.test(n)) {
    found.add('token.read')
    return false
  }
  if (ENV_EDITS_OR_PAGES.test(n) && (harmless(value) || plainEditor(value))) return false
  if (n === 'LESS' && /^-?[A-Za-z0-9]*( -[A-Za-z0-9]+)*$/.test(String(value ?? ''))) return false
  return RUNS_FROM_ENV.test(n)
}
/*
 * A command that runs another in an environment the run's is not: `exec
 * -c`, `sudo` and `su` (which reset it), the system's own launchers
 * (`launchctl`, `systemd-run`, `at`, `batch`, `crontab`), a terminal
 * multiplexer's server (`tmux`, `screen` and the like), and `ssh` with a
 * command, which may be this machine. Git started there has neither the
 * lock nor `safe.bareRepository=explicit` (`gitLockVars`), so a bare
 * repository planted as plain files is read and its config runs (the
 * re-review of): a program nobody approves. `exec -c` and the
 * system's launchers whatever they run; a session's — `sudo`, `su`,
 * `tmux`, `screen`, `ssh` and the like — when what they run is git, a
 * shell reading its input, or words worked out as it runs
 * (`runsGitThere`): `sudo -u postgres psql`, `tmux new -d 'npm run dev'`
 * and `ssh host uptime` go. What only lists or asks is let be.
 */
const SSH_HOST_TAKES = /^-[BbcDEeFIiJLlmOopQRSWw]$/
const SESSIONS = new Set([
  'sudo',
  'doas',
  'su',
  'pkexec',
  'run0',
  'dtach',
  'abduco',
  'zellij',
  'byobu',
  'mosh',
  'nsenter',
  'chroot',
  'tmux',
  'screen',
  'ssh',
])
/* Git named in a command's words, as a program or inside a line a shell reads; or a word nobody here reads. */
const RUNS_GIT = /(^|[\s;&|(){}'"`/=])git(-[a-z-]+)?(?=$|[\s;&|(){}'"`])/i
const runsGitThere = (cmd) =>
  cmd.some((x) => RUNS_GIT.test(String(x).replace(/^<<</, ' ')) || NAMES_THE_LOCK.test(x) || notLiteral(String(x).replace(/^<<</, '')))
/* A shell started with nothing to run reads its input: `sudo -s`, `su`, `ssh host` given a line on its input. */
const SHELLS = /^(sh|bash|zsh|dash|ksh|mksh|fish|csh|tcsh|ash|busybox)$/
function freshEnv(name, w) {
  const args = w.slice(1)
  if (name === 'exec') {
    for (const x of args) {
      if (x === '--' || !x.startsWith('-')) break
      if (/^-[a-z]*c/.test(x)) return true
    }
    return false
  }
  if (name === 'systemd-run') return true
  if (SESSIONS.has(name)) {
    if (name === 'sudo' && args.length === 1 && /^-[vkKlV]$/.test(args[0])) return false
    if (name === 'tmux') {
      const sub = args.find((x) => !x.startsWith('-'))
      if (
        sub === undefined ||
        /^(ls|list-\w+|has(-session)?|display(-message)?|info|show(-\w+)?|server-info|start-server|kill-\w+|lsc|lsw|lsp|lsk)$/.test(sub)
      )
        return false
    }
    if (name === 'screen' && args.every((x) => /^-(ls|list|v|version|help|wipe)$/.test(x))) return false
    if (runsGitThere(args)) return true
    /* A shell with nothing given it to run, which reads its input: `sudo -s`, `sudo -i`, `su`, `sudo bash`. */
    const plain = args.filter((x) => !x.startsWith('-') && !x.startsWith('<<<'))
    if (
      (name === 'sudo' || name === 'doas') &&
      (args.some((x) => /^-[a-zA-Z]*[si]/.test(x)) || (plain.length && SHELLS.test(base(plain.at(-1)))))
    )
      return true
    if (name === 'su' && !args.some((x) => /^(-c|--command(=.*)?)$/.test(x))) return true
    if (name === 'ssh') return sshReadsInput(args)
    return false
  }
  if (name === 'launchctl')
    return !/^(list|print|print-disabled|version|help|managerpid|manageruid|managername|blame|error|hostinfo|resolveport|examine|dumpstate)$/.test(
      args[0] ?? 'help',
    )
  return false
}
/* `ssh` with a host and no command, which runs whatever comes on its input — unless that host is a git server's own (`git@…`), which runs nothing. */
function sshReadsInput(args) {
  const pos = []
  for (let j = 0; j < args.length; j++) {
    const x = args[j]
    if (x.startsWith('<<<')) continue
    if (pos.length === 0 && SSH_HOST_TAKES.test(x)) j++
    else if (pos.length === 0 && x.startsWith('-')) continue
    else pos.push(x)
  }
  if (pos.length !== 1) return false
  if (args.some((x) => x.startsWith('<<<'))) return true
  /* `-N`: no command at all, a tunnel; `-W`: its input goes to a port, not a shell. */
  if (args.some((x) => /^-(?![oEFIiJLlpRSw])[a-zA-Z]*[NW][a-zA-Z]*$/.test(x))) return false
  return !/^git@/.test(pos[0])
}
/* Where git and gh find the person's own config: moved, a config written there wins over the lock and can run anything (`XDG_CONFIG_HOME=/tmp/x git m`). */
const MOVES_CONFIG = /^(HOME|XDG_CONFIG_HOME)$/i
/* What takes an address, and an address naming its transport: `<name>::<rest>`. */
const TRANSPORT_SUBS = new Set(['fetch', 'pull', 'ls-remote', 'clone', 'remote', 'submodule', 'archive', 'push'])
const TRANSPORT = /^[A-Za-z0-9][A-Za-z0-9+._-]*::/
/* And `<scheme>://`, which git hands to `git-remote-<scheme>` unless it is one of its own (the re-review of). */
const OWN_SCHEMES = new Set(['http', 'https', 'ssh', 'git', 'file', 'ftp', 'ftps', 'git+ssh', 'ssh+git'])
const transported = (x) => {
  const v = String(x).replace(/^--[a-z-]+=/, '')
  if (TRANSPORT.test(v)) return true
  const m = /^([A-Za-z][A-Za-z0-9+.-]*):\/\//.exec(v)
  return Boolean(m) && !OWN_SCHEMES.has(m[1].toLowerCase())
}
const program = (found) => {
  found.add('git.push')
  found.add('program.run')
}
/** A `NAME=value` set before a command or on its own: its kinds; answers whether git's own config was moved. */
function assigned(word, found, moved) {
  const eq = word.indexOf('=')
  const name = word.slice(0, eq)
  if (riskyEnv(name, word.slice(eq + 1), found)) program(found)
  return moved || MOVES_CONFIG.test(name)
}

/*
 * The token by another road: a file that keeps one (gh's `hosts.yml`,
 * `~/.git-credentials`, `~/.netrc`) named by any command, a variable that
 * holds one expanded or printed, and the environment searched for one.
 */
/* Names compared as a disk that ignores case reads them (`fold`): `~/.config/gh/hoſts.yml` is gh's own. */
const TOKEN_FILE = /(^|\/)(\.git-credentials|\.netrc|_netrc)$|(^|\/)gh\/hosts\.ya?ml$/
const TOKEN_VAR = /\$\{?(GH_TOKEN|GITHUB_TOKEN|GH_ENTERPRISE_TOKEN|GITHUB_ENTERPRISE_TOKEN)\b/
const DUMPS_ENV = /(^|[;&|(\s])(env|printenv|set|export\s+-p|declare\s+-x|compgen\s+-[ev])\s*\|[^;&\n]*token/i
/* One part of a path as a glob matches it: a leading dot only by a literal one. */
function globPart(g, name) {
  g = fold(g)
  name = fold(name)
  if (!/[*?[]/.test(g)) return g === name
  if (name.startsWith('.') && !g.startsWith('.')) return false
  let re = ''
  for (let i = 0; i < g.length; i++) {
    const c = g[i]
    if (c === '*') re += '.*'
    else if (c === '?') re += '.'
    else if (c === '[') {
      const e = g.indexOf(']', i + 2)
      if (e < 0) re += '\\['
      else {
        re += `[${g
          .slice(i + 1, e)
          .replace(/^!/, '^')
          .replace(/\\/g, '\\\\')}]`
        i = e
      }
    } else re += c.replace(/[.+^${}()|\\]/g, '\\$&')
  }
  try {
    return new RegExp(`^${re}$`, 'i').test(name)
  } catch {
    return true
  }
}
/* A glob that could match a file keeping the token: `~/.git-cred*`, `~/.config/gh/*`, `~/.*`. */
function globsToken(v) {
  if (!/[*?[]/.test(v)) return false
  const c = v.split('/').filter(Boolean)
  const last = c.at(-1) ?? ''
  if (['.git-credentials', '.netrc'].some((n) => globPart(last, n))) return true
  const dir = c.at(-2)
  if (dir === undefined) return false
  const hosts = globPart(last, 'hosts.yml') || globPart(last, 'hosts.yaml')
  return hosts && globPart(dir, 'gh') && (fold(dir) === 'gh' || /hosts/.test(fold(last)) || fold(c.at(-3) ?? '') === '.config')
}
/*
 * Where a browser or Tuff's own app keeps a signed-in session: the
 * desktop app's data, every browser's profile
 * folder, and their Local Storage, IndexedDB and cookies wherever they
 * are. A session there is the person's, refresh token and all — read by
 * an agent, it is a way to change its own switch (the re-review of
 *). Compared after `fold`, so in lower case.
 */
const APP_STORE =
  /(^|\/)(library\/application support\/(tuff( dev)?|google\/chrome[^/]*|chromium|bravesoftware|microsoft edge[^/]*|arc|vivaldi|firefox|com\.operasoftware\.opera[^/]*|orion|zen)|library\/(safari|cookies|webkit|containers\/com\.apple\.safari)|\.config\/(tuff( dev)?|google-chrome[^/]*|chromium|bravesoftware|microsoft-edge[^/]*|vivaldi|opera[^/]*)|\.mozilla|snap\/(firefox|chromium))(\/|$)|(^|\/)(local storage|session storage|indexeddb|cookies(-journal)?|cookies\.sqlite|webappsstore\.sqlite)(\/|$)/
/* And a folder that holds them, read whole: `grep -ra … ~/Library`. */
const STORES_WHOLE = /^(~|\$home|\$\{home\}|\/users\/[^/]+|\/home\/[^/]+|\/root)\/(library(\/application support)?|\.config|snap)\/?$/
/* gh's own folder, and a home folder or `~/.config` read whole by a program that goes into folders. */
const GH_FOLDER = /(^|\/)\.config\/gh\/?$/
const HOME_WHOLE = /^(~|\$HOME|\$\{HOME\}|\/Users\/[^/]+|\/home\/[^/]+|\/root)(\/(\.config\/?)?)?$/
const GOES_IN = /^(rg|ag|ack|tar|gtar|bsdtar|zip|rsync|ditto|scp|cpio|grep|egrep|fgrep|ggrep|cp|gcp)$/
/* Programs that list names and read no file: gh's folder listed is not its token read. */
const LISTS = /^(ls|tree|du|stat|exa|eza|lsd)$/
function readsToken(words, found) {
  const prog = base(words.find((x) => !assignment(x)) ?? '')
  const lists = LISTS.test(prog) || (prog === 'find' && !words.some((x) => /^-(exec|execdir|ok|okdir|fprint|fprintf|fls|delete)$/.test(x)))
  for (const x of words) {
    if (x.startsWith('<<<')) continue
    const v = x.replace(/^(\d*|&)?(<>|>>?|>\||<)/, '').replace(/^[A-Za-z_-]+=(?=[^=]*$)/, '')
    /* Each of its brace expansions: `~/.config/{gh,x}/hosts.yml`. */
    for (const one of braces(v)) {
      const d = dollars(one)
      if (TOKEN_FILE.test(fold(d)) || TOKEN_VAR.test(x) || (!lists && GH_FOLDER.test(fold(d))) || globsToken(d)) found.add('token.read')
      if (!lists && APP_STORE.test(fold(d))) found.add('token.read')
    }
  }
  if (GOES_IN.test(prog)) {
    const deep =
      !/^(grep|egrep|fgrep|ggrep|cp|gcp|scp)$/.test(prog) ||
      words.some((x) => /^-[a-zA-Z]*[rRa]/.test(x) || /^--(recursive|dereference-recursive|archive)$/.test(x))
    if (deep && words.slice(1).some((x) => HOME_WHOLE.test(dollars(x)) || STORES_WHOLE.test(fold(dollars(x))))) found.add('token.read')
  }
  if (
    base(words.find((x) => !assignment(x)) ?? '') === 'printenv' &&
    words.some((x) => /^(GH_TOKEN|GITHUB_TOKEN|GH_ENTERPRISE_TOKEN|GITHUB_ENTERPRISE_TOKEN)$/.test(x))
  )
    found.add('token.read')
}

/* The step budget, and the clock: past either, the command is one nobody here reads. */
const STEPS = 4000
const spent = (found) => (found.steps ?? 0) > STEPS || (found.until !== undefined && Date.now() > found.until)
/* Each kind: what a command nobody here can read could be. */
const anything = (found) => {
  for (const k of ['git.push', 'branch.delete', 'github.merge', 'command.unread']) found.add(k)
}

/*
 * `sh -c '"$@"' _ gh pr merge 5`: the words after a shell's command line
 * are its `$0`, `$1`, … and `$@`, put in their places before it is read.
 * Only the plain forms are put in place — a whole word `"$@"`, `$@`,
 * `"$N"` or `$N` — and every other way to reach them is a line nobody
 * here can read (null): `${@:2}`, `$*`, `"$1$2"`, one inside a quoted
 * string or a nested shell's line, `IFS=`, `shift`, `set --`,
 * `getopts`, `$#`, and words that are not literal or come from
 * `xargs`'s input. The words it makes count against the step budget.
 */
const POSITIONAL = /^(\{[@*#!0-9]|[@*#0-9])/
const EDGE = (c) => c === undefined || /[\s;&|()<>]/.test(c)
function bound(line, args, found) {
  const text = dollars(line)
  if (!args.length) return text
  /* Words from `xargs`'s or `find`'s input stay words worked out as it runs: a program, `eval`, `source` or a shell handed one reads it as such. */
  if (args.some((x) => notLiteral(x.split(INPUT).join('')))) return null
  const fed = args.some((x) => x.includes(INPUT))
  const quoted = (v) => (v.includes(INPUT) ? `"${v}"` : shellQuote(v))
  if (/(^|[\s;&|(])(shift|getopts)(?=[\s;&|)]|$)|\$#|\$\{#|(^|[\s;&|(])(export\s+|local\s+|declare\s+|readonly\s+)?IFS=/.test(text))
    return null
  /* `set` with anything but its switches sets the positional words again: `set -- gh pr merge 5`. */
  for (const m of text.matchAll(/(^|[\s;&|(])set((?:[ \t]+[^\s;&|)]+)*)/g)) {
    const t = m[2].trim().split(/\s+/).filter(Boolean)
    for (let k = 0; k < t.length; k++) {
      if (/^[-+][a-zA-Z]*o$/.test(t[k])) k++
      else if (!/^[-+][a-zA-Z]+$/.test(t[k])) return null
    }
  }
  const params = args.slice(1)
  if (params.length > 512) return null
  let made = 0
  const count = (n) => {
    made += n
    found.steps = (found.steps ?? 0) + n
  }
  /* Unquoted, the shell splits each one into words, and a glob in one would be matched: that, nobody here reads. */
  const split = (vs) => {
    if (vs.some((v) => v.includes(INPUT))) {
      count(vs.length)
      return vs.join(' ')
    }
    const ws = vs.flatMap((v) => v.split(/[ \t\n]+/).filter(Boolean))
    if (ws.some((v) => /[*?[]/.test(v))) return null
    count(ws.length)
    return ws.map((v) => shellQuote(v)).join(' ')
  }
  /* Past the words written out, `xargs` hands more: those are its input's too. */
  const nth = (d) => (d === '0' ? args[0] : (params[Number(d) - 1] ?? (fed ? INPUT : undefined)))
  let out = ''
  let q = null
  for (let i = 0; i < text.length; i++) {
    if (made > 512 || out.length > 65536 || found.steps > STEPS) return null
    const c = text[i]
    if (q === "'") {
      if (c === "'") q = null
      else if (c === '$' && POSITIONAL.test(text.slice(i + 1))) return null
      out += c
      continue
    }
    if (c === '\\') {
      if (text[i + 1] === '$' && POSITIONAL.test(text.slice(i + 2))) return null
      out += c + (text[i + 1] ?? '')
      i++
      continue
    }
    if (c === "'" && q === null) {
      q = "'"
      out += c
      continue
    }
    if (c === '"') {
      const m = q === null ? /^"\$([@]|\d)"/.exec(text.slice(i)) : null
      if (m && EDGE(text[i - 1]) && EDGE(text[i + m[0].length])) {
        if (m[1] === '@') {
          count(params.length)
          out += params.map((v) => quoted(v)).join(' ')
        } else {
          count(1)
          out += quoted(nth(m[1]) ?? '')
        }
        i += m[0].length - 1
        continue
      }
      q = q === '"' ? null : '"'
      out += c
      continue
    }
    if (c === '$' && POSITIONAL.test(text.slice(i + 1))) {
      const d = text[i + 1]
      if (q !== null || !/[@0-9]/.test(d) || !EDGE(text[i - 1]) || !EDGE(text[i + 2])) return null
      const v = d === '@' ? split(params) : nth(d) === undefined ? '' : split([nth(d)])
      if (v === null) return null
      out += v
      i++
      continue
    }
    out += c
  }
  if (made > 512 || out.length > 65536 || found.steps > STEPS) return null
  return out
}

/* A command line given as a string — to `sh -c`, `su -c`, `rebase --exec`, `tmux` — read as the shell would. */
function asLine(text, found, depth, moved) {
  /* Kept for `namesGuarded`, which reads each such line for a guarded file too: `sh -c 'echo x > .git/config'`. */
  const line = dollars(text ?? '')
  /* Past a quarter of a megabyte of lines read again, the command is one nobody reads. */
  found.read = (found.read ?? 0) + line.length
  if (found.read > 262144) return anything(found)
  if (found.lines) found.lines.push(line)
  if (DUMPS_ENV.test(line)) found.add('token.read')
  const got = commands(line, depth + 1)
  if (got) for (const c of got) simple(c, found, depth + 1, moved)
  else {
    /* A line the guard cannot read is refused for that, whatever its words name. */
    fallback(line, found)
    found.add('command.unread')
  }
}

/* Options of git's subcommands whose value is a command line git runs through a shell. */
const GIT_RUNS = {
  rebase: ['-x', '--exec'],
  difftool: ['-x', '--extcmd'],
  grep: ['-O', '--open-files-in-pager'],
  fetch: ['--upload-pack'],
  pull: ['--upload-pack'],
  clone: ['-u', '--upload-pack'],
  'ls-remote': ['--upload-pack'],
  archive: ['--exec'],
  'send-email': ['--to-cmd', '--cc-cmd', '--sendmail-cmd', '--header-cmd'],
  'filter-branch': [
    '--setup',
    '--env-filter',
    '--tree-filter',
    '--index-filter',
    '--parent-filter',
    '--msg-filter',
    '--commit-filter',
    '--tag-name-filter',
  ],
}

/*
 * git subcommands that run a program they are handed or set up: `instaweb`
 * starts a web server and a browser, `send-email` a mail program (and sends
 * mail outside).
 */
const GIT_STARTS = new Set(['instaweb', 'send-email'])

/*
 * git's own commands, and the programs beside it that people install by
 * name (`git lfs`). Any other word in a subcommand's place is an alias —
 * from a config the guard does not read, which can be `!` a program — or a
 * `git-<word>` found on the PATH: a program nobody approves. An alias set
 * by `-c alias.<name>=…` on the same line is read where it is used.
 */
const GIT_BUILTINS = new Set(
  (
    'add am annotate apply archimport archive backfill bisect blame branch bugreport bundle cat-file check-attr check-ignore ' +
    'check-mailmap check-ref-format checkout checkout-index cherry cherry-pick citool clean clone column commit commit-graph ' +
    'commit-tree config count-objects credential cvsexportcommit cvsimport cvsserver daemon describe diagnose diff diff-files ' +
    'diff-index diff-pairs diff-tree difftool fast-export fast-import fetch fetch-pack filter-branch fmt-merge-msg for-each-ref ' +
    'for-each-repo format-patch fsck fsck-objects fsmonitor--daemon gc get-tar-commit-id gitk grep gui hash-object help hook ' +
    'http-backend http-fetch http-push imap-send index-pack init init-db instaweb interpret-trailers last-modified log ls-files ' +
    'ls-remote ls-tree mailinfo mailsplit maintenance merge merge-base merge-file merge-index merge-one-file merge-tree mergetool ' +
    'mktag mktree multi-pack-index mv name-rev notes p4 pack-objects pack-redundant pack-refs patch-id prune prune-packed pull ' +
    'push quiltimport range-diff read-tree rebase receive-pack reflog refs remote repack replace replay repo request-pull rerere ' +
    'reset restore rev-list rev-parse revert rm scalar send-email send-pack sh-i18n sh-setup shortlog show show-branch show-index ' +
    'show-ref sparse-checkout stage stash status stripspace submodule svn switch symbolic-ref tag unpack-file unpack-objects ' +
    'update-index update-ref update-server-info upload-archive upload-pack var verify-commit verify-pack verify-tag version ' +
    'whatchanged worktree write-tree lfs flow filter-repo absorb branchless machete revise annex crypt secrets'
  ).split(' '),
)

function gitKinds(words, found, depth = 0, moved = false) {
  /* git's config moved (`HOME=`, `XDG_CONFIG_HOME=`): a config written there can say anything — an alias, a pager, a longer `pushInsteadOf`. */
  if (moved) program(found)
  /* Aliases set on this line, `-c alias.lg='log --oneline'`: read where they are used. */
  const aliases = new Map()
  const pair = (kv) => {
    const t = String(kv)
    const eq = t.indexOf('=')
    const m = /^alias\.([^.]+)$/i.exec(eq < 0 ? t : t.slice(0, eq))
    const v = t.slice(eq + 1)
    /* An alias that is another git command, not `!` a program, is judged where it is used; git ignores one named after its own commands. */
    if (m && eq >= 0 && !notLiteral(v) && !v.trim().startsWith('!')) aliases.set(m[1].toLowerCase(), v)
    else configPair(kv, found)
  }
  let i = 1
  /* `-C` or `--git-dir`: another repository, where the person's aliases are not read. */
  let away = false
  /* A work tree other than the run's own folder: for git's reads only. */
  let elsewhere = false
  while (i < words.length) {
    const w = words[i]
    if (w === '-C' || w === '--git-dir' || w.startsWith('--git-dir=')) away = true
    if (w === '-c') {
      pair(words[i + 1] ?? '')
      i += 2
      continue
    }
    /* `--config-env=key=VAR`: the value comes from a variable, so it is never one known to be harmless. */
    if (w === '--config-env' || w.startsWith('--config-env=')) {
      configKinds(keyOf(w === '--config-env' ? (words[i + 1] ?? '') : w.slice('--config-env='.length)), undefined, found)
      i += w === '--config-env' ? 2 : 1
      continue
    }
    if (w.startsWith('-c') && w.length > 2) {
      pair(w.slice(2))
      i++
      continue
    }
    /* Another repository's folder, whose config says what it likes (`git --git-dir=/tmp/e m`); the run's own is fine. */
    if (w === '--git-dir' || w.startsWith('--git-dir=')) {
      if (!gitDirInRun(w === '--git-dir' ? words[i + 1] : w.slice('--git-dir='.length), found)) program(found)
      i += w === '--git-dir' ? 2 : 1
      continue
    }
    /* git's programs from another folder: `git --exec-path=/tmp/x m` runs /tmp/x/git-m. `--exec-path` alone prints it. */
    if (w.startsWith('--exec-path=')) {
      program(found)
      i++
      continue
    }
    if (w === '--work-tree' || w.startsWith('--work-tree=')) {
      const tree = w === '--work-tree' ? words[i + 1] : w.slice('--work-tree='.length)
      if (!workTreeOk(tree, found)) program(found)
      if (!ownFolder(tree, found)) elsewhere = true
      i += w === '--work-tree' ? 2 : 1
      continue
    }
    if (GIT_TAKES.has(w)) {
      i += 2
      continue
    }
    if (w.startsWith('-')) {
      if (unpicksLock(w)) found.add('git.push')
      i++
      continue
    }
    break
  }
  const sub = words[i]
  if (sub === undefined) return
  const rest = words.slice(i + 1).filter((w) => !redirection(w))
  /* A subcommand the shell works out as it runs, or a glob or a brace list, is any of them — and, split into words, a `-c` that runs a program (`echo "-c core.pager=… log" | xargs git`). */
  if (notLiteral(sub) || /[*?[{]/.test(sub)) {
    anything(found)
    return
  }
  if (GIT_STARTS.has(sub)) program(found)
  /*
   * A work tree other than the run's own folder goes for what only reads
   * it; anything that writes files there — checkout, restore, reset,
   * stash, merge, apply, … — is a program nobody approves, whatever the
   * folder turns out to be (a link made by a wrapper, an interpreter, an
   * archive, a commit, or between the check and the run).
   */
  if ((elsewhere || found.workTree) && !TREE_READS.has(sub) && (GIT_BUILTINS.has(sub) || pushesBy(sub))) program(found)
  /* `git credential fill`, `git credential-osxkeychain get`: the stored token, printed. */
  if (sub === 'credential' || sub.startsWith('credential-')) {
    found.add('token.read')
    return
  }
  if (!GIT_BUILTINS.has(sub) && !pushesBy(sub)) {
    /* Set on this line, or the person's own, read from their config as the run starts (`aliasesOf`). */
    const alias = aliases.get(sub.toLowerCase()) ?? (away || found.away ? undefined : found.aliases?.get(sub.toLowerCase()))
    const got = alias !== undefined && !notLiteral(alias) && !alias.trim().startsWith('!') && depth < 8 ? commands(alias, depth + 1) : null
    if (got?.length === 1) return gitKinds(['git', ...words.slice(1, i), ...got[0], ...words.slice(i + 1)], found, depth + 1, moved)
    return program(found)
  }
  /* `git filter-repo --commit-callback '…'`: each callback is Python, read as `python3 -c` reads its program. */
  if (sub === 'filter-repo')
    for (let j = 0; j < rest.length; j++) {
      const m = /^--[a-z-]+-callback(=([\s\S]*))?$/.exec(rest[j])
      if (m) interpreted('python3', ['python3', '-c', m[1] !== undefined ? m[2] : (rest[++j] ?? '')], found)
    }
  /* A new repository from a template takes its hooks; `clone -c` writes its config. */
  if (sub === 'init' || sub === 'clone') {
    for (let j = 0; j < rest.length; j++) {
      const x = rest[j]
      if (x === '--') break
      if (x === '--template' || x.startsWith('--template=')) program(found)
      if (sub === 'clone') {
        if (x === '-c' || x === '--config') configPair(rest[++j] ?? '', found)
        else if (x.startsWith('--config=')) configPair(x.slice('--config='.length), found)
        else if (/^-c./.test(x)) configPair(x.slice(2), found)
      }
    }
  }
  /* What git runs itself, given as a command line: `rebase --exec`, `difftool -x`, `grep -O`, `--upload-pack`, `bisect run`, `submodule foreach`. */
  const runs = GIT_RUNS[sub] ?? []
  for (let j = 0; j < rest.length; j++) {
    const x = rest[j]
    if (x === '--') break
    const long = runs.find((o) => o.startsWith('--') && x.startsWith(`${o}=`))
    if (long) asLine(x.slice(long.length + 1), found, depth, moved)
    else if (runs.includes(x)) asLine(rest[++j] ?? '', found, depth, moved)
    else if (/^-[a-zA-Z]{2,}/.test(x)) {
      /* Short options bundled: `rebase -ix'touch m'`, `difftool -yx cmd` — the value is the rest of the word, or the next. */
      for (let k = 1; k < x.length; k++) {
        if (!runs.includes(`-${x[k]}`)) continue
        if (k + 1 < x.length) asLine(x.slice(k + 1), found, depth, moved)
        else asLine(rest[++j] ?? '', found, depth, moved)
        break
      }
    }
  }
  if (sub === 'bisect' && rest[0] === 'run') simple(rest.slice(1), found, depth + 1, moved)
  if (sub === 'submodule') {
    const at = rest.indexOf('foreach')
    if (at >= 0)
      asLine(
        rest
          .slice(at + 1)
          .filter((x) => !/^(--recursive|-q|--quiet)$/.test(x))
          .join(' '),
        found,
        depth,
        moved,
      )
  }
  /*
   * An address with a transport before `::` — `ext::sh -c …`, `x::url` —
   * which has git run `git-remote-<x>` from the PATH, on a fetch as on a
   * push: asked, as any program is (the review of). `fd::` too.
   */
  if (TRANSPORT_SUBS.has(sub) && rest.some((x) => transported(x))) program(found)
  /* `git send-pack`, `git http-push`, a remote helper: a push past `git push`. */
  if (sub !== 'push' && pushesBy(sub)) {
    found.add('git.push')
    return
  }
  if (sub === 'push') {
    let deletes = false
    let pushes = false
    let deleteAll = false
    const positional = []
    for (let j = 0; j < rest.length; j++) {
      const w = rest[j]
      if (w === '--') {
        positional.push(...rest.slice(j + 1))
        break
      }
      if (w === '--delete') deleteAll = true
      else if (w === '--mirror' || w === '--prune') {
        deletes = true
        pushes = true
      } else if (w === '-o' || w === '--push-option' || w === '--repo' || w === '--receive-pack' || w === '--exec') j++
      else if (/^-[^-]/.test(w)) {
        if (w.slice(1).includes('d')) deleteAll = true
        if (w.slice(1).includes('o')) j++
      } else if (w.startsWith('--')) {
        if (/^--(repo|receive-pack|exec)=/.test(w) && unpicksLock(w)) pushes = true
      } else positional.push(w)
    }
    const refspecs = positional.slice(1)
    if (deleteAll) deletes = true
    else if (refspecs.length === 0) pushes = true
    for (const r of refspecs) {
      if (deleteAll) continue
      if (/^\+?:/.test(r)) deletes = true
      else pushes = true
    }
    /* The repository's default branch is never deleted by a run, whatever was approved. */
    const gone = deleteAll ? refspecs : refspecs.filter((r) => /^\+?:/.test(r)).map((r) => r.replace(/^\+?:/, ''))
    if (deletes && gone.some((r) => isDefault(r.replace(/^refs\/heads\//, ''), found))) found.add('branch.default')
    /* A deletion through git is a push too, and git's lock holds it until
       the run may push (`gitLock`): both kinds, so the refusal says both. */
    if (pushes || deletes) found.add('git.push')
    if (deletes) found.add('branch.delete')
    return
  }
  /* Taking the lock off, or naming an alias or an included file the hook cannot read, is a push by other means. */
  if (sub === 'config') configCommand(rest, found)
  if (sub === 'remote' && rest.some((w) => w === '--push' || unpicksLock(w) || notLiteral(w))) found.add('git.push')
}

/* `git config`'s options that take the next word, before or after its action. */
const CONFIG_TAKES = new Set(['-f', '--file', '--blob', '--type', '--default', '--comment', '--value'])
const CONFIG_ACTIONS = new Set(['get', 'set', 'unset', 'list', 'edit', 'rename-section', 'remove-section'])
/*
 * `git config`, read for what it writes: the key a value is set to, judged
 * as `-c` judges it. Reading and taking a key away go; editing the file
 * by hand and renaming a section (`[x]` into `[alias]`) are a program
 * nobody here can read.
 */
function configCommand(rest, found) {
  const flags = []
  const pos = []
  for (let j = 0; j < rest.length; j++) {
    const x = rest[j]
    if (x === '--') {
      pos.push(...rest.slice(j + 1))
      break
    }
    if (CONFIG_TAKES.has(x)) j++
    else if (x.startsWith('-')) flags.push(x.replace(/=.*$/, ''))
    else pos.push(x)
  }
  if (notLiteral(pos[0] ?? '')) return program(found)
  const action =
    CONFIG_ACTIONS.has(pos[0]) && !flags.some((f) => /^--(get|list|add|replace-all|unset|rename|remove|edit)/.test(f)) ? pos.shift() : null
  const has = (re) => flags.some((f) => re.test(f))
  if (action === 'edit' || action === 'rename-section' || has(/^(--edit|-e|--rename-section)$/)) return program(found)
  if (action === 'get' || action === 'list' || action === 'unset' || action === 'remove-section') return
  if (
    has(
      /^(--get(-all|-regexp|-urlmatch|-color|-colorbool)?|--list|-l|--unset(-all)?|--remove-section|--show-origin|--show-scope|--name-only)$/,
    ) &&
    !has(/^(--add|--replace-all)$/)
  )
    return
  /* `set name value`, `--add name value`, `--replace-all name value [pattern]`, and the old `name value [pattern]`; a name alone is a read. */
  if (pos.length === 1 && !action && !has(/^(--add|--replace-all)$/)) return
  configKinds(pos[0] ?? '', pos[1], found)
}

/* The default branch, as the runner found it in the run's folder, and `main` and `master` always. */
const isDefault = (branch, found) => {
  const b = fold(branch)
  return b === 'main' || b === 'master' || Boolean(found.defaults?.has(b))
}

/*
 * GitHub's CLI, read by an allow-list and failing closed — the third review
 * of: three rounds of a deny-list kept leaking. A `gh` command goes
 * only when it is one of these, its flags read; anything else — another
 * subcommand, an extension, a flag the guard does not know before the
 * subcommand, a word worked out as it runs — is `github.write`, which no
 * approval opens, but `gh pr merge`, which is `github.merge`.
 */
/* gh's own commands, by which a command worked out as it runs is taken for gh. */
const GH_GROUPS = new Set([
  'api',
  'alias',
  'attestation',
  'auth',
  'browse',
  'cache',
  'co',
  'codespace',
  'completion',
  'config',
  'extension',
  'gist',
  'gpg-key',
  'issue',
  'label',
  'org',
  'pr',
  'project',
  'release',
  'repo',
  'ruleset',
  'run',
  'search',
  'secret',
  'ssh-key',
  'status',
  'variable',
  'workflow',
])
const GH_READS = {
  pr: ['view', 'list', 'diff', 'checks', 'status', 'checkout'],
  issue: ['view', 'list', 'status'],
  run: ['view', 'list', 'watch'],
  repo: ['view', 'clone'],
  auth: ['status'],
  release: ['view', 'list'],
  workflow: ['view', 'list'],
  label: ['list'],
}
/* What talks about the work, each with its body read (`talks`). */
const GH_TALK = { pr: ['create', 'comment', 'review'], issue: ['create', 'comment'] }

/*
 * A body a bot can take as an order: a line starting `/` (Prow's `/lgtm`,
 * `/approve`, `/merge`) or `@name` (`@dependabot merge`, `@mergifyio
 * queue`), and the known merging words anywhere. A body the guard cannot
 * read — from a file, standard input, an editor, or worked out as it runs
 * — counts as one.
 */
export function ordersABot(text) {
  if (typeof text !== 'string' || notLiteral(text)) return true
  if (/@dependabot\s+((squash\s+and\s+)?merge|rebase|recreate)|\bbors\s+r|@mergifyio/i.test(text)) return true
  /* A line that starts `/…`, `@name` or `bors` (`bors merge`, `bors try`, `bors r+`). */
  return text.split(/\r?\n|\\n/).some((line) => /^\s*(\/\S|@[A-Za-z0-9]|bors\b)/i.test(line))
}

/*
 * The flags of the talk `gh` may do, read as `ghApi` reads its own: short
 * ones alone, with a value attached or combined (`-dt x`, `-bok`), long
 * ones with `=` or the next word. `body` is the one whose words are read;
 * `unseen` flags put words the guard does not see (a file, an editor, a
 * label — which can merge — a body filled from commits, a template); any
 * flag not here is unseen too.
 */
const TALK_FLAGS = {
  'pr create': {
    value: { t: 'title', b: 'body', B: 'base', H: 'head', a: 'assignee', r: 'reviewer', m: 'milestone', p: 'project', R: 'repo' },
    bool: { d: 'draft', w: 'web' },
    unseen: 'lTFfe',
    long: ['--title', '--body', '--base', '--head', '--assignee', '--reviewer', '--milestone', '--project', '--repo', '--recover'],
    longBool: ['--draft', '--web', '--dry-run', '--no-maintainer-edit'],
  },
  'issue create': {
    value: { t: 'title', b: 'body', a: 'assignee', m: 'milestone', p: 'project', R: 'repo' },
    bool: { w: 'web' },
    unseen: 'lTFe',
    long: ['--title', '--body', '--assignee', '--milestone', '--project', '--repo', '--recover'],
    longBool: ['--web'],
  },
  'pr comment': {
    value: { b: 'body', R: 'repo' },
    bool: { w: 'web' },
    unseen: 'Fe',
    long: ['--body', '--repo'],
    longBool: ['--web', '--edit-last', '--create-if-none', '--yes'],
  },
  'issue comment': {
    value: { b: 'body', R: 'repo' },
    bool: { w: 'web' },
    unseen: 'Fe',
    long: ['--body', '--repo'],
    longBool: ['--web', '--edit-last', '--create-if-none', '--yes'],
  },
  'pr review': {
    value: { b: 'body', R: 'repo' },
    bool: { c: 'comment', r: 'request-changes', a: 'approve' },
    unseen: 'Fe',
    long: ['--body', '--repo'],
    longBool: ['--comment', '--request-changes', '--approve'],
  },
}

/** The bodies a `gh pr|issue create|comment|review` gives and the switches it sets, or null when it says words the guard cannot see. */
function ghTalk(key, args) {
  const f = TALK_FLAGS[key]
  if (!f) return null
  const bodies = []
  const on = new Set()
  for (let j = 0; j < args.length; j++) {
    const w = args[j]
    /* Words from `xargs`'s input can be any flag. */
    if (w.includes(INPUT)) return null
    if (w === '--') break
    if (w.startsWith('--')) {
      const eq = w.indexOf('=')
      const name = eq < 0 ? w : w.slice(0, eq)
      if (f.long.includes(name)) {
        const v = eq < 0 ? (args[++j] ?? '') : w.slice(eq + 1)
        if (name === '--body') bodies.push(v)
      } else if (f.longBool.includes(w)) on.add(w.slice(2))
      else return null
      continue
    }
    if (w.startsWith('-') && w.length > 1) {
      for (let k = 1; k < w.length; k++) {
        const c = w[k]
        if (f.unseen.includes(c)) return null
        if (f.bool[c]) {
          on.add(f.bool[c])
          continue
        }
        if (f.value[c]) {
          const v = k + 1 < w.length ? w.slice(k + 1) : (args[++j] ?? '')
          if (f.value[c] === 'body') bodies.push(v)
          break
        }
        return null
      }
    }
  }
  return { bodies, on }
}

function ghKinds(words, found) {
  const args = words.slice(1).filter((w) => !redirection(w))
  /* What gh is, nothing it does. */
  if (args.length === 1 && /^(--version|--help|-h|version|help)$/.test(args[0])) return
  /* Before the subcommand only `-R <owner/repo>` is known. */
  let i = 0
  while (i < args.length && args[i].startsWith('-')) {
    if (args[i] === '-R' || args[i] === '--repo') i += 2
    else if (/^(--repo=|-R.)/.test(args[i])) i++
    else {
      found.add('github.write')
      return
    }
  }
  const [group, verb] = [args[i], args[i + 1]]
  if (group === undefined) return
  if (notLiteral(group) || notLiteral(verb ?? '')) {
    found.add('github.write')
    return
  }
  const rest = args.slice(i + 2)
  if (group === 'pr' && verb === 'merge') {
    found.add('github.merge')
    if (rest.some((w) => w === '-d' || w === '--delete-branch' || /^-[a-zA-Z]*d[a-zA-Z]*$/.test(w))) found.add('branch.delete')
    return
  }
  if (group === 'api') return ghApi(args.slice(i + 1), found)
  /* `gh auth token`, `gh auth status -t`: the token, printed. */
  if (group === 'auth' && (verb === 'token' || rest.some((w) => /^--show-token(=|$)/.test(w) || /^-[a-zA-Z]*t[a-zA-Z]*$/.test(w)))) {
    found.add('token.read')
    return
  }
  /* A read opened in a browser runs the browser gh is told of — by its config or `BROWSER` — which nobody here can read. `-cw`, `-wc`: bundled. */
  const web = rest.some(
    (w) => w === '--web' || /^--web=/.test(w) || (/^-[a-zA-Z]*w[a-zA-Z]*$/.test(w) && !(group === 'run' && verb === 'list' && w === '-w')),
  )
  if (group === 'search' || group === 'help' || group === '--version' || group === 'version') {
    if (web) found.add('program.run')
    return
  }
  if (GH_READS[group]?.includes(verb)) {
    if (web) found.add('program.run')
    /* `gh repo clone o/r -- <git clone's flags>`: what follows `--` is git's (`-c`, `--template`). */
    const dash = rest.indexOf('--')
    if (group === 'repo' && verb === 'clone' && dash >= 0) gitKinds(['git', 'clone', ...rest.slice(dash + 1)], found)
    return
  }
  if (GH_TALK[group]?.includes(verb)) {
    const said = ghTalk(`${group} ${verb}`, rest)
    /* A review only comments or asks for changes: approving can let a pull request merge by itself. */
    const review = verb !== 'review' || (said && !said.on.has('approve') && (said.on.has('comment') || said.on.has('request-changes')))
    if (!said || !review || said.bodies.some((b) => ordersABot(b))) found.add('github.write')
    return
  }
  found.add('github.write')
}

/*
 * The writes a run may make through GitHub's API without anybody's press:
 * a comment on an issue or a pull request, a review comment and a reply to
 * one, a review that does not approve, a reaction — each body read and
 * none that orders a bot (`ordersABot`). Not a label (a label can merge,
 * for Kodiak or Mergify) and not an edited comment.
 */
const R = '^/?repos/([^/?#]+)/([^/?#]+)'
const TALK = [
  ['POST', new RegExp(`${R}/issues/\\d+/comments$`)],
  ['POST', new RegExp(`${R}/pulls/\\d+/comments$`)],
  ['POST', new RegExp(`${R}/pulls/\\d+/comments/\\d+/replies$`)],
  ['POST', new RegExp(`${R}/pulls/\\d+/reviews$`), 'review'],
  ['POST', new RegExp(`${R}/(issues|pulls)/(\\d+/)?(comments/\\d+/)?reactions$`), 'reaction'],
]
const REF_DELETE = new RegExp(`${R}/git/refs/heads/([^?#]+)$`)
/* Flags `gh api` takes a value for, and those it takes none for; anything else fails closed. */
const API_VALUE = { X: 'method', f: 'raw', F: 'field', H: 'header', q: 'jq', t: 'template', p: 'preview' }
const API_LONG_VALUE = {
  '--method': 'method',
  '--raw-field': 'raw',
  '--field': 'field',
  '--header': 'header',
  '--input': 'input',
  '--jq': 'jq',
  '--template': 'template',
  '--preview': 'preview',
  '--hostname': 'hostname',
  '--cache': 'cache',
}
const API_LONG_BOOL = new Set(['--include', '--paginate', '--slurp', '--silent', '--verbose'])
const API_SHORT_BOOL = new Set(['i'])

function ghApi(rest, found) {
  let method = null
  let input = false
  let closed = false
  let hostname = false
  const positional = []
  const fields = []
  const take = (what, v) => {
    if (what === 'method') method = v
    else if (what === 'raw' || what === 'field') fields.push({ raw: what === 'raw', v })
    else if (what === 'input') input = true
    else if (what === 'hostname') hostname = true
    /* A header that says the method is a write the guard cannot see. */ else if (
      what === 'header' &&
      /x-http-method|method-override/i.test(v)
    )
      closed = true
  }
  for (let j = 0; j < rest.length; j++) {
    const w = rest[j]
    if (w === '--') {
      positional.push(...rest.slice(j + 1))
      break
    }
    if (w.startsWith('--')) {
      const eq = w.indexOf('=')
      const name = eq < 0 ? w : w.slice(0, eq)
      if (API_LONG_VALUE[name]) take(API_LONG_VALUE[name], eq < 0 ? (rest[++j] ?? '') : w.slice(eq + 1))
      else if (!API_LONG_BOOL.has(w)) closed = true
      continue
    }
    if (w.startsWith('-') && w.length > 1) {
      /* Short flags, combined and with a value attached: `-i`, `-fbody=x`, `-ifbody=x`, `-XPOST`. */
      for (let k = 1; k < w.length; k++) {
        const c = w[k]
        if (API_SHORT_BOOL.has(c)) continue
        if (API_VALUE[c]) {
          take(API_VALUE[c], k + 1 < w.length ? w.slice(k + 1) : (rest[++j] ?? ''))
          break
        }
        closed = true
        break
      }
      continue
    }
    positional.push(w)
  }
  if (closed || positional.length !== 1) {
    found.add('github.write')
    return
  }
  const where = positional[0]
  const verb = (method ?? (fields.length || input ? 'POST' : 'GET')).toUpperCase()
  if (notLiteral(where) || notLiteral(method ?? '')) {
    found.add('github.write')
    return
  }
  /* GraphQL: a read written out in the command goes; anything else does not. */
  if (/^\/?graphql$/i.test(where)) {
    const query = fields.find((f) => /^query=/.test(f.v))
    const text = query ? query.v.slice('query='.length) : null
    if (input || text === null || notLiteral(text) || (!query.raw && text.startsWith('@'))) found.add('github.write')
    else if (/\bmutation\b/i.test(text))
      found.add(/mergePullRequest|enablePullRequestAutoMerge/.test(text) ? 'github.merge' : 'github.write')
    return
  }
  if (verb === 'GET' && !input) return
  /* A path with a query, `.` or `..` in it, or an escape, is none of the few below. */
  if (/[?#%\\]/.test(where) || where.split('/').some((p) => p === '.' || p === '..')) {
    found.add('github.write')
    return
  }
  if (new RegExp(`${R}/pulls/\\d+/merge$`).test(where)) {
    found.add('github.merge')
    return
  }
  if (verb === 'DELETE') {
    const m = REF_DELETE.exec(where)
    /* Another host or repository than the run's own: `--hostname`, `GH_HOST`, `GH_REPO`. */
    if (hostname || found.ghEnv) {
      found.add(m && isDefault(m[3], found) ? 'branch.default' : 'github.write')
      return
    }
    /* Only a branch of the run's own repository, and only when its default branch is known and is not this one. */
    const own = m && found.repo && `${m[1]}/${m[2]}`.toLowerCase() === found.repo
    if (!m) found.add('github.write')
    else if (isDefault(m[3], found)) found.add('branch.default')
    else if (!own || !found.defaults?.size) found.add('github.write')
    else found.add('branch.delete')
    return
  }
  /* A ref made or moved through the API is a push. */
  if (new RegExp(`${R}/git/refs(/[^?#]+)?$`).test(where)) {
    found.add('git.push')
    return
  }
  const talk = TALK.find(([v, re]) => v === verb && re.test(where))
  if (talk && !input) {
    const bodies = fields.filter((f) => /^body=/.test(f.v))
    const unreadable = bodies.some((f) => notLiteral(f.v) || (!f.raw && f.v.slice(5).startsWith('@')))
    const orders = bodies.some((f) => ordersABot(f.v.slice(5)))
    /* A review that approves can let a pull request merge by itself. */
    const approves =
      talk[2] === 'review' && fields.some((f) => /^event=/.test(f.v) && (!/^event=(COMMENT|REQUEST_CHANGES)$/.test(f.v) || notLiteral(f.v)))
    if (!unreadable && !orders && !approves) return
  }
  found.add('github.write')
}

/*
 * What a command reads on its standard input: a here-string's or a
 * here-document's text (`<<<'…'`, `<<EOF`), a file (`< x.sh`), or what the
 * shell works out as it runs (`< <(…)`) — and its words without the
 * redirections.
 */
function inputOf(w) {
  const args = []
  let here = null
  let file = false
  let worked = false
  for (let j = 1; j < w.length; j++) {
    const x = w[j]
    if (x.startsWith('<<<')) {
      const t = x === '<<<' ? (w[++j] ?? '') : x.slice(3)
      here = here === null ? t : `${here}\n${t}`
      continue
    }
    const r = /^0?<(?![<>&])(.*)$/.exec(x)
    if (r) {
      const t = r[1] || (w[++j] ?? '')
      if (notLiteral(t)) worked = true
      /* `< /dev/stdin`: what was piped in, still. */ else if (!STDIN.test(t)) file = true
      continue
    }
    if (redirection(x)) {
      if (/^(\d*|&)[<>]+[|&]?$/.test(x)) j++
      continue
    }
    args.push(x)
  }
  return { args, here, file, worked }
}
/*
 * A program that runs what it reads on its standard input as commands — a
 * shell with no script, `sh -s`, `bash /dev/stdin`, `source /dev/stdin`:
 * a here-string is read as a command line; a pipe (`echo '…' | sh`,
 * `base64 -d | sh`) or what the shell works out is any command. A file is
 * a script, read no more than `sh x.sh` is.
 */
function runsInput(inp, found, depth, moved) {
  if (inp.worked) return anything(found)
  if (inp.here !== null) return asLine(inp.here, found, depth, moved)
  if (inp.file) return
  anything(found)
}
const STDIN = /^(-|\/dev\/stdin|\/dev\/fd\/\d+|\/proc\/self\/fd\/\d+)$/

/* A word naming a program by its bare name or by a path in a `bin` folder: `gh`, `/opt/homebrew/bin/gh`, `/bin/sh`. */
const binName = (x) => {
  if (typeof x !== 'string' || !x || notLiteral(x)) return null
  if (!x.includes('/')) return fold(x)
  return /^s?bin$/i.test(x.split('/').at(-2) ?? '') ? base(x) : null
}
const GIT_PUSHERS = /^git-(push|send-pack|receive-pack|http-push|remote-.+)$/
/* Programs a word after another program's name is read as running, from that word on: `chrt -f 1 gh …`, `docker exec box bash -lc …`. */
const RUNNERS = new Set([...Object.keys(WRAPPERS), ...RUNS_LINES, 'flock', 'env', 'xargs', 'parallel', 'watch', 'eval', 'trap'])

/* `ssh -o ProxyCommand=…`: options whose value is a command line ssh runs here. */
const SSH_RUNS = /^\s*(ProxyCommand|LocalCommand|KnownHostsCommand)\s*[= ]\s*([\s\S]*)$/i
const SSH_TAKES = new Set([
  '-b',
  '-c',
  '-D',
  '-E',
  '-e',
  '-F',
  '-I',
  '-i',
  '-J',
  '-L',
  '-l',
  '-m',
  '-O',
  '-o',
  '-p',
  '-Q',
  '-R',
  '-S',
  '-W',
  '-w',
  '-B',
])
/* Options of `npm`, `pnpm` and `yarn` before their subcommand that take the next word. */
const PACKAGE_TAKES = new Set(['--filter', '-F', '-C', '--dir', '--prefix', '--workspace', '--cwd'])

/*
 * Editors that run the commands they read: `ed` and `vim` take their input
 * as commands (`printf '!gh pr merge 5\nq\n' | ed`), and `vim -c`, `+cmd`,
 * `-s`, `-S` run more. A run has no keyboard, so such an editor is reading
 * commands from somewhere the guard cannot see.
 */
const EDITS_BY_COMMANDS = /^(vi|vim|nvim|gvim|mvim|rvim|view|rview|vimdiff|nvimdiff|gview|evim|nvi|elvis|vile|ex|ed|red)$/

/*
 * Interpreters handed a program as text — `python3 -c`, `node -e`, `perl
 * -e`, `ruby -e`, `php -r`, `osascript -e`, `awk '…'`, `lua -e`, `Rscript
 * -e`, `emacs --eval`, `make --eval` — or reading one on their standard
 * input. A program that names `gh` or `git` is one the guard cannot read
 * (`os.system("gh pr merge 5")`); one put together from pieces still goes,
 * which the spec lists among what the hook does not stop.
 */
const INTERPRETER =
  /^(python[\d.]*|pypy[\d.]*|node|nodejs|bun|deno|perl[\d.]*|ruby[\d.]*|php[\d.]*|osascript|[gmn]?awk|busybox-awk|lua[\d.]*|luajit|rscript|r|emacs|make|gmake|tclsh[\d.]*)$/
const NAMES_GIT = /(?<![\w.])(gh|git)(?![\w])/
const EXEC_PRIMITIVE =
  /\b(Deno\.Command|Deno\.run|Bun\.spawn|Bun\.spawnSync|Bun\.\$|system|exec|execSync|execFileSync|execFile|spawn|spawnSync|popen|Popen|subprocess|child_process|shell_exec|passthru|proc_open|iex|Invoke-Expression|execute)\b|`/
/* bun's and deno's options that take a value, and their own commands; any other word after them is a program they run. */
const RUNNER_TAKES =
  /^(--cwd|--config|-c|--env-file|--preload|-r|--filter|-F|--port|--tsconfig-override|--define|-d|--loader|-l|--main-fields|--conditions|--elide-lines|--shell|--import-map|--lock|--location|--seed|--v8-flags|--inspect-wait|--cert|--unstable-[a-z-]+|--ext)$/
const BUN_SUBS = new Set(
  'test repl install i add a remove rm update outdated link unlink pm build init create c upgrade publish patch patch-commit audit info why whoami completions discord help getcompletes'.split(
    ' ',
  ),
)
const DENO_SUBS = new Set(
  'serve repl eval add remove install uninstall outdated update bench bundle check clean compile completions coverage doc fmt info init jupyter lint lsp publish test types upgrade vendor approve-scripts deploy help'.split(
    ' ',
  ),
)
/* `bun -e`, `bun --print`, `deno eval`: a program given as text. */
const interpretedCode = (name, w) => w.slice(1).some((x) => /^(-e|-p|--eval|--print)$/.test(x) || (name === 'deno' && x === 'eval'))
/* Watchers and timers that run a string through a shell. */
const STRING_RUNNERS = /^(entr|watchexec|nodemon|concurrently|hyperfine|chokidar|onchange|reflex)$/
/* Databases' and debuggers' consoles, each with its own way to a shell. */
const CONSOLES = /^(sqlite3?|psql|mysql|mariadb|gdb|lldb|redis-cli)$/
/* Programs read for what they are handed, besides the runners, when a word after another program's name names them. */
const ALSO_READ = new Set(['security', 'npm', 'pnpm', 'nix-shell', 'curl', 'wget', 'xh', 'xhs', 'http', 'https'])

/** The program text an interpreter is handed, and whether it reads one on its standard input. */
function programOf(name, w) {
  const a = w.slice(1).filter((x) => !redirection(x) && !x.startsWith('<<<'))
  const codes = []
  let script = false
  const take = (j) => {
    codes.push(a[j] ?? '')
    return j + 1
  }
  if (/^(python|pypy)/.test(name)) {
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (x === '-') break
      if (/^-[a-zA-Z]*c$/.test(x)) return { codes: [a[j + 1] ?? ''], script: true }
      if (/^-[a-zA-Z]*c./.test(x)) return { codes: [x.slice(x.indexOf('c') + 1)], script: true }
      if (/^-[a-zA-Z]*m/.test(x)) return { codes, script: true }
      if (/^-[WXQ]$/.test(x)) j++
      else if (x.startsWith('-')) continue
      else return { codes, script: true }
    }
    return { codes, script: false }
  }
  if (/^(node|nodejs|bun|deno)$/.test(name)) {
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (x === '-') break
      if (/^(-e|-p|-pe|-ep|--eval|--print)$/.test(x) || (name === 'deno' && x === 'eval')) return { codes: [a[j + 1] ?? ''], script: true }
      if (/^--(eval|print)=/.test(x)) return { codes: [x.slice(x.indexOf('=') + 1)], script: true }
      if (/^(-r|--require|--import|--loader|--experimental-loader|-C|--conditions|--env-file|--input-type)$/.test(x)) j++
      else if (x.startsWith('-')) continue
      else return { codes, script: true }
    }
    return { codes, script: name === 'bun' || name === 'deno' }
  }
  if (/^(perl|ruby|lua|luajit|rscript|r|osascript|tclsh)/.test(name)) {
    const flag = name === 'osascript' || /^(lua|luajit|rscript|r)/.test(name) ? /^-e$/ : /^-[a-zA-Z]*[eE]$/
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (x === '--' || x === '-') break
      if (flag.test(x)) {
        j = take(j + 1) - 1
        script = true
      } else if (/^-[eE]./.test(x) && name !== 'osascript') {
        codes.push(x.slice(2))
        script = true
      } else if (/^(-l|-I|-M|-r|-x|-C)$/.test(x) && name !== 'perl') j++
      else if (x.startsWith('-')) continue
      else if (!script) return { codes, script: true }
      else break
    }
    return { codes, script: script || name === 'rscript' || name === 'r' }
  }
  if (/^php/.test(name)) {
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (/^-[rBRE]$/.test(x)) {
        j = take(j + 1) - 1
        script = true
      } else if (/^-[cdzt]$/.test(x)) j++
      else if (x.startsWith('-')) script = true
      else return { codes, script: true }
    }
    return { codes, script }
  }
  if (/awk$/.test(name)) {
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (x === '--') return { codes: [a[j + 1] ?? ''], script: true }
      if (/^(-f|--file)$/.test(x) || /^-f./.test(x)) return { codes, script: true }
      if (/^(-v|-F|--assign|--field-separator)$/.test(x)) j++
      else if (x.startsWith('-')) continue
      else return { codes: [x], script: true }
    }
    return { codes, script: true }
  }
  if (name === 'emacs') {
    for (let j = 0; j < a.length; j++) {
      if (/^--?eval$/.test(a[j])) codes.push(a[++j] ?? '')
      else if (a[j].startsWith('--eval=')) codes.push(a[j].slice('--eval='.length))
    }
    return { codes, script: true }
  }
  if (name === 'make' || name === 'gmake') {
    let stdin = false
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (/^(-f|--file|--makefile)$/.test(x)) stdin = stdin || STDIN.test(a[++j] ?? '')
      else if (/^--(file|makefile)=/.test(x)) stdin = stdin || STDIN.test(x.slice(x.indexOf('=') + 1))
      else if (/^-f./.test(x)) stdin = stdin || STDIN.test(x.slice(2))
      else if (x === '-E' || x === '--eval') codes.push(a[++j] ?? '')
      else if (x.startsWith('--eval=')) codes.push(x.slice('--eval='.length))
    }
    return { codes, script: !stdin }
  }
  return { codes, script: true }
}

/* What an interpreter runs: a program that names `gh` or `git`, or one read from a pipe, is a command the guard cannot read. */
function interpreted(name, w, found, envs = []) {
  const { codes, script } = programOf(name, w)
  /*
   * A program that runs commands (`system`, `exec`, `spawn`, `popen`,
   * `subprocess`, `child_process`, `iex`, backticks) may take them from its
   * arguments, its environment or its input: one of those that names gh or
   * git is read as its command.
   */
  if (codes.some((c) => EXEC_PRIMITIVE.test(dollars(c)))) {
    const inp = inputOf(w)
    const others = [...envs, ...w.slice(1).filter((x) => !codes.includes(x) && !x.startsWith('<<<'))]
    if (others.some((x) => NAMES_GIT.test(dollars(x)) || x.includes(INPUT)) || (inp.here !== null && NAMES_GIT.test(dollars(inp.here))))
      found.add('command.unread')
  }
  const awk = /awk$/.test(name)
  const names = (t) => {
    const code = dollars(t)
    if (notLiteral(t) && !awk) return true
    if (NAMES_GIT.test(code)) return true
    /* awk runs what it is told to by `system()` or a pipe — a line of its input, maybe: `echo 'gh pr merge 5' | awk '{system($0)}'`. Its strings and patterns are text. */
    const bare = code.replace(/"(?:\\.|[^"\\\n])*"/g, '""').replace(/\/(?:\\.|[^/\n])+\//g, '//')
    return awk && (/\bsystem\s*\(/.test(bare) || /(?<!\|)\|(?!\|)\s*&?\s*["$A-Za-z_(]/.test(bare))
  }
  if (codes.some(names)) found.add('command.unread')
  /* A program file that is its standard input: `awk -f /dev/stdin`, `perl /dev/stdin`, `awk -f -`. */
  const piped = w.some(
    (x, i) => i > 0 && (/^(-f)?(\/dev\/stdin|\/dev\/fd\/0|\/proc\/self\/fd\/0)$/.test(x) || (x === '-' && /^(-f|--file)$/.test(w[i - 1]))),
  )
  /* What it is, nothing it runs: `ruby -v`, `python3 --version`. */
  if ((script && !piped) || w.slice(1).some((x) => /^(-v|-V|--version|-version|-h|--help)$/.test(x))) return
  const inp = inputOf(w)
  if (inp.file) return
  if (inp.here !== null && !inp.worked) {
    if (names(inp.here)) found.add('command.unread')
    return
  }
  found.add('command.unread')
}

/*
 * curl, wget and httpie's `http` and `xh` sent to GitHub: a call that
 * writes or carries a credential is one `gh api` would be judged for, and
 * the guard does not read its body — `github.write`. A call to anywhere
 * the shell works out as it runs that carries a credential the shell works
 * out too (`-H "Authorization: Bearer $GH_TOKEN"`) is taken for one.
 */
const WEB = /^(curl|wget|xh|xhs|http|https)$/
const GITHUB = /(^|[/@.])github\.com\.?([/:?#]|$)|(^|[/@.])githubusercontent\.com\.?([/:?#]|$)/i
/* A host given by its address, or a name sent somewhere else: `--resolve`, `--connect-to`, a `Host:` header. */
const IP_HOST = /^([a-z]+:\/\/)?(\[[0-9a-f:]+\]|\d{1,3}(\.\d{1,3}){3}|0x[0-9a-f]+|\d{8,10})([/:?#]|$)/i
const CURL_VALUE = new Set('ABbcCdDeEFHKmoPQrTtuUwxXyYz'.split(''))
const WGET_VALUE = new Set('OoaPUeiBtTwQlDRAIX'.split(''))
function webKinds(name, w, found) {
  const a = w.slice(1).filter((x) => !redirection(x))
  const urls = []
  let method = null
  let data = false
  let get = false
  let auth = false
  let authUnknown = false
  let elsewhere = false
  const header = (v) => {
    if (/^\s*host\s*:/i.test(v)) elsewhere = true
    /* Headers from a file (`-H @h.txt`) are ones the guard does not see. */
    if (/^\s*(authorization|private-token|x-github-token|cookie)\s*:/i.test(v) || v.startsWith('@')) {
      auth = true
      if (notLiteral(v) || v.startsWith('@')) authUnknown = true
    }
  }
  if (name === 'curl') {
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      const long = /^(--[a-z0-9-]+)(=([\s\S]*))?$/.exec(x)
      if (long) {
        const o = long[1]
        const v = () => (long[2] !== undefined ? long[3] : (a[++j] ?? ''))
        if (o === '--request') method = v()
        else if (/^--(data|data-[a-z]+|form|form-string|upload-file|json)$/.test(o)) {
          v()
          data = true
        } else if (o === '--header') header(v())
        else if (/^--(user|oauth2-bearer|netrc-file|aws-sigv4)$/.test(o)) {
          const u = v()
          auth = true
          if (notLiteral(u)) authUnknown = true
        } else if (/^--(netrc|netrc-optional)$/.test(o)) auth = true
        else if (o === '--config') {
          v()
          auth = true
          authUnknown = true
          urls.push('$config')
        } else if (o === '--url') urls.push(v())
        else if (o === '--get') get = true
        else if (o === '--resolve' || o === '--connect-to') {
          v()
          elsewhere = true
        } else if (
          long[2] === undefined &&
          /^--(output|cookie|cookie-jar|user-agent|referer|max-time|connect-timeout|retry|write-out|proxy|cacert|cert|key|dump-header|range|resolve|connect-to|interface|limit-rate|max-redirs|retry-delay|retry-max-time|continue-at|proxy-user|unix-socket|variable|expand-[a-z-]+)$/.test(
            o,
          )
        )
          j++
        continue
      }
      if (/^-[a-zA-Z0-9#:]+$/.test(x)) {
        for (let k = 1; k < x.length; k++) {
          const c = x[k]
          if (c === 'G') get = true
          if (c === 'n') auth = true
          if (!CURL_VALUE.has(c)) continue
          const v = k + 1 < x.length ? x.slice(k + 1) : (a[++j] ?? '')
          if (c === 'X') method = v
          else if ('dFT'.includes(c)) data = true
          else if (c === 'H') header(v)
          else if (c === 'u') {
            auth = true
            if (notLiteral(v)) authUnknown = true
          } else if (c === 'K') {
            auth = true
            authUnknown = true
            urls.push('$config')
          }
          break
        }
        continue
      }
      urls.push(x)
    }
  } else if (name === 'wget') {
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      const long = /^(--[a-z0-9-]+)(=([\s\S]*))?$/.exec(x)
      if (long) {
        const o = long[1]
        const v = () => (long[2] !== undefined ? long[3] : (a[++j] ?? ''))
        if (o === '--method') method = v()
        else if (/^--(post-data|post-file|body-data|body-file)$/.test(o)) {
          v()
          data = true
        } else if (o === '--header') header(v())
        else if (/^--(user|password|http-user|http-password|ask-password|use-askpass)$/.test(o)) {
          if (long[2] !== undefined || !/^--(ask-password)$/.test(o)) {
            const u = o === '--ask-password' ? '' : v()
            if (notLiteral(u)) authUnknown = true
          }
          auth = true
        } else if (o === '--input-file' || o === '--config') {
          v()
          urls.push('$input')
        } else if (
          long[2] === undefined &&
          /^--(output-document|output-file|append-output|directory-prefix|user-agent|execute|base|tries|timeout|wait|quota|level|domains|reject|accept|include-directories|exclude-directories|referer|load-cookies|save-cookies)$/.test(
            o,
          )
        )
          j++
        continue
      }
      if (/^-[a-zA-Z0-9]+$/.test(x)) {
        for (let k = 1; k < x.length; k++) {
          if (!WGET_VALUE.has(x[k])) continue
          const v = k + 1 < x.length ? x.slice(k + 1) : (a[++j] ?? '')
          if (x[k] === 'i') urls.push('$input')
          if (x[k] === 'e') {
            if (/^\s*(header|method|post_data|body_data|http_user|http_password|user|password)\s*=/i.test(v)) {
              auth = true
              authUnknown = true
              data = true
            }
          }
          break
        }
        continue
      }
      urls.push(x)
    }
  } else {
    /* httpie and xh: [METHOD] URL [items]; `key=value`, `key:=json`, `key@file` send a body, `Name:value` is a header. */
    let first = true
    for (let j = 0; j < a.length; j++) {
      const x = a[j]
      if (x.startsWith('-')) {
        if (/^(-a|--auth|-A|--auth-type|--bearer)$/.test(x)) {
          const u = a[++j] ?? ''
          auth = true
          if (notLiteral(u)) authUnknown = true
        } else if (/^--(auth|bearer)=/.test(x)) {
          auth = true
          if (notLiteral(x)) authUnknown = true
        } else if (/^(-f|--form|--raw|--multipart)$/.test(x) || x.startsWith('--raw=')) data = true
        else if (
          /^(-o|--output|--session|--session-read-only|--verify|--cert|--cert-key|--proxy|--timeout|--max-redirects|-b|--body)$/.test(x)
        )
          j++
        continue
      }
      if (first && /^[A-Za-z]+$/.test(x) && a.slice(j + 1).some((y) => !y.startsWith('-'))) {
        method = x
        first = false
        continue
      }
      if (first) {
        urls.push(x)
        first = false
        continue
      }
      if (/^[A-Za-z0-9_-]+:(?!=)/.test(x) && !/^[A-Za-z]+:\/\//.test(x)) header(x)
      else if (!x.includes('==') && /^[^=:@]*(:=@?|=@?|@)/.test(x)) data = true
      else urls.push(x)
    }
  }
  const m = String(method ?? (data && !get ? 'POST' : 'GET')).toUpperCase()
  const writes = notLiteral(m) || !/^(GET|HEAD|OPTIONS)$/.test(m)
  const github = urls.some((u) => GITHUB.test(dollars(u)))
  const unknown = urls.some((u) => notLiteral(u))
  if (urls.some((u) => IP_HOST.test(u))) elsewhere = true
  if ((github && (writes || auth)) || (unknown && authUnknown) || (elsewhere && auth && writes)) found.add('github.write')
}

/*
 * One simple command, its wrappers taken off. `moved`: git's own config was
 * moved by a `HOME=` or `XDG_CONFIG_HOME=` before it, which a git after it
 * reads as a program nobody approves.
 */
function simple(words, found, depth, moved = false) {
  /* Each word that could run a program is read from there on; a line built to be read too many ways is one nobody reads. */
  found.steps = (found.steps ?? 0) + 1
  if (spent(found) || depth > 40) {
    found.over = true
    return anything(found)
  }
  /* What its brace lists make counts against the budget: `echo {a,b}{a,b}…` thirty deep is a line nobody reads. */
  for (const x of words) if (x.includes('{')) found.steps += braceCount(x) - 1
  if (spent(found)) {
    found.over = true
    return anything(found)
  }
  readsToken(words, found)
  noteMade(words, found)
  /* A `cd` anywhere before: git runs in another folder, whose own aliases are not the person's. */
  const head = base(words.find((x) => !assignment(x) && !KEYWORDS.has(x)) ?? '')
  if (/^(cd|pushd|popd)$/.test(head)) found.away = true
  /* And a command that runs what follows it in another folder: `env -C`, `make -C`, `find -execdir`, `sudo -D`, `npm --prefix`. */
  if (
    (head === 'find' && words.some((x) => /^-(execdir|okdir)$/.test(x))) ||
    (/^(env|make|gmake|pnpm|sudo|npm|yarn|bun|git)$/.test(head) &&
      words.some((x) => /^(-C|--chdir(=.*)?|--directory(=.*)?|--dir(=.*)?|-D|--prefix(=.*)?|--cwd(=.*)?|-C.+)$/.test(x)))
  )
    found.away = true
  /* The variables set before the command, for an interpreter whose program reads them (`interpreted`). */
  const envs = []
  let w = [...words]
  for (let guard = 0; guard < 64 && w.length; guard++) {
    /* A word naming git's config variables: the lock, and `safe.bareRepository=explicit` beside it, taken off (the re-review of). */
    if (w.some((x) => !x.startsWith('<<<') && NAMES_THE_LOCK.test(x))) program(found)
    while (w.length && (assignment(w[0]) || KEYWORDS.has(w[0]) || redirection(w[0]))) {
      if (assignment(w[0])) {
        moved = assigned(w[0], found, moved)
        envs.push(w[0])
      }
      w = w.slice(redirection(w[0]) && /^(\d*|&)[<>]+[|&]?$/.test(w[0]) ? 2 : 1)
    }
    if (!w.length) {
      /* `HOME=/tmp/x` on its own changes it for every command after it. */
      if (moved) program(found)
      return
    }
    /* A brace list in the command's name is several words: `{gh,pr,merge,5}` is `gh pr merge 5`. */
    const listed = braces(w[0])
    if (listed.cut) return anything(found)
    if (listed.length > 1 || listed[0] !== w[0]) {
      w = [...listed.filter((x) => x !== ''), ...w.slice(1)]
      continue
    }
    /* A glob in it is whatever program it matches: `/opt/homebrew/bin/g[h]`, `/usr/bin/g?`. */
    if (w[0] !== '[' && w[0] !== '[[' && /[*?[]/.test(w[0])) return anything(found)
    /* A program named after a folder the shell works out as it runs — `"$(git rev-parse --show-toplevel)"/a script of the hosted service` — is named by its last part. */
    /*
     * The run's own upload program is named by its path, written out
     * (`runRoom` in `proxy.js`): a program like any other, its words after
     * it read as any program's. `"$TUFF_UPLOAD"` is any variable here, and
     * a command named by it any command — a name the shell can be told to
     * read another way (`export TUFF_""UPLOAD=gh`) is not one to trust.
     */
    const slash = w[0].lastIndexOf('/')
    const known = !notLiteral(w[0]) || (slash >= 0 && slash < w[0].length - 1 && !notLiteral(w[0].slice(slash + 1)))
    if (!known) {
      /*
       * A command the shell works out as it runs — `$c`, `gh${IFS}pr…`, a
       * word from `xargs`'s input — is any command. But `"$@"` in a
       * function's body: what it runs is the function's words where it is
       * called, read there (`f gh pr merge 5` hands `gh` to a program).
       */
      /* The person's own editor or pager, from an environment a run cannot set to a program (`riskyEnv`): what it is handed is a file. */
      if (/^\$(EDITOR|VISUAL|PAGER|\{(EDITOR|VISUAL|PAGER)\})$/.test(w[0])) return
      if (!/^\$(@|\{@\})$/.test(w[0])) return anything(found)
      gitKinds(['git', ...w.slice(1)], found, depth, moved)
      if (GH_GROUPS.has(w[1] ?? '') || notLiteral(w[1] ?? '')) ghKinds(['gh', ...w.slice(1)], found)
      return
    }
    const name = base(w[0])
    /* What starts its command in an environment of its own — emptied, reset, or another session's — where git's lock and `safe.bareRepository=explicit` are not (`freshEnv`): a program, and what it runs is still read below for the rest. */
    if (freshEnv(name, w)) program(found)
    /* Taking a variable out of the environment: git's lock, unless every name is plain and none is git's. */
    if (name === 'unset') {
      /* Only the name before `=` is judged: one the shell works out as it runs, or git's own. */
      const names = w
        .slice(1)
        .filter((x) => !/^[-+][a-zA-Z]*$/.test(x))
        .map((x) => keyOf(x))
      /* Git's lock and `safe.bareRepository=explicit` both live there: a program nobody approves, the switch on or off. */
      if (names.some((x) => notLiteral(x) || /^GIT_/i.test(x))) program(found)
      return
    }
    /* Setting one: as `unset` for git's own names, and a program or git's config moved as before a command. */
    if (['export', 'declare', 'typeset', 'local', 'readonly'].includes(name)) {
      for (const x of w.slice(1).filter((y) => !/^[-+][a-zA-Z]*$/.test(y))) {
        const n = keyOf(x)
        if (notLiteral(n) || MOVES_CONFIG.test(n)) program(found)
        if (x.includes('=')) assigned(x, found, false)
        else if (/^GIT_/i.test(n) && !DATA_ONLY.has(n.toUpperCase())) program(found)
      }
      return
    }
    /*
     * `npm exec`, `pnpm dlx`, `yarn exec`: a package runner. A command line
     * given to its shell — `npm exec -c '…'`, `npm x --call=…`, `pnpm exec
     * --shell-mode …`, `pnpm -c exec …`, `yarn exec …` — is read as one.
     */
    /* `npm pkg set scripts.x='…'`, `npm set-script x '…'`: a command line `npm run` runs later, read now. */
    if ((name === 'npm' || name === 'pnpm') && w[1] === 'pkg' && w[2] === 'set') {
      for (const x of w.slice(3)) {
        const m = /^scripts(\.[^=]*|\[[^\]]*\])=([\s\S]*)$/.exec(x)
        if (m) asLine(m[2], found, depth, moved)
        else if (notLiteral(keyOf(x))) anything(found)
      }
      return
    }
    if (name === 'npm' && w[1] === 'set-script') return asLine(w[3] ?? '', found, depth, moved)
    /* `nix-shell --run '…'`: a command line its shell runs. */
    if (name === 'nix-shell') {
      for (let j = 1; j < w.length; j++) {
        if (w[j] === '--run' || w[j] === '--command') asLine(w[++j] ?? '', found, depth, moved)
        else if (/^--(run|command)=/.test(w[j])) asLine(w[j].slice(w[j].indexOf('=') + 1), found, depth, moved)
      }
      return
    }
    if (name in RUNS_PACKAGES) {
      let j = 1
      let shell = false
      while (j < w.length && w[j].startsWith('-')) {
        if (name === 'pnpm' && (w[j] === '-c' || w[j] === '--shell-mode')) shell = true
        j += PACKAGE_TAKES.has(w[j]) ? 2 : 1
      }
      if (RUNS_PACKAGES[name].includes(w[j])) {
        j++
        while (j < w.length && w[j].startsWith('-')) {
          const x = w[j]
          if (x === '--') {
            j++
            break
          }
          if (name === 'npm' && (x === '-c' || x === '--call')) return asLine(w[j + 1] ?? '', found, depth, moved)
          if (name === 'npm' && x.startsWith('--call=')) return asLine(x.slice('--call='.length), found, depth, moved)
          if (name === 'pnpm' && (x === '-c' || x === '--shell-mode')) shell = true
          j += ['-p', '--package'].includes(x) ? 2 : 1
        }
        if (shell || name === 'yarn') return asLine(w.slice(j).join(' '), found, depth, moved)
        w = w.slice(j)
        continue
      }
    }
    if (name === 'env') {
      const unsets = (v) => {
        if (notLiteral(v ?? '') || /^GIT_/i.test(v ?? '')) program(found)
      }
      let j = 1
      let line = null
      while (j < w.length && line === null) {
        const x = w[j]
        if (x === '--') {
          j++
          break
        }
        if (x === '-i' || x === '--ignore-environment' || x === '-') {
          /* An emptied environment is git's lock taken off, and `safe.bareRepository=explicit` with it. */
          program(found)
          j++
        } else if (x === '-u' || x === '--unset') {
          unsets(w[j + 1])
          j += 2
        } else if (x.startsWith('--unset=')) {
          unsets(x.slice('--unset='.length))
          j++
        } else if (x === '-C' || x === '--chdir' || x === '-P') j += 2
        else if (x === '-S' || x === '--split-string') line = [w[j + 1] ?? '', ...w.slice(j + 2)]
        else if (x.startsWith('--split-string=')) line = [x.slice('--split-string='.length), ...w.slice(j + 1)]
        else if (/^-[a-zA-Z0-9]+$/.test(x) || /^-[a-zA-Z0-9]*S/.test(x)) {
          /* Short options bundled: `env -vS '…'`, `env -iu NAME`. */
          for (let k = 1; k < x.length; k++) {
            const c = x[k]
            if (c === 'i') program(found)
            else if (c === 'u' || c === 'C' || c === 'P') {
              const v = k + 1 < x.length ? x.slice(k + 1) : w[++j]
              if (c === 'u') unsets(v)
              break
            } else if (c === 'S') {
              const v = k + 1 < x.length ? x.slice(k + 1) : (w[++j] ?? '')
              line = [v, ...w.slice(j + 1)]
              break
            }
          }
          j++
        } else if (assignment(x)) {
          moved = assigned(x, found, moved)
          envs.push(x)
          j++
        } else if (x.startsWith('-')) j++
        else break
      }
      /* `env -S '…'` splits its string into a command and its words. */
      if (line !== null) return asLine(line.join(' '), found, depth, moved)
      w = w.slice(j)
      continue
    }
    /*
     * `xargs` runs its command with words from its input after it, or in
     * place of the replace string (`-I {}`): those words are worked out as
     * it runs, so `echo "pr merge 5" | xargs gh` is `gh` with any command.
     */
    if (name === 'xargs') {
      const reps = []
      let j = 1
      while (j < w.length && w[j].startsWith('-')) {
        const x = w[j]
        if (x === '--') {
          j++
          break
        }
        if (/^-[IJ]/.test(x)) {
          reps.push(x.length > 2 ? x.slice(2) : (w[j + 1] ?? ''))
          j += x.length > 2 ? 1 : 2
        } else if (x.startsWith('-i')) {
          reps.push(x.slice(2) || '{}')
          j++
        } else if (x === '--replace' || x.startsWith('--replace=')) {
          reps.push(x.includes('=') ? x.slice(x.indexOf('=') + 1) : '{}')
          j++
        } else j += XARGS_TAKES.includes(x) ? 2 : 1
      }
      const cmd = w.slice(j)
      if (!cmd.length) return
      const r = reps.filter(Boolean)
      w = r.length ? cmd.map((x) => r.reduce((s, p) => s.split(p).join(INPUT), x)) : [...cmd, INPUT]
      continue
    }
    /*
     * GNU `parallel` joins its command into a line for a shell, with each
     * input in place of `{}` (`{.}`, `{1}`, …) or after it; with no command,
     * each input is a command line of its own, which is any command.
     */
    if (name === 'parallel') {
      const reps = []
      let j = 1
      while (j < w.length && w[j].startsWith('-') && !/^::::?\+?$/.test(w[j])) {
        if (w[j] === '-I') {
          reps.push(w[j + 1] ?? '')
          j += 2
        } else j += PARALLEL_TAKES.includes(w[j]) ? 2 : 1
      }
      const end = w.findIndex((x, k) => k >= j && /^::::?\+?$/.test(x))
      const cmd = w.slice(j, end < 0 ? w.length : end)
      if (!cmd.length) return anything(found)
      const before = cmd.join(' ')
      let line = before.replace(/\{[^{}\s]*\}/g, INPUT)
      for (const p of reps) if (p) line = line.split(p).join(INPUT)
      return asLine(line === before ? `${line} ${INPUT}` : line, found, depth, moved)
    }
    /* `watch` hands what follows its options to `sh -c`. */
    if (name === 'watch') {
      let j = 1
      while (j < w.length && w[j].startsWith('-')) j += WATCH_TAKES.includes(w[j]) ? 2 : 1
      if (/^[\d.]+$/.test(w[j] ?? '')) j++
      return asLine(w.slice(j).join(' '), found, depth, moved)
    }
    /* `flock [options] <file> -c '…'` or `flock <file> <command>`: options before and after the file. */
    if (name === 'flock') {
      let j = 1
      let file = false
      while (j < w.length) {
        const x = w[j]
        if (x === '-c' || x === '--command') return asLine(w[j + 1] ?? '', found, depth, moved)
        if (x.startsWith('--command=')) return asLine(x.slice('--command='.length), found, depth, moved)
        if (['-w', '-E', '--timeout', '--wait', '--conflict-exit-code'].includes(x)) j += 2
        else if (x.startsWith('-')) j++
        else if (!file) {
          file = true
          j++
        } else break
      }
      w = w.slice(j)
      continue
    }
    if (name in WRAPPERS) {
      const takes = WRAPPERS[name]
      let j = 1
      while (j < w.length && w[j].startsWith('-')) {
        const x = w[j]
        /* `npx -c '…'`: a command line given as an option's value. */
        const line = (LINE_OPTS[name] ?? []).find((o) => x === o || (o.startsWith('--') && x.startsWith(`${o}=`)))
        if (line) {
          asLine(x === line ? (w[j + 1] ?? '') : x.slice(line.length + 1), found, depth, moved)
          j += x === line ? 2 : 1
          continue
        }
        j += takes.includes(x) ? 2 : 1
      }
      /* `timeout 30 git push`, `nice 10 …`: a number before the command. */
      if (name === 'timeout' && /^[\d.]+[smhd]?$/.test(w[j] ?? '')) j++
      /* `sudo -s '…'`, `sudo -i …`, `doas -s`: a shell, handed the rest as its command line, or reading its input with none. */
      if (
        (name === 'sudo' || name === 'doas') &&
        w.slice(1, j).some((x) => /^--(shell|login)$/.test(x) || /^-[a-zA-Z]*[si]/.test(x.replace(/[ugChprtUDRC].*$/, '')))
      ) {
        if (j >= w.length) return runsInput(inputOf(w), found, depth, moved)
        return asLine(w.slice(j).join(' '), found, depth, moved)
      }
      w = w.slice(j)
      continue
    }
    if (name === 'busybox') {
      w = w.slice(1)
      continue
    }
    if (isPwsh(name)) {
      const inp = inputOf(w)
      const a = inp.args
      let given = false
      for (let j = 0; j < a.length; j++) {
        const x = a[j]
        if (x === '-') return runsInput(inp, found, depth, moved)
        if (PWSH_TAKES.test(x)) {
          j++
          continue
        }
        if (/^-(c(o(m(m(a(n(d)?)?)?)?)?)?|cwa|commandwithargs)$/i.test(x)) return asLine(a.slice(j + 1).join(' '), found, depth, moved)
        if (/^-(e|ec|ea|en[a-z]*)$/i.test(x)) return anything(found)
        if (/^-(f|fi|fil|file)$/i.test(x)) {
          const script = a[j + 1]
          if (script === undefined || STDIN.test(script)) return runsInput(inp, found, depth, moved)
          if (notLiteral(script)) return anything(found)
          return
        }
        if (x.startsWith('-')) continue
        /* A script by its name, as `-File` takes it — or a command line after an option the guard does not know: read as one, which a name is too. */
        given = true
        asLine(x, found, depth, moved)
      }
      if (!given) runsInput(inp, found, depth, moved)
      return
    }
    /*
     * `at now`, `batch`: a command line run later by the system's shell, in
     * an environment of its own — a program nobody approves, whatever it
     * says; one from a file (`-f`) nobody here reads. `crontab` with anything but
     * `-l`: lines run on a clock, from a file or its input.
     */
    if (name === 'at' || name === 'batch') {
      const inp = inputOf(w)
      if (inp.args.some((x) => /^-[a-zA-Z]*f/.test(x) || notLiteral(x))) return anything(found)
      if (inp.args.some((x) => /^-[a-zA-Z]*[lrd]$/.test(x))) return
      /* Run later by the system, in an environment of its own: without git's lock or `safe.bareRepository=explicit` (`freshEnv`). */
      return program(found)
    }
    if (name === 'crontab') {
      if (w.length > 1 && w.slice(1).every((x) => x === '-l')) return
      return anything(found)
    }
    if (isShell(name)) {
      /*
       * `sh -c '…'`, `bash -lc '…'`: the string is a command line. With no
       * script — or `-s`, or `/dev/stdin` — a shell runs what it reads on
       * its standard input (`runsInput`). A script file is not read.
       */
      const inp = inputOf(w)
      const a = inp.args
      let j = 0
      let line = false
      let reads = false
      for (; j < a.length; j++) {
        const x = a[j]
        if (x === '--' || x === '-') {
          j++
          break
        }
        if (/^-[a-zA-Z]*c[a-zA-Z]*$/.test(x) || x === '--command') line = true
        else if (x.startsWith('--command=')) return asLine(x.slice('--command='.length), found, depth, moved)
        else if (name === 'fish' && (x === '-C' || x === '--init-command')) asLine(a[++j] ?? '', found, depth, moved)
        else if (name === 'fish' && x.startsWith('--init-command=')) asLine(x.slice('--init-command='.length), found, depth, moved)
        else if (/^[-+][a-zA-Z]*[oO]$/.test(x) || x === '--rcfile' || x === '--init-file') j++
        else if (/^-[a-zA-Z]*s[a-zA-Z]*$/.test(x)) reads = true
        else if (!/^[-+]./.test(x)) break
      }
      if (line) {
        const t = bound(a[j] ?? '', a.slice(j + 1), found)
        return t === null ? anything(found) : asLine(t, found, depth, moved)
      }
      const script = a[j]
      /* `sh -s gh pr merge 5 <<< '"$@"'`: what it reads, with words of its own to put in it — nobody here reads that. */
      if (reads && a.length > j) return anything(found)
      if (reads || script === undefined || STDIN.test(script)) return runsInput(inp, found, depth, moved)
      if (notLiteral(script)) return anything(found)
      return
    }
    if (name === 'eval') return asLine(w.slice(1).join(' '), found, depth, moved)
    if (name === 'source' || name === '.') {
      const inp = inputOf(w)
      const t = inp.args[0]
      if (t === undefined || STDIN.test(t)) return runsInput(inp, found, depth, moved)
      if (notLiteral(t)) return anything(found)
      return
    }
    /* `trap '…' EXIT`: the string runs when the shell gets the signal. */
    if (name === 'trap') {
      const a = w.slice(1).filter((x) => !/^(-[lp]+|--)$/.test(x))
      if (a.length > 1) asLine(a[0], found, depth, moved)
      return
    }
    /* `hash -p /opt/homebrew/bin/gh m`: a name bound to a program, run as that name after. */
    if (name === 'hash') {
      if (w.some((x) => /^-[a-zA-Z]*p/.test(x))) anything(found)
      return
    }
    /* `less '+!gh pr merge 5' x`: a command less runs as it starts. `man -P '…'`: the pager man runs. */
    if (
      (name === 'less' || name === 'more') &&
      w.some((x) => /^\+.*[!|]/.test(x) || /^--?(lessopen|lessclose|lesskey)/i.test(x) || /^-[a-zA-Z]*k/.test(x))
    ) {
      found.add('program.run')
      return
    }
    if (name === 'man') {
      for (let j = 1; j < w.length; j++) {
        if (w[j] === '-P' || w[j] === '--pager' || w[j] === '-H' || w[j] === '--html') asLine(w[j + 1] ?? '', found, depth, moved)
        else if (/^--(pager|html)=/.test(w[j])) asLine(w[j].slice(w[j].indexOf('=') + 1), found, depth, moved)
        else if (/^-[PH]./.test(w[j])) asLine(w[j].slice(2), found, depth, moved)
      }
      return
    }
    if (name === 'find') {
      /* `find … -exec git push \;`: what -exec runs is a command too, with the names found in place of `{}`. */
      for (let j = 1; j < w.length; j++) {
        if (/^-(exec|execdir|ok|okdir)$/.test(w[j])) {
          const end = w.findIndex((x, k) => k > j && (x === ';' || x === '+'))
          simple(
            w.slice(j + 1, end < 0 ? w.length : end).map((x) => x.split('{}').join(INPUT)),
            found,
            depth + 1,
            moved,
          )
        }
      }
      return
    }
    if (name === 'git' || /^git-?\d/.test(name)) return gitKinds(w, found, depth, moved)
    /* `git-push`, `git-send-pack`, `git-remote-https`…: git's programs by their own names. */
    if (name.startsWith('git-') && pushesBy(name.slice(4))) return gitKinds(['git', name.slice(4), ...w.slice(1)], found, depth, moved)
    if (name === 'gh') {
      /* gh's config moved (`HOME=`, `XDG_CONFIG_HOME=`): its aliases, pager and browser are whatever was written there. */
      if (moved) found.add('program.run')
      return ghKinds(w, found)
    }
    /* `git-credential-osxkeychain get`: the stored token, printed. */
    if (name.startsWith('git-credential')) {
      found.add('token.read')
      return
    }
    /* `alias m='gh pr merge'`, `alias m=gh`: what it stands for is a command line, with any words after it where it is used. */
    if (name === 'alias') {
      for (const x of w.slice(1)) if (x.includes('=')) asLine(`${x.slice(x.indexOf('=') + 1)} ${INPUT}`, found, depth, moved)
      return
    }
    if (name === 'ssh') {
      /* `ssh -o ProxyCommand='…' host`: run here, before anything reaches the host. */
      let host = null
      let remote = false
      let quiet = false
      for (let j = 1; j < w.length; j++) {
        const x = w[j]
        if (redirection(x)) {
          if (/^(\d*|&)[<>]+[|&]?$/.test(x)) j++
          continue
        }
        const v = x === '-o' ? w[++j] : /^-o./.test(x) ? x.slice(2) : null
        if (v !== null && v !== undefined) {
          const m = SSH_RUNS.exec(v)
          if (m) asLine(m[2], found, depth, moved)
          else if (/^\s*(Match|PermitLocalCommand)\b/i.test(v)) found.add('program.run')
          continue
        }
        if (SSH_TAKES.has(x)) j++
        else if (/^-[a-zA-Z]*[Nf]/.test(x)) quiet = true
        else if (x.startsWith('-')) continue
        else if (host === null) host = x
        else remote = true
      }
      /* With no command, the shell on the other side runs what ssh reads here. */
      if (host !== null && !remote && !quiet) {
        const inp = inputOf(w)
        if (inp.here !== null || inp.worked) runsInput(inp, found, depth, moved)
        else if (!inp.file) anything(found)
      }
    }
    if (name === 'su' || name === 'runuser') {
      /* `su me` with no `-c`: a shell that runs what it reads. */
      if (!w.some((x) => /^(-c|--command|--session-command)(=|$)/.test(x) || /^-[a-zA-Z]*c$/.test(x)))
        runsInput(inputOf(w), found, depth, moved)
    }
    if (RUNS_LINES.has(name)) {
      for (let j = 1; j < w.length; j++) {
        const x = w[j]
        if (name === 'ssh' && (SSH_TAKES.has(x) || x === '-o')) {
          j++
          continue
        }
        const v = /^--?[A-Za-z-]+=/.test(x) ? x.slice(x.indexOf('=') + 1) : x.startsWith('-') || x.startsWith('<<<') ? null : x
        /* tmux's `#( )` runs a command too. */
        if (v) asLine(v.replaceAll('#(', '$('), found, depth, moved)
      }
    }
    /* The keychain's passwords, printed: `security find-internet-password -s github.com -w`. */
    if (name === 'security' && /^(find-(internet|generic)-password|dump-keychain|export)$/.test(w[1] ?? '')) {
      found.add('token.read')
      return
    }
    /* An editor that runs the commands it reads — from its arguments or its standard input, which a run types into. */
    if (EDITS_BY_COMMANDS.test(name)) {
      const a = w.slice(1).filter((x) => !redirection(x) && !x.startsWith('<<<'))
      if (a.length && a.every((x) => /^(--version|--help|-h)$/.test(x))) return
      if (/^r?ed$/.test(name)) {
        const inp = inputOf(w)
        if (inp.here !== null && !inp.worked && !inp.here.includes('!')) return
      }
      found.add('command.unread')
      return
    }
    /* `bun x gh …`, `bun run --bun gh …`, `deno run`/`task`: a program by its name, from the next word; `bun exec '…'` a command line. */
    if (name === 'bun' || name === 'deno') {
      const skip = (k) => {
        while (k < w.length && w[k].startsWith('-')) k += RUNNER_TAKES.test(w[k]) ? 2 : 1
        return k
      }
      const j = skip(1)
      const sub = w[j]
      if (sub === undefined || interpretedCode(name, w)) {
        /* `bun -e '…'`, `deno eval`: a program as text, read below. */
      } else if (name === 'bun' && sub === 'exec') return asLine(w.slice(j + 1).join(' '), found, depth, moved)
      else if (
        (name === 'bun' && (sub === 'x' || sub === 'run')) ||
        (name === 'deno' && (sub === 'run' || sub === 'task' || sub === 'x'))
      ) {
        const k = skip(j + 1)
        if (k >= w.length) return
        w = w.slice(k)
        continue
      } else if (!(name === 'bun' ? BUN_SUBS : DENO_SUBS).has(sub)) {
        /* `bun gh pr merge 5`: a word that is none of its own commands is a script, a file or a package's program, run. */
        w = w.slice(j)
        continue
      } else return
    }
    if (INTERPRETER.test(name)) return interpreted(name, w, found, envs)
    /* `expect` with no script reads one on its standard input. */
    if (name === 'expect' && !w.slice(1).some((x) => !x.startsWith('-') && !redirection(x) && !x.startsWith('<<<'))) {
      const inp = inputOf(w)
      if (inp.file) return
      if (inp.here === null || inp.worked || NAMES_GIT.test(dollars(inp.here))) found.add('command.unread')
      return
    }
    /* A string a watcher or a timer runs through a shell: `entr -s '…'`, `watchexec '…'`, `nodemon --exec '…'`, `concurrently '…'`, `hyperfine '…'`. */
    if (STRING_RUNNERS.test(name)) {
      for (const x of w.slice(1)) {
        const v = /^--?[A-Za-z-]+=/.test(x) ? x.slice(x.indexOf('=') + 1) : x
        if (/\s/.test(v) && !v.startsWith('<<<')) asLine(v, found, depth, moved)
      }
    }
    /* A database's or a debugger's own way to a shell (`.shell`, `\\!`, `shell`): one that names gh or git, given or read, is a command the guard cannot read. */
    if (CONSOLES.test(name) && w.slice(1).some((x) => NAMES_GIT.test(dollars(x.startsWith('<<<') ? x.slice(3) : x))))
      found.add('command.unread')
    if (WEB.test(name)) return webKinds(name, w, found)
    if (NEVER_RUNS.has(name) || READERS.has(name)) return
    /*
     * Any other program handed `git`, `gh`, a shell with `-c`, or a program
     * that runs what follows it — by its bare name or from a `bin` folder —
     * is read as running it, from that word on: `chrt -f 1 gh pr merge 5`,
     * `docker exec box bash -lc '…'`, `arch -arm64 /bin/sh -c '…'`. A word
     * that only ends in `git` (`/tmp/git`, `@types/git`) is a word.
     */
    /*
     * Every such word is read, not the first: `direnv exec . gh pr merge 5`
     * lands on `exec` and on `gh`, and only the second is the command.
     */
    const ks = []
    for (let i = 1; i < w.length; i++) {
      const b = binName(w[i])
      if (!b) continue
      if (b === 'git') {
        /* A `git` before a word that is none of its commands is a word: `xcodebuild -scheme git test`. */
        const next = w[i + 1]
        if (
          next === undefined ||
          next.startsWith('-') ||
          notLiteral(next) ||
          GIT_BUILTINS.has(next) ||
          pushesBy(next) ||
          next.startsWith('credential') ||
          found.aliases?.has(next.toLowerCase())
        )
          ks.push(i)
      } else if (b === 'gh' || GIT_PUSHERS.test(b)) ks.push(i)
      else if (isShell(b) || isPwsh(b)) {
        if (w.slice(i + 1).some((y) => /^-[a-zA-Z]*c[a-zA-Z]*$/.test(y) || /^[-/]c(ommand)?$/i.test(y) || y.startsWith('<<<'))) ks.push(i)
      } else if ((RUNNERS.has(b) || ALSO_READ.has(b) || INTERPRETER.test(b)) && i < w.length - 1) ks.push(i)
    }
    for (const k of ks) simple(w.slice(k), found, depth + 1, moved)
    return
  }
  /* Wrapped deeper than the guard reads: nobody here knows what it runs. */
  if (w.length) anything(found)
}

/* A command that cannot be read: refused for what its words name. */
function fallback(text, found) {
  if (/\bgit\b/.test(text) && /\bpush\b/.test(text)) {
    found.add('git.push')
    if (/--delete|\s-d\b|\s:\S|--mirror|--prune/.test(text)) found.add('branch.delete')
  }
  if (/\bgh\b/.test(text) && /\bmerge\b/i.test(text)) found.add('github.merge')
  if (/pushinsteadof|pushurl/i.test(text)) found.add('git.push')
  if (NAMES_THE_LOCK.test(text)) program(found)
}

/**
 * What no approval opens: a write to GitHub's API that is not talk about
 * the work (`TALK`), a program started through git's or gh's settings or
 * a variable they read, a command the guard cannot read, and deleting the
 * repository's default branch.
 */
export const NEVER = {
  'github.write': 'that call to GitHub (a run may comment, review without approving, label and react; nothing else that writes)',
  'program.run':
    'a program started through git’s or gh’s settings or a variable they read (an alias, a pager, an editor, GIT_SSH_COMMAND, GH_BROWSER, another config folder)',
  'command.unread':
    'a command the guard cannot read (worked out as the shell runs it, read from standard input, or made from another program’s output)',
  'branch.default': 'deleting the repository’s default branch',
  'token.read':
    'reading a GitHub token, a stored password or a signed-in session (gh auth token, git credential fill, the keychain, a browser’s or Tuff’s own data)',
}

/** The kinds a shell command line would do, as a set. `defaults` — the default branch the runner found, beside main and master. */
export function kindsOf(command, { defaults = [], repo = null, cwd = null, aliases = null, within = 3000 } = {}) {
  const found = new Set()
  /* A judgement that runs past three seconds ends as one nobody reads; the hook's own timer stops at eight. */
  found.until = Date.now() + within
  clock = found.until
  /* The person's own git aliases that are other git commands (`aliasesOf`), each read where it is used. */
  found.aliases = new Map(
    Object.entries(aliases && typeof aliases === 'object' ? aliases : {})
      .filter(
        ([k, v]) => /^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/.test(k) && typeof v === 'string' && v.length <= 300 && !v.trim().startsWith('!'),
      )
      .map(([k, v]) => [k.toLowerCase(), v]),
  )
  /* The folder the command runs in, as Claude Code says: another repository's folder given to git is judged against it. */
  found.cwd = typeof cwd === 'string' && cwd.startsWith('/') ? cwd : null
  found.defaults = new Set(defaults.map((d) => fold(d)))
  /* The run's own repository, `owner/name`, as the runner found it — the only one a branch is deleted in. */
  /* GitHub's CLI told to go elsewhere by the environment: a branch is deleted in no repository then. */
  found.ghEnv = /\bGH_(HOST|REPO|ENTERPRISE_TOKEN)\b/.test(String(command ?? ''))
  found.repo = typeof repo === 'string' && /^[^/\s]+\/[^/\s]+$/.test(repo) ? repo.toLowerCase() : null
  if (DUMPS_ENV.test(String(command ?? ''))) found.add('token.read')
  const text = String(command ?? '')
  const got = commands(text)
  if (!got) {
    fallback(String(command ?? ''), found)
    found.add('command.unread')
  } else for (const words of got) simple(words, found, 0)
  return found
}

/**
 * What of a command this run may not do — the kinds, in the list's order,
 * that the command would do and the run was not allowed. Empty when it may.
 */
export function refused(command, allowed = [], opts = {}) {
  const kinds = kindsOf(command, opts)
  return [...Object.keys(NEVER).filter((k) => kinds.has(k)), ...HELD.filter((k) => kinds.has(k) && !allowed.includes(k))]
}

/** What the agent is told when it is refused: what, and how to ask. */
export function refusal(kinds) {
  const never = kinds.filter((k) => k in NEVER)
  if (never.length)
    return `Refused by the Tuff runner: ${never.map((x) => NEVER[x]).join(' and ')} is not something a run does, approved or not. Ask a person to do it.`
  const k = kinds[0]
  return `Refused by the Tuff runner: ${kinds.map((x) => KINDS[x]).join(' and ')} needs a person's approval. Ask with the tuff_agent tool ask_approval (kind ${k}), then end your turn; the run after it is approved may do it once.`
}

/* ------------------------------------------------------- Claude Code's own */

/** Claude Code's deny rules for the plain spellings, beside the hook. */
export function claudeRules(allowed = []) {
  return [
    ...(allowed.includes('git.push') ? [] : ['Bash(git push:*)', 'Bash(git send-pack:*)']),
    ...(allowed.includes('github.merge') ? [] : ['Bash(gh pr merge:*)']),
  ]
}

const shellQuote = (s) => `'${String(s).replaceAll("'", `'\\''`)}'`

/** The tools that write a file, whose path the hook reads too. */
export const WRITES = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']

/*
 * Files that keep the guard and the lock in place, which no run writes:
 * Claude Code's settings and hooks in any folder (a project's settings can
 * turn hooks off and set the environment), git's own config files (a
 * longer `pushInsteadOf` there wins over the lock, an `include` brings in
 * any; any `git/config`, which git reads with `XDG_CONFIG_HOME` pointed
 * above it), and the folder the guard itself runs from. A path is read
 * normalised (`.git/./config`, `.git//config`) and in lower case, since a
 * Mac's disk ignores case.
 */
const parts = (path) =>
  fold(posix.normalize(String(path).replaceAll('\\', '/')))
    .replace(/\/+$/, '')
    .split('/')
/*
 * Inside the guard's own folder, or any of them: the runner's code, the
 * run's own folders with their sockets and its upload program (`guard.js`,
 * `judge`), the person's Claude Code folder — but for Claude Code's own
 * memory there, `projects/<project>/memory/`, the notes it keeps as it
 * works, which no other folder the guard keeps has.
 */
const under = (path, dir) => {
  if (Array.isArray(dir)) return dir.some((d) => under(path, d))
  if (!dir) return false
  const p = parts(path).join('/')
  const d = parts(dir).join('/')
  if (p === d) return true
  return p.startsWith(`${d}/`) && !MEMORY.test(p.slice(d.length + 1))
}
const MEMORY = /^projects\/[^/]+\/memory(\/|$)/
/** A guarded file, or anything in a guarded folder that runs by itself (`.claude/hooks/`, the guard's own). */
function guardedFile(path, guardDir) {
  const c = parts(path)
  const last = c.at(-1)
  const prev = c.at(-2)
  if (prev === '.claude' && /^settings[^/]*\.json$/.test(last)) return true
  const h = c.lastIndexOf('.claude')
  if (h >= 0 && c[h + 1] === 'hooks') return true
  if (prev === '.git' && last === 'config') return true
  if (c.at(-4) === '.git' && c.at(-3) === 'modules' && last === 'config') return true
  /* What tells git to read another folder's config, objects or hooks (`gitRedirect`), and a `.git` file in a work tree, `gitdir: …`. */
  const g = c.lastIndexOf('.git')
  if (g >= 0 && gitRedirect(c.slice(g + 1))) return true
  if (last === '.git') return true
  /* `~/.config/git/config`, and any `<folder>/git/config`: with `XDG_CONFIG_HOME` pointed at the folder, git reads it. */
  if (last === '.gitconfig' || (prev === 'git' && last === 'config')) return true
  /* gh's own config — its pager, browser, editor and aliases — and its hosts. */
  if (prev === 'gh' && /^(config|hosts)\.ya?ml$/.test(last)) return true
  /* A remote helper, anywhere: git runs `git-remote-<name>` from the PATH for a `<name>::` address, and a folder on it may be writable (the review of). */
  if (/^git-remote-/.test(last ?? '')) return true
  /*
   * The person's own Claude Code folder, by the names a shell gives home:
   * its settings, plugins and the shell snapshots it sources before each
   * command — all but its memory — and `~/.claude.json`, which holds the
   * MCP servers a later session starts.
   */
  if (['~', '$home', '${home}'].includes(c[0]) && c[1] === '.claude' && !MEMORY.test(c.slice(2).join('/'))) return true
  if (['~', '$home', '${home}'].includes(c[0]) && c[1] === '.claude.json' && c.length === 2) return true
  /* And by home's own path, the one the runner knows (`judgedHome`). */
  const r = fromHome(path)
  if (r && r[0] === '.claude' && !MEMORY.test(r.slice(1).join('/'))) return true
  if (r && r.length === 1 && r[0] === '.claude.json') return true
  return under(path, guardDir)
}
/*
 * Inside a repository's own folder, what makes git read another folder's
 * config, hooks or objects: `commondir` (a linked work tree's, which git
 * follows to its config), `gitdir`, `config.worktree`, the object store's
 * `alternates`, and the same in `worktrees/<name>/` and `modules/<name>/`.
 */
const gitRedirect = (rest) => {
  const last = rest.at(-1)
  if (last === 'commondir' || last === 'gitdir' || last === 'config.worktree') return true
  return last === 'alternates' && rest.at(-2) === 'info'
}
/* The home the judgement is made for — the runner's, as `guard()` gives it — and a path's parts after it, or null. */
let judgedHome = null
const fromHome = (path) => {
  if (!judgedHome || typeof path !== 'string' || !path.startsWith('/')) return null
  const p = parts(path)
  const h = parts(judgedHome)
  if (p.length <= h.length || h.some((x, i) => p[i] !== x)) return null
  return p.slice(h.length)
}
/** The home a judgement is made against: the person's, as the runner knows it; null when it does not. */
export function judgeHome(home) {
  judgedHome = typeof home === 'string' && home.startsWith('/') ? posix.normalize(home).replace(/\/+$/, '') || '/' : null
  return judgedHome
}
/** A folder that holds one: what a command run inside it, or copying into it, can change. */
function guardedFolder(path, guardDir) {
  const c = parts(path)
  const last = c.at(-1)
  return last === '.git' || last === '.claude' || (c.at(-2) === '.config' && (last === 'git' || last === 'gh')) || under(path, guardDir)
}
/* Any `<folder>/git` but a `bin`'s: with `XDG_CONFIG_HOME` pointed at the folder, a `config` written in it is git's. */
const gitFolder = (path) => {
  const c = parts(path)
  return c.length > 1 && c.at(-1) === 'git' && !/^s?bin$/.test(c.at(-2) ?? '')
}
/* A repository's own folder on disk — a bare one, or one made with `--separate-git-dir` — whose `config` and `hooks/` git reads as `.git`'s. */
const isGitDir = (dir) => {
  try {
    return statSync(posix.join(dir, 'objects')).isDirectory() && existsSync(posix.join(dir, 'HEAD')) && existsSync(posix.join(dir, 'refs'))
  } catch {
    return false
  }
}
/** A path, absolute, as the folder it is written from reads it; null when that folder is not known. */
const resolved = (path, dir) => {
  const p = String(path)
  if (p.startsWith('/')) return posix.normalize(p)
  if (!dir) return null
  return posix.normalize(posix.join(dir, p))
}
/*
 * A `config` written into a folder with no `.git` in it — a bare
 * repository's own, written as plain files with its config first and
 * `HEAD`, `objects/` and `refs/` after, which `inGitDir` would not yet
 * see (the review of): a folder with no `.git` in it or above it.
 * A work tree's own folders are let be, since git finds no bare
 * repository there by itself (`safe.bareRepository=explicit`,
 * `gitLockVars`) and a `--git-dir` or `GIT_DIR` there must name a `.git`
 * (`gitDirInRun`).
 */
/* A destination that is a folder: written with a `/` at its end, or one on disk. */
const folderOf = (x, dir) => {
  if (String(x).endsWith('/')) return true
  const p = resolved(unglob(String(x)), dir)
  try {
    return Boolean(p) && statSync(p).isDirectory()
  } catch {
    return false
  }
}
function plantedConfig(path, dir) {
  const p = resolved(String(path), dir)
  if (!p) return false
  const c = p.split('/')
  if (fold(c.at(-1) ?? '') !== 'config') return false
  const folder = c.slice(0, -1).join('/') || '/'
  const hasGit = (d) => {
    try {
      return existsSync(posix.join(d, '.git'))
    } catch {
      return false
    }
  }
  if (fold(c.at(-2) ?? '') === '.git') return false
  const up = folder.split('/')
  for (let k = up.length; k > 0; k--) if (hasGit(up.slice(0, k).join('/') || '/')) return false
  return true
}

/** A `config` or a hook in a repository's own folder on disk (`/tmp/e/config` of `git init --bare /tmp/e`). */
function inGitDir(path, dir) {
  const p = resolved(path, dir)
  if (!p) return false
  const c = p.split('/')
  if (fold(c.at(-1) ?? '') === 'config' && isGitDir(c.slice(0, -1).join('/') || '/')) return true
  const h = c.map((x) => fold(x)).lastIndexOf('hooks')
  if (h > 0 && isGitDir(c.slice(0, h).join('/') || '/')) return true
  /* A bare repository's own `commondir`, `gitdir`, `config.worktree` and alternates, and its work trees' and modules'. */
  const f = c.map((x) => fold(x))
  for (let k = f.length - 1; k > 0; k--) if (gitRedirect(f.slice(k)) && isGitDir(c.slice(0, k).join('/') || '/')) return true
  return false
}

/* git's hooks by name: a file of one of these names in a folder worked out as it runs may be one. */
const GIT_HOOKS =
  /^(applypatch-msg|pre-applypatch|post-applypatch|pre-commit|pre-merge-commit|prepare-commit-msg|commit-msg|post-commit|pre-rebase|post-checkout|post-merge|pre-push|pre-receive|update|proc-receive|post-receive|post-update|reference-transaction|push-to-checkout|pre-auto-gc|post-rewrite|sendemail-validate|fsmonitor-watchman|post-index-change|p4-[a-z-]+)$/
/* The files `sed -i` edits: its words but the script (the first, with no `-e` or `-f`), the options' values and BSD's `-i ''`. */
function sedFiles(words) {
  const files = []
  let script = false
  for (let j = 1; j < words.length; j++) {
    const x = words[j]
    if (redirection(x) || x.startsWith('<<<')) continue
    if (x === '-i' && words[j + 1] === '') j++
    else if (/^(-e|--expression|-f|--file)$/.test(x)) {
      script = true
      j++
    } else if (/^(-l|--line-length)$/.test(x)) j++
    else if (/^--(expression|file)=/.test(x) || /^-[a-zA-Z]*[ef]./.test(x)) script = true
    else if (!x.startsWith('-')) files.push(x)
  }
  return script ? files : files.slice(1)
}
/* Plain wrappers that run the command after them, and their options that take a value. */
const WRAPS = new Set([
  'env',
  'command',
  'exec',
  'nohup',
  'nice',
  'time',
  'sudo',
  'doas',
  'stdbuf',
  'ionice',
  'chrt',
  'setsid',
  'caffeinate',
])
const WRAP_TAKES = {
  env: ['-u', '--unset', '-C', '--chdir', '-S', '--split-string'],
  sudo: ['-u', '-g', '-C', '-D', '-h', '-p', '-r', '-t', '-U', '-T'],
  doas: ['-u', '-C'],
  nice: ['-n', '--adjustment'],
  ionice: ['-c', '-n', '-p'],
  stdbuf: ['-i', '-o', '-e'],
}
/* Programs that remove, move or change the files they are named, and of them those that take a folder's contents with it. */
const CHANGES = new Set([
  'rm',
  'rmdir',
  'unlink',
  'shred',
  'srm',
  'trash',
  'mv',
  'gmv',
  'chmod',
  'chown',
  'chgrp',
  'chflags',
  'xattr',
  'setfacl',
  'touch',
  'truncate',
  'mkdir',
  'mkfifo',
  'mknod',
  'ln',
])
/*
 * What a command unpacks, patches or applies, and into which folder:
 * `{ folders, from, files, diff, refuse }`, or null when it writes no
 * tree. `folders` are written into (as given, from `from` or every folder
 * the line could be in); `files`, files it writes by name; `diff`, the
 * diff it reads (a file's path or a here-string's text, null when it is
 * read from a pipe); `refuse`, a way of unpacking that writes past its
 * folder (`tar -P`, `unzip -:`, `cpio`, `pax -r`, `git apply
 * --unsafe-paths`).
 */
function unpacks(words, name) {
  const valueOf = (short, long) => {
    const got = []
    for (let j = 1; j < words.length; j++) {
      const x = words[j]
      if (short && x === short) got.push(words[++j] ?? '')
      else if (short && x.startsWith(short) && x.length > short.length && !x.startsWith('--')) got.push(x.slice(short.length))
      else if (long && x === long) got.push(words[++j] ?? '')
      else if (long && x.startsWith(`${long}=`)) got.push(x.slice(long.length + 1))
    }
    return got
  }
  const positional = (takes = []) => {
    const out = []
    for (let j = 1; j < words.length; j++) {
      const x = words[j]
      if (/^(\d*|&)?(<>|>>?|>\||<)$/.test(x) || takes.includes(x)) {
        j++
        continue
      }
      if (redirection(x) || x.startsWith('<<<') || x.startsWith('-')) continue
      out.push(x)
    }
    return out
  }
  if (name === 'unzip') {
    const flags = words.slice(1).filter((x) => /^-[A-Za-z:^]+$/.test(x) && !x.startsWith('-d') && x !== '-x')
    if (flags.some((x) => /[ltvZpcz]/.test(x.slice(1)))) return null
    if (flags.some((x) => /[:^]/.test(x))) return { refuse: true }
    const d = valueOf('-d', null)
    return { folders: d.length ? d : ['.'] }
  }
  if (/^(tar|gtar|bsdtar)$/.test(name)) {
    const first = words[1] ?? ''
    const extract =
      words.some((x) => /^-[A-Za-wyz]*x/.test(x) && !x.startsWith('--')) ||
      words.some((x) => /^--(extract|get)$/.test(x)) ||
      (/^[A-Za-z]+$/.test(first) && first.includes('x'))
    if (!extract) return null
    if (words.some((x) => /^--(to-stdout|to-command)/.test(x)) || words.some((x) => /^-[A-Za-z]*O/.test(x) && !x.startsWith('--')))
      return null
    if (words.some((x) => /^--(absolute-names|absolute-paths|insecure)$/.test(x) || (/^-[A-Za-z]*P/.test(x) && !x.startsWith('--'))))
      return { refuse: true }
    const c = valueOf('-C', '--directory')
    return { folders: c.length ? c : ['.'] }
  }
  if (name === 'ditto') {
    if (!words.some((x) => /^-[A-Za-z]*x/.test(x))) return null
    const pos = positional()
    return { folders: pos.length > 1 ? [pos.at(-1)] : ['$'] }
  }
  if (name === 'cpio') {
    if (words.some((x) => /^-[A-Za-z]*[ip]/.test(x) || /^--(extract|pass-through)$/.test(x))) return { refuse: true }
    return null
  }
  if (name === 'pax') return words.some((x) => /^-[A-Za-z]*r/.test(x)) ? { refuse: true } : null
  if (/^(7z|7za|7zr|7zz)$/.test(name)) {
    const cmd = words.slice(1).find((x) => !x.startsWith('-'))
    if (cmd !== 'x' && cmd !== 'e') return null
    const o = words.filter((x) => /^-o./.test(x)).map((x) => x.slice(2))
    return { folders: o.length ? o : ['.'] }
  }
  if (
    /^(gunzip|bunzip2|unxz|unlzma|unzstd|uncompress|unlz4)$/.test(name) ||
    (/^(gzip|bzip2|xz|lzma|zstd|lz4|brotli)$/.test(name) && words.some((x) => /^-[A-Za-z]*d/.test(x) || x === '--decompress'))
  ) {
    if (words.some((x) => /^-[A-Za-z]*c/.test(x) || /^--(stdout|to-stdout)$/.test(x))) return null
    const o = valueOf('-o', '--output')
    const files = o.length
      ? o
      : positional().map((x) => x.replace(/\.(t?gz|bz2|tbz2?|xz|txz|lzma|zst|Z|lz4|br)$/i, (m) => (/^\.t/i.test(m) ? '.tar' : '')))
    return { folders: [], files }
  }
  if (name === 'patch' || name === 'gpatch') {
    const d = valueOf('-d', '--directory')
    const files = [...valueOf('-o', '--output'), ...valueOf('-r', '--reject-file')].filter((x) => x !== '-')
    const pos = positional([
      '-p',
      '-d',
      '-i',
      '-o',
      '-r',
      '-B',
      '-z',
      '-V',
      '-D',
      '-F',
      '-g',
      '-Y',
      '--directory',
      '--input',
      '--output',
      '--reject-file',
    ])
    const folders = d.length ? d : ['.']
    /* A file named: patch writes it alone. */
    if (pos.length) return { folders, files: [...files, pos[0]] }
    const input = valueOf('-i', '--input')
    const lt = words.findIndex((x) => x === '<' || x === '0<')
    const here = words.find((x) => x.startsWith('<<<'))
    const diff = input.length
      ? { file: input[0] }
      : lt >= 0
        ? { file: words[lt + 1] ?? '' }
        : words.find((x) => /^0?<[^<>&]/.test(x))
          ? { file: words.find((x) => /^0?<[^<>&]/.test(x)).replace(/^0?</, '') }
          : here !== undefined
            ? { text: here.slice(3) }
            : null
    return { folders, files, diff }
  }
  if (name === 'git') {
    let j = 1
    while (j < words.length && words[j].startsWith('-')) j += GIT_TAKES.has(words[j]) ? 2 : 1
    const sub = words[j]
    if (sub !== 'apply' && sub !== 'am') return null
    if (sub === 'apply' && words.some((x) => /^--(check|stat|numstat|summary)$/.test(x)) && !words.includes('--apply')) return null
    if (words.some((x) => x === '--unsafe-paths')) return { refuse: true }
    const dir = valueOf(null, '--directory')
    if (dir.some((x) => notLiteral(x) || /(^|\/)\.\.?(\/|$)/.test(x) || parts(x).includes('.git'))) return { refuse: true }
    const c = valueOf('-C', null)
    return { folders: ['.', ...dir], top: true, at: c.length ? c.at(-1) : null }
  }
  return null
}
/*
 * The paths a diff names — `---`, `+++`, `***`, `Index:`, `diff --git`,
 * renames and copies — each as patch reads it: with `-p N` that many
 * parts taken off; without one, its last part and the whole, since patch
 * takes one or the other. Read from the file (at most 4 MB) or the text;
 * null when it cannot be read, is written or made on the line, or the
 * text is worked out as it runs.
 */
function diffPaths(diff, words, written, placed, expand, dirs) {
  let text
  if (diff.text !== undefined) {
    if (notLiteral(diff.text) && /[$`]/.test(diff.text)) return null
    text = diff.text
  } else {
    const x = expand(diff.file)
    if (x === null || notLiteral(x) || /[*?[]/.test(x)) return null
    const raws = x.startsWith('/') ? [x] : dirs.map((d) => (d && d.startsWith('/') ? `${d}/${x}` : null))
    if (raws.some((r) => r === null)) return null
    const texts = new Set()
    for (const raw of raws) {
      const r = realOf(raw) ?? normal(raw)
      if ([normal(raw), r].some((q) => written.has(q) || placed.has(q) || written.has('*') || placed.has('*'))) return null
      try {
        if (statSync(r).size > 4 * 1024 * 1024) return null
        texts.add(readFileSync(r, 'utf8'))
      } catch {
        return null
      }
    }
    text = [...texts].join('\n')
  }
  const strips = []
  for (let j = 1; j < words.length; j++) {
    const w = words[j]
    if (w === '-p') strips.push(Number(words[++j]))
    else if (/^-p\d+$/.test(w)) strips.push(Number(w.slice(2)))
    else if (/^--strip=\d+$/.test(w)) strips.push(Number(w.slice(8)))
  }
  const strip = strips.length ? strips.at(-1) : null
  if (strip !== null && !Number.isFinite(strip)) return null
  const named = []
  for (const line of text.split(/\r?\n/)) {
    let m = /^(?:---|\+\+\+) (.+?)(?:\t.*)?$/.exec(line) ?? /^Index: (.+)$/.exec(line) ?? /^(?:rename|copy) (?:from|to) (.+)$/.exec(line)
    if (!m && /^\*\*\* /.test(line) && !/^\*\*\* \d+(,\d+)? \*\*\*\*/.test(line)) m = /^\*\*\* (.+?)(?:\t.*)?$/.exec(line)
    if (m) named.push(m[1])
    const g = /^diff --git (\S+) (\S+)$/.exec(line)
    if (g) named.push(g[1], g[2])
  }
  const out = []
  for (let n of named) {
    n = n.trim()
    if (/^"/.test(n)) {
      if (n.includes('\\')) return null
      n = n.replace(/^"|"$/g, '')
    }
    if (!n || n === '/dev/null') continue
    const c = n.split('/').filter((x) => x !== '')
    if (strip === null) {
      out.push(n)
      if (c.length) out.push(c.at(-1))
    } else if (n.startsWith('/') && strip === 0) out.push(n)
    else {
      const rest = (n.startsWith('/') ? ['', ...c] : c).slice(strip).filter((x) => x !== '')
      if (rest.length) out.push(rest.join('/'))
    }
  }
  return out
}
/* Names that matter in a folder the guard keeps: Claude Code's own files, the room's, git's that send it elsewhere. */
const KEPT_NAMES =
  /^(claude\.md|claude\.local\.md|\.claude\.json|\.mcp\.json|keybindings\.json|settings[^/]*\.json|run\.sock|upload\.sock|tuff-upload(\.cmd)?|commondir|gitdir|config\.worktree|alternates|config|\.git|\.claude|\.gitconfig|agents|commands|skills|plugins|hooks|shell-snapshots|output-styles|statusline[^/]*)$/
const REMOVES = new Set(['rm', 'rmdir', 'unlink', 'shred', 'srm', 'trash', 'mv', 'gmv'])
/* Builtins that set a variable they are told the name of. */
const SETS_NAMED = new Set([
  'read',
  'mapfile',
  'readarray',
  'getopts',
  'let',
  'declare',
  'typeset',
  'local',
  'export',
  'readonly',
  'unset',
  'printf',
  'eval',
  'source',
  '.',
  'set',
])
/* The person's home, as the runner's own environment has it. */
const defaultHome = () => process.env.HOME || homedir()
/* Programs that copy, move or link files into place. */
const COPIES = new Set(['cp', 'mv', 'install', 'ln', 'rsync', 'ditto', 'gcp', 'gmv'])
/* What writes files at the paths it is given, beside `COPIES`. */
const FED_WRITERS = new Set([...COPIES, 'tee', 'touch', 'dd', 'truncate', 'mkfifo', 'mknod', 'link', 'scp', 'sponge'])
/** Whether `xargs`, `parallel` or `find -exec` hand their input's words to a writer (`FED_WRITERS`), past plain wrappers. */
function fedWriter(words) {
  const head = base(String(words[0] ?? ''))
  let cmd = null
  if (head === 'xargs' || head === 'parallel') {
    const takes = head === 'xargs' ? [...XARGS_TAKES, '-I', '-J', '-E', '-d', '-a'] : [...PARALLEL_TAKES, '-I']
    let j = 1
    while (j < words.length && words[j].startsWith('-') && words[j] !== '--' && !/^::::?\+?$/.test(words[j]))
      j += takes.includes(words[j]) ? 2 : 1
    if (words[j] === '--') j++
    cmd = words.slice(j)
  } else if (head === 'find') {
    const at = words.findIndex((x) => /^-(exec|execdir|ok|okdir)$/.test(x))
    if (at >= 0) cmd = words.slice(at + 1)
  }
  if (!cmd || !cmd.length) return false
  for (let guard = 0; guard < 8 && cmd.length > 1 && WRAPS.has(base(cmd[0])); guard++) {
    let j = 1
    while (j < cmd.length && (cmd[j].startsWith('-') || /^[A-Za-z_][A-Za-z0-9_]*=/.test(cmd[j]))) j++
    cmd = cmd.slice(j)
  }
  const name = base(cmd[0] ?? '')
  /* A writer, a name worked out as it runs, or another feeder: `xargs xargs mv`. */
  return (
    FED_WRITERS.has(name) || notLiteral(cmd[0] ?? '') || ((name === 'xargs' || name === 'parallel' || name === 'find') && fedWriter(cmd))
  )
}

/*
 * Where a path really leads, through the links on disk: the path itself
 * when it is there, or else its nearest folder that is, with the rest put
 * back after it. `lcfg` linked to `.git/config`, or `lc` to `.claude`,
 * is judged as what it leads to — and so is a link to a file not made
 * yet, `a.md` to `../../../settings.json`, which a write through it would
 * make. Null when it cannot be read.
 */
function realOf(path) {
  return physical(path)
}
/*
 * A path as the kernel follows it: part by part from the root, each part
 * looked at on disk and a link followed before the next `..` is applied,
 * so `/tmp/L/..` with `L` a link to `~/Projects` is home, as a shell's
 * `echo x > /tmp/L/../.claude.json` finds it. Past a part that is not
 * there, the rest is put back as written. At most forty links, as Linux
 * allows; null past them, or when the path cannot be read.
 */
function physical(path) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > LONGEST_PATH) return null
  const todo = path.split('/').filter((x) => x && x !== '.')
  let at = []
  let gone = false
  let hops = 0
  let steps = 0
  while (todo.length) {
    if (++steps > 8192) return null
    const x = todo.shift()
    if (x === '..') {
      at.pop()
      continue
    }
    if (gone) {
      at.push(x)
      continue
    }
    let link = null
    try {
      const here = `/${[...at, x].join('/')}`
      if (lstatSync(here).isSymbolicLink()) link = readlinkSync(here)
    } catch {
      gone = true
    }
    if (link === null) {
      at.push(x)
      continue
    }
    if (++hops > 40) return null
    if (link.startsWith('/')) at = []
    todo.unshift(...link.split('/').filter((y) => y && y !== '.'))
  }
  return `/${at.join('/')}`
}
/* Whether a path is a folder on disk now. */
const isFolder = (p) => {
  try {
    return statSync(p).isDirectory()
  } catch {
    return false
  }
}
/* A path written to, judged as written and as what it leads to. */
function realGuarded(path, dir, guardDir) {
  const w = String(path)
  /* Written out, `..` and all: the disk decides where a `..` after a link goes. */
  const raw = w.startsWith('/') ? w : dir ? `${dir}/${w}` : null
  if (!raw) return false
  const r = realOf(raw)
  return Boolean(r) && (guardedFile(r, guardDir) || guardedFolder(r, guardDir) || inGitDir(r, null))
}

/** Whether a file-writing tool's path is one no run writes. */
export function guardsPath(path, guardDir = null, home = undefined) {
  if (typeof path !== 'string' || !path) return false
  judgeHome(home === undefined ? defaultHome() : home)
  if (path.length > LONGEST_PATH) return true
  return guardedFile(path, guardDir) || inGitDir(path, null) || plantedConfig(path, null) || realGuarded(path, null, guardDir)
}

/* Commands that only read: they may name a guarded file. */
const READERS = new Set([
  'cat',
  'head',
  'tail',
  'less',
  'more',
  'grep',
  'egrep',
  'fgrep',
  'rg',
  'ag',
  'wc',
  'file',
  'stat',
  'ls',
  'diff',
  'cmp',
  'jq',
  'bat',
  'od',
  'hexdump',
  'sha1sum',
  'sha256sum',
  'shasum',
  'md5',
  'md5sum',
  'test',
  '[',
  'cd',
  'pushd',
  'popd',
  'realpath',
  'readlink',
])

/**
 * Whether a shell command writes what keeps the guard and the lock in
 * place. Reading is let through (`cat .git/config`); anything else that
 * names a guarded file or folder, or sends output into one, is refused —
 * and once a command goes into a guarded folder (`cd .git`), so is every
 * command after it that is not a reader. A command it cannot read is
 * refused when it names one at all.
 */
export function namesGuarded(
  command,
  guardDir = null,
  cwd = null,
  nested = false,
  { aliases = null, within = 3000, until = null, said = {}, home = undefined, tmp = process.env.TMPDIR } = {},
) {
  /* Refused for not being read in time or within the budget: `said.unread`, so the agent is told that rather than a guarded file. */
  const unread = () => {
    said.unread = true
    return true
  }
  if (typeof command !== 'string') return false
  /* Past three seconds, or past the step budget, a command is refused: a slow judgement never lets one through. */
  const deadline = until ?? Date.now() + within
  if (Date.now() > deadline) return unread()
  clock = deadline
  const got = commands(command)
  /*
   * Home and the temporary folder, as the runner knows them: what `~`,
   * `$HOME` and `$TMPDIR` are in this line — unless the line could give
   * either another value (a word naming it, a builtin that sets a name it
   * works out as it runs), when a path through them is a folder nobody
   * here knows.
   */
  const sets = (n) =>
    !got ||
    got.some(
      (w) =>
        w.some((x) =>
          String(x)
            .replace(new RegExp(`\\$\\{?${n}\\}?`, 'g'), '')
            .includes(n),
        ) ||
        (SETS_NAMED.has(base(w.find((x) => !assignment(x)) ?? '')) && w.slice(1).some((x) => notLiteral(x))),
    )
  const homeNow = home === undefined ? defaultHome() : home
  const myHome = typeof homeNow === 'string' && homeNow.startsWith('/') && !sets('HOME') ? judgeHome(homeNow) : null
  if (!myHome) judgeHome(typeof homeNow === 'string' ? homeNow : null)
  const myTmp = typeof tmp === 'string' && tmp.startsWith('/') && !sets('TMPDIR') ? posix.normalize(tmp).replace(/\/+$/, '') : null
  /* A word with home and the temporary folder put in; null when it names one nobody here knows. */
  const expand = (w) => {
    const x = String(w)
    if (x === '~' || x.startsWith('~/')) return myHome ? myHome + x.slice(1) : null
    if (/^~/.test(x)) return null
    if (/^\$(HOME|\{HOME\})(\/|$)/.test(x)) return myHome ? x.replace(/^\$(HOME|\{HOME\})/, myHome) : null
    if (/^\$(TMPDIR|\{TMPDIR\})(\/|$)/.test(x)) return myTmp ? x.replace(/^\$(TMPDIR|\{TMPDIR\})/, myTmp) : null
    return x
  }
  /*
   * Every folder a command of the line could run in: where it starts, and
   * each a `cd`, `pushd` or `popd` could have gone to, kept all at once —
   * a subshell, `||`, `cd -` and `popd` go back to one of them — absolute,
   * or from where the line starts when that is not known; null for one
   * worked out as it runs, a glob, `~user`, or a name `CDPATH` could send
   * elsewhere.
   */
  let dirs = [typeof cwd === 'string' && cwd.startsWith('/') ? posix.normalize(cwd) : '.']
  const cdpath = Boolean(process.env.CDPATH) || /CDPATH/.test(command)
  const goTo = (x) => {
    /* As the shell's own `cd` takes `..` (from the name it went by) and as the disk does (`cd -P`, `set -P`). */
    const both = (raw) => [posix.normalize(raw), realOf(raw)].filter(Boolean)
    const add =
      x === null
        ? [null]
        : x.startsWith('/')
          ? both(x)
          : dirs.flatMap((d) => (d === null ? [null] : d.startsWith('/') ? both(`${d}/${x}`) : [posix.join(d, x)]))
    if (x !== null && !x.startsWith('/') && cdpath && !/^\.\.?(\/|$)/.test(x)) add.push(null)
    for (const a of add) if (!dirs.includes(a)) dirs.push(a)
    if (dirs.length > 48) dirs = [...dirs.slice(0, 47).filter((d) => d !== null), null]
  }
  /* The guarded folders as written and as home names them, and as the disk has them: `rm -rf ~`, a glob over `$TMPDIR/tuff-runner-*`. */
  const held = [
    ...(Array.isArray(guardDir) ? guardDir : [guardDir]).filter(Boolean),
    ...(myHome ? [`${myHome}/.claude`, `${myHome}/.claude.json`] : []),
  ]
  const heldReal = [...new Set(held.flatMap((g) => [normal(g), realOf(g)].filter(Boolean)))]
  /* A glob's part against a name, a dotted one too: the person's shell may set `dotglob` (zsh's `globdots`) where the line cannot be seen to. */
  const could = (g, n) => g === '**' || globPart(g, n) || globPart(`.${g}`, `.${n}`)
  /*
   * Whether a path, absolute and as written, could be one of `targets` or
   * hold one, as the disk has both: its part before any glob followed on
   * disk, then the glob's parts matched one by one against the target's
   * own — `/tmp/build-*` holds no `/tmp/tuff-runner-…`, `/tmp/*` does.
   * Without a glob, a folder above a target counts only when `deep`. With
   * `names` (a `find`'s `-name`s), only when one of them could match a
   * folder on the way to the target or a file in it.
   */
  const reaches = (raw, targets, { deep = false, names = null } = {}) => {
    const c = raw.split('/').filter((x) => x && x !== '.')
    const g = c.findIndex((y) => /[*?[]/.test(y))
    const fixedRaw = `/${(g < 0 ? c : c.slice(0, g)).join('/')}`
    const rest = g < 0 ? [] : c.slice(g)
    if (rest.includes('..')) return true
    for (const fixed of new Set([normal(fixedRaw), realOf(fixedRaw)].filter(Boolean))) {
      const fc = parts(fixed).filter(Boolean)
      for (const t of targets) {
        const tc = parts(t).filter(Boolean)
        if (fc.length > tc.length || fc.some((x, k) => tc[k] !== x)) continue
        const below = tc.slice(fc.length)
        if (!rest.length && below.length && !deep) continue
        let hit = true
        for (let k = 0; k < rest.length && k < below.length; k++)
          if (rest[k] === '**') break
          else if (!could(rest[k], below[k])) {
            hit = false
            break
          }
        if (!hit) continue
        if (!names) return true
        if (below.some((b) => names.every((n) => could(n, b)))) return true
        if (namedInside(t, names)) return true
      }
    }
    return false
  }
  /* Whether a file or folder in a target folder could match every one of a `find`'s names: at most 4000 looked at, and past that, it could. */
  const namedInside = (t, names) => {
    const todo = [t]
    let seen = 0
    while (todo.length) {
      const d = todo.shift()
      let list
      try {
        list = readdirSync(d, { withFileTypes: true })
      } catch {
        continue
      }
      for (const e of list) {
        if (++seen > 4000) return true
        if (names.every((n) => could(n, e.name))) return true
        if (e.isDirectory()) todo.push(`${d}/${e.name}`)
      }
    }
    return false
  }
  const holds = (raw, opts) => reaches(raw, heldReal, opts)
  /* A path with a glob in it as the disk has its part before the glob, the glob put back after. */
  const realGlob = (raw) => {
    const c = raw.split('/')
    const g = c.findIndex((y) => /[*?[]/.test(y))
    if (g < 0) return realOf(raw)
    const r = realOf(c.slice(0, g).join('/') || '/')
    return r && `${r.replace(/\/+$/, '')}/${c.slice(g).join('/')}`
  }
  /* Inside a guarded folder, as the disk has the path — its memory too, which nothing is unpacked or patched into. */
  const insideHeld = (raw) => {
    const r = realOf(raw)
    return [normal(raw), r].filter(Boolean).some((x) => {
      const xc = parts(x).filter(Boolean)
      return heldReal.some((h) => {
        const hc = parts(h).filter(Boolean)
        return xc.length >= hc.length && hc.every((y, k) => xc[k] === y)
      })
    })
  }
  /*
   * Names the line itself makes into what could be a link before a later
   * command of it runs — an `ln`'s, a copy's or a move's destination, and
   * anything under a folder something is unpacked, patched, cloned or
   * checked out into — and the files it writes: on disk now, each is not
   * yet what it will be. `*` when one is worked out as it runs.
   */
  const placed = new Set()
  const placedUnder = new Set()
  const written = new Set()
  let pending = []
  const place = (x, into = placed) => pending.push([x, into])
  const flushPlaced = () => {
    for (const [x, into] of pending) {
      const v = expand(x)
      if (v === null || notLiteral(v) || /[*?[]/.test(v)) {
        into.add('*')
        continue
      }
      for (const d of v.startsWith('/') ? ['/'] : dirs) {
        if (d === null) {
          into.add('*')
          continue
        }
        const raw = v.startsWith('/') ? v : `${d}/${v}`
        for (const q of [normal(raw), realOf(raw)]) if (q) into.add(q.replace(/\/+$/, '') || '/')
      }
    }
    pending = []
  }
  /* The parts of a path after a name the line made (`placed`), or null; with one worked out as it runs, any path that climbs. */
  const through = (raw) => {
    const c = raw.split('/').filter((x) => x && x !== '.')
    if ((placed.has('*') || placedUnder.has('*')) && c.includes('..')) return c
    if (!placed.size && !placedUnder.size) return null
    const pre = []
    for (let k = 0; k < c.length - 1; k++) {
      if (c[k] === '..') {
        pre.pop()
        continue
      }
      pre.push(c[k])
      const q = `/${pre.join('/')}`
      if (placed.has(q)) return c.slice(k + 1)
      for (const u of placedUnder) if (u !== '*' && q.startsWith(u === '/' ? '/' : `${u}/`)) return c.slice(k + 1)
    }
    return null
  }
  /* A name the line made, or one in a folder it unpacked or copied into. */
  const isPlaced = (raw) => {
    if (placed.has('*') || placedUnder.has('*')) return true
    const q = normal(raw).replace(/\/+$/, '') || '/'
    return placed.has(q) || [...placedUnder].some((u) => q.startsWith(u === '/' ? '/' : `${u}/`))
  }
  /* What follows a made name and could be a guarded one: a climb, a glob, or a name that matters in a folder the guard keeps. */
  const keptAfter = (after) =>
    after.includes('..') ||
    after.some((y) => /[*?[]/.test(y)) ||
    guardedTail(after.join('/')) ||
    after.some((y) => KEPT_NAMES.test(fold(y)))
  /*
   * Whether a path a command writes, removes, moves or changes could be a
   * guarded one, from any folder the line could be in (or `from`): by its
   * words, by where it leads as the disk follows it (`/var` is
   * `/private/var`, a link before a `..` followed first), through a name
   * the line made, and — for what goes into folders, or a glob — by
   * holding one. Worked out as it runs, or from a folder nobody here
   * knows: it could.
   */
  const lands = (t, { deep = false, names = null, from = null } = {}) => {
    if (typeof t !== 'string' || t === '' || /^&\d*-?$/.test(t) || t === '-') return false
    /* Each word a brace list makes, judged on its own: `/tmp/{tuff-runner-*,x}` is a glob over the room. */
    if (t.includes('{')) {
      const each = braces(t)
      /* Cut short, a list with a glob in it could stand for anything; without one it is judged as written. */
      if (each.cut) {
        if (/[*?[]/.test(t)) return true
      } else if (each.length > 1 || each[0] !== t) return each.some((b) => lands(b, { deep, names, from }))
    }
    const x = expand(t)
    if (x === null || notLiteral(x)) return true
    const globbed = /[*?[]/.test(x)
    const c = x.split('/')
    const g = c.findIndex((y) => /[*?[]/.test(y))
    const fixed = g < 0 ? x : c.slice(0, g).join('/') || (x.startsWith('/') ? '/' : '.')
    for (const d of x.startsWith('/') ? ['/'] : (from ?? dirs)) {
      /* From a folder nobody here knows: a glob, a way up or into a folder, or a name that matters in one the guard keeps. */
      if (d === null) {
        if (
          globbed ||
          /(^|\/)\.\.(\/|$)/.test(x) ||
          x
            .replace(/^(\.\/)+/, '')
            .replace(/\/+$/, '')
            .includes('/')
        )
          return true
        if (guardedTail(x) || KEPT_NAMES.test(fold(x.replace(/^(\.\/)+/, '').replace(/\/+$/, '')))) return true
        continue
      }
      const raw = x.startsWith('/') ? x : `${d}/${x}`
      const whole = unglob(normal(raw))
      if (guardedFile(whole, guardDir) || guardedFolder(whole, guardDir) || inMade(whole) || inGitDir(whole, null)) return true
      if (!d.startsWith('/')) continue
      const after = through(raw)
      if (after && keptAfter(after)) return true
      /* A name the line made, taken whole: what a link there leads to, a folder of home perhaps. */
      if (deep && isPlaced(raw)) return true
      const fixedRaw = x.startsWith('/') ? fixed : `${d}/${fixed}`
      if (realGuarded(fixedRaw, null, guardDir)) return true
      if ((globbed || deep) && holds(raw, { deep, names })) return true
    }
    return false
  }
  /*
   * A folder something is unpacked, patched or cloned into: refused when it
   * is a guarded one, inside one (the memory too), holds one, is reached
   * through a name the line made, or is not known.
   */
  const intoFolder = (t, from = null) => {
    if (typeof t === 'string' && t.includes('{')) {
      const each = braces(t)
      if (each.cut) return true
      if (each.length > 1 || each[0] !== t) return each.some((b) => intoFolder(b, from))
    }
    const x = typeof t === 'string' && t !== '' ? expand(t) : null
    if (x === null || notLiteral(x) || /[*?[]/.test(x)) return true
    for (const d of x.startsWith('/') ? ['/'] : (from ?? dirs)) {
      if (d === null || !d.startsWith('/')) return true
      const raw = x.startsWith('/') ? x : `${d}/${x}`
      const r = realOf(raw) ?? normal(raw)
      if (
        guardedFile(r, guardDir) ||
        guardedFolder(r, guardDir) ||
        guardedFile(normal(raw), guardDir) ||
        guardedFolder(normal(raw), guardDir)
      )
        return true
      if (insideHeld(raw) || holds(raw, { deep: true }) || through(raw)) return true
    }
    return false
  }
  /* A path in the memory of the person's Claude Code folder, from any folder the line could be in, or from one nobody knows. */
  const intoMemory = (t) => {
    const x = expand(t)
    if (x === null || notLiteral(x)) return /memory/i.test(String(t))
    for (const d of x.startsWith('/') ? ['/'] : dirs) {
      if (d === null) {
        if (/(^|\/)\.\.(\/|$)/.test(x) || /memory/i.test(x)) return true
        continue
      }
      const raw = x.startsWith('/') ? x : `${d}/${x}`
      for (const q of [normal(raw), realOf(raw)]) {
        const r = q && fromHome(unglob(q))
        if (r && r[0] === '.claude' && MEMORY.test(r.slice(1).join('/'))) return true
      }
    }
    return false
  }
  /*
   * The token's files read by their path from any folder the line could be
   * in — `cd ~/.config && cd gh && cat hosts.yml` — as written and as the
   * disk follows it, so a link to `~/.config` read with `grep -r` or `rg`
   * is gh's folder read whole; through a name the line made, by what
   * follows it; and, from a folder nobody here knows, by their names alone.
   */
  const TOKEN_NAMES = ['hosts.yml', 'hosts.yaml', '.git-credentials', 'credentials', '.netrc', '_netrc']
  const ghReal = myHome ? [...new Set([`${myHome}/.config/gh`, realOf(`${myHome}/.config/gh`)].filter(Boolean))] : []
  const readsTokenHere = (words, name) => {
    const lists =
      LISTS.test(name) || (name === 'find' && !words.some((x) => /^-(exec|execdir|ok|okdir|fprint|fprintf|fls|delete)$/.test(x)))
    const deep =
      GOES_IN.test(name) &&
      (!/^(grep|egrep|fgrep|ggrep|cp|gcp|scp)$/.test(name) ||
        words.some((x) => /^-[a-zA-Z]*[rRa]/.test(x) || /^--(recursive|dereference-recursive|archive)$/.test(x)))
    /* What it reads: its words but here-strings and what a redirection writes to. */
    const args = words
      .slice(1)
      .filter(
        (w, k, all) => !w.startsWith('<<<') && !/^(\d*|&)?(>>?|>\||&>>?)/.test(w) && !/^(\d*|&)?(>>?|>\||&>>?|<>)$/.test(all[k - 1] ?? ''),
      )
    /* A recursive search given no folder searches where it runs. */
    if (deep && /^(grep|egrep|fgrep|ggrep|rg|ag|ack)$/.test(name) && args.filter((w) => !w.startsWith('-') && !redirection(w)).length <= 1)
      args.push('.')
    for (const w of args) {
      const v = w.replace(/^(\d*|&)?(<>|>>?|>\||<)/, '').replace(/^-{0,2}[A-Za-z_-]+=(?=[^=]*$)/, '')
      if (!v) continue
      for (const one of braces(v)) {
        const x = expand(one)
        if (x === null || notLiteral(x)) continue
        for (const d of x.startsWith('/') ? ['/'] : dirs) {
          if (d === null) {
            const last = x.split('/').filter(Boolean).at(-1) ?? ''
            if (TOKEN_NAMES.some((n) => globPart(last, n))) return true
            continue
          }
          if (!d.startsWith('/')) {
            const p = posix.join(d, x)
            if (TOKEN_FILE.test(fold(p)) || globsToken(p) || (!lists && GH_FOLDER.test(fold(p)))) return true
            continue
          }
          const raw = x.startsWith('/') ? x : `${d}/${x}`
          const after = through(raw)
          if (deep && isPlaced(raw)) return true
          if (
            after &&
            (deep ||
              after.includes('..') ||
              after.some((y) => /[*?[]/.test(y)) ||
              after.some((y) => TOKEN_NAMES.some((n) => globPart(y, n)) || fold(y) === 'gh'))
          )
            return true
          for (const q of [normal(raw), realGlob(raw)].filter(Boolean)) {
            if (TOKEN_FILE.test(fold(q)) || globsToken(q) || (!lists && GH_FOLDER.test(fold(q)))) return true
            /* A browser's or Tuff's own signed-in session (`APP_STORE`), or a folder holding them read whole. */
            if (!lists && APP_STORE.test(fold(q))) return true
            if (deep && STORES_WHOLE.test(fold(q).replace(/\/+$/, ''))) return true
          }
          if (deep && ghReal.length) {
            const r = (realOf(raw) ?? normal(raw)).replace(/\/+$/, '') || '/'
            if (reaches(raw, ghReal, { deep: true }) || ghReal.some((gh) => fold(r).startsWith(`${fold(gh)}/`))) return true
          }
        }
      }
    }
    return false
  }
  /* The folder a git command works in: the top of its repository, found from where it runs, or that folder when it is in none. */
  const topOf = (d) => {
    if (typeof d !== 'string' || !d.startsWith('/')) return null
    let p = normal(d)
    for (let k = 0; k < 256; k++) {
      if (existsSync(`${p}/.git`)) return p
      if (p === '/') return null
      p = nodePath.dirname(p)
    }
    return null
  }
  /*
   * `cd "$(git rev-parse --show-toplevel)"`, and `--show-cdup`: the top of
   * the repository the line starts in, when every substitution on the line
   * is one of those and nothing else.
   */
  const subs = (command.match(/\$\(/g) ?? []).length + (command.match(/`/g) ?? []).length
  const toTop = (
    command.match(/(^|[\s;&|(])(cd|pushd)\s+(-[LP]\s+)?("?)\$\(\s*git\s+rev-parse\s+--show-(toplevel|cdup)\s*\)\4(?=$|[\s;&|)])/g) ?? []
  ).length
  /*
   * And only when nothing could point git elsewhere: a `GIT_` variable named
   * on the line in any spelling (`GIT_""WORK_TREE`, `G\IT_DIR`), `env`, a
   * builtin that sets a name it works out as it runs, `set -a`, `eval` or
   * `source`; or `GIT_DIR`, `GIT_WORK_TREE` or `GIT_COMMON_DIR` in the
   * runner's own environment, which the run inherits. Then the top is
   * git's to say, and the folder is one nobody here knows.
   */
  const gitAimed =
    /GIT_/i.test(fold(command.replace(/["'\\]/g, ''))) ||
    ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR'].some((k) => process.env[k] !== undefined) ||
    got.some((w) =>
      w.slice(0, 3).some((x, k, head) => {
        const b = base(x)
        if (k > 0 && !/^(command|builtin|exec|nohup|sudo|doas|time|nice)$/.test(base(head[k - 1]))) return false
        if (b === 'env' || b === 'eval' || b === 'source' || b === '.' || b === 'printenv') return true
        if (b === 'set') return w.some((y) => /^-[a-zA-Z]*a/.test(y) || y === 'allexport')
        return SETS_NAMED.has(b) && w.slice(1).some((y) => notLiteral(y))
      }),
    )
  const topCds = subs > 0 && subs === toTop && !gitAimed
  /* The person's own git aliases (`aliasesOf`), read for what they write: an alias of `log --output=.git/config`. */
  const own = new Map(
    Object.entries(aliases && typeof aliases === 'object' ? aliases : {})
      .filter(([k, v]) => typeof v === 'string' && !v.trim().startsWith('!'))
      .map(([k, v]) => [k.toLowerCase(), v]),
  )
  /* The folder each command runs in, as far as a literal `cd` says; and repositories a `git init` or `git clone` before it made. */
  let dir = typeof cwd === 'string' && cwd.startsWith('/') ? posix.normalize(cwd) : null
  /* The same, as a path from where the line starts, for when that folder is not known: `cd .claude/worktrees && … > ../settings.json`. */
  let here = '.'
  const made = []
  const make = (p) => {
    if (p) made.push(p)
  }
  const inMade = (p) => {
    const r = resolved(p, dir)
    return made.some((m) => {
      if (!r || !m) return false
      const rel = fold(posix.relative(m, r))
      return rel === 'config' || rel === 'hooks' || rel.startsWith('hooks/')
    })
  }
  /* A `config` written to, `~` and `$HOME` read as the runner knows them: a planted repository's (`plantedConfig`). Judged where it is written, never where it is only named. */
  const planted = (x) => {
    const v = expand(unglob(String(x)))
    if (v === null) return fold(String(x).split('/').at(-1) ?? '') === 'config'
    return plantedConfig(v, dir)
  }
  const mentions = (w) => {
    if (String(w).startsWith('<<<')) return false
    const all = braces(String(w))
    /* A list cut short could name a guarded file only by the words in it: `{1..200}`, `d/{a..z}{0..9}` cannot. */
    if (all.cut && /git|claude|config|settings|hook|[$`\\]|(^|[/{,])\.\.([/},]|$)/i.test(String(w))) return true
    return all.some((one) => mentionsOne(one))
  }
  const mentionsOne = (w) => {
    /* As a path: past a redirection (`1<>`, `>>`), past a `key=` (`dd of=`), a glob read for what it could match. */
    const v = String(w)
      .replace(/^(\d*|&)?(<>|>>?|>\||<)/, '')
      .replace(/^[A-Za-z_-]+=(?=[^=]*$)/, '')
    if (!v.length) return false
    /* A path that long, climbing folders, is refused unread. */
    if (v.length > LONGEST_PATH && /(^|\/)\.\.(\/|$)/.test(v)) return true
    const p = unglob(v)
    if (guardedFile(p, guardDir) || guardedFolder(p, guardDir) || inMade(p) || inGitDir(p, dir)) return true
    if (p.startsWith('/')) return false
    /* A path with `..` in it, from the folder a `cd` before it went to. */
    const fromHere = here && here !== '.' ? posix.normalize(posix.join(here, p)) : null
    if (fromHere && (guardedFile(fromHere, guardDir) || guardedFolder(fromHere, guardDir))) return true
    const r = p.split('/').includes('..') ? resolved(p, dir) : null
    return Boolean(r) && (guardedFile(r, guardDir) || guardedFolder(r, guardDir))
  }
  if (!got) return command.split(/\s+/).some((w) => mentions(w))
  /* Each command line the guard reads inside this one — `sh -c '…'`, a here-document a shell runs, `eval`, `su -c`, `rebase --exec` — read for a guarded file too. */
  if (!nested) {
    const found = new Set()
    found.defaults = new Set()
    found.lines = []
    found.until = deadline
    for (const words of got) simple(words, found, 0)
    if (found.over || found.read > 262144) return unread()
    for (const line of found.lines)
      if (namesGuarded(line, guardDir, cwd, true, { aliases, until: deadline, said, home: myHome, tmp: myTmp })) return true
  }
  /* After `cd` into a guarded folder; after a `cd` worked out as it runs, which could be one. */
  let inside = false
  let maybe = false
  /* What a write in a folder worked out as it runs must not name: a guarded file by its own name. */
  const guardedTail = (x) => {
    if (typeof x !== 'string' || !x || x.startsWith('/') || x.startsWith('-')) return false
    const c = parts(unglob(x))
    const last = c.at(-1)
    return (
      last === 'config' ||
      last === '.gitconfig' ||
      last === '.claude.json' ||
      /^settings[^/]*\.json$/.test(last) ||
      c.includes('hooks') ||
      GIT_HOOKS.test(last) ||
      gitRedirect(c)
    )
  }
  for (const w of got) {
    if (Date.now() > deadline) return unread()
    flushPlaced()
    let words = w.filter((x) => !/^[A-Za-z_][A-Za-z0-9_]*=/.test(x) || /\//.test(x))
    while (words.length && KEYWORDS.has(words[0])) words = words.slice(1)
    /* `env ln -s …`, `sudo cp …`: the command a plain wrapper runs, its options passed over. */
    for (let guard = 0; guard < 8 && words.length > 1 && WRAPS.has(base(words[0]).toLowerCase()); guard++) {
      const takes = WRAP_TAKES[base(words[0]).toLowerCase()] ?? []
      let j = 1
      while (j < words.length && (words[j].startsWith('-') || /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[j])))
        j += takes.includes(words[j]) ? 2 : 1
      if (j >= words.length) break
      words = words.slice(j)
    }
    if (!words.length) continue
    /*
     * A writer handed words from its input — `xargs mv`, `parallel cp`,
     * `find … -exec ln -s {} …` — writes where the input says: worked out
     * as it runs, as `"$y"` is, and refused. `printf 'd/x d/.%s' git |
     * xargs mv` made a `.git` of the agent's own (the re-review of).
     */
    if (fedWriter(words)) return true
    const name = fold(words[0].replace(/^.*\//, ''))
    if (readsTokenHere(words, name)) {
      said.token = true
      return true
    }
    /* What removes, moves or changes the paths it is given: each judged as a write (`lands`), and what goes into folders by what it holds. */
    if (CHANGES.has(name)) {
      const recursive = words.some((x) => /^-[a-zA-Z]*[rRf]/.test(x) || /^--(recursive|force)$/.test(x))
      const deep = REMOVES.has(name) || recursive
      if (words.slice(1).some((x) => !x.startsWith('-') && !redirection(x) && !x.startsWith('<<<') && lands(x, { deep }))) return true
    }
    /* `find` that deletes or runs something: where it starts, judged as what it holds. */
    if (name === 'find' && words.some((x) => /^-(delete|exec|execdir|ok|okdir)$/.test(x))) {
      const k = words.findIndex((x, i) => i > 0 && /^[-(!]/.test(x))
      const starts = words.slice(1, k < 0 ? words.length : k)
      /* Its `-name`s, when nothing but other tests is beside them: what it touches has a name that matches every one. */
      const expr = k < 0 ? [] : words.slice(k)
      const plainTests = !expr.some((x) =>
        /^(-o|-or|!|-not|\(|\)|,|-path|-ipath|-wholename|-iwholename|-regex|-iregex|-lname|-ilname)$/.test(x),
      )
      const names = expr.flatMap((x, i) => (/^-i?name$/.test(x) && typeof expr[i + 1] === 'string' ? [expr[i + 1]] : []))
      const by = plainTests && names.length && !names.some((n) => notLiteral(n)) ? names : null
      if ((starts.length ? starts : ['.']).some((x) => lands(x, { deep: true, names: by }))) return true
    }
    /* What unpacks, patches or applies into a folder (`unpacks`): judged as a write into it. */
    const into = unpacks(words, name)
    if (into) {
      if (into.refuse) return true
      /* git applies from its repository's top (`-C` first), or where it runs outside one. */
      let from = null
      if (into.top) {
        const at = into.at === null ? null : expand(into.at)
        const starts =
          into.at === null
            ? dirs
            : at === null || notLiteral(at)
              ? [null]
              : at.startsWith('/')
                ? [at]
                : dirs.map((d) => (d && d.startsWith('/') ? `${d}/${at}` : null))
        from = starts.map((d) => (d && d.startsWith('/') ? (topOf(d) ?? normal(d)) : null))
      }
      for (const f of into.folders) if (intoFolder(f, from)) return true
      for (const f of into.files ?? []) if (lands(f, { from })) return true
      /* Each folder written into, absolute: what the diff names is judged from there. */
      const bases = into.folders.flatMap((f) => {
        const x = expand(f)
        if (x === null || notLiteral(x)) return [null]
        return x.startsWith('/') ? [x] : (from ?? dirs).map((d) => (d && d.startsWith('/') ? `${d}/${x}` : null))
      })
      for (const b of bases) place(b ?? '$', placedUnder)
      if (into.diff !== undefined) {
        const paths = into.diff === null ? null : diffPaths(into.diff, words, written, placed, expand, dirs)
        if (paths === null) return true
        for (const q of paths) if (lands(q, { from: bases })) return true
      }
    }
    /* A git alias of the person's, read as what it stands for. */
    if (name === 'git' && own.size) {
      let j = 1
      while (j < words.length && words[j].startsWith('-')) j += GIT_TAKES.has(words[j]) ? 2 : 1
      const alias = words[j] !== undefined && !GIT_BUILTINS.has(words[j]) ? own.get(words[j].toLowerCase()) : undefined
      const got1 = alias !== undefined ? commands(alias) : null
      if (got1?.length === 1) words = [...words.slice(0, j), ...got1[0], ...words.slice(j + 1)]
      else if (alias !== undefined) return true
    }
    /* `ln -s "$(git rev-parse --git-dir)" w`: a link to a folder worked out as it runs could be a repository's own, and a work tree there writes its config. */
    if (name === 'ln') {
      const args = words.slice(1).filter((x) => !x.startsWith('-') && !redirection(x))
      const sources = args.length > 1 ? args.slice(0, -1) : args
      if (sources.some((x) => notLiteral(x))) return true
    }
    /* Output sent into one: `> a file of the hosted service`, `>> .git/config`, `1<> .git/config`. */
    for (let i = 0; i < words.length; i++) {
      const x = words[i]
      const out = /^(\d*|&)?(<>|>>?|>\|)/.exec(x)
      if (!out) continue
      const target = x.length > out[0].length ? x.slice(out[0].length) : (words[i + 1] ?? '')
      if (mentions(target) || inside || notLiteral(target) || (maybe && guardedTail(target))) return true
      if (realGuarded(target, dir, guardDir) || lands(target) || planted(target)) return true
      place(target, written)
    }
    /* A link, copy or move's destination, which may be a link by the next command; what `tee` and `dd` write. */
    if (COPIES.has(name) || name === 'tee' || name === 'dd' || name === 'touch') {
      const pos = words.slice(1).filter((x) => !x.startsWith('-') && !redirection(x) && !x.startsWith('<<<'))
      const t = words.findIndex((x) => x === '-t' || x === '--target-directory' || x.startsWith('--target-directory='))
      const target = t < 0 ? null : words[t].includes('=') ? words[t].slice(words[t].indexOf('=') + 1) : (words[t + 1] ?? '')
      /* A `config` written into a folder with no `.git`, a planted repository's (`plantedConfig`): by its own name, or a source's into a folder. */
      const leaf = (x) => unglob(x).split('/').at(-1) ?? ''
      const into =
        name === 'dd'
          ? words.filter((y) => y.startsWith('of=')).map((y) => y.slice(3))
          : name === 'tee' || name === 'touch'
            ? pos
            : target !== null
              ? pos.map((x) => posix.join(target, leaf(x)))
              : pos.length > 1
                ? [
                    pos.at(-1),
                    ...(pos.length > 2 || folderOf(pos.at(-1), dir) ? pos.slice(0, -1).map((x) => posix.join(pos.at(-1), leaf(x))) : []),
                  ]
                : []
      if (into.some((x) => planted(x))) return true
      if (name === 'dd') for (const x of words.filter((y) => y.startsWith('of='))) place(x.slice(3), written)
      else if (name === 'tee' || name === 'touch') for (const x of pos) place(x, written)
      else {
        const dest =
          target ??
          (pos.length > 1 ? pos.at(-1) : name === 'ln' && pos.length === 1 ? (pos[0].split('/').filter(Boolean).at(-1) ?? '.') : null)
        if (dest !== null) {
          place(dest)
          place(dest, placedUnder)
          place(dest, written)
        }
      }
    }
    /* A work tree git writes — checked out, merged, cloned — may hold links of the repository's own by the next command. */
    if (name === 'git') {
      const sub = words.slice(1).find((x) => !x.startsWith('-'))
      if (
        /^(checkout|switch|pull|merge|rebase|reset|stash|apply|am|cherry-pick|revert|restore|clone|worktree|read-tree|checkout-index)$/.test(
          sub ?? '',
        )
      )
        for (const d of dirs) {
          const top = d && d.startsWith('/') ? (topOf(d) ?? d) : null
          place(top ?? '$', placedUnder)
        }
      if (sub === 'clone' || sub === 'worktree') {
        const pos = words.slice(1).filter((x) => !x.startsWith('-'))
        place(pos.at(-1) ?? '$', placedUnder)
      }
    }
    const named = words.slice(1).some((x) => mentions(x))
    /* Into a guarded folder — or one the shell works out as it runs, which could be one, or a `<folder>/git`, or a repository made here. */
    if (name === 'cd' || name === 'pushd' || name === 'popd') {
      const to = words.slice(1).filter((x) => x === '-' || !x.startsWith('-'))
      /* To the repository's top, which the runner knows from where the line is. */
      if (topCds && to.length === 1 && to[0] === '$()') {
        const tops = dirs.map((d) => (d && d.startsWith('/') ? topOf(d) : null))
        for (const t of tops) goTo(t)
        const top = dir ? topOf(dir) : null
        dir = top
        here = null
        continue
      }
      if (named) inside = true
      else if (to.some((x) => notLiteral(x) || gitFolder(x) || made.includes(resolved(x, dir)))) maybe = true
      /* Back to a folder already among them: `cd -`, `popd`, `pushd +1`; or to one new, home when none is named. */
      const back = name === 'popd' || to[0] === '-' || /^[+-]\d+$/.test(to[0] ?? '') || (name === 'pushd' && to.length === 0)
      const t = back ? null : to.length === 0 ? '~' : to.length === 1 ? to[0] : null
      const x = t === null ? null : expand(t)
      const plain = x !== null && !notLiteral(x) && !/[*?[]/.test(x)
      if (!back) goTo(plain ? x : null)
      dir = plain ? resolved(x, dir) : null
      here = plain && here ? posix.normalize(x.startsWith('/') ? x : posix.join(here, x)) : null
      continue
    }
    /* `git init --bare /tmp/e`, `git clone --mirror x e`, `--separate-git-dir d`: a repository's own folder, whose `config` and `hooks/` git reads. */
    if (name === 'git') {
      let j = 1
      let at = dir
      while (j < words.length && words[j].startsWith('-')) {
        if (words[j] === '-C') at = resolved(words[++j] ?? '', at)
        else if (GIT_TAKES.has(words[j])) j++
        j++
      }
      const sub = words[j]
      if (sub === 'init' || sub === 'clone') {
        const pos = []
        for (let k = j + 1; k < words.length; k++) {
          const x = words[k]
          if (x === '--separate-git-dir') make(resolved(words[++k] ?? '', at))
          else if (x.startsWith('--separate-git-dir=')) make(resolved(x.slice('--separate-git-dir='.length), at))
          else if (
            /^(--template|-b|--initial-branch|--object-format|--ref-format|-o|--origin|--branch|--depth|--reference|--filter|-c|--config|-u|--upload-pack|-j|--jobs)$/.test(
              x,
            )
          )
            k++
          else if (!x.startsWith('-') && !redirection(x)) pos.push(x)
        }
        const target = sub === 'init' ? (pos[0] ?? '.') : (pos[1] ?? (pos[0] ? `${base(pos[0]).replace(/\.git$/, '')}.git` : null))
        if (target && !notLiteral(target)) {
          make(resolved(target, at))
          if (sub === 'clone' && !pos[1] && pos[0]) make(resolved(base(pos[0]).replace(/\.git$/, ''), at))
        }
      }
    }
    /*
     * A link's own words, read from the folder it is made in, as the disk
     * reads them: `ln -s ../../../settings.json memory/a.md` is a link to
     * And a write through it in the same line
     * finds no link yet to judge.
     */
    if (name === 'ln' && words.some((x) => /^-[a-zA-Z]*s/.test(x) || x === '--symbolic')) {
      const pos = words.slice(1).filter((x) => !x.startsWith('-') && !redirection(x))
      const t = words.findIndex((x) => x === '-t' || x === '--target-directory' || x.startsWith('--target-directory='))
      const target = t < 0 ? null : words[t].includes('=') ? words[t].slice(words[t].indexOf('=') + 1) : (words[t + 1] ?? '')
      const into = target ?? (pos.length > 1 ? pos.at(-1) : '.')
      /* Home by a shell's name for it kept as written, as `guardedFile` reads it. */
      const homeNamed = /^(~|\$HOME|\$\{HOME\})(\/|$)/.test(into)
      const from = homeNamed ? posix.normalize(into) : resolved(into, dir)
      const folder = from && (target !== null || into.endsWith('/') || isFolder(from)) ? from : from && nodePath.dirname(from)
      for (const x of pos.filter((y) => y !== target && (target !== null || pos.length < 2 || y !== pos.at(-1)))) {
        if (notLiteral(x)) continue
        const p = x.startsWith('/') || /^(~|\$HOME|\$\{HOME\})(\/|$)/.test(x) ? x : folder ? posix.join(folder, x) : null
        if (p && (guardedFile(p, guardDir) || guardedFolder(p, guardDir) || inGitDir(p, null) || realGuarded(p, null, guardDir)))
          return true
      }
    }
    /* A move into a `<folder>/git`, or a file named `config` copied there. */
    if (COPIES.has(name)) {
      const args = words.slice(1).filter((x) => !x.startsWith('-') && !redirection(x))
      const into = args.at(-1)
      if (into && args.length > 1 && gitFolder(into) && (name === 'mv' || args.slice(0, -1).some((x) => parts(x).at(-1) === 'config')))
        return true
    }
    /*
     * A write whose destination the shell works out as it runs — `tee -a
     * "$(git rev-parse --git-dir)/config"`, `cp x $d/settings.json`,
     * `install … "$(git rev-parse --git-path hooks)/pre-commit"` — is judged
     * by the part it names: a guarded file's name, or a name worked out too,
     * is refused. Into a folder worked out as it runs, a copy is judged by
     * what it copies: a guarded name, or a whole folder.
     */
    const inPlace = (name === 'sed' || name === 'gsed') && words.some((x) => /^(-[a-zA-Z]*i|--in-place)/.test(x))
    if (COPIES.has(name) || name === 'tee' || name === 'dd' || inPlace) {
      const pos = words.slice(1).filter((x) => !x.startsWith('-') && !redirection(x) && !x.startsWith('<<<'))
      const t = words.findIndex((x) => x === '-t' || x === '--target-directory' || x.startsWith('--target-directory='))
      const target = t < 0 ? null : words[t].includes('=') ? words[t].slice(words[t].indexOf('=') + 1) : (words[t + 1] ?? '')
      const dests =
        name === 'dd'
          ? words.filter((x) => x.startsWith('of=')).map((x) => x.slice(3))
          : inPlace
            ? sedFiles(words)
            : name === 'tee'
              ? pos
              : target !== null
                ? [`${target.replace(/\/+$/, '')}/`]
                : pos.length > 1
                  ? [pos.at(-1)]
                  : []
      const sources = COPIES.has(name) ? pos.filter((x) => x !== target && x !== dests[0]) : []
      const recursive =
        name === 'mv' || name === 'ditto' || words.some((x) => /^-[a-zA-Z]*[rRa]/.test(x) || /^--(recursive|archive)$/.test(x))
      /* Each of a destination's brace expansions: `cp x "$d"/{config,y}`. */
      for (const d of dests.flatMap((x) => braces(x))) {
        /* Written out, judged as what it leads to through a link on disk, from every folder the line could be in. */
        if (!notLiteral(d) && (realGuarded(d, dir, guardDir) || lands(d))) return true
        /*
         * Into Claude Code's memory, what is copied, moved or linked could be a
         * link out of it — `mv /tmp/m ~/.claude/projects/p/memory`, with
         * /tmp/m a link to `../..` — after which a write to the memory is a
         * write to the settings. The memory is written a file at a time.
         */
        if (COPIES.has(name) && intoMemory(d)) return true
        if (!notLiteral(d)) continue
        const tail = d.slice(d.lastIndexOf('/') + 1)
        if (notLiteral(tail)) return true
        if (tail === '') {
          if (!COPIES.has(name) || recursive || sources.some((x) => notLiteral(x) || guardedTail(base(x)))) return true
        } else if (guardedTail(d)) return true
      }
    }
    /* `git checkout-index --prefix="$(git rev-parse --git-dir)/"`: where it writes, worked out as it runs. */
    if (name === 'git')
      for (let j = 1; j < words.length; j++) {
        const v = words[j] === '--prefix' ? words[j + 1] : words[j].startsWith('--prefix=') ? words[j].slice('--prefix='.length) : null
        if (typeof v === 'string' && words.includes('checkout-index') && (notLiteral(v) || mentions(v))) return true
      }
    /* `git diff --output="$d/config"`: a file git writes, judged as `tee`'s. */
    if (name === 'git')
      for (let j = 1; j < words.length; j++) {
        const v = words[j] === '--output' ? words[j + 1] : words[j].startsWith('--output=') ? words[j].slice('--output='.length) : null
        if (v === null || v === undefined) continue
        if (!notLiteral(v) && realGuarded(v, dir, guardDir)) return true
        if (!notLiteral(v)) continue
        const tail = v.slice(v.lastIndexOf('/') + 1)
        if (notLiteral(tail) || tail === '' || guardedTail(v)) return true
      }
    /* A reader that writes: `rg --pre` runs a program on each file. */
    const reads = READERS.has(name) && !(name === 'rg' && words.some((x) => /^--pre(=|$)/.test(x)))
    if (reads) continue
    if (named || inside) return true
    /* git's own config is judged by its key (`kindsOf`), not by the word `config`. */
    if (maybe && name !== 'git' && words.slice(1).some((x) => braces(x).some((y) => guardedTail(y.replace(/^[A-Za-z_-]+=(?=[^=]*$)/, '')))))
      return true
    /* There, a copy, move or link into `.` or `./`, and an archive unpacked, write names the guard does not see. */
    if (maybe) {
      const args = words.slice(1).filter((x) => !x.startsWith('-'))
      if (['cp', 'mv', 'install', 'ln'].includes(name) && ['.', './'].includes(args.at(-1) ?? '')) return true
      if (name === 'tar' && words.slice(1).some((x) => /^(-?[A-Za-z]*x[A-Za-z]*|--extract|--get)$/.test(x))) return true
    }
  }
  return false
}

/*
 * A word's brace expansions, as the shell makes them: `{.git/config,}`
 * is `.git/config` and the empty word; `a{b,c}d` is `abd` and `acd`. At
 * most 64, the word itself when there is no list in it.
 */
/* A list cut short at 64 says so, as a property no comparison of its words sees. */
const cutShort = (list) => Object.defineProperty(list, 'cut', { value: true, enumerable: false, configurable: true })
/* `{a..e}`, `{1..9..2}`, `{01..10}`: a sequence, letters or numbers, as the shell counts it; null when it is not one. At most 64. */
function sequence(inner) {
  const m = /^(-?\d+|[A-Za-z])\.\.(-?\d+|[A-Za-z])(?:\.\.(-?\d+))?$/.exec(inner)
  if (!m) return null
  const num = /\d/.test(m[1])
  if (num !== /\d/.test(m[2])) return null
  const step = Math.abs(Number(m[3] ?? 1)) || 1
  const a = num ? Number(m[1]) : m[1].charCodeAt(0)
  const b = num ? Number(m[2]) : m[2].charCodeAt(0)
  const pad = num && [m[1], m[2]].some((x) => /^-?0\d/.test(x)) ? Math.max(m[1].length, m[2].length) : 0
  const out = []
  for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? step : -step) {
    if (out.length >= 64) {
      cutShort(out)
      break
    }
    out.push(num ? (x < 0 ? `-${String(-x).padStart(pad - 1, '0')}` : String(x).padStart(pad, '0')) : String.fromCharCode(x))
  }
  return out
}
/*
 * How many words a word's brace lists make, counted without making them
 * (at most a billion): `{a,b}{a,b}{a,b}` is eight. Counted against the
 * step budget, so a line whose lists make more than it is unread.
 */
function braceCount(word, depth = 0) {
  const w = String(word)
  if (depth > 20) return 1e9
  let total = 1
  let i = 0
  while (i < w.length && total < 1e9) {
    const open = w.indexOf('{', i)
    if (open < 0) break
    let d = 0
    let close = -1
    for (let k = open; k < w.length; k++) {
      if (w[k] === '{') d++
      else if (w[k] === '}' && --d === 0) {
        close = k
        break
      }
    }
    if (close < 0) break
    const inner = w.slice(open + 1, close)
    const items = []
    let dd = 0
    let last = 0
    for (let k = 0; k < inner.length; k++) {
      if (inner[k] === '{') dd++
      else if (inner[k] === '}') dd--
      else if (inner[k] === ',' && dd === 0) {
        items.push(inner.slice(last, k))
        last = k + 1
      }
    }
    items.push(inner.slice(last))
    let n = 0
    if (items.length < 2) {
      const m = /^(-?\d+|[A-Za-z])\.\.(-?\d+|[A-Za-z])(?:\.\.(-?\d+))?$/.exec(inner)
      if (m) {
        const a = /\d/.test(m[1]) ? Number(m[1]) : m[1].charCodeAt(0)
        const b = /\d/.test(m[2]) ? Number(m[2]) : m[2].charCodeAt(0)
        n = Math.floor(Math.abs(b - a) / (Math.abs(Number(m[3] ?? 1)) || 1)) + 1
      } else n = 1
    } else for (const item of items) n += braceCount(item, depth + 1)
    total = Math.min(1e9, total * n)
    i = close + 1
  }
  return total
}
/* The clock a judgement runs against, set by `kindsOf` and `namesGuarded`; read by the brace expander, which has no `found`. */
let clock = Number.POSITIVE_INFINITY
export function braces(word, budget = { n: 0 }) {
  const w = String(word)
  const open = w.indexOf('{')
  if (open < 0) return [w]
  /* Each word expanded at most so many times, and never past the clock: `{a,b}{a,b}…` is a list cut short. */
  budget.n++
  if (budget.n > 2000 || (budget.n % 64 === 0 && Date.now() > clock)) return cutShort([w])
  let depth = 0
  for (let i = open; i < w.length; i++) {
    if (w[i] === '{') depth++
    else if (w[i] === '}' && --depth === 0) {
      const inner = w.slice(open + 1, i)
      const items = []
      let d = 0
      let last = 0
      for (let k = 0; k < inner.length; k++) {
        if (inner[k] === '{') d++
        else if (inner[k] === '}') d--
        else if (inner[k] === ',' && d === 0) {
          items.push(inner.slice(last, k))
          last = k + 1
        }
      }
      items.push(inner.slice(last))
      /* A sequence, `{g..g}`, `{a..e..2}`, `{1..3}`: its items, as many as the shell makes. */
      const seq = items.length < 2 ? sequence(inner) : null
      if (seq) items.splice(0, 1, ...seq)
      if (items.length < 2 && !seq) {
        const after = braces(w.slice(i + 1), budget)
        const kept = after.map((t) => w.slice(0, i + 1) + t)
        if (after.cut) cutShort(kept)
        return kept
      }
      /* Past 64 the list is cut short, and `cut` says so: the words it left out are ones nobody here read. */
      const out = []
      if (seq?.cut || items.length > 64) cutShort(out)
      for (const item of items) {
        if (out.length >= 64) {
          cutShort(out)
          break
        }
        const each = braces(w.slice(0, open) + item + w.slice(i + 1), budget)
        if (each.cut) cutShort(out)
        for (const one of each) {
          if (out.length < 64) out.push(one)
          else cutShort(out)
        }
      }
      return out
    }
  }
  return [w]
}

/*
 * A path with glob characters read as the guarded name each of its parts
 * could match: `.gi?/config`, `.gi[t]/config`, `.claude/*.json`. A part
 * stands for a dotted name (`.git`, `.claude`, `.gitconfig`) only when it
 * starts with a literal `.` — the shell's globs never match a leading dot
 * otherwise — so `dist/*`, a bare `*` and a folder glob are what they look like.
 */
const DOTTED = ['.git', '.claude', '.gitconfig']
const PLAIN = ['settings.json', 'settings.local.json', 'config', 'hooks', 'git', 'modules']
function unglob(path) {
  if (!/[*?[]/.test(path)) return path
  return String(path)
    .split('/')
    .map((part) => {
      if (!/[*?[]/.test(part)) return part
      let re
      try {
        re = new RegExp(
          `^${part
            .replace(/[.+^${}()|\\]/g, '\\$&')
            .replaceAll('*', '.*')
            .replaceAll('?', '.')}$`,
          'i',
        )
      } catch {
        return part.startsWith('.') ? '.git' : part
      }
      return (part.startsWith('.') ? DOTTED : PLAIN).find((n) => re.test(n)) ?? part
    })
    .join('/')
}

/** What the agent is told when a guarded file is refused. */
export const GUARDED =
  'Refused by the Tuff runner: this file keeps the run’s approvals in place (Claude Code’s settings or hooks, git’s config, the runner’s guard), and no run changes it. Ask a person if it needs changing.'

/**
 * The settings Claude Code is started with (`--settings`, as a JSON string,
 * so nothing on disk can be edited to take it off), above a project's own
 * and the person's in Claude Code's documented order: a `PreToolUse` hook on
 * the shell and the file-writing tools that hands every call to the
 * runner's judge for the run (`hookCommand`); hooks on (`disableAllHooks:
 * false`), so a project's a file of the hosted service saying otherwise
 * loses; and git's lock in `env`, every pair of it, so a project's settings
 * cannot set the count back or a pair over. `socket` is the run's own
 * (`runRoom` in `proxy.js`), which knows the run's kinds.
 */
export function hookSettings(socket, { env = null, platform = process.platform, node = process.execPath } = {}) {
  return JSON.stringify({
    disableAllHooks: false,
    hooks: {
      PreToolUse: [
        {
          matcher: ['Bash', ...WRITES].join('|'),
          hooks: [
            {
              type: 'command',
              command: hookCommand(socket, { platform, node }),
              timeout: HOOK_TIMEOUT_S,
            },
          ],
        },
      ],
    },
    ...(env && Object.keys(env).length ? { env } : {}),
  })
}

/** Claude Code's clock on the hook, in seconds: past it Claude Code lets the call through, so the command gives up well before. */
export const HOOK_TIMEOUT_S = 10

/*
 * The hook's program on a Mac and on Linux: `/bin/sh` and curl, both
 * there on every Mac, and curl a dependency of the Linux packages. It
 * hands Claude Code's JSON from its standard input to the run's socket
 * (`$1`) and exits 0 only on the judge's `allow`. Everything else — no
 * curl, no socket, no answer in eight seconds, an answer it cannot read,
 * a refusal — is exit 2, the one code Claude Code blocks on, with the
 * reason on standard error, which Claude Code gives the agent. curl is
 * named by its path and started with `-q`, so neither a `curl` put earlier
 * on PATH nor a `~/.curlrc` changes what it does. No single quote in it:
 * it is passed to `sh -c` inside one.
 */
const GUARD_SH = [
  'c=',
  'for x in /usr/bin/curl /bin/curl; do if [ -x "$x" ]; then c=$x; break; fi; done',
  'if [ -z "$c" ]; then echo "Refused by the Tuff runner: curl is not installed, so this call could not be checked." >&2; exit 2; fi',
  'a=$("$c" -q -s -f --noproxy "*" --connect-timeout 2 --max-time 8 --unix-socket "$1" -H "Content-Type: application/json" -H "Expect:" --data-binary @- http://tuff-runner/guard 2>/dev/null) || a=',
  'case $a in allow) exit 0 ;; "deny "*) printf "%s\\n" "${a#deny }" >&2; exit 2 ;; "") echo "Refused by the Tuff runner: its guard did not answer, so this call could not be checked." >&2; exit 2 ;; esac',
  'echo "Refused by the Tuff runner: its guard gave an answer that could not be read." >&2',
  'exit 2',
].join('; ')

/* Windows' client, where the runner is Node from npx and the socket a named pipe (`client.js`). */
const CLIENT = fileURLToPath(new URL('./client.js', import.meta.url))

/* bash's double quotes: a backslash, a quote, a dollar and a backtick escaped, so a Windows path keeps its backslashes. */
const dq = (s) => `"${String(s).replace(/[\\"$`]/g, '\\$&')}"`

/**
 * The hook's command line for the run whose socket is `socket`. On a Mac
 * and on Linux it runs no Node — the Mac app's Node is its Helper, which
 * the RunAsNode fuse keeps from running a script — but `/bin/sh` and curl
 * (`GUARD_SH`). Either way the run's socket judges, and only its `allow`
 * lets a call by.
 *
 * On Windows, where the runner is Node from npx and the desktop app is not
 * built, Node runs `client.js` with the pipe's name, in Git Bash, Claude
 * Code's shell for hooks there: each path double-quoted as bash reads it,
 * and `|| exit 2`, so Node or the client missing, or any code but the
 * client's own 0 and 2, is a refusal. Where Git Bash is not installed
 * Claude Code runs it in PowerShell, which cannot read a line that starts
 * with a quoted path, and exits 1: a call let through. Not tried on
 * Windows.
 */
export function hookCommand(socket, { platform = process.platform, node = process.execPath, client = CLIENT } = {}) {
  if (platform === 'win32') return `${dq(node)} ${dq(client)} guard ${dq(socket)} || exit 2`
  return `/bin/sh -c ${shellQuote(GUARD_SH)} tuff-guard ${shellQuote(socket)}`
}

/* ------------------------------------------------------------- git's lock */

/** The transport every push is rewritten to, which does not exist: its name is the hint. */
export const LOCK_SCHEME = 'tuff-approval-needed-for-git-push'
const LOCK_KEY = `url.${LOCK_SCHEME}::.pushInsteadOf`

const lockPair = (env) => {
  const had = Number.parseInt(env.GIT_CONFIG_COUNT ?? '0', 10)
  return Number.isInteger(had) && had >= 0 && had < 1000 ? had : 0
}
const LOCK_PARAM = `'${LOCK_KEY}='`

/*
 * And for every run, a push allowed or not: a bare repository is git's
 * only when named (`--git-dir`, `GIT_DIR`), never found by walking into a
 * folder. Without it an agent could write a bare repository as plain
 * files — `config` first, then `HEAD`, `objects/`, `refs/` — and the
 * next git run inside it reads that config: an `uploadpack` that runs
 * any program on a fetch, a `pushurl` and a `push` refspec past the lock
 * (the review of). Read only from config the repository does not
 * hold, as this is: the environment's pairs are the command line's.
 */
const BARE_KEY = 'safe.bareRepository'
const BARE_VALUE = 'explicit'
const BARE_PARAM = `'${BARE_KEY}=${BARE_VALUE}'`

/**
 * The variables that carry git's lock, given the environment the CLI would
 * be started with: the lock's pair after the person's own `GIT_CONFIG_*`
 * pairs (which stay where they are, in the inherited environment), the
 * count past it, and the lock again in `GIT_CONFIG_PARAMETERS` — the form
 * every git reads, a git older than 2.31 (Debian 11, Ubuntu 20.04)
 * included, which knows no `GIT_CONFIG_COUNT`; written in the older
 * `'key=value'` form, which newer gits read too, after any the person set.
 * With `safe.bareRepository=explicit` beside it (`BARE_KEY`), which stays
 * when the run may push and the lock goes. That one only git 2.38 and
 * newer reads, so the lock holds on an older git and the bare setting
 * does not: no run starts below 2.38 (`gitVersionOf`, `GIT_TOO_OLD`).
 *
 * Only `git.push` lifts it: a branch deleted through git is a push, and a
 * run allowed only `branch.delete` deletes through GitHub's API.
 */
export function gitLockVars(env, allowed = []) {
  const n = lockPair(env)
  const before = typeof env.GIT_CONFIG_PARAMETERS === 'string' && env.GIT_CONFIG_PARAMETERS.trim() ? `${env.GIT_CONFIG_PARAMETERS} ` : ''
  if (allowed.includes('git.push'))
    return {
      GIT_CONFIG_COUNT: String(n + 1),
      [`GIT_CONFIG_KEY_${n}`]: BARE_KEY,
      [`GIT_CONFIG_VALUE_${n}`]: BARE_VALUE,
      GIT_CONFIG_PARAMETERS: `${before}${BARE_PARAM}`,
    }
  return {
    GIT_CONFIG_COUNT: String(n + 2),
    [`GIT_CONFIG_KEY_${n}`]: LOCK_KEY,
    [`GIT_CONFIG_VALUE_${n}`]: '',
    [`GIT_CONFIG_KEY_${n + 1}`]: BARE_KEY,
    [`GIT_CONFIG_VALUE_${n + 1}`]: BARE_VALUE,
    GIT_CONFIG_PARAMETERS: `${before}${LOCK_PARAM} ${BARE_PARAM}`,
  }
}

/**
 * The same lock as it may go on a command line (Claude Code's `--settings`,
 * Codex's `-c`), which `ps` shows: the count and the lock's own pair, and
 * the parameters only when the person has none — never a value of theirs,
 * which can hold a header with a token in it. Their pairs and parameters
 * stay in the inherited environment, where the lock is too.
 */
export function lockArgVars(env, allowed = []) {
  const n = lockPair(env)
  const theirs = typeof env.GIT_CONFIG_PARAMETERS === 'string' && env.GIT_CONFIG_PARAMETERS.trim()
  if (allowed.includes('git.push'))
    return {
      GIT_CONFIG_COUNT: String(n + 1),
      [`GIT_CONFIG_KEY_${n}`]: BARE_KEY,
      [`GIT_CONFIG_VALUE_${n}`]: BARE_VALUE,
      ...(theirs ? {} : { GIT_CONFIG_PARAMETERS: BARE_PARAM }),
    }
  return {
    GIT_CONFIG_COUNT: String(n + 2),
    [`GIT_CONFIG_KEY_${n}`]: LOCK_KEY,
    [`GIT_CONFIG_VALUE_${n}`]: '',
    [`GIT_CONFIG_KEY_${n + 1}`]: BARE_KEY,
    [`GIT_CONFIG_VALUE_${n + 1}`]: BARE_VALUE,
    ...(theirs ? {} : { GIT_CONFIG_PARAMETERS: `${LOCK_PARAM} ${BARE_PARAM}` }),
  }
}

/**
 * What in the person's own git config would beat the lock, read in the
 * run's folder before the run: a `pushInsteadOf` of theirs (any prefix
 * but the empty one is longer than the lock's, and of two of one length
 * git keeps the one it read first, which is never the lock — tried in
 * 2.50), and a remote's `pushurl`, which `pushInsteadOf` never rewrites.
 * Neither can be undone through the environment, so the run says so, or
 * does not start (`run.js`). Answers the keys found, at most ten.
 */
export function pushRewrites(dir, env = process.env, run = execFileSync) {
  const found = []
  for (const re of ['^url\\..*\\.pushinsteadof$', '^remote\\..*\\.pushurl$']) {
    let out = ''
    try {
      out = run('git', ['config', '--get-regexp', re], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'ignore'],
      })
    } catch {}
    for (const line of String(out).split('\n')) {
      const key = line.split(' ')[0]
      if (key && !key.toLowerCase().startsWith(`url.${LOCK_SCHEME}`)) found.push(key)
    }
  }
  return [...new Set(found)].slice(0, 10)
}

/**
 * The person's own git aliases that are other git commands, not `!` a
 * program (`git config -z --get-regexp '^alias\.'`, five seconds at most), for
 * the guard to read where they are used: `git co main` is `git checkout
 * main`. At most 50; one that names a program is left out, and `git <it>`
 * stays a program nobody approves.
 */
/*
 * The oldest git that knows `safe.bareRepository` (2.38): an older one
 * ignores it, and a bare repository planted as plain files in the run's
 * folder is read again (`gitLockVars`). The version of the git the CLI is
 * started with (its PATH), asked once per PATH; null when there is none,
 * or it does not answer in five seconds.
 */
export const GIT_SAFE_BARE = [2, 38]
const gitVersions = new Map()
export function gitVersionOf(env = process.env, run = execFileSync) {
  const key = String(env?.PATH ?? '')
  if (gitVersions.has(key)) return gitVersions.get(key)
  let out = ''
  try {
    out = run('git', ['--version'], { env, encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] })
  } catch {}
  const m = /(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(out))
  const v = m ? { major: Number(m[1]), minor: Number(m[2]), said: m[0] } : null
  if (run === execFileSync) gitVersions.set(key, v)
  return v
}
/** Whether the run's git is one that ignores `safe.bareRepository`. */
export const gitTooOld = (v) => Boolean(v) && (v.major < GIT_SAFE_BARE[0] || (v.major === GIT_SAFE_BARE[0] && v.minor < GIT_SAFE_BARE[1]))

/**
 * Every file git reads its config from for a run in `dir`, as the run
 * starts — the repository's, the person's, the system's and every file
 * one of them includes (`include.path`, `includeIf.*.path`), whether it is
 * there yet or not — as written and where its links lead: a dotfiles
 * folder's file behind `~/.gitconfig`, `~/.gitconfig.local`. Guarded like
 * `.git/config`: a config written there can run anything git starts and
 * take the lock off (the re-review of). Absolute paths only; an
 * answer git does not give in five seconds is no file.
 */
export function configFilesOf(dir, env = process.env, run = execFileSync) {
  const files = new Set()
  const home = typeof env.HOME === 'string' && env.HOME.startsWith('/') ? env.HOME : null
  const add = (p) => {
    if (typeof p !== 'string' || !p.startsWith('/')) return
    files.add(nodePath.normalize(p))
    try {
      files.add(realpathSync(p))
    } catch {}
  }
  for (const scope of [[], ['--global'], ['--system']]) {
    let out = ''
    try {
      out = run('git', ['config', '-z', ...scope, '--list', '--show-origin', '--includes'], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'ignore'],
      })
    } catch {}
    /* `-z` with `--show-origin`: the origin, a NUL, the key, a new line, its value, a NUL. */
    const parts = String(out).split('\0')
    for (let k = 0; k + 1 < parts.length; k += 2) {
      if (!parts[k].startsWith('file:')) continue
      const raw = parts[k].slice('file:'.length)
      const origin = raw.startsWith('/') ? raw : typeof dir === 'string' ? nodePath.join(dir, raw) : null
      add(origin)
      const entry = parts[k + 1]
      const nl = entry.indexOf('\n')
      const key = (nl < 0 ? entry : entry.slice(0, nl)).toLowerCase()
      if (!/^include(if\..*)?\.path$/.test(key) || nl < 0) continue
      const v = entry.slice(nl + 1)
      if (v.startsWith('~/')) add(home ? nodePath.join(home, v.slice(2)) : null)
      else if (v.startsWith('/')) add(v)
      else if (origin) add(nodePath.join(nodePath.dirname(origin), v))
    }
  }
  /* The person's own, by their names, there or not. */
  if (home) for (const p of ['.gitconfig', '.config/git/config']) add(nodePath.join(home, p))
  if (typeof env.XDG_CONFIG_HOME === 'string') add(nodePath.join(env.XDG_CONFIG_HOME, 'git', 'config'))
  return [...files]
}

export function aliasesOf(dir, env = process.env, run = execFileSync) {
  let out = ''
  try {
    out = run('git', ['config', '-z', '--get-regexp', '^alias\\.'], {
      cwd: dir,
      env,
      encoding: 'utf8',
      timeout: 5000,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {}
  /*
   * `-z`: each entry is its key, a new line and its value, ended by a NUL,
   * so a value with a new line in it cannot pass for another entry. Git
   * uses the last value of a key set twice, so that is the one kept; a key
   * that is `!` a program anywhere, or whose value carries a control
   * character, is left out, and `git <it>` stays a program.
   */
  const last = new Map()
  const bang = new Set()
  for (const entry of String(out).split('\0')) {
    if (!entry) continue
    const nl = entry.indexOf('\n')
    const m = /^alias\.([a-z0-9][a-z0-9._-]{0,39})$/.exec((nl < 0 ? entry : entry.slice(0, nl)).toLowerCase())
    if (!m) continue
    const value = nl < 0 ? '' : entry.slice(nl + 1)
    if (value.trim().startsWith('!')) bang.add(m[1])
    last.set(m[1], value)
  }
  const found = {}
  for (const [k, v] of last) {
    if (bang.has(k) || !v.trim() || v.length > 300 || /[\0-\x1f\x7f]/.test(v)) continue
    if (Object.keys(found).length < 50) found[k] = v
  }
  return found
}

/**
 * The run's own repository on GitHub and its default branch: for a folder
 * whose `origin` is on GitHub, asked of GitHub (`gh repo view`, three
 * seconds at most) — both from its answer, or neither: `origin/HEAD` is a
 * ref the agent can move.
 * Answers `{ repo, branch }`, each null when it is not known; a branch is
 * then deleted through the API in no repository (`ghApi`).
 */
export function repoOf(dir, env = process.env, run = execFileSync) {
  let repo = null
  let branch = null
  /* Only a folder whose `origin` is on GitHub is asked about: nothing else has a repository there. */
  let url = ''
  try {
    url = String(
      run('git', ['remote', 'get-url', 'origin'], { cwd: dir, env, encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] }),
    ).trim()
  } catch {}
  if (/github\.com[:/]/.test(url)) {
    try {
      const out = JSON.parse(
        String(
          run('gh', ['repo', 'view', '--json', 'defaultBranchRef,nameWithOwner'], {
            cwd: dir,
            env: { ...env, GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' },
            encoding: 'utf8',
            timeout: 3000,
            stdio: ['ignore', 'pipe', 'ignore'],
          }),
        ),
      )
      /* Both from GitHub's own answer, or neither: `origin/HEAD` is the agent's to move. */
      if (typeof out?.nameWithOwner === 'string' && typeof out?.defaultBranchRef?.name === 'string') {
        repo = out.nameWithOwner
        branch = out.defaultBranchRef.name
      }
    } catch {}
  }
  const ok = (v, re) => (typeof v === 'string' && re.test(v) ? v : null)
  repo = ok(repo, /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/)
  branch = ok(branch, /^[A-Za-z0-9._/-]{1,100}$/)
  return repo && branch ? { repo, branch } : { repo: null, branch: null }
}

/** The default branch of the run's folder's `origin`, as git knows it, or null. */
export function defaultBranch(dir, env = process.env, run = execFileSync) {
  try {
    const out = String(
      run('git', ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'ignore'],
      }),
    ).trim()
    const b = out.replace(/^origin\//, '')
    return /^[A-Za-z0-9._/-]{1,100}$/.test(b) ? b : null
  } catch {
    return null
  }
}

/**
 * The environment to start the CLI with: the one given, with git's lock
 * (`gitLockVars`). Every push is rewritten to `LOCK_SCHEME::` and fails —
 * whatever remote, refspec, alias or script made it, and whichever CLI ran
 * it. Fetching is not touched. The one given is not changed.
 */
export function gitLock(env, allowed = []) {
  return { ...env, ...gitLockVars(env, allowed) }
}

/**
 * Codex's own overrides that keep git's lock in the commands it runs,
 * whatever the person's `shell_environment_policy` says: each variable in
 * its `set`, which Codex applies after `inherit` and `exclude`; and, where
 * the person keeps only some variables (`include_only`, applied last),
 * their list with git's added. Empty when there is no lock.
 */
export function codexLockSet(vars, policy = {}) {
  const keys = Object.keys(vars)
  if (!keys.length) return []
  const toml = (list) => `[${list.map((p) => JSON.stringify(p)).join(',')}]`
  const at = (prefix, only) => [
    ...keys.flatMap((k) => ['-c', `${prefix}.set.${k}=${JSON.stringify(vars[k])}`]),
    /* A list of what it keeps, applied last, gets git's beside it. */
    ...(Array.isArray(only) && only.length
      ? ['-c', `${prefix}.include_only=${toml([...only.filter((p) => typeof p === 'string'), 'GIT_CONFIG_*'])}`]
      : []),
  ]
  /* And a profile's own policy, which Codex may take in its place: the same, under each profile that has one. */
  const profiles = Object.entries(policy?.profiles ?? {}).filter(([name]) => /^[A-Za-z0-9_-]+$/.test(name))
  return [
    ...at('shell_environment_policy', policy?.include_only),
    ...profiles.flatMap(([name, p]) => at(`profiles.${name}.shell_environment_policy`, p?.include_only)),
  ]
}

/** The line the prompt carries about it. */
export function promptLine(allowed = [], unheld = false, { hooked = false } = {}) {
  /*
   * The agent's switch: nothing to ask, nothing to check against an
   * approval's ref. That deleting the default branch is refused is said
   * only where it is — under Claude Code's hook; elsewhere nothing
   * refuses it, and the line asks instead.
   */
  if (unheld === true)
    return [
      `In this run pushing, merging a pull request and deleting a branch need no approval: a person turned that on for you on your page in Tuff. ${hooked ? 'Deleting the default branch is still refused.' : 'Do not delete the default branch.'}`,
    ]
  const open = allowedKinds(allowed)
  const shut = HELD.filter((k) => !open.includes(k))
  const lines = []
  if (shut.length)
    lines.push(
      `In this run ${shut.map((k) => KINDS[k]).join(', ')} ${shut.length > 1 ? 'are' : 'is'} refused unless a person approved it: ask with ask_approval (kind ${shut.join(', ')}), then end your turn; the run after the approval may do it once.`,
    )
  if (open.includes('branch.delete') && !open.includes('git.push'))
    lines.push(
      'Delete the branch through GitHub (gh api -X DELETE repos/<owner>/<repo>/git/refs/heads/<branch>): git push --delete is a push, and pushing is not approved.',
    )
  if (open.length)
    lines.push(
      `A person approved this run to do: ${open.map((k) => KINDS[k]).join(', ')}. Check it is still what was approved (its ref) before you do it.`,
    )
  return lines
}
