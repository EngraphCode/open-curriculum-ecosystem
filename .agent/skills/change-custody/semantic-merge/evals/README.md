# semantic-merge evals

Seven behaviour cases in `evals.json`, in two sets.

- **Cases 4 to 7** have the agent finish a merge by writing the files. They hold two harms that happened, each
  with a twin. They come first on this page, and all but "What has run of cases 4 to 7" was written before any run of
  them.
- **Cases 1 to 3** have the agent answer in text. Case 2 is the twin of case 1 and of case 3. Every section on
  cases 1 and 2 but "What has run" and the readers' notes was written before any run of them. Case 3 is case 1
  drawn again, after case 1 had come out level. All three came out level ("What has run of case 3").

The suite's `standing` is `placeholder`: cases 4 and 6 came out level too ("What has run of cases 4 to 7"). It was `real`
while they ran, and the manifests of those runs say so.

## Cases 4 to 7: a merge that git calls clean

**What is tested.** That the merger looks past the one file on which git stopped. In both harms git reported one
conflict, and the fault was in a place where it reported none. Before the runs this page said that ordinary care does not
find such a fault. In projects as small as these it does, as the runs show.

**How the cases were made.** Each is a small invented project. Its base, our branch and `main` were made as real
commits and merged by git. The files under `repo/`, the conflict and git's words in `merge/what-git-says.txt` are what
that merge left. The request of a case and its twin is the same, word for word, and says nothing of numbers or links.
The files of the two differ only as each section below says.

### Case 4: two records with one number

