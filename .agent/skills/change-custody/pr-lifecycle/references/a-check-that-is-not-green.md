# PR Lifecycle: a check that is not green

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this when a check is red, missing or stuck, or the pull request is in conflict. How feedback is read is in [phase 3](phase-3-harvest.md).

## A check that is missing, stuck or red

On an outside contributor's pull request, push nothing to its branch: [a pull request from outside](a-pull-request-from-outside.md).

- **A pull request in conflict runs no `pull_request` workflows,** and the green you see can be an older head's. Read the runs of the exact head (`gh run list --branch <head> --commit <sha>`). Cure the conflict before you ask for a review.
- **A required check that never appears:** first find out whether it posts anywhere, `main`'s own commits included.
  - If it posts nowhere any more, no push will help: take it to the owner. Never go round it.
  - If its workflow came to `main` after the pull request was opened, or the base branch was changed, or Sonar's trigger was lost, push an empty commit (`git commit-tree` on the same tree makes one without touching a checkout). Sonar analyses documents too, so its absence never means "not applicable"; its public API (`api/qualitygates/project_status`) says whether there is a verdict.
- **Red for a fault in the repository,** wherever it is: mend it by the skill `commit-and-push`.
- **Red for an outside cause** (a mirror, a network): run it again once the cause has passed, and never answer it with a change to the code. The bot re-runs the job where it has the grant (`.agent/reference/merge-bot.md`); where it has not, push an empty commit.
- **A cancelled run is no verdict.** Look at which head it ran on. Push nothing while the run that decides the merge is going.
- **CI tests your branch merged with `main` as it is now.** If `main` changed the source of a tracked copy, one push brings `main` in and renews the copy.
