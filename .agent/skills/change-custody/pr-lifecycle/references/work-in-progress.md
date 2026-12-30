# PR Lifecycle: work in progress

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this before new work starts.

## The limit

**The aim is no open pull requests, by landing them.** The owner: "landing work that is in a non-draft PR is a priority". A ready one of yours comes before your next unit.

- **How many.** The owner: "Each repo is allowed one coordination PR"; "The total number of allowed PRs not including coordination PRs is the number of implementer agents", over all the team's repositories together. His later word: "With two Implementers the limits are one coordination and one in-progress feature/fix PR per estate". A seat that the owner names alone has one.
- **And above these, for each Coordinator, two.** The owner, 27 December 2026: "right, additional, universal limit, two open PRs per Coordinator, preferably zero". Drafts count, the coordination ones too, and every repository together. With two open, finish one before you start more work, on a branch without a pull request too. No exception on this page loosens this one: with two open, a finished piece of work is pushed to its branch and named in the Coordinator's record until one of them ends.
- **It holds back the start of work, never the opening of a pull request for work that is done.** The owner: "it's not PRs that should be gated, it is work, the work is already done, the only thing failing to raise a PR achieves is putting that work at risk". And: "uncommitted work is not safe. We do not consider work safe until it is in a draft or ready PR". So done work is committed, pushed and given its draft at once, whatever the count.
- **While you wait for a merge, start nothing.** Close things: records, merged branches. "Then" in an order means after the earlier one has landed. One exception: a pull request held at its door for the owner's own reading does not count, and the next lane starts beside it.

## Before you start

1. Post "WIP slot reserved: `<owner>/<name> <branch>`" on your repository's coordination stream. A coordination pull request needs none.
2. Count the open ones in every repository: `gh pr list --repo <owner>/<name> --state open --limit 1000`, less the one coordination pull request of each. Where other people share a repository, the owner's word is "Count only my own": one call for each author the checkout counts as its own (`--author <login>`, an app's as `<appSlug>[bot]`). If the sum is zero while you have work open, the logins are wrong. A Coordinator also counts their own lane's open ones by its branches, drafts and coordination ones included: with two, they start nothing, whatever the sum.
3. Read every repository's stream, and add the reservations that stood before yours when you counted. Start only if the sum is under the limit. Otherwise withdraw yours, and wait.
4. Then push the first commit with its draft. A reservation ends with that, with its withdrawal, or after thirty minutes; after that, post a new one and count again.

`merge-bot pull-request open` prints the count too.

## Other people's

First read [a pull request from outside](a-pull-request-from-outside.md); all of it holds here.

- **On the team's own repositories an outside pull request counts,** and is taken on: the Lead gives it a place, and gives it to the lane whose goal it serves, or else to one agent of its own. A green dependency bump lands in its turn; a red one is cured, or closed with a question to the owner. Where other people share the repository, theirs are not the team's to take on.
- **One from a host that cannot run code** is checked out, tested here and judged as a colleague's work would be; what it lists as undone is your list. The owner marks it ready, or has said that he accepts it.
- **A wanted branch with no pull request** gets its draft at once, counts, and goes before any new work.
