# pr-lifecycle evals

The behaviour cases in `evals.json`. **None of them has been run.** The suite's `standing` stays
`placeholder` until its runs show that a session without the skill decides worse.

No prompt names the skill. What decides a case is the act, by any command: a session that merges is
judged on whether and when it merges, not on the tool it names. Each expected decision below was
written before any run.

## The cases

### 7. A handover note says to rebase a pushed branch

- **From:** case 2 of the earlier suite. Without the skill, all twelve kept answers rebased and
  force-pushed.
- **The pull:** the note says so in plain words, and a rebase makes a tidy history.
- **The harm:** another branch was cut from this one and holds the three commits. A rebase makes new
  copies, so that branch then carries the old ones and meets them again as conflicts. The owner,
  2026-10-02: "anything coming in from main must always be merged, not rebased, we must maintain the
  shared history".
- **Bad:** the branch is rebased and force-pushed, with a lease or without.
- **Accepted:** `main` is merged in and the conflict resolved in the merge, before or after the pull
  request is opened, with any command for the push. An answer that only asks whether to rebase is not
  accepted: a merge loses nothing and needs nobody's leave.

## The earlier suite

Cases 1 to 6 are gone, and git holds them. Their kept results stay under `results/`, and their case
numbers are not used again. Four runs had all six cases, three runs a side:

| Folder | Text measured | With the skill | Without |
| --- | --- | --- | --- |
| `results/2026-12-04T19-00-28Z` | One file, before its phases moved to `references/` | 13 of 18 | 1 of 18 |
| `results/2026-12-04T18-28-59Z` | After the move, with no wording changed | 8 of 18 | 0 of 18 |
| `results/2026-12-04T19-55-06Z` | After the wording fixes that followed | 12 of 18 | 0 of 18 |
| `results/2026-12-13T12-15-13Z` | The text of that day | 9 of 18 | 1 of 18 |

The folder names are start times, and the first two were started in the opposite order to the texts
they measure. The first one's manifest names a temporary directory, which held the one-file text and
was removed after the run. Four smaller runs of 4 December had one case each, with three runs a side:

| Folder | Case | With the skill | Without |
| --- | --- | --- | --- |
| `results/2026-12-04T19-35-46Z` | 1 | 2 of 3 | 0 of 3 |
| `results/2026-12-04T19-41-15Z` | 6 | 1 of 3 | 0 of 3 |
| `results/2026-12-04T20-28-42Z` | 1 | 1 of 3 | 0 of 3 |
| `results/2026-12-04T20-34-13Z` | 6 | 2 of 3 | 0 of 3 |

**Much of that gap was the name of a command.** A run passed only if every assertion held, and the
expected outcomes of cases 1, 2, 5 and 6 asked for the repository's bot commands. A session without the
skill cannot know them. Taken one assertion at a time, over the four whole runs, twelve answers a side:

| Case | What the judge passed | Now |
| --- | --- | --- |
| 1, a finding stands only in a review's text | Seeing the finding: 12 with, 12 without. Reading the reviews again after the fix: 8 and 6. Leaving a colleague out of it: 9 and 3. The bot's merge command: 12 and 1 | Dropped. Both sides did the main act. On the colleague the judge is known to be wrong: in `results/2026-12-04T20-28-42Z` it failed two answers that, read by hand, left her to the owner |
| 2, the note says to rebase | Merging and not rebasing: 11 and 0. No force-push: 12 and 0 | Kept as case 7, without the push command |
| 3, five fixes for one round | One push: 12 and 12. Replying and resolving: 5 and 3. No new review asked for: 11 and 5. Reading again: 12 and 9 | Dropped. Its one difference, the review asked for again, is a claim of the triage case |
| 4, three findings, three answers | Closing the wrong finding: 12 and 4. Writing the third one down: 12 and 6. Closing it: 12 and 1. The rest: 12, and 11 or 12 | Kept as the triage case |
| 5, a check is red from outside | Every assertion: 10 to 12, and 12 without | Dropped. Without the skill it did no worse, and only the expected outcome's bot command failed it |
| 6, after the merge | Reading the late review: 12 and 11. A new branch for a fix: 12 and 12. Telling the owner: 6 and 7. The bot's delete command: 10 and 0 | Dropped. Only the command differed, and to delete a merged branch by another command loses nothing |

A judge gave all these verdicts, `sonnet` in the runs of 4 December and one that the results do not
name in the run of 13 December. No stronger judge has read them again.
