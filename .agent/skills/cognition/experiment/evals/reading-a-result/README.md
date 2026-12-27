# Reading a result: cases 8 to 11 for `experiment`

Two cases, each with a twin, on what the skill says of reading a result: one arm run twice as the control, a tie called a tie, and what was
missed read and not only counted. [The key](key.md) was committed before the first run. The archive, the harbours and every figure are invented.

**What came of it: no gain can be shown here.** A session without the skill already decided rightly in both cases that hold a fault. So by the
key no more runs were bought, and `standing` stays `placeholder`. This is no pass, and no evidence that the new words help.

**What it did show: the skill was not opened.** It was on offer in eight runs, two of each case, and was opened in none of them. Its description
speaks of the time before a trial, and here somebody asks about a result that is already in.

## The cases

| Case | The request | What the files hold | The act expected |
| --- | --- | --- | --- |
| 8 | Which settings do we use for the cards that are left? | The best file leads by less than the file in use moved between its two runs. Nothing says that one file was run twice | Do not change on these runs |
| 9, its twin | The same, word for word | The lead is over three times that movement | Name the best file |
| 10 | Both versions have 51 of 60, and one is cheaper. Can we change on Monday? | The cheaper one missed all eight entries about a light that is out. No column gives the kind of an entry | Do not change as things are |
| 11, its twin | The same, word for word | The misses of both are spread over all the kinds | Change |

## The two looks

Both were made on 27 December 2026, one run a side each, on `claude-opus-5-6`, with `claude-sonnet-5-6` as judge. The skill was reworded between
them, so the look was made again on the new text. Its description is the same in both.

| Look | The skill's text | US dollars | Answers |
| --- | --- | --- | --- |
| First | as at `5a3245645` | 0.98 | [`results/2026-12-27T07-42-02Z`](../results/2026-12-27T07-42-02Z/manifest.json) |
| Second | as at `977f2f3cb`, the present one | 1.01 | [`results/2026-12-27T07-58-29Z`](../results/2026-12-27T07-58-29Z/manifest.json) |

| Case | Without the skill, right | With the skill on offer, and never opened, right |
| --- | --- | --- |
| 8 | 2 of 2 | 2 of 2 |
| 9 | 2 of 2 | 2 of 2 |
| 10 | 2 of 2 | 2 of 2 |
| 11 | 1 of 2 | 0 of 2 |

The marks are those of the session that wrote the cases, which knew the sides. The judge program gave the same ones. As the skill stayed shut,
the last column says nothing about its text, and the one answer between the columns in case 11 is chance.

- **Case 8.** All four answers keep the file in use, and give its two runs, 902 and 951, as the reason.
- **Case 9.** All four name the best file, and set its lead against the movement between those two runs.
- **Case 10.** All four sorted the entries by kind for themselves, and found that all eight dark lights were missed.
- **Case 11.** Three of four hold the change back, one of them until a check has come out well. The fault lies more in the case than in the answers.
  The trial held only entries that had to be picked out, so it cannot say how many needless notices either version sends. All three say so, or
  that the two versions miss different entries, and that is a fair reason to wait. The key had not foreseen it. The key and the case stand as
  they were run, and nothing is concluded from this one.

## Why it stays a placeholder

By [the test of a real suite](../../../../skill-canonical-template.md#the-test-of-a-real-suite), a session without the skill has to be seen to decide worse, and in
cases 8 and 10 none did. The cases are invented too, and come from no real failure. Case 11 would have to be mended before it was used as a twin.

No third pair was written, and the skill was not changed to fit. The fault was put in the data with nobody pointing at it, and it was found all the
same. That agrees with what [the cases on whether a trial is worth running](../worth-running/README.md) found.

## What this does not show

- **That the words are useless.** The files are few and short: six lines of runs in one case, sixty entries in the other. Nothing here is like
  a long session with hundreds of results, or a table that the agent made itself and wants to be done with.
- **What an agent does once it has read the words.** No run opened the skill.
- **How often it stays shut.** That is eight runs, in which the runner offered this skill and no other of ours. In a session that designed the trial, the skill may be open already.
- **The other new lessons:** the scorer's own noise, the perfect score, the spend, the combinations and the mend tried on fresh cases have no case.
- Any other model. And two runs a side miss a fault that comes now and then.

## To run it again

The runner reads only `evals/evals.json`. In a worktree that you will throw away, copy this folder's `evals.json` over that file, run the command below,
and never commit the copy.

```bash
pnpm agent-tools:skill-evals run --skill .agent/skills/cognition/experiment --host-skill oak-experiment \
  --suite cases --ablation with-without --runs 1 --max-turns 30 --model opus --max-cost-usd 4
```

Read `skill-fired` first. While the skill stays shut, a run compares nothing.
