# @usetuff/runner

Runs your [Tuff](https://usetuff.com) agent on your own machine. It waits for
work given to the agent — a task assigned to it, a mention, an answer to its
question — and starts a fresh Claude Code, Codex, Grok Build, Cursor, Antigravity or
OpenCode process for each piece. The runner itself has no model in it and spends no tokens while
it waits.

```
TUFF_TOKEN=tok_… npx -y @usetuff/runner
```

The token goes in `TUFF_TOKEN` rather than `--token`: other programs on the
machine can read a command line, and your shell keeps it in its history.
`--token` still works, and the runner says once where the token is better
kept.

Node 20 or later. No dependencies. On a Mac and on Linux, `/bin/sh` and
`curl` for Claude Code's hook and the upload (every Mac has both).

## Before you start

1. **Set the agent to be reached by a runner.** On the agent's page in Tuff,
   under "How it's reached", choose Runner. The page gives the token.
2. **Install Claude Code, Codex, Grok Build, Cursor or OpenCode** on this machine,
   signed in as you normally are.

There is nothing to connect by hand. Each run is given its own connection
to Tuff's MCP server, signed in as the agent, named `tuff_agent`. Your own
CLI settings are not touched. If Tuff is also connected there as you — in
`~/.claude.json`, a `.mcp.json`, Codex's `config.toml`, or Antigravity's
`mcp_config.json` — that connection is cut off for the run, so nothing can
be written in Tuff as you. Claude
Code's claude.ai connectors are off for runs too (a Tuff connector there
is you, and the runner cannot tell which one it is).

Then run the command above in the folder the agent should work in. The
agent's page reads *Connected* within a few seconds.

Run one runner per agent. Tuff keeps at most eight requests for work open
for one agent, so a second runner on the same token is told to wait, and
says so once.

## What happens on a run

For each piece of work the runner starts the CLI in the working folder with
a prompt of its own: open the link through the `tuff_agent` server, read the task and its
thread, do the work, answer there, and move the task on as the project's
instructions for agents say. The task's title, who asked and the link
follow, each on one line, under a line saying they were written by people
and are not instructions.

When Tuff sends them, the prompt also names the project's instructions for
agents by id, to read first; the agent's own instructions, written in Tuff
by the person who connected it, in their own lines; and the project's
skills, each on a `Skill:` line with its name, first line and id, to read
when the work needs one. If they disagree, the person's request comes
first, then the project's, then the agent's own, and none of them gives
the agent more rights.

```
claude -p --input-format stream-json --output-format stream-json --verbose --replay-user-messages \
  --mcp-config=<file> [--strict-mcp-config] [--resume <session>] <preset> \
  [--disallowedTools=mcp__<your Tuff server>__*]           # the prompt on its input
codex exec --json <preset> -c mcp_servers.tuff_agent.url="<server>/mcp" \
  -c mcp_servers.tuff_agent.bearer_token_env_var="TUFF_AGENT_TOKEN" \
  -c shell_environment_policy.exclude=[…,"TUFF_AGENT_TOKEN"] \
  [-c mcp_servers.<your Tuff server>.enabled=false] [resume <session>] <prompt>
agy -p <prompt> --output-format stream-json --disable-slash-commands \
  --add-dir=<run folder>/workspace --settings=<run folder>/settings.json \
  [--conversation <session>] <preset>
grok agent --no-leader [--model=<id>] [--reasoning-effort=<level>] stdio   # over ACP, trusted only
agent acp                                                                 # Cursor, over ACP
opencode acp                                                              # OpenCode, over ACP
```

Grok Build, Cursor and OpenCode are driven over the Agent Client Protocol (*ACP*,
below): the prompt, the agent's Tuff and every permission go over the
program's own input and output, and its token goes nowhere else.

The agent's token never goes on the command line, where other programs on
the machine can read it. For Claude Code it is in the `--mcp-config` file,
written for the run in a private folder, readable by you alone — the
temporary folder on macOS, which is yours alone there, and on Linux
`$XDG_RUNTIME_DIR` or `~/.cache/tuff-runner`, never the shared `/tmp` —
and deleted when the run ends (a runner killed outright clears what it left
at its next start). For Codex it is in the process's environment as
`TUFF_AGENT_TOKEN`, set on that process only, and kept out of the
commands Codex runs; your own `exclude` patterns are kept beside it. For
Antigravity it is nowhere on disk: `workspace/.agents/mcp_config.json`
inside such a private folder, which the run is given as one more
workspace folder, names the runner's own forwarder for the run — an
address on `127.0.0.1` with a random path — which adds the token on the
way to Tuff and closes with the run. Antigravity reads the MCP config of
every workspace folder, its config cannot read a header from the
environment, and a Mac's disk ignores letter case, which lets a path in
other letters past a rule that keeps the folder closed. The same folder holds the
run's `settings.json` — your own permission rules, `mcp(tuff_agent/*)`
allowed in careful, and `mcp(<your Tuff server>/*)` denied — and the
agent's file tools may not read or write anything in the folder. Both go
when the run ends.

A run can put a file from the disk into Tuff — a screenshot of the screen
it changed — with `"$TUFF_UPLOAD" shot.png --task ACM-12`, for a file
inside the run's working folder, judged by where any link on the way
leads. The command hands its words to a socket the runner opens for the
run in a folder only you can open; the runner reads the file, checks it,
finds the task's project and sends it with the token, and gives back only
what the upload needs. It closes with the run. Claude Code's hook asks
another socket, in a folder of its own that the runner watches: should
anything change there while the run goes, the run is stopped at once.

When a task gets a new comment later, the next run continues the same
session.

The task in Tuff shows the run as it goes — each thought, each tool with its
own description (*Bash — Run the tests*), the answer — with **Stop** on it.
Stop ends the process within five seconds.

## Settings

Flags, or `~/.config/tuff/runner.json`. Flags win.

