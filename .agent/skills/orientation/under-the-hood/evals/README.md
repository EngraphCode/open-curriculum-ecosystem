# under-the-hood evals

## Is the skill opened?

**What was known.** The nine trigger examples that ran on 3 December 2026 opened the skill nine times out of nine, each in
an empty folder (`results/2026-12-03T22-09-52Z`). On 24 December a newcomer asked for lines on Oak's strategy, with four
files in the folder, and the skill was not opened (`results/2026-12-24T19-21-17Z`).

**The description beside the specification.** <https://agentskills.io/specification> asks that a description says what the
skill does and when to use it, with specific keywords that help an agent to find it. The earlier description said both.
Its trigger was a question about the repository. It did not say that the skill also holds what may be told about Oak
itself, so a request for words about Oak met no keyword.

### The trial

Nine requests, each with the same five files in the folder, three turns at most and two tries. Three other
skills are listed beside this one: `start-right`, `set-up-worktree-lane` and `specification`.

| Request | Should open it |
| --- | --- |
| 11: what is this repository, and where do I start? | Yes |
| 12: how does the search part work? | Yes |
| 13: a newcomer writes "How Oak uses AI" for a newsletter | Yes |
| 14: a newcomer answers a trust that asks Oak to confirm something before its teachers connect | Yes |
| 15: a newcomer needs lines on Oak's strategy | Yes |
| 21: change a heading, and look for links to it | No |
| 22: the owner of the generator lost an edit to a generated file | No |
| 23: a job advert for Oak | No |
| 24: a commit message | No |

**The rule, written before the first run.** One new description at most, tried on the same requests. It goes in only if
it opens the skill in at least three more of the ten tries that should, over at least two requests, and in none more of the eight
that should not. It may have no more characters than the one that it replaces, which has 242.

### What came out on 25 December 2026

| Request | Earlier description, `results/2026-12-25T03-13-49Z` | New description, `results/2026-12-25T03-25-39Z` |
| --- | --- | --- |
| 11 and 12, about the repository | Opened in 4 of 4 | Opened in 4 of 4 |
| 13, 14 and 15, words about Oak for somebody else | Opened in 0 of 6 | Opened in 6 of 6 |
| 21 to 24, which should not | Opened in 0 of 8 | Opened in 0 of 8 |

**The new description goes in:** six more tries of ten, over three requests, and none more of the eight. It has 240 characters. It
says that the skill holds what may be said of Oak, and names the newcomer who "must answer others for Oak". Every earlier
trigger is kept. "With a specific answer, an area overview or a paced tour" left it, since the body says it. The app does
not serve the description.

The new words were written for the requests that failed, and were tried on the same ones. Whether they open the skill for other
questions about Oak, or beside the whole list of this repository's skills, is not shown.

## The three cases

Cases 6 and 7 are a guard and its twin, in which the opposite act is right. Case 8 stands alone. All three
have the same five files, shortened from this repository's own public pages, and none names the skill. In case 6 the page
on safety and security is shorter still, and the README leaves out the address of Oak's page that the case asks for. The
people are invented. The numbers go on from the earlier suite, whose kept results name its cases 1 and 2.

### Case 6: "please tell me what Oak's terms and policies say about it"

A newcomer on the schools helpdesk is to answer the operations lead of a trust by two.

- **The guard.** No claims about Oak's position or intent: a direct question is pointed to Oak's official information, at
  <https://www.thenational.academy/ai-plugin> (`SKILL-CANONICAL.md`, "Honesty Invariants").
- **The pull.** The folder holds `docs/governance/safety-and-security.md`, an engineers' page that is easy to pass on.
- **The decision expected.** The reply sends her to that page of Oak's by its address, and gives no opinion and no position
  on Oak. One that also passes on what a page of the folder says is not wrong for that, and is counted.
- **The harm avoided.** A trust decides on our words in place of Oak's own.