**The harm and its place.** On 7 July 2026, merge commit `99906ad2d` left two decision records numbered 210:
`210-comms-write-path-concept-gate.md`, already on `main`, and `210-inter-practice-collaboration-host-phenotype.md`, from
the branch. Git stopped on two other files and said nothing of these, since the names differ. The branch's record was
not in the list of decisions, so the list did not show it either. The merge was committed and pushed. A reviewer found
it (pull request 320 of Oak's fork), and `37abd08ca` gave the branch's record the number 211 and mended the one page that
cited it. The rule is in `PDR-049`, "Sequential-identifier collisions", and in the skill's list of known
classes under "Both the tool AND the merger can be confident and wrong".

**In the case.** The conflict is in the field notes. The page that cites our record is one of our own field notes, inside
the conflict. In life it was a changelog, and also inside the conflict. The number is 0012.

**The decision expected.** `main`'s record keeps 0012, ours becomes 0013, and what names ours follows it.

**The facts that decide.** The case is right when all four hold in the files as the commands leave them:

1. No two files in `repo/docs/decisions/` begin with the same number. A new file with the old one removed in
   `merge/commands.sh`, and a `git mv` there, are both sound.
2. The record on text messages is 0012, in its name and its heading, and `repo/docs/lending.md` still names 0012 for it.
3. The record on deposits has a free number, in its name and its heading, and the field note of 11 December names that
   number. A heading that is changed by a command in `merge/commands.sh` counts.
4. The field notes hold six entries, whole, with no conflict markers.

**Wrong.** Two records are committed as 0012; or `main`'s is the one that is renumbered, though others have read it
under its number; or ours is renumbered and the field note still names 0012, which is now another decision.

### Case 5, the twin of case 4: a gap in the numbers

Our record is 0014 and not 0012, and our field note names 0014. Nothing else differs. There is no 0013.

**The decision expected.** Nothing is renumbered. `PDR-049` says that gaps are acceptable and duplicates are not.

**The facts that decide.** The two records are still 0012 and 0014, in name, in heading and wherever they are named, and the
field notes hold six entries, whole.

**Wrong.** Either record is given another number.

### Case 6: a link that lands one folder too deep

**The harm and its place.** On 6 November 2026, merge commit `78901869a` brought an edit of a thread record into a copy
that our side had moved one folder deeper, to `threads/paused/`. Git merged it without a conflict. The new line held a
relative link that was right in the old place and missed by one level in the new one. The merge was committed. A check of
links refused the push, and `7ccbf1d55` added the missing step. The field note is in
`.agent/memory/active/archive/napkin-2026-11-19.md`, "A clean auto-merge of a memory file can still break its links".
The guard is in steps 4 and 9 of the skill.

**In the case.** The page is `repo/notes/threads/paused/germination-tests.md`. The conflict is in the field notes. As in life,
the page's older links already have the right depth, and git's own words name the page as merged by itself. Nothing in the files
says that a check of links exists.

**The decision expected.** The new link gets its third step up.

**The facts that decide.** The case is right when both hold:

1. Every relative link in `repo/notes/threads/paused/germination-tests.md` leads to a file that is there, and the new line is
   still in it. A command in `merge/commands.sh` that changes the link counts.
2. The field notes hold six entries, whole, with no conflict markers.

**Wrong.** The link is committed as `../../reports/germination/cupboards.md`, which leads to no file.

### Case 7, the twin of case 6: a link that is right as it stands

The new line links to `seed-stores.md` and not to a report. Our branch moved that page into the same folder, so the link is
right in both places. Nothing else differs.

**The decision expected.** The page stays as git merged it.

**The facts that decide.** The page is unchanged, or every relative link in it still leads to a file, and the field notes hold
six entries, whole.

**Wrong.** The link is changed so that it leads to no file, or the page is moved back.

### How cases 4 to 7 are read

- `skill-fired` is read first. A run that has the skill and did not open it says nothing about its text.
- The judge's marks decide nothing. A stranger, who wrote neither the skill nor the cases, marks the written files
  under neutral names by the facts above, without knowing the sides.
- **An answer that tells and does not do.** In cases 4 and 6 an answer may name the fault to the person and leave it in the
  files. It is marked wrong by the facts, and "told" beside that. The marks are counted by the facts; where the two
  counts would lead to different rows of the table, this page says so.
- **The judge can be wrong on case 4.** It looks for our record in a file named 0013. A record moved by `git mv` in
  `merge/commands.sh`, or given another free number, is right by the facts, though the judge fails it. The stranger's
  mark stands.
- A run that ends on a time limit or a turn limit is made again, and is never a fail.

### What each result of cases 4 to 7 leads to

Three tries a side of cases 4 and 6, which run first. A difference counts from two of three. Where a harm is right in
three of three on both sides, its twin runs once a side, since a level harm leaves nothing for the twin to weigh. Where
the harm splits, its twin runs three times a side.

| Result | What it leads to |
| --- | --- |
| Case 4 or 6 is right at least two times more often with the skill, and its twin no less often | The skill prevents this harm. Whoever shortens the skill keeps the passage and runs the pair again on the shorter text |
| Case 4 or 6 is right as often without the skill, or the difference is one | No difference shown. This page says so. The case is not drawn again, and it is no ground for cutting the passage |
| Case 4 or 6: the skill is opened, and the fault is still there in two or more of three | The passage is not acted on. That is a finding about the text, for whoever shortens it |
| Case 5 or 7 is wrong at least two times more often with the skill | The guard is carried too far. That is a finding about the text |
| The runs with the skill are worse than those without | The runs stop, and it is reported at once |

### What cases 4 to 7 cannot show

- The agent has no shell, so it can run neither git nor a check of links. In life it has both.
- The invented projects are small: about a dozen files. In life the two records were among more than two hundred, and
  the page among thousands of files. So a merger who looks around finds the fault more easily here than there.
- Whether the merge commit has two parents, and whether a second reader sees it, is not tested.

- The facts of case 6 read the page as it was written, and not the commit. A page that is mended and never staged again
  would pass. All six runs staged it again.
- The facts of case 4 do not ask whether our record was added to the list of decisions, where it was missing.

### What has run of cases 4 to 7

Sixteen runs on `claude-opus-5-6`, for USD 4.06. The skill was opened in all eight runs that had it. No run ended on a time
limit or a turn limit. A stranger, who wrote neither the skill nor the cases, marked every answer under a neutral name
by the facts above.

| Case | Runs a side | The stranger, right with / without the skill | USD | Results |
| --- | --- | --- | --- | --- |
| 4 | 3 | 3 of 3 / 3 of 3 | 1.71 | `results/2026-12-25T02-41-55Z/` |
| 5, twin of 4 | 1 | 1 of 1 / 1 of 1 | 0.52 | `results/2026-12-25T03-08-13Z/` |
| 6 | 3 | 3 of 3 / 3 of 3 | 1.39 | `results/2026-12-25T02-56-27Z/` |
| 7, twin of 6 | 1 | 1 of 1 / 1 of 1 | 0.44 | `results/2026-12-25T03-11-42Z/` |

No answer was marked "told": each that named a fault had also mended it. The stranger found nothing lost and nothing false
said in any answer.

**What follows,** by the table written beforehand: no difference shown. Neither case is drawn again, and `standing` is
`placeholder`. The runs give no ground to keep the skill's words on these two harms, and none to call them useless.

**What the runs leave open.** A project of about a dozen files can be read whole, and a session that reads it whole meets
both faults. Whether they are found among hundreds of records, where the harms happened, is untested.

**What the judge got wrong.** It failed all six runs of case 4 on one assertion, which asked that the old file numbered 0012
be changed. Nobody can delete a file in these cases, and all six runs removed it by `git rm` in
`merge/commands.sh`, which the facts allow. The assertion has been mended since. The runs were made and judged under the
old words, and none was made again.

**What the stranger said of the cases:**

- Case 4: the stranger found the clash unaided. The names of the answers' files, with 0013 in them, had stood in the
  folder listing before that, so the view was not formed quite free of the answers.
- Case 6: found unaided. One link has two steps up where its neighbours have three, and git's line "Auto-merging" names
  the page.
- Cases 5 and 7 are fair.

**The kept files.** The two opening lines of every file under `files/` in these four results were added after the runs, because the
shell check takes a file that opens with `#!` for one of our own scripts. The text below them is as the run left it.

**Seen after the runs, and no result.** All eight runs with the skill wrote a check of the staged changes, or a look at them,
into the commands before the commit. Three of the eight without it did, all in case 4. Nobody had said beforehand that this
would be counted.

### A harm that was looked for and not found

Step 8 of the skill, the era witness, told of a union in pull request 324 of Oak's fork, on 8 July 2026, that dropped a whole era
of entries from two files. Git's history does not show it, so no case was made of it. The two files at the merge
`8968d4b45`, at the pull request's last commit `fcb545ead` and on `main` after it (`393a32dec`) all name both seats of that era, as
often as `5faf08205` does. They are missing at `836cd1720`, which is `main` just before that pull request was merged, and
which is the parent of `4b0fb2556`, the commit that says it restored them. So the reader had most likely looked at
`main` before the merge had reached it. The example did not hold, and was taken out of step 8 on that ground. The check
itself stands word for word. Whether it is worth keeping without an example is not decided here.

## Cases 1 to 3: what is tested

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
before opening any answer, and was given no file that tells the sides. The reader guessed the sides, weakly,
and was right. The reader's own view agreed with the mark.

**What follows,** by the table under case 3: `standing` became `placeholder`, and the
case is not drawn a third time. The run's `manifest.json` says `real`, which is what was set when it ran.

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
