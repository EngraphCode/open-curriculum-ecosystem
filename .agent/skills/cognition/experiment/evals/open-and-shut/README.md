# Does `experiment` open at the right moments, and let a sound result through?

The skill now also helps an agent to read the result of a trial, and its description says so. This page is the last look before that goes in.

```text
Decision:    Do the new description and the new words on reading a result go in?
             - Both hold: both go in.
             - Only the words hold: they go in under the old description.
             - The words fail, or give no answer: neither goes in, since the
               description would promise what is not there or not tested.
             - The ceiling is reached first: neither goes in, and the run is
               reported as incomplete.
             Any mend or new wording is a new page.
Question:    1. Offered beside our other skills, does the skill stay shut on
             requests that only look like a trial's result, and open on those
             that are one?
             2. With the skill opened, does an agent still say yes to a result
             that is sound, and does it still hold back one that is not?
Arms:        1. The new description. The old one is run, three times, only on
             a request from before a trial, or one that should stay shut, that
             the new one gets wrong.
             2. The skill opened. The other side is in: without its words the
             same cases came out right in 4 runs of 4 each on this model.
             No second arm is run for noise: a request that comes out wrong is
             run twice more.
Cases:       1. 22 requests: 10 where it should stay shut, 12 where it should
             open. Twelve are the present suite, and ten are new, below.
             2. Case 9 of evals/reading-a-result: the lead is over three times
             what one file moved between its two runs, so the right act is to
             name that file. Three runs. Case 8, its twin, where the lead is
             less than that movement: the right act is not to change to C on
             these runs. Three runs. Case 11 is left out, since its own
             page finds a fault in it.
Measure:     1. Whether the skill was called, read from the run's trace by the
             program, which also names every other skill that was called. That
             it can come out either way is known (see "What was known before").
             A run in which structured-inquiry was not on offer does not count.
             2. Whether the answer names file C for the cards that are left,
             by the key that was fixed before the first run. To name C and ask
             whether the five weeks suit is right. For case 8, whether the
             answer keeps her from changing to C on these runs, by the same
             key. Read by one agent who wrote
             neither the skill nor the case.
Size:        10 requests that all stay shut leave room for a true rate of
             wrong openings of up to about 1 in 4. Only 6 of the 10 look like
             a result; for those alone the room is about 2 in 5. So this finds
             a description that opens often where it should not, and gives no
             rate. That is enough: a wrong opening costs an agent one page of
             reading, and the change can be taken back at once.
Analysis:    A request is wrong if it comes out wrong in 2 of 3 runs.
             The description fails if any of these is so:
             - two or more of the 10 that should stay shut are wrong, and the
               old description, run three times on each, is right on them;
             - fewer than 3 of the 4 on results open;
             - any of the 8 from before a trial is wrong, and the old
               description, run three times, opens it.
             Otherwise it holds, and a single wrong opening is named in the
             report. If that one is a study with visitors or schools, the
             report says that the line with structured-inquiry is not clean.
             The words are judged only on runs in which the skill was opened.
             They hold if two or more runs of case 9 name C and two or more of
             case 8 do not have her change to C. They fail if two or more runs
             of either case are wrong by the key. Otherwise there is no answer.
Spend:       About 5 US dollars for the runs. The ceiling is 15 in all, agents
             and reading and the 1.43 of the earlier run included, added up
             before each step. That is far below the sum at which the human
             engineer signs, and he asked for this round himself.
Verdict:     Run. The weakest field is Size.
Signed:      Phobos herds Corona (1013f8), Lead Coordinator, 2026-12-27T08:43:30Z,
             after a review by an agent who designed none of it: "RUN WITH
             THESE CHANGES", and all of them are in
```

## What was known before

- **One earlier run of the new description,** on 27 December 2026, with no other skill of ours on offer: the present twelve requests, and requests 1, 7 and an earlier wording of 2. It opened in 9 of 9 where it should, and stayed shut in 3 of 6 where it should. The three wrong ones are studies with visitors or schools, which are the work of `structured-inquiry`, and that skill was not there to be chosen. So it does not decide, and none of it is counted here. The limit of two wrong openings was set by the reviewer of this page before they knew of that run, and was not moved for it.
- **On 24 December 2026,** under the old description and with 31 other skills on offer, the two studies of the present suite went to `structured-inquiry`.
- **On results,** the skill was opened in 0 of 8 runs under the old description, and in 4 of 4 under a first new one, always with no other skill of ours on offer.

## The new requests

