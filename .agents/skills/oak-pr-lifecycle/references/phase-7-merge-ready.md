# PR Lifecycle: merge-ready and the merge

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before you call a pull request ready, and before you merge, with [Running a merge](running-a-merge.md).

## Phase 7 — Merge-ready is a declaration with a gate

**Two readings are yours, because `merge-bot merge` makes neither:** every line the branch removes, and every review body to its end. Make them, and your own review, before you mark it ready.

- **The sign-off class comes first** ([the four classes](../../../../docs/engineering/production-change-sign-off.md)). What follows is enough for class A and B only, and holds neither for a person. Class C also needs a specialist's review of its diff and then the owner's explicit go-ahead for this one pull request, recorded on it, with the line `Owner's go-ahead: <link>` in the description, or his approval of the present head, which serves in place of the line: do not ask him twice. A later commit ends that approval. Until that is on record, do not start `merge-bot merge`, stop a run that is polling, and say on the pull request that it is held and why. The command does not judge the class or read the record. Marking it ready is no request to merge.
  - **C is wide:** signing in, who may do what, whatever leaves the app for a third party, what a monitoring tool is told to collect, and the code that every request passes through; also inside a dependency pass, and also where nothing is meant to change.
  - **Nobody can give it in his place,** a Coordinator or Director included. That you are sure is no go-ahead, and neither is "carry on" with a body of work. Where a later commit changes what he agreed to, ask again. A class D change that he has let start needs his go-ahead in the same way.
  - **Ask on a card, through the Lead where one runs** ([how](../../../../.agent/skills/start-right/references/putting-a-question.md)), once the review is done and the description states the claim. **He is there:** start no new work until he has answered. **He is away:** card it now only if other work waits on it or it loses something by waiting; else it goes on the list of what waits for him, and on a card when he is back. Until he answers, take only work that needs no go-ahead, and open no other of this class.
- **Green, clean and sensible.** The owner: "green and clean and sensible, those are the requirements".
  - Green: every check on this head, required or not, and each required one present by name. A cancelled or older run is none.
  - Clean: no open thread, no finding without an outcome, no conflict, no requested review unfinished. A request that GitHub makes because the code-owners file names somebody is none, and holds nothing.
  - Sensible: your own first-hand reading that the change is what it says, is safe and belongs here, in one signed paragraph on the pull request. Where a plan owns it, hold the plan's criteria against the proofs.
- **Then merge it, your own work too.** The owner: "Merge has never and will never be at my word, if it is clean and green it gets merged". His word decides what goes in, not when it merges: "merge at the owner's word", in a plan or a report, is an invented gate. It waits only where he said to wait on this one, a freeze binds, or a rule reserves it. A pull request he keeps for himself is no precedent. One left open at green is unfinished work.
- **What the merge rests on stands on the pull request before the merge:** a verdict or a ruling given only in a session is posted first.
- **`mergeable` means possible, not ready.** Read `mergeStateStatus`, and even CLEAN leaves out reviews that are owed. Read what a BLOCKED waits on from the ruleset (`gh api repos/<owner>/<repo>/rules/branches/<base>`) and the open threads, and never guess it. Who must approve is read there too, never from a page or from memory.
- **A hold ends with a named event, never with time.** A hold for a review that is coming covers changes of substance only.
- **A pull request that the owner named as the last carrier** waits for each output still owed to it, or its release by name.
- **A colleague's pull request is never merged by us:** [a pull request from outside](a-pull-request-from-outside.md).
- **No merge on an authority that its own diff grants:** it waits for what the unedited rule asks. Give no approval without reading the open threads again. Green work needs no grant to be merged. Where the owner does give a seat authority to merge, it holds for that session and is never standing.
- **If the merge passes to somebody else,** or is refused, go on reading and answering until it has landed.
- **The landing slot.** Where the ruleset requires branches to be up to date, landings take turns: [the landing slot](landing-slot.md).
- **The work-in-progress limit.** No new work starts while the count of open pull requests is at the limit; done work gets its pull request at once, whatever the count. How it is counted, and the owner's words: [work in progress](work-in-progress.md).
- **When the owner says that he is landing small green ones by hand:** merge none, hold every sync push until he says done, and keep him a list of ready ones with links, fewest changed files first. At any other time, hold none for him. What breaks is mended forward, a red run on his last landing first.
