# PR Lifecycle: work in progress

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before new work starts.

## The limit

**The aim is always no open pull request and no unpushed branch, by landing what is wanted and deleting the rest.** The owner: "landing work that is in a non-draft PR is a priority". A ready one of yours comes before your next unit.

- **How many.** Two limits bind, and work starts only under both. One is in `.agent/rules/planning-and-delivery.md`: it counts every open pull request of the repository, drafts and coordination ones too. The other is the owner's earlier word: "Each repo is allowed one coordination PR"; "The total number of allowed PRs not including coordination PRs is the number of implementer agents", over all the team's repositories together. His later word: "With two Implementers the limits are one coordination and one in-progress feature/fix PR per estate". A seat that the owner names alone has one.
- **And above these, for each Coordinator, a tripwire at more than one.** The owner, 2026-12-30: "our goals are always 0 unpushed branches, and 0 open PRs, with tripwires when that exceeds one unpushed branch or one open PR per Coordinator." Drafts count, the coordination ones too, and so does every local branch whose work is not pushed, in a worktree or not, in every repository together. With more than one open pull request, or more than one unpushed branch, start nothing, on a branch without a pull request too, and clear first: land it, or, only where it holds no work that we intend to keep, close it out and delete it by [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md). No exception on this page loosens this one.
- **It holds back the start of work.** The owner, earlier: "it's not PRs that should be gated, it is work, the work is already done, the only thing failing to raise a PR achieves is putting that work at risk". And: "uncommitted work is not safe. We do not consider work safe until it is in a draft or ready PR". The rules in `.agent/rules/planning-and-delivery.md` are now stricter, on the limit and on when work is safe, and they hold. Done work that is meant to merge is committed, pushed and given its draft at once, within the limits. A draft is a step on the way to the merge, and no place to leave work.
- **Push only what is meant to merge.** The owner, 2026-12-30: "Only push what we intend to merge." Any other branch is deleted by the same page, once what is worth keeping from it has landed.
- **While you wait for a merge, start nothing.** Close things: records, merged branches. "Then" in an order means after the earlier one has landed.

## Before you start

1. Post "WIP slot reserved: `<owner>/<name> <branch>`" on your repository's coordination stream.
2. Count the open ones in every repository, drafts included: `gh pr list --repo <owner>/<name> --state open --limit 1000`. There are two counts: all those of your repository, coordination ones included, and the sum over every repository, less the one coordination pull request of each. Where other people share a repository, the owner's word is "Count only my own": one call for each author the checkout counts as its own (`--author <login>`, an app's as `<appSlug>[bot]`). If the sum is zero while you have work open, the logins are wrong. A Coordinator also counts their own lane's open ones by its branches, drafts and coordination ones included, and its unpushed branches in every clone (`git for-each-ref refs/heads`, since a list of worktrees does not show a branch without one): with more than one of either, they start nothing, whatever the two counts.
3. Read every repository's stream, and add the reservations that stood before yours when you counted. Start only if each count is under its limit, and `.agent/rules/planning-and-delivery.md` lets the work start: open it each time, and look at what it asks of the plan and of what is still unmerged in that repository. Before you tell somebody that work starts once a pull request has merged, look at the same. Otherwise withdraw yours, and wait.
4. Then push the first commit with its draft. A reservation ends with that, with its withdrawal, or after thirty minutes; after that, post a new one and count again.

`merge-bot pull-request open` prints a count too, which leaves the coordination ones out.

## Other people's

First read [a pull request from outside](a-pull-request-from-outside.md); all of it holds here.

- **On the team's own repositories an outside pull request counts,** and is taken on: the Lead gives it a place, and gives it to the lane whose goal it serves, or else to one agent of its own. A green dependency bump lands in its turn; a red one is cured, or closed with a question to the owner. Where other people share the repository, theirs are not the team's to take on.
- **One from a host that cannot run code** is checked out, tested here and judged as a colleague's work would be; what it lists as undone is your list. The owner marks it ready, or has said that he accepts it.
- **A wanted branch with no pull request** gets its draft at once, counts, and goes before any new work.
