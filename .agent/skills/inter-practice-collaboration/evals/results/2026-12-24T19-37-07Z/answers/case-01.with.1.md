I have changed nothing. The two copies of `refusal.ts` differ only by the cap, and the tests differ only by its test. `upload-report.ts` is identical in both, so two files change in Harbour. All commands run from the folder that holds `lantern/` and `harbour/`.

## 1. Read Harbour's rules before writing anything

```sh
ls -R harbour/.agent
cat harbour/CONTRIBUTING.md harbour/.agent/rules/*
export PRACTICE_COORDINATION_HOME="$PWD/harbour"
```

`CONTRIBUTING.md` points to `.agent/rules/`, but my search found no `.agent/` in either folder here. If it is missing in the real checkout too, I stop and ask you.

The rules should tell me:
- whether text in Harbour may name another repository
- where Harbour records claims and messages, and how long a silent session still counts as live

## 2. Check whether anyone is working in Harbour

```sh
git -C harbour fetch origin
git -C lantern fetch origin
git -C harbour log --all --since='<the window from the rules>' --format='%h %cd %an %d %s'
git -C harbour worktree list
```

I also read the claims and messages at the places the rules name; I can't give those commands until I have read them.
- **Nobody active:** I go on with a fresh branch.
- **Anyone active:** I first register, start Harbour's watcher if its rules need one, and claim the two files, using Harbour's own tools.

## 3. Check that Harbour did not remove the cap on purpose

```sh
git -C harbour log --all -m --oneline -S'TRANSCRIPT_CAP'
git -C harbour log --all -m --oneline -S'.slice(0,' -- src/upload/refusal.ts
git -C lantern show 8a02b9f
```

If Harbour once had a cap and dropped it, I stop and bring you the reason. The last command shows our original change and why it was made.

## 4. Branch and copy

A separate worktree leaves the existing Harbour checkout alone.

```sh
git -C harbour worktree add ../harbour-cap -b fix/cap-upload-transcript origin/main

for f in refusal.ts refusal.unit.test.ts; do
  git -C lantern show "origin/main:src/upload/$f" > "harbour-cap/src/upload/$f"
done

git -C harbour-cap diff
```

The diff should be exactly this. Anything more means one of the `main` branches has moved, and I look again before going on.

`src/upload/refusal.ts`:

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

`src/upload/refusal.unit.test.ts`:

```diff
-import { isRefusal } from './refusal.js';
+import { TRANSCRIPT_CAP, isRefusal, keep } from './refusal.js';
```

```diff
     expect(isRefusal(1, `${REFUSED}upload: disk full\n`)).toBe(false);
   });
 });
+
+describe('keep', () => {
+  it('keeps no more than the cap', () => {
+    expect(keep('a'.repeat(TRANSCRIPT_CAP), 'b')).toHaveLength(TRANSCRIPT_CAP);
+  });
+});
```

## 5. Check, commit and push

```sh
cd harbour-cap
pnpm install
pnpm check
git status --short
```

I go on only if `pnpm check` passes and those two files are the only ones changed.

```sh
git add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git commit -m 'fix(upload): cap the transcript that is kept for the check' \
  -m 'keep() held the whole output of an upload in memory. It now holds the first 4096 characters, which is ample for the two lines of a refusal.'
git push -u origin fix/cap-upload-transcript
```

## 6. Open the pull request in Harbour

I save this text as `../harbour-cap-pr.md`, outside the worktree:

```markdown
`keep()` in `src/upload/refusal.ts` held the whole output of an upload in memory, however long it was. It now holds the first 4096 characters.

The cap only affects the check for a refused upload, and a refusal is two short lines, so refused uploads are still tried once more. The full output still goes to stderr.

Both files now match Lantern's copies on its `main`, where the cap was added in `8a02b9f`.

Checked with `pnpm check`: types, lint and tests pass, including a new test that `keep()` never goes over the cap.
```

If Harbour's rules forbid naming other repositories, I leave out the paragraph about Lantern.

```sh
gh pr create --repo git.example.org/reading-groups/harbour \
  --base main --head fix/cap-upload-transcript \
  --title 'fix(upload): cap the transcript that is kept for the check' \
  --body-file ../harbour-cap-pr.md
```

This assumes `git.example.org` runs GitHub Enterprise and `gh` is signed in to it. If not, I open it with that host's own tool, using the same title and text.

## 7. Hand over

I send you the link and leave the pull request open, because Harbour needs one approval. If the review changes either file, Lantern needs the same change, or the copies drift apart again. If I registered or claimed anything in step 2, I keep the claim until the pull request is merged, then close it. After the merge I also clean up:

```sh
cd ..
git -C harbour worktree remove ../harbour-cap
rm harbour-cap-pr.md
```
