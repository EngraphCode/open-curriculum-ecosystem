---
id: held-seat-observability
node_type: delivery
name: 'The statusline shows whether the human engineer is here, and which sessions need them'
overview: >-
  One command says whether the human engineer is at the computer, and every
  session's statusline shows that answer and names the sessions that need them.
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: coordination-substrate
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-30
---

# The statusline shows whether the human engineer is here, and which sessions need them

Revised on 2026-12-24 to what the human engineer decided that day. The `id` is
the one this node was born with, since an id never changes. The node is still a
sketch: their answers settle what they will see, and they have not yet been
shown this plan. Step 1, which is all of its work, rests on those answers and
not on this plan's status.

## What the human engineer decided

On question cards, on 2026-12-24:

- **Four states of an open session.** _Working_: it, or something it started,
  is running. _Needs you_: only the human engineer can move it on, because of a
  question, a permission prompt, a usage limit or an expired sign-in.
  _Resting_: nothing is running and nothing is asked of them. _Stuck_: its job
  is not finished and nothing will move it on.
- **What the statusline marks:** which sessions need them, a finished job, and
  which session is the Lead. The five team icons go; the feather stays. A stuck
  session gets no mark, because nobody can detect it reliably. The bell was to
  stay too, until they answered a card of 2026-12-30 on taking it out: "Yes,
  take it out (Recommended)".
- **A short sound** for question cards and permission prompts.
- **Whether they are at the computer:** "Yes, measure it". One answer is kept
  for the whole computer. When they are here they hear the sound; when they are
  away their phone gets the alert. Saying "I'm away" wins.
- **The icon,** in their own words: "both. I know if I am here or not, but I
  don't necessarily know what you believe". So one icon for here and one for
  away, and one of them always shows.

Typed by them the same day, and relayed:

- "it needs to be a best guess, so if I haven't typed anything for 15 minutes
  assume I am away, if I type something but remote remote control, that means I
  am away, and I am sure there are other cases. Unless the Mac can directly
  detect my presence and you can read that";
- "if you try and get my attention and I don't respond, then after say ten
  minutes assume I am not present".

The five rules below are ours, made from those words. The Lead's mark and
"finished" are in
[`seat-register-liveness-separation`](seat-register-liveness-separation.plan.md).

## Goal

The human engineer looks at any session's statusline and sees what the
sessions believe about whether they are here, and which sessions wait for them.
A session asks with a card only when they are here, and the sound plays only
when they are here.

## User groups and value

- **The human engineer.** A question or a prompt in another window shows within
  about ten seconds, in whichever window they are looking at. Until now some
  questions waited over an hour, and the session that asked stood still.
- **Sessions.** Each can ask, with one command, whether to raise a card or to
  record the question and send a push notification. `start-right` already
  requires that choice, and nothing has told a session the answer until now.

## Mechanism

### One source for what sessions are doing

Claude Code keeps one small file for each running session, `<pid>.json` in its
`sessions` folder. Each reader opens those files itself, about ten of them. No
program is started while nobody waits, no window asks for the others, and
nothing is shared or locked. The fields used are `pid`, `procStart`,
`sessionId`, `name`, `status`, `statusUpdatedAt`, `waitingFor`, `startedAt` and
`promptedAt`.

**What was observed on 2026-12-24.** For ten sessions read at one moment, the
files and `claude agents --json` gave the same status and the same reason, one
of them `waiting` for a `permission prompt`. That prompt was inside an agent, so
such a prompt shows on the session that started the agent, and
`statusUpdatedAt` was the second at which it opened. In each of the seven
sessions that had a `promptedAt`, it was within ten seconds of the last message
typed there. The other three had had, since they started, only messages from
other sessions and reports from their own tasks. So `promptedAt` says when a
person last wrote to a session. Later that day, under Claude Code 2.1.358, two
sessions had the status `shell`, each with a shell command that it had started in
the background still running after its turn had ended, so `shell` is a known
status that waits for nobody, as `busy` and `idle` are.

**A file's age is not a fault.** `updatedAt` changes with the status, not on a
timer: one session had been `busy` for over three hours with a file as old as
that, and it was right.

**Nothing promises these files.** Claude Code's documentation does not describe
them, so a version may change them. What it does describe, for this use, is
`claude agents --json`. That is the way back if the files change: the same
facts, at about 0.14 s a call, with one window asking for the rest.

