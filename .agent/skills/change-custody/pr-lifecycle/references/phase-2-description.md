# PR Lifecycle: the description

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when you open a pull request, and whenever its title or description changes.

## Phase 2 — Open with a reviewer-facing description

- **Open it** with `pnpm agent-tools merge-bot pull-request open` where the clone's primary checkout has a bot set up (a worktree never has one of its own). Check that the new pull request carries the label that `docs/engineering/pr-label-ledger.md` defines for your bot; if the checkout's configuration gave none, add it by hand. Label at sight one of ours that lacks it.
- **Derive the title and the description from the diff,** in a separate look, before you open and again after a push that reshapes it. Rereading your own summary checks nothing.
  - The title names the most severe thing in the diff. A major version step belongs in it. A pinned commit is checked against its upstream tag, not the comment beside it.
  - Name what the diff touches or removes that the title does not lead a reader to expect.
  - For each "counted", "never" and "only", and each thing you say a tool does, find the code and the assertion that hold it at every site.
  - A change that makes claims (records, rules, stated invariants) gets one reading against its sources, before it is published, by somebody who did not write it.
- **Fill in `.github/pull_request_template.md` for a reviewer:** what changed, why, where to look, what was left out, what shows that it is ready. Never a list of files. Update it when the story changes, and read back that the edit stuck.
- **§Scope is the contract with reviewers.** On prose or records it also declares the intake, at opening and not at the first round: the class of the text, the next point at which it is checked, the bar for a cure that follows from those two, and `settlement-push budget — N`. On code, the docblock states the closed contract (what each input may be) before the first push, and the description copies it.
- **State the sign-off class with its reason in one sentence,** as [`production-change-sign-off`](../../../../rules/production-change-sign-off.md) says, read from which app runs the changed code: A, no effect in production; B, a production path whose behaviour is not meant to change, its proof named; C, a trust, privacy or request-path boundary; D, a major version or rewrite on a production path, which is a ticket (on the Engraph fork, a plan) and not a pull request.
- **Whether a change is documents only is decided for each path,** never for a directory: `.agent/` holds programs too.
- **Push records at waypoints,** after a merge or a change of shape, never for each event.
- **A pull request made in a cloud environment is marked ready by the owner,** or after his stated acceptance.

**Review request policy.** One review, where the change's complexity justifies one; made locally where that can be done; a vendor's only for a reason you state, never automatically. Before you ask for a review, post one, or review somebody's pull request, read [asking for a review](asking-for-a-review.md).
