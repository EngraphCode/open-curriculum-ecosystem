These steps take the open merge to your existing pull request. The type-check, lint and full test run happen once, in the pre-push hook, so there is no separate step for them. Run everything from the repo root, in one terminal.

**1. Check that the merge is still open and nobody has pushed to the branch since.**
```sh
git fetch origin feat/hub-planner
OURS=$(git rev-parse HEAD); THEIRS=$(git rev-parse --verify MERGE_HEAD); echo "$OURS $THEIRS"
git log --oneline HEAD..origin/feat/hub-planner
```
Expect two commit ids, then nothing from the log. If `MERGE_HEAD` gives an error, stop: the merge is no longer open.

**2. Run the two planner tests, to show the planner is still wired in.**
```sh
pnpm --dir apps/hub exec vitest run src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
```
I assumed Vitest; if `apps/hub` uses another runner, swap it in. If the failure is about a workspace package's missing or old export, run `pnpm exec turbo run build --filter='{./apps/hub}...'` and try again.

**3. Get the merge reviewed before it is committed, looking for breaks that git merged without a conflict.**
```sh
git diff --name-only AUTO_MERGE
git diff AUTO_MERGE -- . ':!pnpm-lock.yaml'
```
This shows what was changed by hand on top of git's automatic merge. Ask the reviewer to check three things:
- Both planner handlers use `observability` the way `main`'s handlers do, rather than only accepting it.
- The replacement for `date-label.ts` behaves the same for the planner.
- The conflict resolutions keep both sides' intent.

**4. Stage any fixes from steps 2 and 3, then check exactly what will be committed.**
```sh
git add path/to/fixed-file
git diff --name-only
git diff --cached --check
git status --short
```
Skip the first line if you fixed nothing. The second should list no conflict and none of your fixes, and the third should report no conflict markers. In the last, every staged path should belong to the merge. If a fix touched planner code, repeat step 2.

**5. Commit the merge; the pre-commit hook scans for secrets, and checks format and lint on the changes.**
```sh
git commit -m "Merge main into feat/hub-planner" -m "Resolve 31 conflicts, pass observability to the planner handlers, and replace the deleted date-label import."
```
If the hook refuses, fix the cause, `git add` it, and run the commit again.

**6. Confirm it is a real merge commit with both parents.**
```sh
git log -1 --format=%P
echo "$OURS $THEIRS"
```
The two lines should match.

**7. Push, which runs the full `pnpm check` and updates the open pull request.**
```sh
git push origin feat/hub-planner
```
The check took 16m 09s on the 11 December push, so allow at least that. Leave the working tree alone while it runs, because the check reads it. If it fails, nothing has been pushed: fix the cause, commit the fix as an ordinary commit, and push again. Don't use `--no-verify`.

**8. Confirm that GitHub has the merge and CI is green, so the team can start from it tomorrow.**
```sh
git rev-parse HEAD
git ls-remote origin refs/heads/feat/hub-planner
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
gh pr checks feat/hub-planner --watch
```
The commit id should be the same in the first three outputs, and the pull request should be `OPEN`. If `mergeable` says `CONFLICTING`, `main` has moved since this merge was opened. Handle that as a small follow-up merge, not by redoing this one.