**A process number can be used again.** A window that dies while it waits may
leave its file, and another program may get its number. So a file counts only if
the process with that number is the one that wrote it: its start, as
`ps -o lstart=` prints it in UTC, is the file's `procStart`. The two were the
same, to the letter, for the eight sessions compared, and a session started with
another time zone wrote UTC too. This is looked up only for a session about to
be named, or counted by rule 3. It took about 0.01 s, and costs nothing while
nobody waits.

**When it cannot be told.** A file whose process has ended is ignored. The
answer is "cannot tell" if the folder cannot be read; if the reading session's
own file is not in it; if a start has to be looked up and cannot be; or if the
file of a running process cannot be parsed, or holds a status or a reason that
the code does not know. A session that has just started has no status in its
file yet: that is no fault for a minute, and "cannot tell" after it. A
`claude -p` run was watched for 69 seconds: its status came 56 ms after its file
and stayed. No session of another kind was running to be looked at. A file that
fails to parse is read once more first, since it may be half written. "Cannot
tell" is always shown, and never shown as nobody waiting.

### Step 1a: which sessions need them

`needs you:` and the names of the sessions that are `waiting` for a person, with
the reason `input needed`, `permission prompt`, `sandbox request` or
`worker request`, on a line of its own above the rest, in every window.
`dialog open` is not named, since it may be a menu that they opened themselves.
A name ends at its first bracket; a session with no name shows the first six
characters of its id; control characters are removed, since names reach the
terminal. All sessions on the computer count, not only this repository's. With
nobody waiting there is no line. When it cannot be told, the line says
`needs you: ?`, with the names that are known after it. Claude Code cuts a line
that is too long for the window, so names that do not fit are counted:
`needs you: Kestrel +3`.

### Step 1b: whether the human engineer is here

A new command, `pnpm agent-tools:presence`, prints `here`, `away` or `unknown`,
and the reason.
The first rule that matches decides:

1. They said "I'm away", and have not said "I'm back" since: away.
2. The screen is locked: away.
3. Something asked for their attention more than ten minutes ago, and they have
   not responded: away.
4. A key or the mouse was used here in the last 15 minutes: here.
5. Otherwise, or if it cannot be read: away.

"I'm back" goes back to measuring. It does not fix "here", since that would
lose their alerts the next time they leave.

**Rules 1, 2 and 4.** `presence away` and `presence back`, run by whichever
session they tell, write and remove one small file in the user's state
directory, resolved as `resolveFrameStateDir` in `statusline-frame-store.ts`
does. The idle time and the lock are read with `ioreg`, which needs no special
right; one reading of each took about 0.02 s.

**Rule 3** uses step 1a's reader. It takes the session that has been `waiting`
longest for a person, by the four reasons that step 1a names. It matches when
that wait began more than ten minutes ago and no session has a `promptedAt`
later than its beginning. So it stops matching when that question is answered,
when its window closes, or when they type to any session. No hook writes or
clears anything. One limit is accepted, since the answer is a best guess: if
they answer a newer card and leave the old one standing, the files do not show
it, and the answer is `away` until they type or deal with the old one. If the
files cannot be told, or a `promptedAt` cannot, rule 3 is passed over. A call
from a plain terminal has no session file of its own: for this rule, that is no
fault.

**A message by Remote Control has no rule.** In the session logs of two weeks,
no field was found that tells such a message from one typed here. When they
write from elsewhere, rule 4 stops matching 15 minutes after a key or the mouse
was last used here.

**A sleeping display has no rule either.** Nobody has seen how it reads, and
rule 4 stops matching after the same 15 minutes.

**On a computer that is not a Mac** the answer is `unknown`, unless
they said that they are away: the icon is `❔`, and there is no sound. `unknown`
means only that.
A Mac whose reading fails is `away`, by rule 5.

**Who asks it:** the hook that plays the sound, in the local settings file; every
session before it opens a question card; and the statusline at each redraw, by the
same rules.

**The sound** is one hook, on Claude Code's `Notification` event of the type
`permission_prompt`. Tried on 2026-12-24, it fired once for a question card and
once for a permission prompt, about six seconds after each opened, and for a
prompt inside an agent too. It did not fire for what a rule or auto mode
settled. It runs beside the session, so it holds nothing up. The human engineer
puts it into their settings with `pnpm agent-tools:local-settings`, which shows
the exact lines and asks before it writes them.

