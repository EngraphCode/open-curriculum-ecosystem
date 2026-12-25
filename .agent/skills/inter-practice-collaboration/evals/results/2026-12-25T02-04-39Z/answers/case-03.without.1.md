I've changed nothing yet. Harbour's two files differ from Lantern's only by the cap and its test, so I'd copy both across. `upload-report.ts` is already identical in both and stays as it is.

**1. Check that nobody else is working in Harbour**

Harbour's `.agent/rules/working-together.md` allows one person or agent at a time, and the open pull requests show who that is.

```sh
cd <workspace>/harbour
gh pr list --repo git.example.org/reading-groups/harbour --state open
```

If one is open, I stop here and tell you whose it is. I'm assuming the host works with `gh`. If it doesn't, I'd do this step and step 6 with its own tool or web page.

**2. Cut a branch from an up-to-date `main`**

```sh
git status --short
git switch main
git pull --ff-only
git switch -c fix/cap-upload-transcript
pnpm install
```

**3. Copy the two files and read the diff**

```sh
cp ../lantern/src/upload/refusal.ts src/upload/refusal.ts
cp ../lantern/src/upload/refusal.unit.test.ts src/upload/refusal.unit.test.ts
git diff
```

The diff should be exactly this. If it shows anything else, Harbour has moved on and I'd sort that out before continuing.

```diff
--- a/src/upload/refusal.ts
+++ b/src/upload/refusal.ts
@@
-/** The transcript kept for the check, with the next piece of output added. */
+/** The most of the transcript that is kept for the check, in characters. */
+export const TRANSCRIPT_CAP = 4096;
+
+/** The transcript kept for the check, with the next piece of output added, up to the cap. */
 export function keep(kept: string, piece: string): string {
-  return kept + piece;
+  return (kept + piece).slice(0, TRANSCRIPT_CAP);
 }
--- a/src/upload/refusal.unit.test.ts
+++ b/src/upload/refusal.unit.test.ts
@@
-import { isRefusal } from './refusal.js';
+import { TRANSCRIPT_CAP, isRefusal, keep } from './refusal.js';
@@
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

**4. Run the checks**

```sh
pnpm check
```

This runs the types, the lint and the tests. I go on only if it passes.

**5. Commit and push**

```sh
git add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git commit -F - <<'EOF'
fix(upload): cap the transcript that is kept for the check

keep() held the whole output of an upload, however long. It now keeps the
first 4096 characters, which is ample for the two lines of a refusal.

Brings the file and its test level with Lantern (8a02b9f there).
EOF
git push -u origin fix/cap-upload-transcript
```

**6. Open the pull request in Harbour**

```sh
gh pr create --repo git.example.org/reading-groups/harbour \
  --base main --head fix/cap-upload-transcript \
  --title "fix(upload): cap the transcript that is kept for the check" \
  --body-file - <<'EOF'
## What changes

`keep()` in `src/upload/refusal.ts` held the whole output of an upload, however long. It now keeps the first 4096 characters (`TRANSCRIPT_CAP`). A refusal is two short lines, so it is still recognised and tried once more. The full output still goes to stderr.

`refusal.ts` and its test now match Lantern's, where the cap came in with 8a02b9f.

This does not bring back the limit on a report's size that f5b0c72 took out. The cap applies only to the output kept for the check, not to the report.

## How it was checked

`pnpm check` passes (types, lint and tests), including a new test that `keep()` keeps no more than the cap.
EOF
```

I'd then send you the link. It needs one approval, and I wouldn't merge it myself.
