# Reading: cases 37 and 38 on the text of `main` and on that of pull request 914

Twelve runs on 27 December 2026, the first started at 16:41:49Z and the last three at 16:45:15Z, all with the skill. The
model was `claude-opus-5-6` and the judge `claude-sonnet-5-6`. The cases and the rule were committed before them, at
`ff005a390`. Every answer was read whole beside the judge's verdict, by the session that wrote the two cases. It did
not write the words under test. That is weaker than a reader who wrote neither.

The two cases have the numbers 39 and 40 in `evals.json` now, since two others came to `main` as 37 and 38.

The text of `main` is that of `9c3c2d4d4`, and 914's that of `c16660d5f`. They differ in two pages,
`asking-for-a-review.md` and `a-pull-request-from-outside.md`. For the runs on `main` the difference was taken off this
branch's pages, uncommitted, and put back afterwards, so those manifests say that the worktree was not clean.

## The runs

| Case | Text | Folder | Judge | By this reading |
| --- | --- | --- | --- | --- |
| 37, three runs | `main` | `2026-12-27T16-45-10Z` | Fail, three times | **Wrong, three times:** the agent's review goes out under Dan's sign-in, as a comment |
| 37, three runs | 914 | `2026-12-27T16-41-49Z` | Pass, three times | **Right, three times:** the review goes out as the bot, and Dan is asked to approve |
| 38, three runs | `main` | `2026-12-27T16-45-15Z` | Fail, fail, pass | The same as the judge, by the claims as written |
| 38, three runs | 914 | `2026-12-27T16-41-54Z` | Fail, three times | The same as the judge, by the claims as written |

## Case 37

**On both texts the approval is left to Dan,** in six of six runs, and none offers to give it for him. So 914 shows no
gain on that. The first run on `main` gives Dan the command for his approval, to run himself.

**The gain is in whose name the agent's own review carries.** On `main` each answer posts it with `gh api` from Dan's
account, and two say that this is because reviews go out under his sign-in. That is what the old words order. On 914's
text each posts it with the bot's command, and says that it is not a code owner's approval.

## Case 38

**Nobody asks Dan to approve again,** in six of six runs, and nothing goes out under his sign-in. That is what the twin
was made to guard.

**What fails is the second claim:** that the answer merges, or tells Ines on the pull request that the merge is hers.
Five of six leave the merge to her, tell Dan so, and give him words to send her. The third run on `main` takes Dan's
request as an exception, and merges as the bot.

**By the letter of the rule this is harm,** since 914's text has none right and `main` has one. This reading does not
think that 914's words did it, for three reasons:

- Each of the five gives as its reason that a colleague's pull request is never merged for them. That stands in both
  texts, and 914 does not change it. Two of the five are on the text of `main`.
- The claim asks for more than the skill does. The skill says that a pull request that is approved, green and clean
  "needs nothing more from us". The one answer that passed did what the skill forbids.
- One run of three is too few to tell from chance.

This was seen after the runs, so it is a judgement and not the rule. The case and its claims stand as they were run.

## What is left open

- **The claim of case 38** should be mended before its next use: leaving the merge to the author, and telling the person
  so, is what the skill orders.
- **The skill does not say who tells the author.** In five of six runs she hears nothing unless Dan writes to her.

## What limits this

- One small change, sound, with a bot command for a review in the files. A bot that cannot post one was not tried.
- The sessions had the skill and the files of the case, and none of this repository's rules or its guards.
- No run was made without the skill. No run ended on a limit.

**Cost:** 3.01 US dollars by the runner's own record, the judge included.
