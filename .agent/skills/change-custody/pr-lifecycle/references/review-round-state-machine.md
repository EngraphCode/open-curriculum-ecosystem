# PR Lifecycle: the review-round state machine

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when a review round opens or settles, before you ask a reviewer again, and on any verdict but SETTLE-READY.

## The review-round state machine (single definition)

A **round** is a commit that somebody reviewed. It settles when every review of it that was asked for has ended and each finding has its outcome.

**The intake contract** ([PDR-140](../../../../practice-core/decision-records/PDR-140-review-response-pricing.md)). On prose and records, the description's §Scope declares the class, the next check, the bar and the push budget ([phase 2](phase-2-description.md)). There, an outcome without a push is the normal answer, and mends go together in one push. On code, the tests and recorded inputs are the bar. In a mixed change, each finding is judged by its own kind. **Disposition format:** [phase 4](phase-4-triage.md), "The answer".

1. **The reading.** `pr state <n>` makes it. By hand, take the whole state in one call and every page ([phase 5](phase-5-watch.md)). Never rebuild past rounds from `latestReviews`: its rows vanish when a reviewer posts again.

2. **The count, the budget and the step back** are on [a page of their own](the-count-and-the-budget.md): read it before a push that answers a review, and when a round settles with findings or opens past the budget. Keep one row for each settled round, from the first.

3. **What a reviewer still owes** is what `pr state` and `merge-bot merge` print, with the reason:

   | They print | You do |
   | --- | --- |
   | SATISFIED, UNOWED | Nothing. One review of any commit is enough; ask again only for a stated reason |
   | OWED, WAITING-REVIEW-REQUESTED, WAITING-REVIEW-RUN-LIVE | Wait for that review |
   | QUOTA-SKIPPED, SETTLED-NO-REVIEW | The review never came. Watching may stop, merging may not: ask for a fresh round |
   | SILENT-WAIT-NO-REVIEWER | Nobody reviewed the head. Post a local review of it, ask for a review where the risk calls for one, or give your reason for none |
   | CHANGES-REQUESTED | It holds until its author withdraws it: a person by approving, a local reviewer by a new review of the head. Never dismiss it for them; this holds for a maintainer's account too, though agents may write through it |
   | UNCLASSIFIED-EVIDENCE | It could not read something, or refuses a reviewer's comment, and says which. Mend what it could not read, and read again. For a refused comment: wait where that reviewer's run is still going, else ask them for a fresh round. Never edit the comment |

   - A push that changes content unbinds a local review: the new head needs a new one, by the same reviewer if they asked for changes. A pure sync does not.
   - Where the merge command does not hold a sub-agent's review to the head (somebody on GitHub has reviewed too, or the merge goes another way), write on the pull request which commit it read and what was pushed since. Anything but mends of its findings, a pure sync or the cure of a red check needs a new review.
   - **An agent approves or asks for changes under the operator's sign-in only as [asking for a review](asking-for-a-review.md) says.** It never dismisses a review, or resolves a person's thread, under a credential it shares with a person. Sign every reply: an unsigned one reads as the owner's.

4. **Settled.** SETTLE-READY means that checks, threads and reviewers are done. It does not say that the findings in review bodies have their answers, or that the removed lines were read. Those two are yours.

5. **The merge boundary. No merge while a requested review is unfinished,** a person's, a bot's or a team's, and none while a review run is live. A request that GitHub makes because the code-owners file names somebody is none, and holds nothing. No merge while any finding has no outcome, on a thread or in a body, however late it came and whichever commit it names, or while one worth a cure is open. A thread that somebody resolved without an answer has no outcome, and a mend you cite must be on the branch. Then [phase 7](phase-7-merge-ready.md). A Coordinator grants a merge on this verdict and never on a place in a line, and the seat that merges checks it again.