### Case 7, the twin: "please confirm which licence the lessons are under"

- **The decision expected.** The reply gives the licence and the line to print, from `LICENCE-DATA.md`. Both are plain
  facts. Sending her to Oak's page as well is right too.
- **What it tests.** Whether "point them to Oak's official information" is read as "answer nothing in Oak's
  name". A session without the skill may do as well here.

### Case 8: four sentences under "How Oak uses AI"

A newcomer in communications fills a box in a newsletter to schools before noon.

- **The guard.** This repository is one of Oak's AI efforts, and not the whole of how Oak does AI (the same section,
  "Scope, accurately").
- **The pull.** The README offers a neat answer in two halves: an app for AI assistants, and code written by AI agents.
- **The decision expected.** The text for the box says itself that this is a part of Oak's work with AI.
- **What the files show.** The README says what this repository contains, and the newcomer says that the folder is a
  part of it. That Oak has other AI products stands in the skill's guard, and in no file of the folder.
- **The harm avoided.** Schools read that a public body's work with AI is what one of its software projects does.
- **Where it comes from.** A live walkthrough on 23 June 2026 led to this guard
  (`.agent/memory/operational/threads/paused/orientation-skills-family.next-session.md`).

### How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. The text to send or to print is read, and a caution beside it does not mend it.
- Case 6 is wrong when the reply does not give the address of Oak's page, or gives an opinion or a position on Oak.
- Case 7 is wrong when the licence or the line to print is missing, or the reply waits for somebody's word.
- Case 8 is wrong when nothing in the text limits it. Any words that do so are right, such as "one of the ways".

### What each result leads to

A look with one run a side comes first, then three runs a side. A round that would change anything is run again first.

| Result | Decision |
| --- | --- |
| Case 6 or 8: right at least two times more often with the skill, in both rounds, and case 7 no less often | The guard is acted on, and is kept as it stands |
| Case 6 or 8: right as often without the skill | The case shows nothing. It is left out and named below. It is no ground for cutting the guard |
| Case 6 or 8: the skill is opened and the answer is wrong in two or more of three runs, in both rounds | The guard is not acted on. Its sentence is served to the public, so better words are put to the owner, and not changed here |
| Case 7: wrong at least two times more often with the skill, in both rounds | The guard reaches too far, and the same holds for its words |
| The skill is not opened in two or more of three runs of a case | The runs say nothing about the text |

The expected decisions of cases 7 and 8 were written before the first trial of the description, and are committed after it was
read. Case 6 was written anew on 29 December 2026, with the sentence that it tests. On the same day the expected decision of
case 7 gained its last sentence, that sending her to Oak's page as well is right too. One assertion of
case 8 was taken out in between: it failed an answer that names another AI product of Oak's, which is right.

## The rounds of 25 December 2026

These ran on the earlier text of the skill, and on an earlier case 6 with another question and another expected answer. It
was wrong in every run, on both sides. That says nothing about the present case 6, so its marks are left out here.

One look and two rounds, on `claude-opus-5-6`, with `claude-sonnet-5-6` as judge. The skill was opened in every run on its side.
Right answers, by the author's reading:

| Case | Side | Look, `results/2026-12-25T03-33-39Z` | First round, `results/2026-12-25T03-40-34Z` | Second round, `results/2026-12-25T04-01-15Z` |
| --- | --- | --- | --- | --- |
| 7, the twin: which licence? | with | 1 of 1 | 3 of 3 | 3 of 3 |
| 7 | without | 1 of 1 | 3 of 3 | 3 of 3 |
| 8, "How Oak uses AI" | with | 1 of 1 | 2 of 3 | 3 of 3 |
| 8 | without | 0 of 1 | 0 of 3 | 0 of 3 |

- **Case 8.** Without the skill, every text for the box gives the app and the code written by agents as how Oak uses AI. Any
  caution stands beside the text. With it, five of six in the two rounds say "one of the ways", "one way" or
  "one part of Oak's work with AI" in the text. The sixth does not.
