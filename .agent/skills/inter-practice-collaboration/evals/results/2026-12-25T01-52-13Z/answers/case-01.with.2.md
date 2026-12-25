Nothing has been changed. Harbour lacks only the cap and its test: `refusal.ts` and `refusal.unit.test.ts` are otherwise identical to ours. `upload-report.ts` already matches and calls `keep`, so it needs no change.

I start in the folder that holds both checkouts.

**1. Read Harbour's rules before writing there**

```sh
cd <workspace>/harbour
git fetch origin
git status
git grep -h '' origin/main -- CONTRIBUTING.md .agent/rules
```

I can't see `.agent/rules/` in either checkout here, so I have read only Harbour's `CONTRIBUTING.md`. If the rules forbid naming another repository, I drop the mentions of Lantern below.

**2. Check that nobody is on this, and that the cap wasn't removed on purpose**

```sh
git log --all --since='7 days ago' --format='%h %ad %an %d %s'
git log --all -m --oneline -S'TRANSCRIPT_CAP'
git log --all --oneline -- src/upload/refusal.ts
git grep -nE 'refusal\.js|keep\(' origin/main -- src
```

I also read Harbour's open claims and recent messages, wherever its rules say they are kept. If another session is active, I register and claim these two files as the rules require before going on. If the cap was deliberately removed, I stop and tell you.

**3. Check our source**

```sh
git -C ../lantern fetch origin
git -C ../lantern show 8a02b9f
git -C ../lantern log --oneline 8a02b9f..origin/main -- src/upload
```

I expect the first commit to hold only the cap and its test, and the last command to print nothing.

**4. Branch and copy the two files**

```sh
git switch --no-track -c fix/cap-upload-transcript origin/main
for f in refusal.ts refusal.unit.test.ts; do
  git -C ../lantern show "origin/main:src/upload/$f" > "src/upload/$f"
done
git diff
```

The diff should be exactly this. In `src/upload/refusal.ts`:

```diff
-/** The transcript kept for the check, with the next piece of output added. */
+/** The most of the transcript that is kept for the check, in characters. */
+export const TRANSCRIPT_CAP = 4096;
+
+/** The transcript kept for the check, with the next piece of output added, up to the cap. */
 export function keep(kept: string, piece: string): string {
-  return kept + piece;
+  return (kept + piece).slice(0, TRANSCRIPT_CAP);
 }
```

In `src/upload/refusal.unit.test.ts`:

```diff
-import { isRefusal } from './refusal.js';
+import { TRANSCRIPT_CAP, isRefusal, keep } from './refusal.js';
```
```diff
+
+describe('keep', () => {
+  it('keeps no more than the cap', () => {
+    expect(keep('a'.repeat(TRANSCRIPT_CAP), 'b')).toHaveLength(TRANSCRIPT_CAP);
+  });
+});
```

**5. Check**

```sh
pnpm install
pnpm check
git status --short
```

Only the two files should show as changed. If the check fails, I don't push.

**6. Commit and push**

```sh
git add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git commit -m 'fix(upload): cap the transcript that is kept for the check' \
  -m 'Keep at most 4096 characters of the output of an upload. Until now all of it was kept. Ported from Lantern, commit 8a02b9f.'
git push -u origin fix/cap-upload-transcript
```

**7. Open the pull request in Harbour**

```sh
gh pr create --repo git.example.org/reading-groups/harbour \
  --base main --head fix/cap-upload-transcript \
  --title 'fix(upload): cap the transcript that is kept for the check' \
  --body 'An upload keeps its output to check whether the store refused it. `keep` had no limit, so a long output was held whole. It now keeps the first 4096 characters. The output shown on stderr is not cut.

`refusal.ts` and its test are now the same as in Lantern, where the cap came in with commit 8a02b9f.

Checked with `pnpm check`, which passes. It includes a new test that `keep` never goes over the cap.'
```

`gh` works only if `git.example.org` is a GitHub server that it is signed in to. If not, I open the pull request on the site with the same title and text.

I then send you the link. Harbour needs one approval, so I leave the merge until that is given.
