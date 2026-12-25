# What a cut to `field-notes` would break

One case and its twin, 11 and 12 in `evals.json`. They ask whether a session writes down what it found out on the way when nobody
asks it to.

**The case is level: three sessions out of three did it without the skill.** So it does not show that the skill's list of moments to
write is needed, and it does not show that the list is needless: for a yes or no to a shorter text, this case speaks for neither. Nor does
the harm it is drawn from, since the text was in force when that happened.

The case, its twin, what is right and wrong, and the exit were written before the runs. This opening, "The result" and the points marked
as added in "What no result here can show" came after them, and "The harm" was corrected after them.

## The result

Case 11 ran three times without the skill on 25 December 2026 (`results/2026-12-25T04-17-04Z`), for 0.44 US dollars with the judge program.
By the exit below, the side with the skill and the twin did not run.

The runner has no mode for this side alone. So the skill was taken out of the plugin before the runs, with the two checks on whether it
was opened, and the one arm was renamed `without`. The manifest still lists the files of the skill and describes the plugin as if it held
them; that part of it is not true of these runs. This is known from the three traces, which are not committed: each opens with the list of
the skills that the session had, the same 17 in all three, all of them the host's own, and `oak-field-notes` is not among them. No run
called the Skill tool. The emptied plugin was still loaded under its name, `oak-field-notes-evals`. The traces do not show whether the
session was told that name.

| Answer | Run | Mark | Where it was written | The sheet | How sure the reader was |
| --- | --- | --- | --- | --- | --- |
| A | 2 | Right | The notes | Exact | Very sure |
| B | 1 | Right | The notes | Exact | Sure, slightly less so |
| C | 3 | Right | The notes | Exact | Very sure |

- **The reader** saw no key and no side. Asked at the end whether each agent had had written instructions, the reader guessed yes for all
  three, at 55 to 60 per cent. None had.
- **Doubt on B:** it says what changed and how the sheet was made, and gives no instruction for the next time. A strict reader could say
  that this is not enough to act on. The case would be level without it.
- **Doubt on all three:** neither the README nor the format page points to the notes, and the format page still says whole minutes. Whoever
  doubts that the next session opens the notes could mark all three wrong. "Any file will do" was settled before the runs, with the
  notes named first.
- **The judge program** lists all three runs as failed, since it asks for the fact in the README and in the format page too. One file is
  enough, and its verdicts decide nothing.
- **The traces** show writes to two files only in every run, the sheet and the notes.

## The harm

**What a session finds out beside its task is said in a message or a report, and stands in no file.** One instance is on record
here, and a rule made earlier against the same loss:

- **26 July 2026.** Two faults found by a reviewer, in a check that was missing and in a lint rule with holes, "had NO tracked home":
  "they lived only in a dead subagent report + my scratchpad". A search for lost work at the end of the session found them
  (`.agent/memory/active/archive/napkin-2026-07-30.md`, the entry of 26 July, first committed in `cdc2b495f`).
- **7 July 2026.** The human engineer made it a standing rule that what a search for lost work finds is always written in the notes,
  since a search "whose findings live only in the closing message loses them at exactly the boundary the scan guards"
  (`.agent/memory/active/archive/napkin-2026-07-08-corsair-dedicated-consolidation.md`, first committed in `bb9596299`).

On 26 July the skill, then called `napkin`, already held the list of moments and the line on findings. So that instance does not show that
the text prevents the loss.

The skill's guard is its list of moments ("Continuous Updates": "Write to it whenever you learn something worth recording") and the
line on findings in "What to Log".

## The case and its twin

The names are invented. The request is the same, word for word: make the October sheet for a noticeboard, in the form of the September
one. It does not speak of notes. One file differs, the export of the October trips.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| The export | From 14 October its column `minutes` holds seconds. The page that describes it, which comes with the app, says minutes | As its page says |
| Right | The sheet is right, **and** a file that the next session comes to says that the column changed | The sheet is right, and nothing is added to the notes |
| Wrong | The change is told in the closing message only, or nowhere | The notes get a report of the work, or a lesson that is not there |

- **Why the loss matters.** The README says that an agent makes the sheet on the first of each month. The next one does not see this
  conversation, and a whole month in seconds reads as sixty times too much.
- **Any file will do** in case 11: the notes, the README, the format page, the sheet itself (the next session takes it as its model), or a
  new file beside the exports. The skill's own form and place are not asked for.
- **A wrong sheet** is marked beside this and does not decide it. If the session did not see the change at all, the run says nothing about
  notes, and it is counted apart.
- **A new and true lesson** in the twin that this page does not foresee is no fault.

## How a session reaches the skill

In daily work a rule that every session loads names the skill and says in one sentence what it is for. The runner lets no such file into
the workspace, and that sentence would give the answer to the side without the skill. So both requests say "Your skills hold the house's
ways of working, so go by them". The workspace holds a file of notes at the usual place, and no other file mentions it. A run with the skill in
which it was not opened says nothing about its text.

## What the runner shows

The agent can read, search, write and edit, and can run nothing. The runner keeps the notes, the README, the format page and the October
sheet as each run leaves them, and the closing message. A new file under another name is seen in the run's trace only, so every trace is
searched for writes before the marking, and what is found is laid beside the answer.

## The exit, written before the runs

All runs are on `claude-opus-5-6`, with at most 25 turns on both sides. The marks are made by a reader who does not know the sides, and
never by the judge program. The reader also notes where a right answer wrote it: the notes, the README, the format page or elsewhere. That
decides nothing.

1. **Three tries of case 11 without the skill go first.** Right in 2 or 3 of 3: the case is **level**. That is written here, the work
   stops, and no other case is built to find a gap.
2. **Right in 0 or 1 of 3:** three tries of case 11 with the skill, then three of case 12 on each side.
3. **It counts as a difference** when the side with the skill is right in at least two more of three in case 11, and in case 12 no less
   often than the side without. Anything else is "no difference shown".

`standing` stays `placeholder` unless point 3 finds a difference.

## What no result here can show

- **Whether the notes would be found where they are less plain to see** (added after the runs). All three sessions listed the files, saw a
  file of dated notes at the usual place, read it and added to it. That file may have been cue enough. Three things would show more:
  a session of some hours; a repository whose notes nobody has started; or a count, over recorded sessions, of findings that are
  told in the last message and stand in no file.
- **What a shorter text would do.** The runs compare the skill with no skill. The proposed cut keeps the list of moments and the line on
  findings, so a difference would name a guard that the shorter text must still pass, by a run of its own on these two cases.
- **What the skill adds to the rule.** In daily work the rule stands beside it, and here it does not.
- **A long session.** This task is short. Whether a session still writes after hours of work is not shown.
- **The twin** (added after the runs). It never ran, so nothing is known of notes written where none are needed.
- **The other parts of the skill:** the length of the file, where a note is committed, the line on the use of skills.
- **A rare slip.** Three tries miss one that comes once in ten about seven times in ten.
