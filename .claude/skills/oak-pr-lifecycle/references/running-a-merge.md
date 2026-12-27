# Running a merge

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before you run a merge, with [phase 7](phase-7-merge-ready.md). Auto-merge, a merge queue and any other command are in [merging without the command](merging-without-the-command.md).

## The last look

1. **Read every line that the branch removes,** after the last sync and before the merge, on the pull request's head as GitHub gives it:

   ```bash
   git fetch origin
   git fetch origin pull/<n>/head
   git diff "origin/<base>...<head-sha>" | grep '^-'
   ```

   Each is a removal you meant, a move word for word, or a reviewed rewrite. **Anything else undoes work that has landed: do not merge.** A stale copy of a file, a sync or a conflict can do that with no conflict and every check green, and the merge command does not look. Start with the files that both sides changed. A list of deleted files is no substitute. Do not filter out the `---` headers: a removed line can look like one. No line at all usually means the wrong refs.
2. **Read every review body to its end,** suppressed parts and reviews of the draft included, unfiltered and from the first page to the last. SETTLE-READY does not cover them. Give each finding its [outcome](phase-4-triage.md) before you start the command; one that needs a mend stops the merge.
3. **A "ready", a "merge now" or a grant starts your own check and never replaces it.** If something is open, hold the merge and report. A finding that came after the author's ready goes back to whoever holds the work: do not edit under their claim. If the owner releases a merge in conversation, record his words on the pull request and check the present head again. If you send such a word, give the time of your reading.
4. **If you did not write the last mend, read it.** Ask for a fresh review after mends only if the substance changed.
5. **Look beside the pull request:**
   - no open analyser issue on the last head, and the checklist in the description done;
   - no uncommitted work in a checkout that the merge touches; leave the owner's alone, and warn him first;
   - a generated count or baseline made again against `main`, just now;
   - on a branch that preserves files, that it does not put older text over newer;
   - on a shared branch, whether the merge deletes it: keep what others need first;
   - whether what has reached `main` since makes a sentence of this one false ([before a merge commit](../../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md)). `git merge-tree --write-tree --name-only <base> <head>` shows whether it merges cleanly now; GitHub's answer can be old.
6. **A stack you inherit** lands from the bottom up, one at a time: when the lower one has merged, point the next at the default branch and push an empty commit so that its checks run. Stacks over the same memory and state files are not merged in sequence (the skill `complex-merge`).
7. **In this order:** push, publish the description and read it back, post what the landing rests on and the pull request lacks (once, in one comment), mark it ready, read the reviews again, merge. If anything is pushed, begin again.

## The command

```bash
pnpm agent-tools merge-bot merge --pr <n>
```

- **By this and nothing else, as the bot.** It judges checks, threads and reviews, pins the commit it judged, and refuses by name. Refused together with other acts, run it alone before you conclude that it is not allowed.
- **A merge commit by every route, never a squash or a rebase.** If merge commits are switched off, tell the owner; never fall back.
- **Never `--admin`, and never a direct merge with a credential that can pass the rules:** it goes through red checks with no warning, and there is no harmless try. The owner is an admin, so a merge with their credentials bypasses the checks. "Merge it now" means through the protections; only their fresh, explicit word that names the bypass, for this one, is an exception.
- **Bring a branch level only where the ruleset asks for it,** once, at your turn ([the landing slot](landing-slot.md)).

## To its end

- **Run it as the host's own background task, where the host tells you of its end, or under a watch;** either must live as long as it can wait, 45 minutes. A subagent leaves the wait to its starter. Start it again only if it was cut off or timed out, and read the real state first. One run at a time for each pull request. When an exception to the conditions ends while it waits, stop it, see that nothing merged, and start it again.
- **`review-run liveness unavailable`** means that it could not read whether a review is running, and it never merges on that. Read the `refused:` line, run it again, and if it comes back, mend what it names (the signed-in `gh` account reads the runs, not the bot's token). If you cannot, report it. Never merge by another route to avoid it.
- **Prove the merge from the remote,** not from the command's message: the pull request reads merged, it is on `main`, and the commit has two parents.
- A review can still arrive between the last reading and the merge. So [phase 8](phase-8-after-merge.md) follows every merge.
