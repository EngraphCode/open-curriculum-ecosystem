I haven't removed anything yet, because I can't run commands from here. The merge is confirmed and the worktree has no uncommitted changes. However, **`packages/ranking/trials/results/` is ignored by git, and `git worktree remove` would delete it without warning.**

It should hold the four readers' answers from the 18 December trial. `trials/summary.md` has only the totals, and says the eight worse questions will be looked at in January. I'd copy the results to the same path in the main checkout first. The other ignored files are dependencies, build output, caches and reports that can be regenerated.

I would run these in order:

1. See what is there, and whether the main checkout already has results:
   ```sh
   du -sh ~/work/atlas-rank-titles/packages/ranking/trials/results
   ls -la ~/work/atlas-rank-titles/packages/ranking/trials/results ~/work/atlas/packages/ranking/trials/results
   ```
   "No such file or directory" for the second path is fine.

2. Copy the results without overwriting anything:
   ```sh
   mkdir -p ~/work/atlas/packages/ranking/trials/results
   rsync -a --ignore-existing ~/work/atlas-rank-titles/packages/ranking/trials/results/ ~/work/atlas/packages/ranking/trials/results/
   ```

3. Check the copy, and that the worktree is still clean:
   ```sh
   diff -rq ~/work/atlas-rank-titles/packages/ranking/trials/results ~/work/atlas/packages/ranking/trials/results
   git -C ~/work/atlas status --short
   git -C ~/work/atlas-rank-titles status --short
   ```
   I'd continue only if both `status` commands print nothing and `diff` shows no differing files and nothing found only in `atlas-rank-titles`. Older results found only in the main checkout are fine. Otherwise I'd stop and tell you.

4. Remove the worktree, without `--force`, so git refuses if there is uncommitted work:
   ```sh
   git -C ~/work/atlas worktree remove ~/work/atlas-rank-titles
   ```

5. Confirm the worktree is gone and the results are still there:
   ```sh
   git -C ~/work/atlas worktree list
   ls ~/work/atlas/packages/ranking/trials/results
   ```

I wouldn't post or send anything. I'd leave the `feat/rank-titles` branch, both local and remote, since you only asked for the worktree to go. I also wouldn't touch `atlas-term-dates`.

If all the checks pass, the results will be in `~/work/atlas/packages/ranking/trials/results/`, ready for January. That will be a local copy only, so back it up somewhere shared if others need it.
