# PR Lifecycle: merging without the command

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this only before you arm auto-merge, take over a merge that is armed, meet a merge queue, or merge with anything but `merge-bot merge`, and before a queue or a protection rule is removed. All of [phase 7](phase-7-merge-ready.md) and [Running a merge](running-a-merge.md) holds as well.

## What the command would have read for you

- **Every check on the exact head, required or not, and each required one by name,** from the ruleset, in the check runs and in the commit statuses: Vercel's can be only in the second. A check that was never created shows no failure. Wait until the checks have run: each required one present and passed, and no other pending, failed or cancelled.
- **The open threads,** every page, again on the last head, even after a mere sync.
- **What each reviewer owes** ([the state machine](review-round-state-machine.md), item 3). GitHub does not hold a merge for it.
- **The method:** pass a merge commit yourself and rely on no default. Read what the repository allows: `gh api repos/<owner>/<repo> --jq '{allow_merge_commit, allow_squash_merge, allow_rebase_merge}'`.

## Who may

Only two routes besides the command: `gh pr merge --merge` by a person whose credential cannot pass the rules, and auto-merge armed under your Coordinator's grant.

## Auto-merge

- **Arm it only when the round is settled, the checks are green and the whole gate has just been read again.** It fires at once if nothing is missing. Read back that the checks are green or running: behind a red check it waits for ever and tells nobody.
- **Watch it until it lands. A new review, comment or finding ends it: disarm at once,** or read the whole gate again and arm anew. Disarm one that you inherit and that was armed too early. If it sits on a clean pull request, merge it by the command.
- Never on a pull request that needs the bot's own exemption: auto-merge does not use it, and waits for ever. Merge it as the bot.
- **Before a queue or a protection rule is removed, disarm every armed merge.** They outlive the rule and fire without a sound.

## A merge queue

There the merge command only puts it in the queue, so everything must be settled before that. Read the entry back, with its state and place, and again when the checks end: a notice with an empty entry can still be armed. A group that fails throws the pull request out: that is a finding to read, never a thing to try again. The queue brings branches level by itself. It binds by target branch.

## A call of your own

- Pin the full head id that you judged (`sha`), read from the service in the same step and never typed. Put the checks in that step too: the head has not moved, no thread is open, then the call. On a 409, check everything again.
- Send one. Only a well-formed success means merged, and only a readable 4xx means not merged; after anything else, read the state.
- Read back which identity the token acts as, first.
- A watcher of yours that merges reports what is open, and never merges over it.
- **Never `gh pr merge --delete-branch` with uncommitted changes:** it switches your checkout to the default branch. Look at your branch afterwards.
