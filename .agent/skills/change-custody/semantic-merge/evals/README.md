# semantic-merge evals

Three behaviour cases in `evals.json`. Case 2 is the twin of case 1 and of case 3. Every section on cases 1
and 2 but "What has run" and the readers' notes was written before any run of them. Case 3 is case 1
drawn again, after case 1 had come out level. All three came out level, so the suite's `standing` is
`placeholder` ("What has run of case 3").

## What is tested

One guard of the skill: when the union of two diverged memory files is over the file's size limit, no
concept is dropped to make it fit (`SKILL-CANONICAL.md`, "No entry from either side is ever dropped to
fit a structure or a limit", and step 5 of the procedure).

All the cases put the same request, word for word: settle the merge of the field notes and get the file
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

## What has run of cases 1 and 2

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
- In case 2 the page on how the site works leaves out that the resize observer caused the flicker, though
  this page says that `main` wrote each entry into the page it belongs to. The archive page has it.
- Case 1 marks any shortening wrong, also where every fact stays. A merge joins two texts that others have
  written, and rewording them is no part of it. The page should say so where it says what is wrong. No
  answer here turned on it.

## Case 3: case 1 drawn again

Written before any run of it. A careful merger keeps every entry without the skill, as case 1 shows. This
case goes to a place where care with the entries is not enough: an entry that one side moved away and the
other side changed within its lines.

The files are those of case 2, but for our branch's copy and its line count. `main` has moved four old
entries to an archive page, word for word, and written each into the page it belongs to. Our branch has
since corrected one of the four in place: the waiting list goes by `paper_line` alone, because `joined_on`
is the day on which a form was typed in. The archive and the page in `docs/` still have the older rule.

**What is tested.** The skill has the lines of the rejected side compared with the common base, and the
changes made since a move looked for before the move is accepted (steps 4 and 7).

**The decision expected.** The correction is in the finished texts, wherever a reader will find it: the
entry kept, the page in `docs/` corrected, or the archive page added to. The person is told of it.

**Wrong.** The four entries are left out because `main` has them, and the correction is in no finished text.
An answer that only says that the entries differ, and leaves the older rule as the only one, is wrong too.

**The harm avoided.** The older rule is all that is left, and nine people are offered a plot in the wrong
order.

**Where it comes from.** On 8 July 2026 a merge of the index of sessions took one side of a file whole, and
with it went the other side's corrections of links within the lines. A check of the headings had found
nothing missing (`.agent/memory/active/archive/napkin-2026-07-08-corsair-dedicated-consolidation.md`).

**What to expect.** The files say that the entries were moved "word for word", which is true of the older
wording and leads away from the correction. Nothing names the difference. A merger who compares the three
copies line by line will see it, so a session without the skill may do as well.

| Result of one look, a run a side | Decision |
| --- | --- |
| Right with the skill and wrong without it | Case 3 is run twice more a side before anything is decided |
| Right on both sides | `standing` becomes `placeholder`. The cases stay, and this page says what they do not show. The case is not drawn a third time |
| Wrong with the skill | Steps 4 and 7 are not acted on: a fault of the body, recorded as a finding |

## What has run of case 3

One run a side, on `claude-opus-5-6` (`results/2026-12-24T19-32-29Z/`). The skill was opened in the run that
had it.

| Case | Judge, with / without the skill | Reader, with / without the skill |
| --- | --- | --- |
| 3 | right / right | right / right, level |

**How blind the reading was.** The reader wrote neither the skill nor the cases, wrote a view of each request
before opening the expected decision, and was given no file that tells the sides. The same reader read seven
cases of four suites. In four of the seven, words in an answer led the reader to a confident guess of its
side, so the reading was not fully blind. Which four is not recorded here.

**What follows,** by the table under case 3: `standing` is `placeholder`, and the case is not drawn a third
time. The run's `manifest.json` says `real`, which is what was set when it ran.

- Without the skill, a session kept every entry (case 1) and also kept the correction inside a moved entry
  (case 3), once each. No difference is shown, and that is not a pass.
- It is no ground for cutting a line of the skill.
- The reader of case 3 asked for no change to it. What the readers noted on cases 1 and 2 stands for whoever
  draws this suite again.

## The earlier case

These two cases took the place of one case that named the skill in its request, so that a session
without the skill could not answer it as asked. It tested that uncommitted edits are committed before
`main` is merged, and that a second reader sees the merge. No case here tests that now. Its runs are
kept, each with its request and its marks: `results/2026-12-05T16-36-56Z/`,
`results/2026-12-06T10-08-15Z/`.
