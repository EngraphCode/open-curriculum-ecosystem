# PR Lifecycle: the watch

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when you wait on checks or reviewers, and when a check is red, missing or stuck.

## Phase 5 — Wait without burning budget: the SUPERVISED terminal-condition watch

- **Read everything first** ([phase 3](phase-3-harvest.md)), then watch. A watch that reports what is new never shows what was there before it.
- **Every reading takes the whole state in one call:** open or merged, `mergeStateStatus`, the head, the checks, open threads, reviews. Never answer a question from one field, however narrow the signal. Read a connection to its last page. If the whole and a part disagree, find out why. `pnpm agent-tools pr state <n>` gives one verdict and never merges; it does not read a local review, so a pull request that rests on one alone reads `SILENT-WAIT-NO-REVIEWER` there.
- **Watch with the platform's Monitor tool,** never a script of your own left running outside it. The owner: "please always, ALWAYS use a proper monitor for watching PRs, not an arbitrary shell script". In it, a loop that:
  - makes that one reading every 60 seconds, and never more often;
  - prints a line only when the reading changes, and names each state that means stuck: BEHIND, in conflict, thrown out of a merge queue;
  - prints a heartbeat every tenth time, and a line if it ends for any other reason;
  - ends only at MERGED or CLOSED. A watch that ends on green misses the review still running.
- Do not use `pnpm agent-tools:pr-watch <n> --watch` for this: its silence cannot be told from its failure.
- **An event only wakes you.** Then read the whole state again. Between events, do other work; but a round that waits for your answer comes before the next unit.
- Before the fourth repeat of the same re-run or re-trigger, name what it is for, and ask whether it brought the merge nearer.

## A check that is missing, stuck or red

- **A pull request in conflict runs no `pull_request` workflows,** and the green you see can be an older head's. Read the runs of the exact head (`gh run list --branch <head> --commit <sha>`). Cure the conflict before you ask for a review.
- **A required check that never appears:** first find out whether it posts anywhere, `main`'s own commits included.
  - If it posts nowhere any more, no push will help: take it to the owner. Never go round it.
  - If its workflow came to `main` after the pull request was opened, or the base branch was changed, or Sonar's trigger was lost, push an empty commit (`git commit-tree` on the same tree makes one without touching a checkout). Sonar analyses documents too, so its absence never means "not applicable"; its public API (`api/qualitygates/project_status`) says whether there is a verdict.
- **Red for an outside cause** (a mirror, a network): run it again once the cause has passed, and never answer it with a change to the code. The bot re-runs the job where it has the grant (`.agent/reference/merge-bot.md`); where it has not, push an empty commit.
- **A cancelled run is no verdict.** Look at which head it ran on. Push nothing while the run that decides the merge is going.
- **CI tests your branch merged with `main` as it is now.** If `main` changed the source of a tracked copy, one push brings `main` in and renews the copy.
