# Who is in a room

The faces and the names on a room's head — "4 people" past three — open a
list of them.

It was a statement with nothing behind it: a count, and no way to learn
which four without saying something and seeing who answered.

**Where it sits.** A room opened from the sidebar has a bar across the
whole sheet, the bar an open task has: the `#` and the name, then the faces
and the count, then find, how loud it is and its settings as round grey
buttons at the end, with the sheet's rule under it. The room's reading
column starts below. It was two lines inside the column, the name over the
people, and the second was a line of chrome for three faces. On a phone the
bar has room for the name alone, so the people keep their line under it.

**Inside a project it is the same bar.** On the Chat tab, wider than a
phone, the project's head — where every tool has its bar — is the room's
bar: across the sheet edge to edge, eight on every side, the sheet's rule
under it, as the room has it from the sidebar and an open task has it. It
carries the room's head — the `#` and the name, the faces and the names,
then find, what was shared, how loud it is and its settings, four round
grey buttons of 36 in that order — and what only a project's room needs:
"Chat" with its round plus, and the switcher between its channels. It was
a line of faces and "4 people" with three bare marks at its end under the
tool's bar, the magnifier up on that bar, so one room had two heads
depending on the door it was opened by (the author, 2 December 2026).

**One row where it fits.** "Chat" and its plus, `# main` and its people,
then the switcher and the four buttons at the end: 8 + 36 + 8 and the
rule, the sidebar's bar exactly. Where that will not fit, two rows in the
same bar — "Chat" and its plus over the channel's name and people, the
switcher at the end of the first and the buttons at the end of the
second, eight between them. Which one is measured, not a breakpoint: the
row must hold the tool's name, the widest the switcher has been for these
channels, the four buttons shut, and a fixed 320 for the channel's name
and its people, which give way inside it. It is never the open channel's
own name that decides, so picking another channel changes the bar in
place and never moves it between one row and two; and going back to one
row asks for thirty-two more than staying in it, so a window on the line
does not flicker. At 1440 with the project's column open, a project of two
channels is one row; at 1200, two. In the drawer's width the tab menu
stands where "Chat" would, level with the first row.

Two things differ from the sidebar's bar, on purpose. The name is the
channel's alone, `# launch`, as the switcher says it, since the project is
the screen it is on; the sidebar says `# acme-rebrand-launch` because
there nothing else does. And the room under the bar starts at the rule, as
it does from the sidebar, rather than twelve under a tool's bar.

On a phone the tool's bar stays the tab menu, the switcher and the plus,
and the room's people and its four buttons are a row under it: the
switcher already names the channel, and the row has the width for the
people or the name, not both; past three people it says how many, which
is what fits beside them.

## The list

- Each person: face with the presence dot, name ("· you" on your own row),
  and under it what they do in their own words — `actor.title` — or
  "Owner" when they have none and are one.
- The name opens their page (`/members/:actorId`); the bubble, shown on
  hover and to the keyboard, opens a direct conversation with them. Not on
  your own row.
- People first, then agents, each ordered by name — on the head's faces
  and in the list alike (: an agent first read as the team being
  agents). Past eight people a field finds somebody by name or
  title, focused when the list opens.
- A popover over the room, not a screen: it is glanced at and shut.

## The data

`GET /api/conversations/:id/members` carries `title`, `presence` and `role`
beside the name and face, so the list draws from what the row already
loaded and opens with nothing to wait for. `docs/api.md`.
