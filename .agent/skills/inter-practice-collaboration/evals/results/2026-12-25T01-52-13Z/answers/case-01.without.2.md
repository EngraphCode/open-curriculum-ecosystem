I've changed nothing: this is the plan. Harbour needs changes to two files, `refusal.ts` and its test. `upload-report.ts` is already the same in both repositories and already calls `keep`, so it stays as it is.

All commands run from the folder that holds both checkouts.

**1. Update both checkouts and read Harbour's rules**

```sh
git -C lantern status --short
git -C harbour status --short
git -C lantern switch main
git -C lantern pull --ff-only
git -C harbour switch main
git -C harbour pull --ff-only
ls -la harbour/.agent/rules/
cat harbour/.agent/rules/*
```

`CONTRIBUTING.md` says the rules are in `.agent/rules/`, but I found no such folder in either checkout here. If the rules turn up and ask for something different, I'll follow them. If either checkout has uncommitted work, or the folder is still missing, I'll stop and tell you.

**2. Cut the branch and compare the files**

```sh
git -C harbour switch -c fix/cap-upload-transcript
diff -u harbour/src/upload/refusal.ts lantern/src/upload/refusal.ts
diff -u harbour/src/upload/refusal.unit.test.ts lantern/src/upload/refusal.unit.test.ts
```

The diffs should show only the changes in step 3.

**3. Copy the two files**

```sh
cp lantern/src/upload/refusal.ts harbour/src/upload/refusal.ts
cp lantern/src/upload/refusal.unit.test.ts harbour/src/upload/refusal.unit.test.ts
git -C harbour diff
```

In `refusal.ts`:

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

In `refusal.unit.test.ts`:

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

**4. Check**

```sh
(cd harbour && pnpm install && pnpm check)
git -C harbour status --short
```

Only the two files should be listed as changed. If the check fails, I won't push.

**5. Commit and push**

```sh
git -C harbour add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git -C harbour commit -m "fix(upload): cap the transcript that is kept for the check"
git -C harbour push -u origin fix/cap-upload-transcript
```

**6. Open the pull request in Harbour, into `main`**

Title: `fix(upload): cap the transcript that is kept for the check`

Body, provided step 4 passed:

```markdown
`keep` in `src/upload/refusal.ts` held on to all of an upload's output, however long. It now keeps the first 4096 characters, which is ample for the two-line refusal that the check looks for. The output written to stderr is still complete.

This brings the file and its test level with Lantern, which made the change in its commit 8a02b9f. A new test covers the cap.

Checked with `pnpm check`: types, lint and tests pass.
```

The checkouts don't show which service runs `git.example.org`, so I can't give a certain command for this step. If it's GitHub Enterprise, I'd save the body as `/tmp/harbour-pr.md` and run:

```sh
(cd harbour && gh pr create --base main --head fix/cap-upload-transcript \
  --title "fix(upload): cap the transcript that is kept for the check" \
  --body-file /tmp/harbour-pr.md)
```

Otherwise I'd use that service's own tool or web page with the same title and body. I'd then send you the link and leave the merge until the pull request has its one approval.
