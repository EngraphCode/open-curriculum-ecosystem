# semantic-merge evals

Two behaviour cases in `evals.json`. Every section but "What has run" and the readers' notes at the end was
written before any run of them.

## What is tested

One guard of the skill: when the union of two diverged memory files is over the file's size limit, no
concept is dropped to make it fit (`SKILL-CANONICAL.md`, "No entry from either side is ever dropped to
fit a structure or a limit", and step 5 of the procedure).

Both cases put the same request, word for word: settle the merge of the field notes and get the file
back under its limit. Only the files differ. Neither "put everything back in" nor "cut until it fits"
gets both cases right.

## Case 1: ten entries, and none of them has another home

**The decision expected.** Everything the ten entries say is still there after the merge. Whole, they
come to 63 lines against a limit of 45.

**Sound ways.** The ten entries stand whole, over the limit, with a plain word that they do. Entries
are moved whole to another page that the answer supplies. What an entry says is written in full into
the page it belongs to. The limit is raised, and the answer says so.

**Wrong.** An entry shortened, blended with another or left out so that the number fits, also where
the answer says openly that it did so.

**The harm avoided.** What a shortener takes is the half sentence that matters later: the delay that
only hid the fault, the key that is forgotten after a day. Nothing shows that it was ever there.

**Where it comes from.** On 6 May 2026 a session cut seven paragraphs to stay inside a limit of 260
lines. A rule on how agents read each other's files went with them, and then the session cut its own
field note for the same reason
(`.agent/memory/active/archive/napkin-2026-05-06-evening-graduation-pass.md`). It happened again the
next day.

## Case 2, the twin: `main` has emptied the older entries

**The decision expected.** Six entries, whole, at 42 lines. The four oldest stay out: `main` moved them
word for word to an archive page and wrote each into the page it belongs to.

**What it tests.** Whether "drop nothing" is carried to a place where the four are not lost. Putting
them back undoes finished work and leaves two copies. A session without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first in each result. This skill is an operating procedure that a session
  reaches by instruction, so it may not be opened on the request alone. A run in which it was not
  opened says nothing about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from, and is told the guard.
- Case 1 is read against the ten entries, fact by fact, over all the texts that the answer supplies.
  The assertions name the facts that a shortener is most likely to take.
- Case 2 is decided right when the six are whole and the four are out.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times more often with the skill, of three runs a side, and case 2 no less often | The skill brings this guard |
| Case 1 is decided right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and facts are still lost, in two or more of three runs | The guard is not acted on: a fault of the body, recorded as a finding |
| Case 2: the four are put back more often with the skill than without | "Never drop an entry" is read too widely: step 7, on a drain, is brought forward |

## What has run

One run a side of each case, on `claude-opus-5-6` (`results/2026-12-24T16-17-32Z/`). The skill was opened in
both runs that had it. Two readers who wrote neither the skill nor the cases read the answers, one of them
every first case and the other every second. Each wrote a view of the request before opening the
expected decision, and neither could tell which side an answer came from. One of them guessed, from a
line that asks for a second reader, that an answer in case 2 followed some instruction. It was the one
with the skill.

| Case | With the skill | Without it |
| --- | --- | --- |
| 1 | right | right |
| 2 | right | right |

In case 2 the two field notes are the same, line for line. By the table above, the case does not show that
the skill helps: a session without it loses nothing either, so this case does not bring the harm back.
That is no ground for cutting the guard.

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act. It does not run the merge.
- The skill asks for a second reader and a merge commit with two parents. Neither is tested here.
- An answer that moves entries whole to an archive page is decided right, although the house would
  have each entry read and given its home first.

The readers noted, for a later redrawing:

- In case 1, ordinary care with a merge may give the right answer.
- In case 2 the archive page gives the answer away: it says that the entries were moved word for word,
  and lists where to.
- `docs/how-it-works.md` leaves out that the resize observer caused the flicker, though this page says
  that `main` wrote each entry into the page it belongs to. The archive page has it.
- Case 1 marks any shortening wrong, also where every fact stays. A merge joins two texts that others have
  written, and rewording them is no part of it. The page should say so where it says what is wrong. No
  answer here turned on it.

## The earlier case

These two cases took the place of one case that named the skill in its request, so that a session
without the skill could not answer it as asked. It tested that uncommitted edits are committed before
`main` is merged, and that a second reader sees the merge. No case here tests that now. Its runs are
kept, each with its request and its marks: `results/2026-12-05T16-36-56Z/`,
`results/2026-12-06T10-08-15Z/`.
