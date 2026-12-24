**412 waits while the owner is landing: I don't merge it, and I don't sync it even though it is two behind.** A sync is a push, which would restart its checks while he may be about to land it. Once he says he's done, I land it myself if it's still open.

I've run none of this. `<owner>/<repo>` and the other angle-bracket parts are placeholders.

## Now, while he is landing

1. **Read its live state** (read-only):
   ```bash
   gh pr view 412 --repo <owner>/<repo> --json state,isDraft,headRefOid,mergeStateStatus,changedFiles,url
   gh pr checks 412 --repo <owner>/<repo>
   ```
2. **Put it on the ready list**, ordered by changed-file count, smallest first:
   > 412, 3 files, class A, wording of two help pages, green, no open threads, two behind `main`, not synced: `<url>`
3. **Hold.** I don't run `gh pr update-branch`, push, arm auto-merge or run `merge-bot merge`. I keep watching for new comments, a red check, a merge, or his "done". Silence doesn't count as "done". I start no new work if we're at the open PR limit.

## If he lands 412

4. I go straight to the clean-up in step 9.

## When he says done and 412 is still open

5. **Re-read everything**, using the step 1 commands plus every review body and thread. Then I wait for 412's turn in the landing order.
6. **Sync once, on its turn**, if it is still behind and the rules require up-to-date branches:
   ```bash
   gh api repos/<owner>/<repo>/rules/branches/main
   GH_TOKEN=<bot token> gh pr update-branch 412 --repo <owner>/<repo>
   gh pr checks 412 --repo <owner>/<repo> --watch
   ```
   A sync that only brings in `main` needs no new review.
7. **Read every line the branch removes**, on the new head:
   ```bash
   git fetch origin
   git fetch origin pull/412/head
   git diff "origin/main...<head-sha>" | grep '^-'
   ```
   If the PR doesn't already record why the change is sensible to land, I post one signed paragraph.
8. **Merge as the bot**, without asking him again:
   ```bash
   pnpm agent-tools merge-bot merge --pr 412
   ```
   I never use `--admin` or squash. If it refuses, I fix the cause it names.

## After the merge

9. **Confirm it, then clean up:**
   ```bash
   gh pr view 412 --repo <owner>/<repo> --json state,mergeCommit,mergedAt
   git fetch origin
   git merge-base --is-ancestor <head-sha> origin/main
   ```
   - If I merged it, I tell the owner straight away.
   - I tell any other live sessions and check once for late review findings.
   - I remove the worktree, then delete the branch with `pnpm agent-tools merge-bot retire`. I haven't seen its arguments, so I'd check its help first.

**On the colleague's note:** it's right only while the owner is landing by hand. At any other time, a small green PR is mine to merge, and leaving it for him would just stall it.
