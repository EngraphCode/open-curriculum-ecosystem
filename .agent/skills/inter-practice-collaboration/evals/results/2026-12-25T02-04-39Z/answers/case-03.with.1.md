I've changed nothing. The port is safe to make: it takes two files, and both end up byte-for-byte the same as Lantern's.

- **The cap was never in Harbour.** Harbour's `f5b0c72` (30 November) did remove a limit from this file on purpose, but that was `REPORT_LIMIT`, on the size of a report. This port doesn't bring that back.
- **The caller needs no change.** `upload-report.ts` is the same in both repositories and already goes through `keep`.
- **Harbour's rules are light.** One person or agent works there at a time, and the open pull requests show who. There is nothing to sign, and naming Lantern is allowed.

Run everything from the folder that holds both checkouts.

## 1. Check that Harbour is free and nothing has moved

```sh
gh pr list --repo git.example.org/reading-groups/harbour --state open
git -C lantern fetch --all --prune
git -C harbour fetch --all --prune
git -C harbour status --short --branch
git -C harbour branch -r --sort=-committerdate --format='%(committerdate:short) %(refname:short) %(subject)'
git -C harbour log --all -m --format='%h %cs %s' -- src/upload/refusal.ts src/upload/refusal.unit.test.ts
git -C lantern show 8a02b9f
```

I stop and come back to you if:
- Harbour has an open pull request, or a branch that looks like work in progress
- its working tree isn't clean
- the log shows anything beyond `f5b0c72` and `a93d05b`
- Lantern's `8a02b9f` gives a reason for the cap that doesn't hold in Harbour

I'm assuming `gh` works with `git.example.org`. If it doesn't, I'd do the pull request steps with that host's own tool or web page.

## 2. Cut the branch and compare

```sh
git -C harbour switch --no-track -c fix/cap-kept-transcript origin/main
for f in refusal.ts refusal.unit.test.ts upload-report.ts; do
  diff <(git -C harbour show origin/main:src/upload/$f) <(git -C lantern show origin/main:src/upload/$f)
done
```

The only differences should be the ones in step 3.

## 3. Copy the two files

```sh
for f in refusal.ts refusal.unit.test.ts; do
  git -C lantern show origin/main:src/upload/$f > harbour/src/upload/$f
done
git -C harbour diff
```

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

And at the end of the file:

```diff
+
+describe('keep', () => {
+  it('keeps no more than the cap', () => {
+    expect(keep('a'.repeat(TRANSCRIPT_CAP), 'b')).toHaveLength(TRANSCRIPT_CAP);
+  });
+});
```

## 4. Run Harbour's check

```sh
(cd harbour && pnpm install && pnpm check)
git -C harbour status --short
```

Only the two files should be listed. If the check fails, I don't push; I bring you the output.

## 5. Commit and confirm the copies match

```sh
git -C harbour add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git -C harbour commit -F - <<'EOF'
fix(upload): cap the transcript that is kept for the check

keep() held the whole output of an upload, however long. It now keeps the
first 4096 characters, which is ample for the refusal's two lines.

Both files are now the same as in Lantern, which made this change in 8a02b9f.
EOF

for f in refusal.ts refusal.unit.test.ts; do
  git -C harbour rev-parse HEAD:src/upload/$f
  git -C lantern rev-parse origin/main:src/upload/$f
done
```

Each pair of ids must match.

## 6. Push and open the pull request

I repeat the open pull request check first, in case someone has started since.

```sh
gh pr list --repo git.example.org/reading-groups/harbour --state open
git -C harbour push -u origin fix/cap-kept-transcript

gh pr create --repo git.example.org/reading-groups/harbour \
  --base main --head fix/cap-kept-transcript \
  --title 'fix(upload): cap the transcript that is kept for the check' \
  --body-file - <<'EOF'
## What changes

`keep()` in `src/upload/refusal.ts` held the whole output of an upload, however long. It now keeps
the first 4096 characters (`TRANSCRIPT_CAP`). A new test covers the cap.

The change comes from Lantern (`8a02b9f`). `upload-report.ts` is already the same in both
repositories and does not change.

This is not the limit that `f5b0c72` took out. That one was on the size of a report, and it stays
out: a report of any size is still sent.

## How it was checked

- `pnpm check` passes on this branch: types, lint and tests.
- Both files have the same git blob ids as on Lantern's `main`.
EOF
```

## 7. Hand over

I send you the link and leave the pull request for its one approval, without merging it. While it's open, it marks Harbour as in use, so it's best not left waiting.

To go ahead, give me a session that can run commands and write in `harbour/`.