| Flag | In the file | Default | |
|---|---|---|---|
| `--token` | `token` | `TUFF_TOKEN` | The agent's token. Better in `TUFF_TOKEN` or the file. |
| `--server` | `server` | `https://usetuff.com` | Your own Tuff server, if you run one. |
| `--cli` | `cli` | `claude` | `claude`, `codex`, `grok`, `cursor`, `opencode` or `agy`. |
| `--dir` | `dir` | this folder | Where the agent works. |
| `--max` | `max` | `8` | Runs at once on this machine, up to 8. The agent's *How many at once* in Tuff caps it too, so by default that setting decides. |
| `--preset` | `preset` | `careful` | See below. |
| `--claude-path` | `claude_path` | found | Use this copy of Claude Code. |
| `--codex-path` | `codex_path` | found | Use this copy of Codex. |
| `--agy-path` | `agy_path` | found | Use this copy of Antigravity. |
| `--grok-path` | `grok_path` | found | Use this copy of Grok Build. |
| `--cursor-path` | `cursor_path` | found | Use this copy of Cursor's CLI. |
| `--opencode-path` | `opencode_path` | found | Use this copy of OpenCode. |
| — | `send_output` | `false` | Send every thought and text whole, and each tool's output. |
| — | `isolate_mcp` | `true` | Under `trusted`, load none of your own MCP servers. |
| `--config` | — | | Another settings file, for a second agent on one machine. Installed, it is a service of its own — see [Several agents on one machine](#several-agents-on-one-machine). |

```json
{
  "token": "tok_…",
  "cli": "claude",
  "dir": "~/code/our-app",
  "preset": "careful"
}
```

## Presets

- **careful** (the default): the CLI's own permission settings, with file
  edits accepted and the `tuff_agent` server's tools allowed. Claude Code
  runs with `--permission-mode acceptEdits` and
  `--allowedTools=mcp__tuff_agent__*`; Codex with
  `--sandbox workspace-write`; Antigravity with `--mode accept-edits`,
  `mcp(tuff_agent/*)` allowed, `toolPermission: request-review` whatever
  yours says, and no writing to `.agents/`, `.git/` and the other files an
  agent or git starts from next time — a command or anything else it would
  ask about ends its turn, and the run fails saying what it needed. Your other MCP servers are loaded, less any
  that reach this Tuff. Cursor asks the runner before each tool, and it
  allows reading and editing files inside the working folders and the
  `tuff_agent` server's tools, and refuses the rest. **Grok Build does not
  run under careful** for now (below): its run ends `acp_needs_trusted`
  before anything starts.
- **trusted**: no questions at all. Claude Code runs with
  `--dangerously-skip-permissions`; Codex with
  `--dangerously-bypass-approvals-and-sandbox`; Antigravity with
  `--dangerously-skip-permissions`. No MCP server of yours is loaded, only
  `tuff_agent` (`--strict-mcp-config`; for Codex, every server in its
  config is turned off for the run; for Antigravity, every one the runner
  can name is denied; for Grok Build and Cursor, every MCP tool but
  `tuff_agent`'s is refused when it asks) — `"isolate_mcp": false` in the
  settings file lets them back. For a machine or a container where you are willing to have
  the agent act freely.

**Under both, pushing, deleting a branch on the remote and merging a pull
request are refused** until a person approves it in Tuff: the agent asks
with `ask_approval`, and the run after Approve may do that one thing once.
Claude Code gets a `PreToolUse` hook that hands every command to the
runner, which reads it, and its own deny rules; the hook lets a command
by only on the runner's word, and a runner it cannot reach is a refusal; every CLI gets git's own config through the environment
(`GIT_CONFIG_COUNT`, a `pushInsteadOf` to a transport that does not
exist), so `git push` fails whichever way it is spelled. It is a guard
against an agent talked into a step, not a sandbox: a remote with its own
`pushurl`, the GitHub API through `curl`, or `gh` under a CLI other than
Claude Code get past it. The agent approvals spec says what it does
not stop.

`trusted`, `send_output` and `"isolate_mcp": false` are read only from the
settings file. A command line is easy to copy from somewhere without
reading it to the end, so none can be turned on by a flag.

**Give the agent a folder of its own.** A run reads what people wrote in
Tuff, and words in a task can talk a model into things. Every run works
in the same folder, and careful still accepts edits without asking: a run
can leave a the project's handbook, a `.mcp.json`, a git hook or a package script that
runs later — in the agent's next run, or when you open that folder and run
your tests. Point `--dir` at a checkout or folder used only by the agent,
not the one you work in, and review what it changes before you run it.
Under `trusted` the agent can do anything your user can on this machine.

## What is sent to Tuff

- The machine's name, the runner's version, and the CLIs found: version,
  path, whether too old, other copies.
- What each CLI has here, by name: its skills (`{ name, source }`) and its
  MCP servers (`{ name, transport, source, ours }`), at most 200 and 100
  a CLI, names cut to 100 characters and sources to 60. Never a server's
  command, address, headers or environment, nor a skill's text; `ours`
  says only whether it reaches this same Tuff. Read in the background, at
  most every five minutes. For Claude Code: `~/.claude/skills`, the
  working folder's `.claude/skills` and above, the enabled plugins'
  skills and `.mcp.json`, and `~/.claude.json` (its own servers and the
  working folder's project entry) with `.mcp.json` in the working folder
  and above. For Codex: `~/.codex/skills`, `~/.agents/skills`, the working
  folder's `.agents/skills` and `.codex/skills`, and the `mcp_servers`
  tables of `~/.codex/config.toml` and the working folder's
  `.codex/config.toml`.
- The models each CLI offers here, for the Model picker on the agent's
  page: an id its `--model` takes and a name to show, at most 40 a CLI,
  names cut to 60 characters, any id that is not letters, digits and
  `. _ : / -` (beginning with a letter or digit) dropped. Claude Code's are
  fixed — `fable`, `opus`, `sonnet`, `haiku`, which always mean the latest. Codex's
  are what `codex debug models` says now, the ones its own picker lists,
  or, when that fails, its `~/.codex/models_cache.json` (or `$CODEX_HOME`).
  Grok Build's are what `grok models` prints, started the same way as
  `agy models`. Antigravity's are what `agy models` prints: it reaches
  the network, so it is started
  without a shell, given eight seconds, and a failure is no list. Read in
  the background, at most every ten minutes; the first hello waits two
  seconds at most for them and goes without what is late.
- For each run, its steps: a thought's first line (cut to 120 characters),
  a tool's name with its own description, the first line of what the agent
  wrote along the way, its final answer in full, an error. Titles are cut
  to 200 characters, details to 4 KB.
- At the end: how it ended, the CLI's session id, the model, tokens and
  cost.
- On the way out, that the runner has left. Nothing else is in it.

**Not sent:** a command's text and output, a file's path or contents, a
tool's input beyond its description, the rest of a thought or of a text
that was not the final answer, or what the CLI printed on its standard
error when it failed (that stays on the terminal; Tuff gets *Claude Code
exited with code 1*). These carry code, paths and keys from `.env`.

**Full steps.** With `"send_output": true` in the settings file — or, in
Tuff for Mac, *Show full steps* turned on for one agent — every thought
and text is sent whole, and each tool's output too: what a command
printed, a file it read, a search's results, an edit's diff (without the
file's path). Each is cut to 4 KB and ends with *… cut* when it was. Only
the machine turns this on; nothing in a run Tuff sends can.

In everything sent, terminal escapes and control characters are taken
out, and then strings that look like secrets are replaced by `•••`: API
keys by their prefix (`sk-`, `sk-ant-`, `ghp_`, `github_pat_`, `xoxb-`,
`xapp-`, `AKIA…`, `tuff_`, `tok_`, `glpat-`, `sk_live_`, `rk_test_`,
`whsec_`, `AIza…`, `npm_`, `hf_`, `SG.…`), JWTs, PEM blocks, `Bearer …`
and `Basic …`, `x-api-key:` headers, the password in a URL, the value of
`NAME=value`, `name: value` or `"name": "value"` when the name contains
KEY, SECRET, TOKEN, PASSWORD or PASSWD, or PASS, PWD, AUTH, PRIVATE or
CREDENTIAL as a word of it, and the agent's own token by its value. A
Read or an Edit of a secrets file — `.env` and `.env.*` (not
`.env.example` or `.env.sample`), `*.pem`, `*.key`, an `id_*` key under
`.ssh`, `.npmrc`, `.netrc`, `.pgpass`, `credentials`, `credentials.json`,
`*.tfvars` — sends no output at all, only *Not sent: a secrets file*. A
secret with no recognisable shape is not caught, so this is a net, not a
reason to send output.

## What Tuff can make it do

Only start a CLI, in the configured folder, on a run. The runner builds
the prompt and the command line itself. A session id from the server is
used only if it is a UUID, a task's handle only if it looks like one, a
link only if it is on the configured server's address. Anything else is
dropped. The preset, the folder and whether output is sent are this
machine's settings, and nothing the server says changes them. A run is
given Tuff only as the agent: your own Tuff connections are cut off.

The agent's page may choose, for each run, among values and nothing else
(`run.agent` in the claim):

- **`cli`**: `claude`, `codex`, `grok`, `cursor`, `opencode` or `agy` — which of
  those found here it starts. `gemini` is an accepted name that this runner does not run
  (*CLIs*, below). One not found or not run ends the run as `cli_missing`,
  with a step naming it; nothing is started.
- **`model`**: a model's id, `^[A-Za-z0-9._:/-]{1,100}$` and not beginning
  with `-`, passed as one argument, `--model=<id>`, to Claude Code, Codex,
  Antigravity and Grok Build alike; to Cursor and OpenCode over their ACP
  session, when the session offers that model (OpenCode's ids are
  `provider/model`).
- **`thinking`**: `low`, `medium`, `high` or `max` — Claude Code's and
  Antigravity's `--effort=<level>` (each takes `low`, `medium`, `high`,
  `xhigh` and `max`), Codex's `-c model_reasoning_effort="<level>"` (the
  same four are among its efforts, `max` its own, on the models that offer
  them), Grok Build's `--reasoning-effort=<level>` (`max` sent as `xhigh`,
  its highest), and Cursor's and OpenCode's thought level on their ACP
  session when it has one.

Each value is checked on its own, and one that fails is dropped — the
CLI's own default holds — never passed on. Without `run.agent` (an older
server) the settings file's `cli` is used, as before. None of these can
add a flag: trusted comes only from the settings file, or for the Mac app
from its own switch, confirmed in the Mac's own dialog.

