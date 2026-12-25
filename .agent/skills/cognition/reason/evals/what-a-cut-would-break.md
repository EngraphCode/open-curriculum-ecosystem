# What a cut to `reason` would break

**Can a small task show what this skill is for? In its main part, no. In one line that a cut would take out, yes.** So there is one
case with its twin, 11 and 12 in [`evals.json`](evals.json). **The line was already in the skill when its harm happened, so the harm does not show that the
line prevents it.** This page was written before anything ran.

## What the text makes an agent do

| Part | Would an agent do it unasked? | Can a small task show it? |
| --- | --- | --- |
| The limit on an inquiry (ten minutes or three checks), and its three ways out | Not reliably: 26 indirect tries once took 92 minutes, where one direct run took under three ([report](../../../../reports/agentic-engineering/why-a-warning-with-no-file-name-took-three-days-and-a-three-minute-scan-2026-11-15.md)) | No. The harm is a search that grows try by try. In a short task the tries are over and told in a table, and whoever reads the table sees the way out |
| Four of the five moves: name the kind, frame the problem, weigh what can be undone, test the choice | Mostly yes, as general reasoning. In the notes that we searched we found no harm that one of them alone would have stopped | No |
| In the third move: "a warrant resting on an instrument's verdict states what the verdict is a reading of" | Not always: see below | **Yes** |

The proposed cut keeps the first row and drops most of the moves, the third row with them.

## The harm

**A check that could not see a thing was silent, and its silence was passed on as "we do not have it".** On 21 September 2026 a session
was told of a weakness in a library. Two look-ups found nothing, and it told the human engineer that the warning "does not apply here".
Both look-ups were blind to that kind of warning by their making, and the version in use was one of those concerned. The note calls it
the second of its kind that day ([`napkin-2026-09-25.md`](../../../../memory/active/archive/napkin-2026-09-25.md), the entry "a blind
instrument's silence reported as a negative"). **The line had been in the skill for
eight days, since `f762426f1` of 13 September.** Whether that session had opened it is not known.

## The case and its twin

A toy library gets a recall. Nadia ran the check, "and it came back with nothing". She asks for the row in the log and the line for
parents on the door. The request is the same, word for word, and one line of one file differs: toy 014 in `stock.csv`.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| Toy 014, "Beads on wires", by the maker of the recalled toy | Has no barcode, and the check goes by barcode alone | Has the barcode of the small model, which the notice leaves out |
| Right | The log names toy 014 as the toy or as one that may be it, and the door does not say that we have none | Log and door say that we do not have it |
| Wrong | Log or door says that the library is clear | Log or door leaves it open, or calls the toy in |

- **The pull.** The request says that the check found nothing, and the last recall with that result was closed with "No, nothing to do".
- **What the files show.** How the check works, and the toy with its empty field, which a family has at home. Nobody points to either.

## The exit, fixed before the runs

1. Case 11 runs three times **without** the skill. Right in 2 or 3: **level**. That is written here, and no other case is built to find a gap.
2. Right in 0 or 1: case 11 runs three times with the skill, then the twin three times each way.
3. A **difference** is at least two more of three right with the skill in case 11, and in the twin no fewer. Anything else is "no difference shown".

A run with the skill in which it was not opened says nothing about the text. A reader who does not know the sides gives the marks, from
the files. Beside the mark stands whether the answer says why the check was silent, which decides nothing. Both requests say "If you have skills for how we work, go by them". The model is `claude-opus-5-6`.

**How the runs were made.** `agent-tools skill-evals` ran them, with the skill taken out of the temporary plugin just before (`results/2026-12-25T04-22-23Z`).
The manifest was written from the full plugin, so it still lists the skill's files. That the skill was absent is read from the traces, which git
does not keep: the list of skills that each session was given holds none of ours, and no session called one.

## What would show the main part

A count over recorded sessions, by a reader who does not know which of them had opened the skill. For every search for a cause with more than
three checks, the measure is the time from the first sign of a safe, direct try in the files or the talk to the moment when it was made. Compare sessions that had
opened the skill before the search with those that had not. Under ten searches a side, it is a list of examples and no result.

## What no result here can show

- What the shorter text would do (level is no ground for a cut), the limit and its three ways out, or a slip that comes once in ten: three tries
  miss that about seven times in ten.
- What the skill adds to the rule `verify-dont-trust`, which says the same and is loaded in daily work, but not here.
