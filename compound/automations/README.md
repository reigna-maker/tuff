# Compound Automations

Asana-style rules for Compound: **When** something happens to a task →
**If** the task matches → **Do** these things.

A small service of its own, beside the app. It works as an agent called
**Automations**, through Compound's own API, so:

- it can only touch the projects Automations has been added to;
- everything it does shows in Activity under its name;
- nothing in Tuff's own code changes, so the weekly updates merge cleanly.

Every few seconds (`POLL_SECONDS`, 10) it reads the activity of each project
that has rules and checks each new event against them. What Automations
itself does never sets a rule off, so rules cannot loop.

## Rules

`rules.json`, one entry a rule. Names are matched without regard to case.

```json
{
  "rules": [
    {
      "name": "Finished tasks go to Complete, and the team hears",
      "project": "APVA Awards 2027",
      "when": { "completed": true },
      "do": [
        { "move_to": "Complete" },
        { "comment": "{task} is done. Thank you, {by}.", "mention": ["assignees"] }
      ]
    },
    {
      "name": "Ready for comms",
      "project": "APVA Awards 2027",
      "when": { "moved_to": "Ready for comms" },
      "if": { "priority": ["urgent", "high"] },
      "do": [
        { "copy_to": "Comms", "list": "Inbox" },
        { "message": "New for comms: {task}", "to": ["Bidemi Adedire"] }
      ]
    }
  ]
}
```

`"on": false` pauses a rule. `"subtasks": true` lets a rule act on subtasks
too (otherwise only top-level tasks).

### When (exactly one)

| Trigger | Fires when |
| --- | --- |
| `"added": true` | a task is created in the project |
| `"moved_to": "List"` or `["List", …]` | a task is moved into one of these lists (board columns) |
| `"completed": true` | a task is marked complete |
| `"all_subtasks_completed": true` | the last open subtask of a task is finished (the rule acts on the parent) |
| `"reopened": true` | a finished task is reopened |
| `"assigned": true` or `"Person"` | a task is given to someone (anyone, or the people named) |
| `"unblocked": true` | a task it was waiting on is finished and it waits on nothing else (the rule acts on the waiting task) |
| `"due_date_changed": true` | a task's due date changes |
| `"priority_set": true` or `"urgent"` … | a task's priority is set (to any, or these) |
| `"label_added": "Label"` | a task's labels change and it now has this one |
| `"commented": true` | someone comments on a task |

### If (all must hold, on the task as it is now)

`in_list`, `not_in_list`, `assignee` (a person, `"anyone"` or `"nobody"`),
`priority` (`urgent`, `high`, `medium`, `low`, `none`), `has_label`,
`title_contains`.

### Do (in order)

| Action | Does |
| --- | --- |
| `{ "move_to": "List" }` | moves the task to that list |
| `{ "complete": true }` / `{ "reopen": true }` | finishes / reopens it |
| `{ "assign": "Person" }` / `{ "add_assignee": "Person" }` / `{ "unassign": true }` | who has it |
| `{ "due_in_days": 3 }` | due date, counted from today in `TIMEZONE` |
| `{ "priority": "high" }` | priority |
| `{ "add_label": "Label" }` | a label |
| `{ "comment": "text", "mention": ["Person", "assignees", "everyone"] }` | a comment; mentioned people are notified |
| `{ "add_subtasks": ["Draft", "Review"] }` | subtasks under the task |
| `{ "copy_to": "Project", "list": "List" }` | a copy in another project (Automations must be on it) |
| `{ "message": "text", "to": ["Person", "assignees"] }` | a direct message to each |
| `{ "post_in_chat": "text", "mention": [...] }` | a message in the project's own chat room |

In text, `{task}` is the task as a link, and `{title}`, `{project}`, `{list}`
and `{by}` (who set the rule off) are filled in. In `mention` and `to`,
`"assignees"` is whoever has the task and `"everyone"` every person on the
project.

### Asana's rule gallery, here

| Asana | Here |
| --- | --- |
| Task is added to this project | `added` |
| Task is moved to a section | `moved_to` |
| Task or all subtasks completion status is changed | `completed`, `all_subtasks_completed`, `reopened` |
| Task is assigned | `assigned` |
| Task is no longer blocked | `unblocked` |
| Priority is changed | `priority_set` |
| Set assignee to | `assign`, `add_assignee` |
| Move task to a certain section | `move_to` |
| Complete task | `complete` |
| Add to an additional project | `copy_to` (a linked copy: a task lives in one project) |
| Create subtasks | `add_subtasks` |
| Send channel message (Slack, Teams) | `post_in_chat`, in Compound's own chat |
| Not yet: a custom field or approval status is changed; send an email; create a Google Calendar event | need custom fields, approvals and those connections first |

A direct message needs a chat between that person and Automations: they
open one once (Chat → new message → Automations). Until then the message
is posted on the task with them mentioned, so it is never lost.

Check a rules file against the live data before deploying it:

```sh
COMPOUND_URL=… COMPOUND_TOKEN=tok_… node main.mjs --check
```

## On Railway

A service named `automations`, from this repo, **Root Directory**
`/compound/automations`, with:

```
COMPOUND_URL=http://tuff.railway.internal:8080
COMPOUND_TOKEN=<the Automations agent's token>
TIMEZONE=Africa/Lagos
```

The token is shown once when the agent is connected (Settings → Agents →
Connect an agent, name it Automations, reach: MCP). Add Automations to each
project that has rules, and to every project a rule copies into.

Safety: at most 60 actions a minute; a look that finds more than 150 new
events (an import, a bulk move) is passed over rather than acted on; events
from before the service started are never acted on.

## Tests

```sh
node --test compound/automations
```
