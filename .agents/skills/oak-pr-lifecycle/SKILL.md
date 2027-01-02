---
name: oak-pr-lifecycle
description: "Take a pull request from before opening to merged: description, review harvest, triage, settled rounds, the merge door. Use when opening, shepherding, reviewing or merging one. Not for committing or pushing (commit-and-push)."
---

<!-- Generated from `.agent/skills/change-custody/pr-lifecycle/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# PR Lifecycle

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Every pull request, from before it is opened until it is merged and read once more.

## What a PR is, and what holds at every point

- **A pull request is done when it is live:** merged, with every finding settled. Opened, green or "ready for review" is not done. Never stand down while it is open, unless another running session has taken it on.
- **Green and clean merges, and you merge it.** The owner: "green and clean PRs get merged, they don't wait on me unless I explicitly say so". It goes by a merge commit, never a squash, as the bot. What a rule or a freeze reserves to the owner stays his. If a merge causes a problem, preventing the next one comes first.
- **A gate that nobody can name is invented.** Before you say that something holds a pull request, name the rule, and what speaks against your reading. Where two clauses disagree, the owner's later word governs: mend the text, and do not ask him.
- **Every comment is a claim to verify,** and an open finding comes before new work. After each push the whole reading is out of date: read it all again before you report anything.
- **Whatever you post says in itself that an agent wrote it, and which one,** since the service shows the account and never who used it. The form is in [`merge-bot`](../../../.agent/reference/merge-bot.md), "Agent actions run as the bot".
- **The record outlives the merge.** Check each reply before you post it: a false one misleads for good.
- **Before each write to an outside service, ask whose name it will show.** Where a bot stands for us there, it goes out as the bot; if the bot cannot do it, stop and report it. How, and the few exceptions: [agent actions run as the bot](../../../.agent/reference/merge-bot.md#agent-actions-run-as-the-bot--attribution-by-identity).
- **A human colleague's attention is the owner's to ask for.** Never request a review from one, assign, mention or question one without the owner's express word. An exception holds for that one time.
- **The owner is told when it merges,** at that moment, or when you arrive later and he has not been told. A Coordinator tells him only where its agent file says so. Where a Lead Coordinator runs, the Lead alone tells him, and only as the Lead's own definition says; a Coordinator tells the Lead only what its template names, and anyone else tells the Lead.
- **A text that stays is read for six qualities, one at a time:** correct, complete, relevant, proportionate, cogent and cohesive.
- **No other Practice repository is named in this one,** Castr excepted.  A person's e-mail address goes into no text.
- **A text that stays cites no plan and no ticket,** and holds no value that will change. No swear word stands in `.agent/` or the key documents, the owner's quoted words included.
- **Reviewing one?** If whoever is responsible for the work started you, report to them. Otherwise post the first verified finding on it as soon as you have it, and say what follows. The review is what stands on the pull request, and not your notes.

## Drafts and branches

- **A remote branch with no pull request is not safe:** push only what is meant to merge, and give it its pull request at once, a coordination branch too. A probe or a spike that is not meant to merge is not pushed: what it found lands as a record, and its branch is deleted. Three stand without one: the default branch, a mirror of an upstream's, and that of a closed-out pull request until it may be deleted. The owner: "a remote branch without a PR is NOT considered safe, the work will rot or be orphaned". Closing one never preserves its work.
- **A draft lasts only while a session is working on it.** When the lane pauses or ends, or the session closes, each of its pull requests is merged, or closed out only where it holds no work that we intend to keep (`.agent/rules/ways-of-working.md`); "frozen", "parked" and "kept for pickup" are neither. A lane that another running session has taken on has not ended.
- **To close one out,** first put anything worth keeping on the default branch. Then close it with a comment that gives the reason and the head commit. Its branch follows [leaving a worktree](../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md).

## Where the rest is

Read the page for the point you are at, whole, before you act at that point.

| Read | When |
| --- | --- |
| [`work-in-progress.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/work-in-progress.md) | Before new work starts: whether it may, by the count of open pull requests |
| [phase 1](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-1-before-opening.md) | Before a pull request is opened, and for a push of Markdown alone |
| [phase 2](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md) | When opening one, and whenever its title or description changes |
| [`a-text-that-stays.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/a-text-that-stays.md) | When the diff holds a text that others will read later, before you commit it, and when you credit a source |
| [`asking-for-a-review.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/asking-for-a-review.md) | Before a review is asked for or posted, and when you review one |
| [phase 3](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-3-harvest.md) | Each time feedback is read: after opening, after every push, and before you call it ready |
| [phase 4](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-4-triage.md) | When you decide what to do with a finding, mend it, or answer it |
| [`review-round-state-machine.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md) | When a review round opens or settles, before a review is asked for again, and on any verdict of `pr state` but SETTLE-READY |
| [`the-count-and-the-budget.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/the-count-and-the-budget.md) | Before a push that answers a review, and when a round settles with findings or opens past the budget |
| [phase 5](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-5-watch.md) | When waiting on checks or reviewers |
| [`a-check-that-is-not-green.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/a-check-that-is-not-green.md) | When a check is red, missing or stuck, or the pull request is in conflict |
| [phase 6](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-6-after-push.md) | After every push to an open pull request |
| [phase 7](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-7-merge-ready.md) and [`running-a-merge.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/running-a-merge.md) | Before you call one ready, and before you run a merge |
| [`merging-without-the-command.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/merging-without-the-command.md) | Only before you arm auto-merge, take over an armed merge, meet a merge queue, or merge with anything but `merge-bot merge`; and before a queue or a protection rule is removed |
| [`landing-slot.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/landing-slot.md) | Only where the default branch's ruleset requires branches to be up to date |
| [phase 8](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-8-after-merge.md) | After it has merged, and before a superseded one is closed |
| [`a-pull-request-from-outside.md`](../../../.agent/skills/change-custody/pr-lifecycle/references/a-pull-request-from-outside.md) | Before you do anything on a pull request that a colleague, their agents or an outside contributor opened |
