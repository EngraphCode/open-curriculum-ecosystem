# PR Lifecycle: a pull request from outside

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before you do anything on a pull request that a colleague, a colleague's agents or an outside contributor opened.

## A contributor's pull request gets no key

**An external contributor's pull request gets no key.** Where its check is red only for
want of one, leave its commits in the fork until it is merged in the ordinary way after
review; a merge is never the way to get the check to run. Never bring them onto a branch
of this repository by any means (a push, a cherry-pick, a patch, a merge into a side
branch), never run their code where a key is at hand, never approve a deployment of it or
start a manual run of it, and never change a workflow so that it runs with this
repository's secrets, however clean the code reads. Say on the pull request that the
failure is not the contributor's, and ask your Coordinator, or the human engineer where
there is none, how the check is to be run. The rule
[`bot-identity-on-third-party-systems`](../../../../.agent/rules/bot-identity-on-third-party-systems.md)
has the reason, and what holds for a head of your own in another repository.

## A contributor's branch is theirs

**Never put a commit on an outside contributor's branch.** The branch is theirs. Comment on the pull request, or make the change in a pull request of our own.

## A colleague's pull request is theirs to merge

- **Review it, approve it where it earns that, and never merge it.** The owner: "Don't merge [a colleague's] PRs for [them], ever, but do review and if appropriate approve". This holds for one that their agents opened.
- The review says that it is an agent's review on the owner's behalf, and goes out under the identity that the action map of [`bot-identity-on-third-party-systems`](../../../../.agent/rules/bot-identity-on-third-party-systems.md) assigns. The merge is the author's own act: one that is approved, green and clean needs nothing more from us. If the author asks for the owner himself, stop and tell him; never argue the point with them.
- If the code-owner gate still wants the owner's own approval, report that one click is left.

## Reading one

- Derive what changed from the diff, and never from the title or the description. A description that undersells its diff is a finding to raise.
- Your review's records go on its branch only where you may push there, and never to a contributor's fork. Otherwise post review comments and one signed comment.
- How external pull requests count, and who takes them on, is in [work in progress](work-in-progress.md).
