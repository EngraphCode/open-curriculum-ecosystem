# PR Lifecycle: the landing slot

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this only where the default branch's ruleset requires branches to be up to date; read the ruleset first. Elsewhere settled pull requests land freely, and none of this applies.

## Why there are turns

On an outside contributor's pull request, push nothing to its branch: [a pull request from outside](a-pull-request-from-outside.md).

Each merge puts every other open pull request BEHIND, and each must then sync and run its checks again. So one ready pull request at a time holds the slot.

- **Only the holder syncs and merges.** Everyone else may open, gather reviews and answer threads, and waits with a head of their own.
- **Sync once, when the slot is yours and not before.** An earlier sync is undone by each landing ahead of you.
- **The order** is the Lead Coordinator's call, or that of the one Coordinator the others agreed on. Among ready ones it is fewest changed files first, counted at that moment. A draft is not ready. The slot goes to a ready one and is not held empty; a slot and a hold each have a named keeper. A coordination fold takes it at its time.
- **Take it when** your checks are green, every thread is closed or answered, and nothing left needs a push.

## The turn

1. Say "slot taken" and the number on the coordination stream.
2. Merge the default branch in once, push once, wait for the checks. Ask for no new review because of the sync.
3. Read the removed lines, then merge with `merge-bot merge`.
4. Say "slot released", the merge commit and who is next. Then [phase 8](phase-8-after-merge.md).

**A holder that has synced and waits for a check or a review holds the slot.** Nothing else lands meanwhile, whoever asks.

**You leave it in one of three ways:** you landed; you need a push to mend something, so you give it up, and your next sync goes with that push (keep it if nobody else is ready); or your signs of life stop for twenty minutes and a direct message goes unanswered. If you are about to go unattended, hand it over first, or say when somebody may take it. A loop that beats is not attention.

- A re-run is not a push, and needs no slot.
- While the owner lands by hand, nobody syncs until he says done.
- `gh pr update-branch`, with the bot's token, merges on the server: fetch before your next push, or it is refused. An automatic syncer runs for the holder only.
