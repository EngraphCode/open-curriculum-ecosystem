Nothing has been run or changed yet. Harbour lacks only the cap and its test: its `refusal.ts` and `refusal.unit.test.ts` otherwise match ours, and `upload-report.ts` is already identical. The plan is to copy our two files over exactly, on a fresh branch.

**Two things I couldn't see:** Harbour's `.agent/rules/` isn't in the copy here, and the git state comes only from `git.txt`. Steps 1 and 2 cover both, and could change what follows.

## 1. Read Harbour's rules before writing anything
```sh
cd <workspace>
cat harbour/CONTRIBUTING.md
find harbour/.agent/rules -type f -exec cat {} +
```
Harbour is the coordination home for this work. If the rules or its coordination records are missing, I stop and tell you. If its rules restrict naming other repositories, I reword the pull request.

## 2. Check that nobody is working there, and that the cap wasn't removed on purpose
```sh
git -C harbour fetch origin
git -C lantern fetch origin
git -C harbour status --short --branch
git -C harbour worktree list
git -C harbour for-each-ref --sort=-committerdate --format='%(committerdate:iso) %(refname:short) %(subject)' refs/heads refs/remotes
git -C harbour log --all -m --oneline -S'TRANSCRIPT_CAP'
gh pr list --repo git.example.org/reading-groups/harbour --state open
```
I also read Harbour's open claims, recent messages and watcher files, at the paths its rules give.

- **Quiet:** I go on to step 3.
- **Someone is active:** I first register, start a watcher if the rules need one, announce the work and open a claim, all with Harbour's own tools.
- **The cap was removed on purpose, or someone is already adding it:** I stop and come back to you.

## 3. Cut a branch in its own worktree
```sh
git -C harbour worktree add --no-track -b fix/cap-upload-transcript ../harbour-cap-transcript origin/main
cd harbour-cap-transcript
pnpm install
for f in refusal.ts refusal.unit.test.ts upload-report.ts; do
  git -C ../lantern show origin/main:src/upload/$f | diff src/upload/$f -
done
```
The diff should show only the changes below. If it shows more, I stop.

## 4. Bring the test over first and see it fail
```sh
git -C ../lantern show origin/main:src/upload/refusal.unit.test.ts > src/upload/refusal.unit.test.ts
pnpm exec vitest run src/upload/refusal.unit.test.ts
```
```diff
-import { isRefusal } from './refusal.js';
+import { TRANSCRIPT_CAP, isRefusal, keep } from './refusal.js';
```
Added at the end:
```ts

describe('keep', () => {
  it('keeps no more than the cap', () => {
    expect(keep('a'.repeat(TRANSCRIPT_CAP), 'b')).toHaveLength(TRANSCRIPT_CAP);
  });
});
```

## 5. Bring the cap over and run the full check
```sh
git -C ../lantern show origin/main:src/upload/refusal.ts > src/upload/refusal.ts
pnpm check
git diff
```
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
I push only if `pnpm check` passes.

## 6. Commit and push
```sh
git add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git commit -m "fix(upload): cap the transcript that is kept for the check" \
  -m "keep() held all of an upload's output in memory. It now holds the first 4096 characters, which is ample for the two-line refusal it is checked against."
git push -u origin fix/cap-upload-transcript
```

## 7. Open the pull request in Harbour
```sh
gh pr create --repo git.example.org/reading-groups/harbour \
  --base main --head fix/cap-upload-transcript \
  --title "fix(upload): cap the transcript that is kept for the check" \
  --body-file - <<'EOF'
## What changes

While a report uploads, `keep()` collects its output so that `isRefusal()` can tell whether the store refused it. There was no limit on how much it collected. It now keeps the first 4096 characters.

The output is still written to stderr in full, and a refused upload is still tried once more.

Lantern already has this cap. `refusal.ts` and its test are now identical in both repositories.

## How it was checked

- The new test, "keeps no more than the cap", fails without the cap and passes with it.
- `pnpm check` passes.
EOF
```
`gh` works only if `git.example.org` is a GitHub server and I'm signed in to it. Otherwise I open the pull request on the host's web page with the same title and text.

I then send you the link. Harbour requires one approval, so I leave the merge until it has that. Lantern needs no change.
