# PR Lifecycle: the watch

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when you wait on checks or reviewers. When a check is red, missing or stuck, read [a check that is not green](a-check-that-is-not-green.md).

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
