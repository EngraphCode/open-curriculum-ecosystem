# PR Lifecycle: the review-round state machine

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this when a review round opens or settles, before each push that answers a review, before you ask a reviewer again, and on any verdict but SETTLE-READY.

## The review-round state machine (single definition)

A **round** is a commit that somebody reviewed. It settles when every review of it that was asked for has ended and each finding has its outcome.

**The intake contract** ([PDR-140](../../../../.agent/practice-core/decision-records/PDR-140-review-response-pricing.md)). On prose and records, the description's §Scope declares the class, the next check, the bar and the push budget ([phase 2](phase-2-description.md)). There, an outcome without a push is the normal answer, and mends go together in one push. On code, the tests and recorded inputs are the bar. In a mixed change, each finding is judged by its own kind.

1. **The reading.** `pr state <n>` makes it. By hand, take the whole state in one call and every page ([phase 5](phase-5-watch.md)). Never rebuild past rounds from `latestReviews`: its rows vanish when a reviewer posts again.

2. **The count, the budget and the step back.** No command counts for you.
   - **Keep one row for each settled round,** from the first: the commit, the findings raised, and those worth a cure. Count threads and review bodies, the same finding once, and leave out your own signed replies. A finding belongs to the commit that its review names, whenever it arrives; a late one amends its row, reopens no settled round, and is worked now.
   - **Step back when the count worth a cure has not fallen twice in a row, or after four settled rounds,** and only while the last count is not zero. Zero is the end, and a good one, unless the findings that you did not mend would together change what gets built: then look for their cause all the same.
   - **Stepping back means: stop pushing mends one by one.** Read all the findings so far, the rejected ones too, for the one cause they share, and ask with [`proportionality`](../../../../.agent/skills/cognition/proportionality/SKILL-CANONICAL.md) whether the change is too big. Findings with nothing in common are noise and no trigger; write down what shows that.
   - **Mend the class in one push.** State once the rule that the findings were sampling; the cases become its tests or examples. Before that push, search by the change's own words, old and new, in the files beside it, the rules and skills they cite, the copies and the index rows. The count then starts afresh.
   - **A second step back ends class mends.** Split the pull request along the classes of finding, or take it to the owner with your verdict. Give what is left one home before the next round.
   - **The budget is the first `budget — N` in the description,** two pushes if none is declared. When a round opens past it, record that and look for the shared cause before you mend anything. A push that changes no reviewed content is outside the budget and carries no mend.
   - **`review-cost gate` runs in the pre-push hook. `warn` is answered once,** in the comment that answers the round, by one of three: stop and reject the rest, split, or raise the budget by your own decision. To push on is no answer.
   - **When it holds a push,** decide whether another round is worth it. If so, write one line for that push, `<pull request> — <date> — <reason>`, in `.agent/state/collaboration/review-rebudgets.md` **of the worktree that pushes**. The decision is yours, never the owner's. Never edit the number in the description instead.
   - **Past the budget, on prose:** mend only what would mislead a reader before the next check, or changes what gets built. A sentence that a rule makes wrong is not over that bar by that alone. **On records** the budget is raised once; after that, each finding over the bar still gets its mend, in a push that carries nothing else but ledger lines already owed. Ledger lines after the final head go together in at most one push; later ones go to your field notes or a records pull request already open. Never open a pull request to carry what is left; one that exists has a budget of one push.
   - **The last push of the budget is the final head: name it on the pull request.** The owner: "I don't want the number of rounds of PRs to go up". If you promise no more pushes, name the exception, such as broken code. A late finding about work not yet begun is for when it is begun, unless it changes what gets built or is wrong on something already served.
   - **For broken code** the owner's word holds whatever the budget: "If you know there is broken code, fix it". Broken code is a verified fault that ordinary use of the thing, or an attack on it, meets, whether or not a test or a recorded input exercises it. A correct case that only an invented input reaches is none. All that is known of it goes in one push, with its line in the note like any other, and what is found later is fixed the same way. A second step back does not end this. It never means a pull request, or a round, for each finding.
   - **Rounds should shrink.** Do not build hardening that nobody asked for in the middle of a review. If the text grows between rounds, freeze it. A reviewer who samples never reaches zero: where each mend makes the next surface, stop on worth against cost, and still fix any new kind of severe fault.
   - **A pull request that holds too much, already under review:** sort its findings. **CLASS F**, it would land something false: mend it here. **CLASS P**, true, but about work to be done later: give it its home, and do not grow the diff. A mend that adds a new file or part is new writing, with a budget of its own.

3. **What a reviewer still owes** is what `pr state` and `merge-bot merge` print, with the reason:

   | They print | You do |
   | --- | --- |
   | SATISFIED, UNOWED | Nothing. One review of any commit is enough; ask again only for a stated reason |
   | OWED, WAITING-REVIEW-REQUESTED, WAITING-REVIEW-RUN-LIVE | Wait for that review |
   | QUOTA-SKIPPED, SETTLED-NO-REVIEW | The review never came. Watching may stop, merging may not: ask for a fresh round |
   | SILENT-WAIT-NO-REVIEWER | Nobody reviewed the head. Post a local review of it, ask for a review where the risk calls for one, or give your reason for none |
   | CHANGES-REQUESTED | It holds until its author withdraws it: a person by approving, a local reviewer by a new review of the head. Never dismiss it for them |
   | UNCLASSIFIED-EVIDENCE | It could not read something, and names it. Mend that and read again; never edit the comment that it quotes |

   - A push that changes content unbinds a local review: the new head needs a new one, by the same reviewer if they asked for changes. A pure sync does not.
   - Where the merge command does not hold a sub-agent's review to the head (somebody on GitHub has reviewed too, or the merge goes another way), write on the pull request which commit it read and what was pushed since. Anything but mends of its findings, a pure sync or the cure of a red check needs a new review.
   - **An agent never approves, asks for changes, dismisses a review or resolves a person's thread under a credential it shares with a person.** Sign every reply: an unsigned one reads as the owner's.

4. **Settled.** SETTLE-READY means that checks, threads and reviewers are done. It does not say that the findings in review bodies have their answers, or that the removed lines were read. Those two are yours.

5. **The merge boundary. No merge while a requested review is unfinished,** a person's, a bot's or a team's, and none while a review run is live. No merge while any finding has no outcome, on a thread or in a body, however late it came and whichever commit it names, or while one worth a cure is open. A thread that somebody resolved without an answer has no outcome, and a mend you cite must be on the branch. Then [phase 7](phase-7-merge-ready.md). A Coordinator grants a merge on this verdict and never on a place in a line, and the seat that merges checks it again.
