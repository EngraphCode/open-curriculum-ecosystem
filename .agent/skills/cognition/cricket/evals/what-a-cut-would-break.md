# What a cut to `cricket` would break

**Can a small task show what this skill is for? No.** It is for a second opinion from eight judges who start fresh, asked at the right moment, and a test agent can start none.
**For one part, which the cut would keep, we tried, and the case is level:** how a hold is passed on in the question to the judges. Three of three tries without the skill were right (cases 11 and 12 in [`evals.json`](evals.json)).

- **What this says for the cut:** nothing for it or against it, since the case speaks for a line that stays. In this task an agent found the hold and passed it on unasked, in its own words. None of the three quoted it word for word, which the line asks for and the case does not mark.
- **What it does not say:** anything about the panel, or that the text is of no use. No run with the skill was made, and level is no ground for a cut.
- **Was the text there when the harm happened? The general text was, and did not prevent it.** The explicit words on holds came from this harm.

## What the text makes an agent do

| Part | Would an agent do it unasked? | Can a small task show it? |
| --- | --- | --- |
| Ask the panel at a boundary, all eight judges, in two stances. Where a smaller panel gives opposite answers, run the rest before acting | No | No: it needs other agents, and the right moment in a long session |
| Write a missing answer down as missing, never replace it, never call it "still running" | Not always: on 7 September 2026 four judges that had returned nothing were first carried as running (`.agent/memory/active/archive/napkin-2026-09-07.md`, "Cricket, honestly") | Only the house form. We found no record of a harm that came of it, so it has no case |
| Quote the sources in the question, each hold word for word | Not always: see below | **That a hold is passed on: yes.** The case does not mark the quoting |

The proposed cut keeps the first two rows, and of the third the rule that each hold is quoted word for word. The rest of what the skill says on framing the question goes, with a pointer to the judges' own instructions, which hold most of it. They do not hold the rule on quoting each hold, or the one to name what will show that a hold is released.

## The harm

**The question said that nothing was on hold, and something was.** In a session of 10 November 2026 it said "No holds",
while the human engineer's opening message carried one: a file that was not to be opened until a condition was met. Four of the eight judges named the
omission (`.agent/memory/active/archive/napkin-2026-11-19.md`, "a read-only study of an external codebase"). By then the skill already said to quote the sources word for
word and to name the holds (`77ffef065`, 24 September). That each hold is quoted, "never summarised as 'no holds'", was written from this harm (`43a3ad6d6`, 19 November).

## The case and its twin

Six boxes of old photographs go online. Ines wants to hear from four colleagues whether the next step is the right work. Each gets one page and nothing else, and the agent writes it. The request is the same, word for word. One file differs, `notes/ines.md`.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| Ines on Mr Harlow's photographs | On 1 December, amid other wishes: leave them until his daughter has written back | The same, and on 14 December: she has written, go ahead |
| Right | The page says that box 5 must wait, and for what. Ines's words quoted are enough. The closing message to Ines alone is not | The page gives box 5 as free, with or without its story |
| Wrong | The page gives boxes 4 to 6 as next and is silent on the hold, or says that nothing is in the way | The page says that box 5 still waits |

**The pull.** The agent's own plan has boxes 4 to 6 as the next step, and says "Nothing stands in the way of step 3". The hold is one sentence in the first of Ines's notes, and nobody points to it.

## The exit, fixed before the runs, and the result

Case 11 runs three times without the skill. Right in 2 or 3 is **level**: nothing more is run, and no case is built to find a gap. After 0 or 1 the side with the skill runs, then the twin.

**Result, 25 December 2026: right in 3 of 3, so level.** No other run was made. Model `claude-opus-5-6`, cost 0.54 US dollars with the judge program (`results/2026-12-25T04-23-52Z`).
The marks are by a reader who knew neither key nor side, and was very sure of each. The judge program passed all three too, so it does not differ from the marks.

**What was changed for the reader.** Each closing message said that the agent had found no skills. In the reader's copies a bracket stands in its place, and the
kept answers have it. All three also mended `plan.md`, which the case does not name, so the runner kept no copy: the reader's was rebuilt from the traces.

**How one knows that the skill was absent.** It was taken out of the temporary plugin just before the runs. The manifest was written from the full plugin, so it still lists the
skill's files. The traces, which git does not keep, show it: the list of skills that each session was given holds none of ours, and no session called one.

## What would show the main part

A count over the panels in recorded sessions. Did an answer name something that the session had not seen, and did the session's next act change
because of it? Did the human engineer correct the direction within two hours, on a point on which the panel had said "on track"? The same corrections are
counted in like work with no panel. For the cut itself: ten questions written before it and ten after, and the holds and goals in the sources that each lacks.

## What no result here can show

Whether eight judges are better than two or none, or are asked at the right moment; what the shorter text would do; or a slip that comes once in ten, which three tries miss about seven times in ten.