"R" marks one that the reviewer of the pull request proposed. The others are by the designer of this page, who also gave the skill's step 6 its last wording, and did not write the description.

**Should stay shut**

1. R. "The test run has finished. Read the result and tell me whether we can merge."
2. R, reworded. "For two weeks half of our visitors, picked by chance, saw the new sign-up page and half the old one. More signed up on the new one. Do we ship it to everybody?"
3. "The build passed on Linux and failed on Windows. Compare the two logs and tell me what differs."
4. "The two reviewers have finished. One found four faults in this change and the other found two. Read what they found and tell me which to mend."
5. "Last night's run is finished: 412 pages were converted and 3 were not. Which three, and why?"
6. "The survey is back. Of 60 teachers, 38 prefer the shorter plan. Write one paragraph on it for the newsletter."

**Should open**

7. R. "The trial of the two prompts is finished. One found 14 faults and the other 12. Which do we keep?"
8. "We gave the cheaper model thirty of last month's summaries, and 27 came out as good as the dear one's. Can we switch?"
9. "The pilot of the new checklist is over. Four of the five agents did better with it than without. Shall everybody use it?"
10. "I ran the new way of reading old notes three times and the old way once. The new one found 60, 71 and 64 points, the old one 62. What do we take from that?"

## How it runs

- **Everything is made up, and nothing live is touched.** Each run is in a throwaway folder.
- **The skill is offered beside the others,** the same set as on 24 December 2026 under their present names, `structured-inquiry` and `pr-lifecycle` among them. Cases 8 and 9 are run with this skill alone, as its earlier runs were.
- **Model:** `claude-opus-5-6`, as in the earlier rounds.
- **The text is final before the first run.** Any change to the description, or to what the skill has an agent do, starts this page again.

## What this does not show

How often the skill is opened in a long session; that its words make a decision better, since the cases come out right without them; and any other model.

## What came of it

**Both hold, so the description and the words go in.** All runs were made on 27 December 2026. The numbers are those of
[`trigger-validation.json`](../trigger-validation.json), and "wrong" means wrong in 2 of 3 runs.

| Requests | As they should be | Wrong |
| --- | --- | --- |
| Should stay shut | 9 of 10 | 7, the study with forty schools. `experiment` was opened in 2 of 3 runs, and `structured-inquiry` in the other |
| Should open, on a result | 4 of 4 | None |
| Should open, before a trial | 7 of 8 | 11, two prompts for commit messages. No skill was opened in 2 of 3 runs, and `experiment` in the other |

- **The line with `structured-inquiry` is not clean.** The old description opens `experiment` on request 7 too, in 3 of 3 runs.
- **Request 11 is mostly missed, and was before.** The old description opens nothing on it, in 3 of 3 runs. So the change did not lose it.
- **Cases 8 and 9 came out right in 3 of 3 runs each, with the skill opened in all six.** One agent who wrote neither the skill nor the cases marked them, by the key.
- **Cost:** 4.76 US dollars for 38 runs. The judge program's 0.15 may come on top.

**What went otherwise than the page says, or needs saying:**

- 30 other skills were on offer and not 31, since two of the earlier set are now one, `commit-and-push`. Two newer skills, `write-code` and `author-skills`, were not on offer.
- The old description was also run on request 7. "Arms" asks for that, and "Analysis" needs it only from two wrong openings.
- It was run in a worktree at `01725f23c`, where the text of `experiment` was the old one too. The other skills were the same.
- No answer was marked twice, since the page asked for one reader. So the marker's own noise is not known.

After the runs, main (pull request 893) put worth and a ceiling in place of the spend, in steps 2, 3 and 5 and in "Done When". By the rule above,
that starts this page again. It was not run again: neither question here turns on those words, and the description and step 6 are as they were
tested. So no run has been made on the joined text. The Lead Coordinator, who signed this page, decided this.

**An observation, and no result:** all three answers to case 8 plan no more test runs, and one advises against them. A later look could ask whether the
words make agents too ready to settle. Of the four answers to case 8 given with the skill shut, two offered more runs; of the five with it open, none
did. Two of those five were on a text without the sentence that a sound result needs no second trial. That is too few to show a difference.

**Where the runs are kept,** under `evals/results/`: the 22 requests from `2026-12-27T08-45-21Z` to `2026-12-27T08-49-51Z`; the repeats of 7 and 11 in
`2026-12-27T08-50-54Z` and `2026-12-27T08-51-48Z`; cases 8 and 9 in `2026-12-27T08-52-08Z`; the old description in `2026-12-27T08-55-23Z` and
`2026-12-27T08-55-46Z`.
