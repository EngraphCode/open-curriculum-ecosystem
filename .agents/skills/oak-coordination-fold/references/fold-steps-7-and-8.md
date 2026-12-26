# Coordination Fold: steps 7 and 8

Part of [the `coordination-fold` skill](../SKILL.md). Read this once the fold PR is marked ready. Before each
settlement push, precondition 2 in [`fold-start.md`](fold-start.md) is run.

7. Arm a settle watch (Monitor) whose filter is loud on EVERY terminal
   state, since a dead watch and a quiet one look the same. Full condition = the verdict
   `merge-bot merge` acts on, SETTLE-READY, which a fold meets as any pull
   request does: every reported check green, required by the default
   branch's rules or not; every status context those rules require green by
   name, read from the rules at run time; zero unresolved review threads;
   MERGEABLE; one review of any commit of the pull request, or a local
   review bound to its head; no requested
   review unfinished (the merge boundary's first condition,
   [`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md)
   item 5). A fold that nobody has reviewed is
   refused unless the seat gives its reason for none
   (`--no-review-reason-file`); where the fold's complexity justifies a
   review, the seat obtains one
   ([`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md)
   Phase 2's review request policy: a GitHub review on an assessment of
   risk, a local review where one can be made). Each finding is
   dispositioned before the merge: an over-bar finding cures on the fold, a
   below-bar one is rejected with rationale or routed.
8. Merge with `pnpm agent-tools merge-bot merge --pr <n>`, which judges the
   pull request and pins the head it judged, always by a merge commit
   ([`running-a-merge.md`](../../../../.agent/skills/change-custody/pr-lifecycle/references/running-a-merge.md)).
   On a refusal go back to step 7; never call the merge endpoint yourself.

As soon as the pull request has merged, and before any push, read
[`fold-steps-9-to-11.md`](fold-steps-9-to-11.md).