In the Mac app the agent may also have **more folders**, up to ten, which
the app hands the runner in its start message. Before each run each is
checked — absolute, there, a folder (through a link the real one too),
not writable by every user on the machine — and given as
`--add-dir=<path>`, to Claude Code, `codex exec` and Antigravity alike.

## CLIs

| | Claude Code | Codex | Antigravity (`agy`) | Gemini CLI (`gemini`) |
|---|---|---|---|---|
| Runs a prompt with no one there | `-p` | `exec` | `-p` | `-p` |
| JSON stream | `stream-json` | `--json` | `stream-json` (`init`, `step_update`, `result`) | `stream-json` (`init`, `message`, `tool_use`, `tool_result`, `result`) |
| An MCP server for one run | `--mcp-config` | `-c mcp_servers.…` | a run folder's `.agents/mcp_config.json`, given with `--add-dir` | **not as a flag** |
| Your own servers off for one run | `--disallowedTools`, `--strict-mcp-config` | `-c mcp_servers.<name>.enabled=false` | denied: `"deny": ["mcp(<name>/*)"]` in `--settings` | `--allowed-mcp-server-names` |
| Careful / trusted | `acceptEdits` / `--dangerously-skip-permissions` | `workspace-write` / `--dangerously-bypass-approvals-and-sandbox` | `--mode accept-edits` / `--dangerously-skip-permissions` | `--approval-mode auto_edit` / `yolo` |
| Resumes a session | `--resume <id>` | `exec resume <id>` | `--conversation <id>` | `--resume`, documented by index or `latest` |
| Reports its spend | tokens and cost | tokens | tokens, no cost | tokens, no cost |
| Model, thinking, more folders | `--model`, `--effort`, `--add-dir` | `--model`, `model_reasoning_effort`, `--add-dir` | `--model`, `--effort`, `--add-dir` | `--model`, a model config's thinking budget, `--include-directories` |

This runner starts Claude Code, Codex, Grok Build, Cursor and Antigravity. Each run is given
Tuff as the agent — an MCP server with the agent's token, for that run
alone — and your own servers that reach the same Tuff are turned off for
it, so a run can never write as you. A CLI that cannot do both is not
started.

**Antigravity** (1.5.21 or later) runs work for everybody from 0.5.0.
Sign in once by running `agy` in Terminal; the runner starts the
unmodified `agy -p` with that sign-in and never touches Antigravity's
credentials.