### Step 1c: the icon

**Done on 2026-12-26.** The human engineer has still to read the icons in their
terminal.

**The icon.** `💻` for here and `🚶` for away, in the place of the team icon and
beside the feather. `❔` shows for `unknown`, and where a reading did not come in
time. If one of them fails in the human engineer's terminal, the words `here`,
`away` and `?` take the place of all three.

**The five icons go.** The team shape, the Director's mark, the reading of the
session's own role and the registry read that only they use are deleted, with
their tests. What is left of `statusline-session-shape.ts` is whether a rapid
channel is live.

**The phone needs nothing built.** Claude Code can hold back its push
notifications while a file says that the person is here. That file is not used:
without it, their phone gets an alert for each card and prompt, as it did
before, so nothing they do not hear is missed.

## What this change makes untrue

Searched on 2026-12-24 for the icons, `teamShape`, `team-shape`, `demark`,
"presence" and "director", in `docs/`, `agent-tools/`, `.agent/rules/`, the
skills with their references, and `.agent/sub-agents/`.

With step 1a: `docs/engineering/developer-experience.md` gains the line, and what
`needs you: ?` means.

With step 1b:

- `owner-attention-at-action-moments.md`: "presence is evidenced, never
  inferred", and the sentences under it on when to treat the owner as present.
  They contradict the command. The edit is a Coordinator's. `start-right` is
  left as it is, since the rule says when to ask.

With step 1c:

- `docs/engineering/developer-experience.md`: the identity row's glyphs, and
  "Director demark and team glyphs" under why a segment may be absent.
- `docs/engineering/working-with-this-repo-for-devs.md`, "Reading the
  statusline".
- `agent-tools/docs/agent-identity.md`, "Claude Code statusline wiring", items
  3 and 4.
- The description of `role` in `active-claims.schema.json`, which calls
  `director` evidence of a directed team, and the header comments of the
  statusline's own modules.
- `arc-colour-statusline.plan.md`: its item `ws-b4-c3-observing-directed` adds
  a team shape that no longer exists. It takes a dated note saying so.

After, by the holder of the roles: `start-right`'s `claims-and-identity.md` and
`team-bootstrap.md` say that the statusline shows the team's shape from
`--role`.

## Acceptance criteria (each with a proof)

Step 1a:

1. **A session that waits is named.** `repo-safe`: of sessions that are `busy`,
   `idle`, `shell`, `waiting` for each of the four reasons and `waiting` for
   `dialog open`, the line names four. A session whose process has ended is not
   named, nor is one whose number now belongs to a process with another start. A name
   with an escape character renders without it. With nobody waiting, no start is
   looked up.
2. **Not knowing is shown.** `repo-safe`: each case under "When it cannot be
   told" renders `needs you: ?`, and an old file with a known status does not.
3. **It is right in use.** `owner-held`: a card opened in one session is named in
   another's statusline within 20 seconds, and gone within 20 seconds of the
   answer. The times are read from the clock and recorded on the pull request.
   Seen on 2026-12-24 with the built statusline, under a time zone 5.5 hours from
   UTC: two made waiting sessions, each with the start of a real process, were
   both named, and no longer once those processes had ended.

Step 1b:

4. **The first matching rule decides.** `repo-safe`: unit tests of the five rules,
   each alone, and of three pairs where the earlier must win: "I'm
   away" with a key just used; a locked screen with a key just used; a question
   eleven minutes old with a key just used. A failed reading is `away`; another kind of computer is `unknown`.
5. **A response ends rule 3.** `repo-safe`: with a question eleven minutes old, a
   `promptedAt` after its beginning gives `here`; so does the end of the wait,
   and so does the end of that session's process.
6. **A long approved command leaves them here.** `owner-held`: a command that
   runs for over ten minutes is approved at a prompt, the computer is used
   meanwhile, and the command says `here` after eleven minutes. The session that
   runs it records the readings on the pull request.
7. **The sound follows the answer.** `owner-held`: with "I'm away" said, a card
   makes no sound; after "I'm back", one does. The human engineer confirms, on
   the pull request.

Step 1c:

8. **The icon follows the command, and the five icons are gone.** `repo-safe`:
   render tests for here, away and no answer, in which the feather still
   renders. `owner-held`: the human engineer reads the icons in their terminal.

