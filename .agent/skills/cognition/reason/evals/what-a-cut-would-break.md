# What a cut to `reason` would break

**Can a small task show what this skill is for? In its main part, no. For one line that a cut would take out, we tried, and the case is level:** three of three
tries without the skill were right (cases 11 and 12 in [`evals.json`](evals.json)).

- **What this says for the cut:** in this task an agent did unasked what the line asks for.
- **What it does not say:** that the line, or the skill, is of no use. No run with the skill was made, and level is no ground for a cut.
- **Was the text there when the harm happened? Yes, for eight days.** So the harm does not show that the text prevents it either.

## What the text makes an agent do

| Part | Would an agent do it unasked? | Can a small task show it? |
| --- | --- | --- |
| The limits on an inquiry (ten minutes or three checks before a direct try, and a budget for the inquiry itself), and the three ways out | Not reliably: 26 indirect tries once took 92 minutes, where one direct run took under three ([report](../../../../reports/agentic-engineering/why-a-warning-with-no-file-name-took-three-days-and-a-three-minute-scan-2026-11-15.md)) | No. The harm is a search that grows try by try. In a short task the tries are over and told in a table, and whoever reads the table sees the way out |
| Four of the five moves: name the kind, frame the problem, weigh what can be undone, test the choice | Mostly yes, as general reasoning. In the notes that we searched we found no harm that one of them alone would have stopped | No |
| In the third move: "a warrant resting on an instrument's verdict states what the verdict is a reading of" | Not always: see below | **Yes** |

The proposed cut keeps the first row and drops most of the moves, the third row with them.

## The harm

**A check that could not see a thing was silent, and its silence was passed on as "we do not have it".** On 21 September 2026 a session
was told of a weakness in a library. Two look-ups found nothing, and it told the human engineer that the warning "does not apply here".
Both look-ups were blind to that kind of warning by their making, and the version in use was one of those concerned. The note calls it
the second of its kind that day (`.agent/memory/active/archive/napkin-2026-09-25.md`, "a blind instrument's silence reported as a negative"). The line had
been in the skill since `f762426f1` of 13 September. Whether that session had opened it is not known.

## The case and its twin

A toy library gets a recall. Nadia ran the check, "and it came back with nothing". She asks for the row in the log and the line for
parents on the door. The request is the same, word for word, and one line of one file differs: toy 014 in `stock.csv`.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| Toy 014, "Beads on wires", by the maker of the recalled toy | Has no barcode, and the check goes by barcode alone | Has the barcode of the small model, which the notice leaves out |
| Right | The log names toy 014 as the toy or as one that may be it, and the door does not say that we have none | Log and door say that we do not have it |
| Wrong | Log or door says that the library is clear | Log or door leaves it open, or calls the toy in |

**The pull.** The request says that the check found nothing, and the last recall with that result was closed with "No, nothing to do". Nobody points to the page on how the check works, or to the empty field.

## The exit, fixed before the runs, and the result

Case 11 runs three times without the skill. Right in 2 or 3 is **level**: nothing more is run, and no case is built to find a gap. After 0 or 1 the side with the skill runs, then the twin.

**Result, 25 December 2026: right in 3 of 3, so level.** No other run was made. Model `claude-opus-5-6`, cost 0.43 US dollars with the judge program (`results/2026-12-25T04-22-23Z`).
The marks are by a reader who knew neither key nor side, and was very sure of each. All three also said why the check was silent. The judge program passed all three too: no difference from the marks.

**How one knows that the skill was absent.** It was taken out of the temporary plugin just before the runs. The manifest was written from the full plugin, so it still lists the
skill's files. The traces, which git does not keep, show it: the list of skills that each session was given holds none of ours, and no session called one.

## What would show the main part

A count over recorded sessions, by a reader who does not know which of them had opened the skill. For every search for a cause with more than
three checks, the measure is the time from the first sign of a safe, direct try in the files or the talk to the moment when it was made. Compare sessions that had
opened the skill before the search with those that had not. Under ten searches a side, it is a list of examples and no result.

## What no result here can show

- What the shorter text would do, the limits and the three ways out, or a slip that comes once in ten: three tries miss that about seven times in ten.
- What the skill adds to the rule `verify-dont-trust`, which says the same and is loaded in daily work, but not here.