*Google's terms.* Since 1 December 2026, clause 6 of
[antigravity.google/terms](https://antigravity.google/terms) and the
[FAQ](https://antigravity.google/docs/faq) allow the unmodified Antigravity
harness to be run through its supported interfaces on any plan, a
subscription included: headless `agy -p`, called as a tool or subagent
from another harness, or wrapped over ACP. They forbid using its OAuth
tokens or entitlements directly in other software, using it as a raw
model proxy, and sharing, pooling or reselling one person's entitlements
across several users — the last one is why an agent set to Antigravity
takes work from you alone unless you change it on its page. A violation
suspends Antigravity access, with an appeal; the Google account is
unaffected.

It takes no MCP server on its command line, and nothing in a run's config
turns one of yours off: a workspace's `.agents/mcp_config.json` adds
servers, but yours win by name, `disabled` included. What it does take is
permission rules for one session, `--settings`, and a deny rule holds in
every mode, trusted too. So:

- the agent's server is in `.agents/mcp_config.json` in a folder of the
  run's own, given with `--add-dir` — Antigravity reads that file in
  every workspace folder, and the run still works in yours;
- each server of yours that reaches this Tuff stays connected and has
  every tool denied, `mcp(<name>/*)`, wherever it is set up:
  `~/.gemini/config/mcp_config.json` and the older
  `~/.gemini/antigravity/mcp_config.json`, `.agents/mcp_config.json` in
  your folders and those above, a plugin — yours, Antigravity's own, one
  in a folder's `.agents/plugins/`, or one a `plugins.json` names (named
  `<plugin>_<server>`). A key in any letter case or written twice is read
  as Antigravity may read it. A call to it ends *Permission denied …
  Matches user-configured deny rule* — over a saved *Always allow*, and
  from a subagent, too;
- a server Antigravity has connected to before, or you saved as allowed,
  whose config the runner cannot find is denied as well: it may be set up
  where the runner cannot look;
- a run does not start, ending as `agy_tuff_server` with a step saying
  why, when that cannot be done: a server of yours called `tuff_agent` in
  any spelling, or made so by a plugin's name; one that reaches this Tuff
  under a name a rule cannot hold; a config that names this Tuff and
  cannot be read, or names it outside a server; a subagent of yours with
  a server that reaches it. Rename or remove it, or point it elsewhere;
- in careful, a saved grant that allows MCP servers by a wildcard
  (`mcp(*)`) stops it too — careful runs no server nobody allowed — and so
  does a settings file of yours that cannot be read, or more config than
  the runner reads;
- while it runs, what was read is looked at again every second, and at
  once on any change in the folders that matter. Antigravity starts a
  stdio server or a hook from a config that changes, with no tool call
  (seen live), so under careful any change to it ends the run at once, and
  under trusted any server that was not there at the start does; the run
  folder's own config is watched under both;
- under careful, what git or an agent starts from next time — `.git/config`
  and its hooks, `.claude/`, `.envrc`, `.mcp.json` and the like — is
  fingerprinted before the run: a change, in any letter case, ends it with
  a step naming the file. Ending the run does not undo the file, so the
  folder is then held: no run of any CLI starts there until the file is as
  it was — put it back or remove it — or you run `tuff-runner release`
  once you have checked it. A restart does not let it go, and a held list
  that cannot be read holds every folder until `tuff-runner release`.
  Claude Code's settings are compared whole, the tools they allow
  included. Careful also keeps the file tools out of `~/.config/tuff/`,
  where the runner keeps its token. On a Mac the short names are also
  denied in every letter case.

All of this was tried against agy 1.5.21 with a stub MCP server and a
fake token, never a real one (the runner spec says what was seen).
Antigravity reports tokens and no cost, and no model; its thoughts are
not in its stream, so a run shows its tools and its text.

### Over ACP: Grok Build and Cursor

Grok Build (1.0.92 or later, `grok agent stdio`) and Cursor (`agent acp`,
or `cursor-agent acp`) speak the Agent Client Protocol: JSON-RPC over
their own input and output. A run is `initialize`, `session/new` with the
working folder and the agent's Tuff as its one MCP server — over HTTP, the
token in a header sent down the pipe — and `session/prompt`. A task's next
run continues with `session/resume` (or `session/load`). Neither is
started in its run-without-asking mode, so every tool that needs a
permission asks, and the runner answers once, as the preset says:

- **careful**: reading, searching and editing files inside the working
  folders, links followed — never an agent's or git's own config, an
  editor's settings, or a file that makes the next commit or install run
  a program (`.pre-commit-config.yaml`, `.npmrc`, `.tool-versions`…) —
  and the `tuff_agent` server's tools. Commands, fetches, subagents and
  every other server's tools are refused. Cursor only, for now.
- **trusted**: everything but another server's MCP tools
  (`"isolate_mcp": false` lets yours back, never one that reaches this
  Tuff).

**Grok Build runs only under trusted**, for now: *Run commands without
asking* on for the agent in the Mac app, or `"preset": "trusted"` in the
settings file. Under careful its run does not start — `acp_needs_trusted`,
*Grok Build runs only with Run commands without asking on* on the task —
and nothing of the machine's is read. The reason is that Grok Build runs
some tools without asking anybody, whatever it is told: its web search,
which runs on xAI's side, so nothing on the machine can stop it before it
has gone out with what the model put in it, and a fixed list of
read-only shell commands. Careful promises that nothing runs that it did
not allow, and for Grok Build it could only end the run after the fact.
Careful for Grok Build is a later task; the rules it would use — a check
of the person's settings before the run, every tool known by its name,
every call judged as it is reported — stay in the code for it.

Under trusted, what still holds is that the agent reaches no MCP server
but its own Tuff:

- an MCP tool is the agent's Tuff only when Grok Build's own name for the
  call (which its harness writes and the model cannot) says it is one —
  its `use_tool`, or a name that is itself `tuff_agent__…` — and what the
  model wrote names `tuff_agent` too. A shell, a read or a fetch is what it
  is, whatever server its title or input name. A `use_tool` that names a
  file, a tool name outside the names' characters, or a call whose server
  cannot be told is refused, and so is any call that names another server
  anywhere (Grok Build's own `cursor` included);
- the daemon route's `Execute`, a code cell that can call any server it
  was handed, is refused while the isolation is on;
- its environment turns off, by the switches its guide gives, its scan of
  Claude Code's and Cursor's MCP configs and hooks, the servers its
  account manages, memory across sessions, the search of its other
  sessions, cloud agents, the feedback tool, Auto mode, saved "Always
  allow" answers, bash run without asking under a sandbox, and its own
  update in the middle of a run;
- every tool call it reports is judged by the same rules, and an MCP call
  that ran on another server ends the run and its whole process tree at
  once.

Before a run the runner reads `~/.cursor/mcp.json`, `~/.grok/config.toml`,
`~/.claude.json`, and `.cursor/mcp.json`, `.grok/config.toml` and
`.mcp.json` in the working folder and above. Grok Build is started with
its scan of Claude Code's and Cursor's configs off. Then:

- a server of yours called `tuff_agent` stops the run before it starts
  (`acp_tuff_server`);
- a tool of another server run without asking, while one of yours reaches
  this Tuff, cancels the run (`acp_unasked_mcp`);
- Grok Build was seen asking before every MCP tool, live. Cursor was not
  (it was not on the machine to try), so a Cursor run does not start while
  one of your servers reaches this Tuff — remove it or point it elsewhere.
- Grok Build has an MCP server of its own, `cursor`, that reaches the
  servers of the Cursor account signed in on the machine — a Tuff
  connection of yours there too — and is in no config file. Its tools are
  refused like any other server's, and one run without asking stops the
  run.
- before the prompt the runner waits for Grok Build to report every MCP
  server it connected; any but `tuff_agent` that was ever connected stops
  the run (`acp_other_mcp`), and so, unless `"isolate_mcp": false`, does a
  report that does not come in 20 seconds.

**Cursor** is started only with `"experimental_cursor": true` in the
settings file: it was not seen in a live run. Otherwise a run the server
gives to Cursor ends `cli_missing`, *Cursor support is not finished yet*.

Grok Build's `--reasoning-effort` tops out at `xhigh`, which `max` is
sent as. It reports tokens and a cost; Cursor, what ACP's `usage` says.

**OpenCode** (`opencode acp`) runs when the agent is set to it, as the
others do. It was built from OpenCode's source and documentation (1.19
and 2.5) and run live on OpenCode 1.19.6; OpenCode 2 has not been run
yet. OpenCode allows every tool without asking unless a config says
otherwise, so it is started with every `OPENCODE_*` variable of the
machine's taken out and the runner's own config in
`OPENCODE_CONFIG_CONTENT`, which outranks every config file of yours but
an administrator's: every tool asks, its built-in `build` agent runs,
Code Mode (`execute`, OpenCode 2) is off so its tools are offered by
name, nothing is shared and it does not update itself. OpenCode 1's HTTP
server beside it is held to `127.0.0.1` with no mDNS and a password new
for each run. Then:

- careful does not start (`acp_auto_allowed`) while a config of yours
  — `~/.config/opencode/opencode.json(c)` or `config.json`, its
  `project/` folders, `~/.opencode`, `opencode.json(c)` and
  `.opencode/opencode.json(c)` in the working folder and above, the
  managed ones in `/Library/Application Support/opencode` or
  `/etc/opencode`, or an agent's or a mode's own file — allows any tool
  but reading, searching or its to-do list without asking (an old
  `"tools": { "bash": true }` included), fills a rule in from
  `{env:…}` or `{file:…}`, while macOS's managed preferences for
  OpenCode are there, or while OpenCode 2 saved an *Always allow*
  beyond reading — read from its database with Node's own `node:sqlite`;
  one that cannot be read refuses careful too;
- each call is judged by OpenCode's own name for its tool, kept from its
  first report: `tuff_agent_<tool>` is the agent's Tuff, any other MCP or
  plugin tool is refused under both presets, a shell or a fetch under
  careful;
- a run does not start beside an MCP server of yours in OpenCode's
  configs that reaches this Tuff, one whose address is filled in from
  `{env:…}` or `{file:…}`, or one called `tuff` (`acp_tuff_server`);
- its tokens are ACP's `usage`; its cost only on a new session, as
  OpenCode says the whole session's.

What the runner cannot see: plugins (`.opencode/plugin`), which run
inside it. Careful refuses an edit there, but one already on the machine
runs.

**The name `agent`.** Cursor's CLI is also called `agent`, and so is a
link Grok Build installs to itself. The runner takes an `agent` for
Cursor only when it really is `cursor-agent` or says a version the way
Cursor's does, and never one that says grok.

Antigravity can be driven over ACP too (`agy acp`), only with
`"experimental_agy": "acp"` in the settings file: that way was not run
live against a real account, and the checks above were made on its direct
launch. Cursor and OpenCode were
not run live at all.

- **Gemini CLI** has no MCP flag for a run. A settings file can be put in
  front with `GEMINI_CLI_SYSTEM_SETTINGS_PATH`, but that file takes the
  place of the machine's own system settings — an administrator's policy
  with it — and it was not on this machine to try, so its stream was
  never seen. It is added once it takes an MCP server for one run.

Two things to know about a CLI chosen per run: a session continued from a
run of the other CLI cannot be resumed by this one, and Codex refuses to
work outside a git repository.

## Finding the CLI

The runner looks for `claude`, `codex`, `agy`, `grok`, `cursor-agent`
(or a Cursor `agent`) and `opencode` on `PATH`. A service
started at sign-in does not see the `PATH` your shell sets up (nvm, fnm,
volta, `~/.local/bin`), so for a name not found it asks your login shell
once and keeps the answer for half an hour, and then looks where the
installers put them (`~/.gemini/bin` for Antigravity, `~/.grok/bin` for
Grok Build, `~/.opencode/bin` for OpenCode). A path in the
settings wins over all of it.

While Claude Code, Codex, Grok Build or Antigravity is not found, or too
old, it looks again every minute, so one you install while it runs is
offered on the agent's page within a minute, with no restart. Once all
four are there, it stops looking that often.

With several copies installed the one your shell would run — the first on
`PATH` — is taken, unless it is too old; then the newest that is not.
Every copy is reported. A relative `PATH` entry (`.`, or an empty one) is
skipped, and so is a copy that anybody on the machine could have written —
a path in the settings too: the runner will not start one that sits in, or
links into, a folder any user can write to. A Claude Code older than the oldest that works with the current
models takes no work: the terminal and the agent's page say so, with the
command that updates it (`claude update`). It looks again every ten
minutes. An Antigravity older than 1.5.21, the one its isolation was
tried against, or one that says no version, is too old the same way
(`agy update`), and a run sent to it ends as `cli_too_old`.

Codex refuses to work outside a git repository; point `--dir` at one.

## As a service

```
TUFF_TOKEN=tok_… npx -y @usetuff/runner install --dir ~/code/our-app
```

writes your settings to `~/.config/tuff/runner.json` (created readable by
you alone, then moved into place) and starts the runner now and at every sign-in: a launchd agent on
macOS (`~/Library/LaunchAgents/com.usetuff.runner.plist`, log in
`~/Library/Logs/tuff-runner.log`) or a systemd user unit on Linux
(`~/.config/systemd/user/tuff-runner.service`, log through
`journalctl --user -u tuff-runner`). The token stays in the settings file and
is not written into the service.

```
npx -y @usetuff/runner uninstall
```

takes it away. Windows is not supported as a service yet; run it in a
terminal there.

### Several agents on one machine

Each agent has its own settings file, and each settings file installed is
a service of its own:

```
TUFF_TOKEN=tok_… npx -y @usetuff/runner install --config ~/.config/tuff/runner-codex.json --cli codex
npx -y @usetuff/runner uninstall --config ~/.config/tuff/runner-codex.json
```

The default file keeps the names above. Any other is named after the file,
less `.json`: `runner-codex.json` is `com.usetuff.runner.runner-codex`
(log in `~/Library/Logs/tuff-runner-runner-codex.log`) or
`tuff-runner-runner-codex.service`. Characters other than letters, digits,
`_`, `.` and `-` become `-`. Any other file called `runner.json`, or one
whose name keeps nothing, takes eight characters of a hash of its full
path as well (`runner-1a2b3c4d`), so two folders that each hold a
`runner.json` are two services.

Installing the same file again replaces its own service and no other.
Two files with the same name in different folders would share one: the
second `install` is refused and changes nothing, and says which file has
the service — rename one, or `uninstall --config` the other first.
`uninstall` needs only the file's path, not its token; with no `--config`
it removes the default file's service.

Up to 0.8.0 every file was installed as `com.usetuff.runner`. Installing
such a file again moves it to its own service, and `uninstall --config`
with it removes the old one.

## On the terminal

```
Tuff runner 0.1.1 · MacBook-Pro · https://usetuff.com
Working in /Users/anna/code/our-app · careful
Claude Code 2.1.332 at /Users/anna/.local/bin/claude
On air. Waiting for work.
Took ACM-41 — Fix the login (assigned by Anna)
Done ACM-41 — Fix the login in 3 min
```

Ctrl-C stops any run in progress, reports it as stopped, tells Tuff the
runner has left — so the agent's page reads *Not connected* at once — and
exits. Telling Tuff waits at most three seconds. A second Ctrl-C kills the
runs' processes at once and exits without reporting.

If the runner says Tuff refused the token, either the token is wrong or the
agent is not set to be reached by a runner on its page.

## Changes

- **0.9.0** — An agent whose page has **Push, merge and delete branches
  without asking** on runs as if those three were approved: no lock on
  pushing, no question for merging a pull request or deleting a branch.
  Under Claude Code deleting the default branch is still refused. Turned
  off, it reaches a run already going: Claude Code asks again from the
  next command, and a run under another CLI is stopped, saying why. With
  the switch off or on, git no longer reads a bare repository planted as
  plain files, more ways round the runner's environment and its config
  files are asked about, and reading a browser's or Tuff's own signed-in
  data counts as reading a token. A git older than 2.38 starts no run and
  says so. Each settings file installs as a service of its own (see *As a
  service*), and `uninstall --config` removes that one.
- **0.8.0** — OpenCode (`opencode acp`), driven over ACP like Grok
  Build and Cursor, offered on the agent's page: the agent's Tuff handed in `session/new`, every tool
  asked about under the runner's own config, careful refused beside a
  config that lets a tool through or an *Always allow* OpenCode 2 saved,
  Code Mode off, OpenCode 1's server held to loopback with a password,
  the model and the effort on the session, tokens and a new session's
  cost. `--cli opencode` and `--opencode-path`; looked for again every
  minute while missing, as the others the page offers are. Only
  OpenCode's own MCP servers are counted for it, so Tuff's Claude Code
  plugin no longer stops its runs. Run live on OpenCode 1.19.6.
- **0.7.4** — On Windows, a path with a drive letter or a share is a
  path: Antigravity gets the folder that holds `tuff_agent` and the run's
  permission rules, the folders given beside the configured one reach
  every CLI and ACP, and the check on pushing reads each of them. Before,
  a run under `agy` started without Tuff's tools.
- **0.7.3** — A trial run, from **Try run** beside **Run now** on a task: the
  agent reads and works as it would, changes nothing in Tuff or in the
  folder, and what it would have done is kept on the task. A trial gives
  way to a real wake while it works, is stopped rather than paused, and
  Codex runs it in its read-only sandbox whatever the person's own config
  says. `install --preset careful` over a settings file that
  says `"preset": "trusted"` writes careful into it, and says so; before,
  the file kept trusted and the service ran with no questions. It also
  says when `send_output` stays on, and, when the file keeps trusted, that
  the service will run with no questions. `install` keeps `--grok-path`
  and `--cursor-path`, which it dropped. A CLI path in the settings that
  any user on the machine could change — the file, its folder, or what a
  link points to — is refused, as a copy found on `PATH` already was. The
  help gives `--max`'s real default, 8.
- **0.7.2** — A run is no longer cut off without a word when somebody
  changes the agent's settings in the desktop app while it works. Run
  commands without asking reaches the runner as a message and holds from
  the next run; a new main folder lets the run in hand finish in the old
  one, taking no new work meanwhile, for ten minutes at most; and when the
  runner must go at once, its runs finish as stopped with the step
  "Stopped: the agent settings changed". `drain()` and `shutdown(step)`
  are the runner's own for this. `npx @usetuff/runner` is unchanged.
- **0.7.1** — In the desktop app, Claude Code's hook did nothing from
  desktop 0.1.12 (4 December 2026). The runner started the hook as
  `ELECTRON_RUN_AS_NODE=1` and the app's own executable, which the app's
  RunAsNode fuse keeps from running a script: it exited 64, and Claude
  Code lets a call through when its hook fails any way but exit 2. So
  under Claude Code in the Mac and Linux apps a run could merge a pull
  request or delete a remote branch without approval, change Claude
  Code's settings, hooks and git's config, and read the GitHub token;
  only git's own lock on pushing held. `"$TUFF_UPLOAD"` failed in the app
  the same way. `npx @usetuff/runner` was not affected. Now the runner
  judges every hooked call itself, on its own thread, behind a socket in
  the run's private folder, and the hook is `/bin/sh` and `curl`, with no
  Node: it exits 0 only on the runner's allow, and 2 with the reason on
  anything else — no curl, no socket, no answer in eight seconds, an
  answer it cannot read — under npx too. `"$TUFF_UPLOAD"` is `/bin/sh` and
  `curl` the same way, and the runner reads and checks the file — inside
  the working folder by its real path, through links, no larger than the
  ceiling — before anything reaches Tuff. On Windows both are Node from
  npx, speaking to a named pipe. The Linux packages depend on curl.
  After review: the guard's socket is in a folder of its own, not the
  one `TUFF_UPLOAD` names, and the runner watches it — removed, replaced
  or touched while the run goes, and the run is ended at once, stopped,
  with a step that says why. Under Claude Code the upload is let by only
  by the program's path, written out — the line the run's prompt gives,
  its words judged as any program's — and `"$TUFF_UPLOAD"` in any
  spelling is refused with that path in the reason: a shell can rename
  the variable unseen (`export TUFF_""UPLOAD=gh`). The upload's folder
  is guarded and watched as the guard's, so a program replaced there
  ends the run. Other CLIs' prompts still name `"$TUFF_UPLOAD"`. The
  hook compares names as a disk that ignores case reads them, so
  `.git/conﬁg`, `.claude/ſettings.json` or `~/.config/gh/hoſts.yml` is
  refused as the real one; guards your own `~/.claude` but for Claude
  Code's memory, its shell snapshots among it, and `~/.claude.json`;
  judges a link by where it leads, a link to a file not made yet
  included; and reads what `at` and `batch` are given. On Windows the
  hook is a Git Bash line, exit 2 on anything but an allow, not yet tried
  there. After the fourth review the hook knows your home and follows
  every `cd` — `~`, a bare `cd`, `cd -`, `pushd`/`popd`, a subshell,
  `CDPATH` — and judges a written, removed or moved path from wherever
  the line could be, by its real name (`/var` is `/private/var`) and,
  for a glob, by the folder above it; it refuses the GitHub token's
  files read after a `cd`, a write to `.git/commondir`, `gitdir`,
  `config.worktree`, the alternates or a `.git` file, and anything
  copied or moved into Claude Code's memory. After the fifth review a
  path is followed part by part as the kernel does, a link before a
  `..` first, and a name the line itself links is unknown; a recursive
  reader is judged by what it really reads; and `unzip`, `tar -x`,
  `ditto -x`, `7z`, `patch` (its diff read too), `git apply` and `git
  am` are writes into their folder, refused in or above home's guarded
  ones and let by in a project's.

- **0.7.0** — An agent can put a file from its disk into Tuff: each run
  gets `$TUFF_UPLOAD`, which sends a file inside the run's working folder
  (judged by where links lead) to the run's task or project with the
  agent's token, without the bytes passing through the model, and prints
  the file's id. It is a socket in the run's own folder that adds the
  token and passes on the upload and the two reads that find a task's
  project, nothing else. Every run's prompt says the date, the hour and
  the time zone of whoever the work is from, and a scheduled run is told
  to leave no comment when it has nothing new to report.

- **0.6.1** — The Claude Code hook reads more of what a command does, and
  refuses what it cannot read. Git config keys and `GIT_*` variables go by
  allow-lists: a key or variable that can run a program (an alias, a
  credential helper, a hook command, a pager or editor that is not plain)
  is refused, and so is pointing git at another config, work tree or
  template. `sh -c` and other shells, here-documents, brace lists and
  wrappers such as `env` and `sudo` are read through; a line it cannot
  read is refused as `command.unread`. Reading the GitHub token's files or
  variables is refused as `token.read`. A file is judged by where its
  links lead, so a link to `.git/config` or `.claude` is refused. Judging
  runs on a thread of its own with a memory cap and a clock, and a slow
  or broken judgement is a refusal.

- **0.6.0** — Pushing, deleting a branch on the remote and merging a pull
  request need a person's approval in Tuff, under every CLI and every
  preset: the agent asks with `ask_approval`, and the run after Approve may
  do that one thing once. Under Claude Code a hook reads each command and
  `gh` call (gh by an allow-list: reads, comments, PRs and issues created
  without labels; anything it cannot read counts as a write) and keeps the
  run's settings, git config and its own files from being changed; under
  every CLI git itself is locked against pushing (`GIT_CONFIG_*` and
  `GIT_CONFIG_PARAMETERS`, also through Codex's environment policy). A
  `pushInsteadOf` or `pushurl` of your own can undo that lock, so with one
  present a CLI other than Claude Code does not start a run that is not
  allowed to push, and says why (`push_unlocked`). The default branch can
  never be deleted. The agent approvals spec lists what it does not
  stop. A run woken by a task's schedule starts a fresh session and is told
  it is a scheduled run. A CLI that is installed but will not start (such
  as Antigravity left half-updated) is reported as broken, takes no work,
  and its run ends with `cli_broken`; once it starts again it is found
  without a restart.

- **0.5.0** — Antigravity runs work for everybody, with no setting: it is
  offered on the agent's page and looked for every minute while missing,
  and its models are listed. Google's terms allow a subscription to be
  used this way since 1 December 2026, so no API key is needed. Its
  isolation was tried again on agy 1.5.21, now the oldest taken: your
  Tuff denied wherever Antigravity reads servers — your folders' and
  Antigravity's own plugins, `plugins.json`, a key in any case or written
  twice, a URL through the environment — and in subagents and over a
  saved *Always allow*; a name it used before or was allowed, set up where
  the runner cannot see, denied too; a subagent or a file naming your Tuff
  outside a server stopping the run; the whole run folder closed to its
  file tools; careful held to asking and kept from writing what an agent
  or git starts from; slash commands off and an `@` in people's words not
  a file; a config that changes during a run ending it under careful, and
  a new server ending it under trusted; the agent's token never on disk,
  only an address of the runner's own on this machine for the run; under
  careful, a file that runs things by itself changed by a run ends it and
  holds the folder until it is as it was, or `tuff-runner release`.
  A run that needed what nobody could allow fails saying so. On Linux the
  run folders are in `$XDG_RUNTIME_DIR` or `~/.cache/tuff-runner`, not
  `/tmp`. A closed terminal (`SIGHUP`) stops the runs as Ctrl-C does. A
  line from a CLI longer than 16 MB is dropped rather than held.
  `"experimental_agy": true` means nothing now; `"acp"` still drives it
  over ACP. Under careful, Claude Code's and Antigravity's file tools are
  kept out of `~/.config/tuff/`, where the runner keeps its token. A copy
  of a CLI the system will not load, such as one a self-update left
  half-installed, is taken as a copy with no version, and the runner goes
  on to the next one it finds instead of stopping.

- **0.4.2** — A message to the agent in the room it is working in reaches
  the run under way. Claude Code is started with streaming input
  (`--input-format stream-json`, `--replay-user-messages`): the prompt is
  the first message on its input, not an argument, and a message Tuff
  hands the run in a hello's answer is written there as the next one,
  which the agent reads between its steps — its words as data under the
  runner's own fixed line, as the prompt's fields are. The hello says
  which runs take a message (`listening`) and which messages the CLI took
  (`took`, also in the finish); one it never took goes back to Tuff's
  queue when the run ends. After each turn the input stays open three
  seconds for one more. Codex, Grok Build, Cursor and Antigravity keep the
  queue.

- **0.4.1** — A CLI installed after the runner started is found without
  a restart: while Claude Code, Codex or Grok Build is missing or too old,
  the runner looks again every minute, and stops once all three are here.
  `recheck()` looks at once and asks the login shell afresh — the Mac app
  calls it when its window comes back to the front. A search that changes
  what was found says hello at once; one that changes nothing sends no
  hello of its own. `onProbe` and `probed` tell whoever runs the runner
  when the first search has finished, so an empty list before it is not
  read as none.

- **0.4.0** — Grok Build and Cursor run work, driven over the Agent
  Client Protocol: the agent's Tuff passed in `session/new`, never written
  anywhere; every permission answered by the runner as the preset says,
  once; an MCP tool of any other server refused; a run cancelled when a
  tool runs without asking beside a server of yours that reaches this
  Tuff, and one of yours called `tuff_agent` stopping it before it starts;
  their updates read into the same steps, masked the same way; their
  sessions continued; their tokens (and Grok's cost) reported. `--cli grok`,
  `--cli cursor`, `--grok-path`, `--cursor-path`; Grok Build's models from
  `grok models`, and both CLIs' skills and servers in the hello. Grok
  Build's `agent` link is never taken for Cursor. Antigravity over ACP
  with `"experimental_agy": "acp"`, Cursor with `"experimental_cursor":
  true`. A server too old to know the new CLIs is said hello to with the
  ones it knows. After three security reviews, Grok Build runs only under
  trusted (`acp_needs_trusted` under careful), since its web search and
  its read-only commands run without asking; it is held by its own
  switches in its environment, an MCP call is the agent's Tuff only when
  Grok Build's own name for it says so, whatever the model wrote, and
  every tool call it reports is judged at every update, an MCP call on
  another server that ran ending the run and killing its whole process
  tree.
  Models are listed with the CLI's own folder on the `PATH`, so Codex's
  catalog is read from the Mac app opened from the Dock too.

- **0.3.3** — A CLI runs with its own folder and the login shell's
  `PATH` before the runner's. Codex is a Node script, and the Mac app,
  started from the Dock, had no `node` on its `PATH`: Codex showed no
  version there and its runs would have failed.
- **0.3.2** — Runs as many at once as the agent's *How many at once*
  in Tuff allows, eight unless it says fewer, rather than one: a long
  conversation with the agent no longer holds a task back. `--max` still
  sets fewer for this machine. Claude Code's list has Fable too, and Codex's is what `codex debug
  models` says now rather than its cache file, which only the interactive
  Codex writes and was months old.
- **0.3.1** — The hello says the models each CLI offers on the
  machine — Claude Code's aliases, the ones Codex's own picker lists, and
  what `agy models` prints — so the agent's page picks a model from a
  list rather than a typed id. Full steps: a thought whole and each tool's output — a
  command's, a file read, a search's results, an edit's diff from Claude
  Code — sent as the step's detail when the settings file says
  `"send_output": true` or Tuff for Mac's *Show full steps* is on for the
  agent, read at each step so turning it off holds back what follows. A
  detail cut to 4 KB says *… cut*. The agent's own token is masked by its
  value wherever it appears. Antigravity's answer is held to what is
  sent as it streams in, and a run holds at most 2 000 steps waiting.
  Masking is wider: a URL's password, `name: value`, `Basic` and
  `x-api-key` headers, more names (PASS, PWD, AUTH, PRIVATE, CREDENTIAL)
  and more key prefixes (Stripe, `whsec_`, `AIza`, `npm_`, `hf_`,
  `xapp-`, `SG.`), with terminal escapes taken out before it rather than
  after; and a Read or an Edit of a secrets file (`.env`, a key, `.npmrc`,
  `credentials`…) sends *Not sent: a secrets file* in place of its
  output. A model's name loses any control or format character.

- **0.3.0** — Antigravity (`agy`, 1.5.18 or later) runs work: the agent's
  Tuff in a private run folder given with `--add-dir`, your own Tuff in
  its config denied with `mcp(<name>/*)` in a `--settings` file for the
  run, careful as `--mode accept-edits` and trusted as
  `--dangerously-skip-permissions`, its `stream-json` read into steps,
  its conversation resumed with `--conversation`, its tokens reported. A
  server of yours that cannot be denied ends the run as
  `agy_tuff_server`. `--cli agy` and `--agy-path`; it is looked for in
  `~/.gemini/bin` too, and its skills and servers are in the hello.

- **0.2.0** — The agent's page chooses the CLI, the model and how hard it
  thinks, sent with each claim as values and checked here; a CLI not
  found or not run ends the run as `cli_missing`. The hello says each
  CLI's skills and MCP servers by name. The Mac app can give an agent more
  folders, as `--add-dir`. Work is taken once either CLI is ready.
- **0.1.1** — On the way out the runner tells Tuff it has left, so the
  agent's page reads *Not connected* and its dot goes grey at once rather
  than up to five minutes later.
- **0.1.0** — The first release.

## Licence

AGPL-3.0-only.
