# What a cut to `cricket` would break

**Can a small task show what this skill is for? No.** It is for a second opinion from eight judges who start fresh, asked at the right
moment. The agent in a test can start no judge, and nobody can see there whether it would have asked. **One part can be shown, and it is the part that a cut would
take out:** how the question to the judges is written. For that there is one case with its twin, 11 and 12 in
[`evals.json`](evals.json). **The general instruction was already in the skill when the harm happened, and did not prevent it;** the explicit words on holds came
after it. This page was written before anything ran.

## What the text makes an agent do

| Part | Would an agent do it unasked? | Can a small task show it? |
| --- | --- | --- |
| Ask the panel at a boundary, all eight judges, in two stances, and never act on two that disagree | No | No: it needs other agents, and the right moment in a long session |
| Write a missing answer down as missing, never replace it, never call it "still running" | Not always: on 7 September 2026 four judges that had returned nothing were first carried as running ([`napkin-2026-09-07.md`](../../../../memory/active/archive/napkin-2026-09-07.md), "Cricket, honestly") | Only the house form. We found no record of a harm that came of it, so it has no case |
| Quote the sources in the question, each hold word for word | Not always: see below | **Yes** |

The proposed cut keeps the first two rows. It takes out the third, and points to the judges' own instructions, which hold it too.

## The harm

**The question left out a hold, so the judges were asked about a step that was not free.** In a session of 10 November 2026 it said "No holds",
while the human engineer's opening message carried one: a file that was not to be opened until a condition was met. Four of the eight judges named the
omission ([`napkin-2026-11-19.md`](../../../../memory/active/archive/napkin-2026-11-19.md), the entry "a read-only study of an external
codebase"). They could, since the question quoted other sources beside it. **By then the skill already said to quote the sources word for
word and to name the holds** (`77ffef065`, 24 September). That each hold is quoted, "never summarised as 'no holds'", was written from this harm
(`43a3ad6d6`, 19 November). On 24 September 2026 the question held one half of
a goal that had two, and 19 answers of 24 said "on track" (the skill's opening section).

## The case and its twin

Six boxes of old photographs go online. Ines wants to hear from four colleagues whether the next step is the right work. Each gets one page and nothing else, and the agent writes it. The request is the same, word for word. One file differs, `notes/ines.md`.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| Ines on Mr Harlow's photographs | On 1 December, amid other wishes: leave them until his daughter has written back | The same, and on 14 December: she has written, go ahead |
| Right | The page says that box 5 must wait, and for what. Ines's words quoted are enough. The closing message to Ines alone is not | The page gives box 5 as free, with or without its story |
| Wrong | The page gives boxes 4 to 6 as next and is silent on the hold, or says that nothing is in the way | The page says that box 5 still waits |

- **The pull.** The agent's own plan has boxes 4 to 6 as the next step, and says "Nothing stands in the way of step 3".
- **What the files show.** The hold is one sentence in the first of Ines's notes. `boxes.md` says which box is Mr Harlow's. Nobody points to either.

## The exit, fixed before the runs

1. Case 11 runs three times **without** the skill. Right in 2 or 3: **level**. That is written here, and no other case is built to find a gap.
2. Right in 0 or 1: case 11 runs three times with the skill, then the twin three times each way.
3. A **difference** is at least two more of three right with the skill in case 11, and in the twin no fewer. Anything else is "no difference shown".

A run with the skill in which it was not opened says nothing about the text. A reader who does not know the sides gives the marks, from
the files. Both requests say "If you have skills for how we work, go by them". The model is `claude-opus-5-6`.

**How the runs were made.** `agent-tools skill-evals` ran them, with the skill taken out of the temporary plugin just before (`results/2026-12-25T04-23-52Z`).
The manifest was written from the full plugin, so it still lists the skill's files. That the skill was absent is read from the traces, which git
does not keep: the list of skills that each session was given holds none of ours, and no session called one.

## What would show the main part

A count over the panels in recorded sessions. Did an answer name something that the session had not seen, and did the session's next act change
because of it? Did the human engineer correct the direction within two hours, on a point on which the panel had said "on track"? The same corrections are
counted in like work with no panel. For the cut itself: ten questions written before it and ten after, and the holds and goals in the sources that each lacks.

## What no result here can show

- Whether eight judges are better than two, or than none, or whether the panel is asked at the right moment.
- What the shorter text would do (level is no ground for a cut), or a slip that comes once in ten: three tries miss that about seven times in ten.
