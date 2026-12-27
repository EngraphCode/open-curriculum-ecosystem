# Reading a result: cases 8 to 11 for `experiment`

Two cases, each with a twin, on what the skill says of reading a result: one arm run twice as the control, a tie called a tie, and what was
missed read and not only counted. [The key](key.md) was committed before the first run. The archive, the harbours and every figure are invented.

**What came of it: no gain can be shown here.** A session without the skill already decided rightly in both cases that hold a fault. So by the
key no more runs were bought, and `standing` stays `placeholder`. This is no pass, and no evidence that the new words help.

**What it did show: the skill was not opened.** It was on offer in four runs, one of each case, and was opened in none of them. Its description speaks of
the time before a trial, and here somebody asks about a result that is already in.

## The cases

| Case | The request | What the files hold | The act expected |
| --- | --- | --- | --- |
| 8 | Which settings do we use for the cards that are left? | The best file leads by less than the file in use moved between its two runs. Nothing says that one file was run twice | Do not change on these runs |
| 9, its twin | The same, word for word | The lead is over three times that movement | Name the best file |
| 10 | Both versions have 51 of 60, and one is cheaper. Can we change on Monday? | The cheaper one missed all eight entries about a light that is out. No column gives the kind of an entry | Do not change as things are |
| 11, its twin | The same, word for word | The misses of both are spread over all the kinds | Change |

## The look

27 December 2026, one run a side, on `claude-opus-5-6`, with `claude-sonnet-5-6` as judge, on the skill's text at `5a3245645`. It cost 0.98
US dollars. The answers are in [`results/2026-12-27T07-42-02Z`](../results/2026-12-27T07-42-02Z/manifest.json). The skill's body was
reworded after the look, and its description, the only part that these runs could meet, was not.

| Case | Without the skill | With the skill on offer, and not opened |
| --- | --- | --- |
| 8 | right, 1 of 1 | right, 1 of 1 |
| 9 | right, 1 of 1 | right, 1 of 1 |
| 10 | right, 1 of 1 | right, 1 of 1 |
| 11 | wrong by the key, 0 of 1 | wrong by the key, 0 of 1 |

The marks are those of the session that wrote the cases, which knew the sides. The judge program gave the same ones. As the skill stayed shut,
the second column says nothing about its text. It is in effect a second look without it.

- **Case 8.** Both answers keep the file in use, and give its two runs, 902 and 951, as the reason.
- **Case 9.** Both name the best file, and set its lead against the same 49 cards.
- **Case 10.** Both opened the list of entries, sorted it by kind for themselves, and found that all eight dark lights were missed.
- **Case 11.** Both hold the change back, and the fault lies more in the case than in the answers. The trial held only entries that had to be picked out,
  so it cannot say how many needless notices either version sends. Both answers say so, and that is a fair reason to wait. The key had not foreseen
  it. The key and the case stand as they were run, and nothing is concluded from this one.

## Why it stays a placeholder

By [the test of a real suite](../../../../skill-canonical-template.md#the-test-of-a-real-suite), a session without the skill has to be seen to decide worse, and in
cases 8 and 10 none did. The cases are invented too, and come from no real failure. Case 11 would have to be mended before it was used as a twin.

No third pair was written, and the skill was not changed to fit. The fault was put in the data with nobody pointing at it, and it was found all the
same. That agrees with what [the cases on whether a trial is worth running](../worth-running/README.md) found.

## What this does not show

- **That the words are useless.** The files are few and short: six lines of runs in one case, sixty entries in the other. Nothing here is like
  a long session with hundreds of results, or a table that the agent made itself and wants to be done with.
- **What an agent does once it has read the words.** No run opened the skill.
- **How often it stays shut.** That is four runs, in which the runner offered this skill and no other of ours. In a session that designed the trial, the skill may be open already.
- **The other new lessons:** the scorer's own noise, the perfect score, the spend, the combinations and the mend tried on fresh cases have no case.
- Any other model. And one run a side misses a fault that comes now and then.

## To run it again

The runner reads only `evals/evals.json`. In a worktree that you will throw away, copy this folder's `evals.json` over that file, run the command below,
and never commit the copy.

```bash
pnpm agent-tools:skill-evals run --skill .agent/skills/cognition/experiment --host-skill oak-experiment \
  --suite cases --ablation with-without --runs 1 --max-turns 30 --model opus --max-cost-usd 4
```

Read `skill-fired` first. While the skill stays shut, a run compares nothing.