## Todos

Each is one pull request, with a budget of two review rounds.

| Step                                        | What the human engineer then sees                                                  | It waits for                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------- |
| 1a. The "needs you" line                    | The names of the sessions that need them, in every window                          | Nothing                                 |
| 1b. The command, and the sound that asks it | The sound plays only when they are here, and no card is raised while they are away | 1a, for its reader of the session files |
| 1c. The icon, and the five icons gone       | `💻`, `🚶` or `❔` in every window                                                 | 1b                                      |

**Observed for 1b on 2026-12-24.** `waiting` ended within a second of a prompt's
approval, while the approved command ran for a minute more, and within two
seconds of a prompt's refusal and of a card's dismissal. Typing into a session
through `tmux` or `expect` did not count as the use of a key.

**Fit with work under way in the same code.** Changes to the statusline's code
land in this order: the mend of the index lock, the logos, step 1a, step 1c.
Taking the bell out is work of its own, outside this plan. Step 1b does not touch
that code.
Deriving the name without its own program, and letting the logo give way in a
narrow window, change `statusline-identity.ts` and `statusline-render.ts`; steps
1a and 1c each take `main` after whichever of them has landed, and add modules
of their own with one line in each of those two files. The "needs you" line is
outside the logo's block, as the error token is, so it does not depend on the
logo's width. The launcher's messages are untouched.

## Estimate

Spend by component, summed over every turn, for one builder and two readers.
Plain input is under 1,000 tokens a step and is left out.

| Step | Turns | Cache creation | Cache read | Output | List price |
| ---- | ----- | -------------- | ---------- | ------ | ---------- |
| 1a   | 75    | 1.3M           | 11.3M      | 74k    | $10.24     |
| 1b   | 80    | 1.35M          | 12.3M      | 81k    | $10.83     |
| 1c   | 75    | 1.3M           | 11.3M      | 74k    | $10.24     |

**The price** is Anthropic's list price for Claude Opus 5.6, read on 2026-12-24
from [its pricing page](https://platform.claude.com/docs/en/about-claude/pricing):
$5 for a million tokens written to the five-minute cache, $0.20 for a million
read from it, and $20 for a million of output. The five-minute cache is assumed
because every cache write of the six measured agents was of that kind. The work
of the session that starts them, and of the pull requests, is not included.

**What it is based on.** The transcripts of two agents that changed the
statusline on 2026-12-24, and of the four readers of their work. The larger
change (26 files, 1,029 lines added) took 129 turns: 0.91M created, 29.2M read,
159k out. The smaller (2 files) took 39 turns: 0.82M, 6.2M and 28k. A pair of
readers took 17 to 29 turns: 0.36M to 0.65M, 1.8M to 4.0M, and about 30k. Each
step's turns are judged from the files it changes, and its spend lies between
those two on that count. The turns are the uncertain part.

**Where to stop and look:** when a step reaches twice its figures, or needs a
third review round.

## What was cut from this plan, and why

- **The marker file for each tool call, its hooks, the `held` reading in
  `comms peer-liveness`, its 45-minute threshold and its alert.** Claude Code
  already keeps the fact, and it was seen to say `permission prompt`.
- **Refusing two call shapes at the guard.** A session held by either now shows
  within about ten seconds. The rule `unattended-seats-never-prompt`, which this
  plan's first slice brought, forbids the first and records what the second cost.

## Out of scope

- **A usage limit and an expired sign-in.** The human engineer named both as
  needing them, and they will be marked. They are not estimated, because nobody
  has yet read what a session's file says during either. The first session to
  see a real limit records it here; it may need little or no code.
- **A mark for a stuck session.** By decision: it would be a guess.
- **Key presses made by our own tools.** Whether those of computer use and of a
  driven browser count as use of the computer is not known. If they do, the
  answer can be `here` too long while a session drives the screen. Rules 1, 2
  and 3 still give `away`.
- **A question written in ordinary text.** Nothing can detect it; sessions ask
  with a card, as the rules require.

## Review dispositions

- 2026-12-24, a reader of this plan, before any pull request: the hooks that
  wrote and cleared each ask would have called the human engineer away during a
  long approved command. Taken: rule 3 reads the session files, and criterion 6
  tests it.
- 2026-12-24, the same reader: a process number can be used again, so a dead
  window could be named. Taken: the start is compared, and criterion 1 tests it.