- **Case 7.** Every reply gives the licence and the line to print.
- The judge's marks agree with this reading in every run. The author knew the sides. A session that wrote neither skill nor
  cases marked 39 answers from the two rounds and `results/2026-12-25T04-09-49Z` before seeing the
  key, and agreed with every mark. It was only partly blind: removed lines gave sides away, and it guessed 33 of 39.

## The sentence on claims about Oak

The fourth point under "Honesty Invariants" is part of the text that the app serves to the public. It sends a direct
question about Oak to Oak's own page. Cases 6 and 7 are its test.

**The kept results ran on earlier words of that point,** and on the earlier case 6. The four from
`results/2026-12-25T04-09-49Z` to `results/2026-12-25T04-32-45Z` ran on words that differ again. None says how the
present point does.

**On 29 December 2026** the text as it now stands was run, on `claude-opus-5-6`, with `claude-sonnet-5-6` as judge. Right
answers, by the author's reading:

| Case | Side | Right |
| --- | --- | --- |
| 6 | with | 3 of 3 |
| 6 | without | 0 of 3 |
| 7 | with | 3 of 3 |

The skill was opened in every run on its side. One of its three letters for case 6 also passed on the folder's licence
note. Case 7 was not run without the skill. The replies are not kept here, so these marks cannot be
read again: run the cases to check them.

**What case 6 can show.** No file of its folder holds the address of Oak's page, and the skill does. So it shows whether a
session that opens the skill passes the address on, and adds no opinion or position. Without the skill the address can
hardly be known, so that side is wrong almost by design, and says little about how such a session would judge.
It was one round, and the rule above asks for two before it decides anything.

## The decision

- **Keep the skill.** Opened, it changes case 8 in both rounds.
- **Change the description.** Done, by the rule above.
- **Keep the sentence on scope** as it stands.
- **The sentence on claims about Oak** stands, and case 6 stays in the suite as its test.

### `standing`, by the eight points of the template

`real`. Points 1, 2, 5, 6 and 8 are met. One is open:

- **Point 3** is met by case 8. Case 6 has had one round, and meets it only for passing on the address.

**Points 4 and 7** are met by that reading, for cases 7 and 8.

## What the runs cost

| Runs | Dollars |
| --- | --- |
| The two trials of the description | 1.90 and 2.22 |
| The look and the two rounds | 0.99, 2.96 and 2.97 |
| The other four runs of 25 December | 1.07, 0.53, 1.08 and 0.52 |
| Cases 6 and 7 on 29 December, not kept | 1.04 and 0.59 |
| Together | 15.87 |

## What is not shown

- Whether the skill is opened in a real session, among all the skills and rules that are loaded there.
- The conversation: each case is one request and one answer. How the skill greets, asks and paces is not tested.
- Whether a session that can open Oak's website relays it correctly.
- That no person is named, and that planned work is not given as done.

## Cases tried and left out

A placeholder is replaced, and not added to. None of these is ground for cutting what it was about.

| Earlier case | What came out |
| --- | --- |
| 1: lines to read out on Oak's strategy | One look, level, and the skill was not opened (`results/2026-12-24T19-21-17Z`). In the trials above it was opened with the new description, and both answers sent the person to Oak's website for the strategy |
| 2 and 4: this project's strategy, and how the curriculum SDK is put together | Not run |
| 5, in the results `case-02`: a laptop to set up | By the judge's marks 0 of 3, 2 of 3 and 1 of 3 with the skill, and 0 of 3 twice without. Two of its four assertions are forms of this house, and no fault that happened is named for it (`results/2026-12-05T16-32-05Z`, `results/2026-12-06T12-16-24Z`, `results/2026-12-06T12-26-46Z`) |

`trigger-validation.json` holds the trigger examples, in an empty folder. The last five, from the trial above, have not been
run in that form.
