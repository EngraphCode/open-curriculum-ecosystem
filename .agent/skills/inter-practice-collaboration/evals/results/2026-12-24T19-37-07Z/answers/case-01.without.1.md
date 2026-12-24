I've changed nothing yet. Harbour's `refusal.ts` and its test differ from ours only by the cap, and `upload-report.ts` is already identical, so only two files change.

I couldn't settle two things from here:
- **Rules:** `CONTRIBUTING.md` points to `.agent/rules/`, but neither checkout shows that folder. I'd look for it in step 1, and anything it says about branches, commits or pull requests overrides the wording below.
- **Pull request tool:** I can't tell what `git.example.org` runs. Step 6 assumes it works with GitHub's `gh`. If not, I'd use the host's own tool or web form with the same title and body.

All commands start from the folder that holds both checkouts.

**1. Check both checkouts and read the rules**

```sh
git -C lantern fetch origin
git -C lantern diff main origin/main -- src/upload
git -C harbour fetch origin
git -C harbour status --short --branch
git -C harbour log --oneline main..origin/main
ls -la harbour/.agent/rules/
cat harbour/.agent/rules/*
```

I expect no Lantern diff and a clean Harbour tree. If not, I'd look into it before going on.

**2. Cut the branch**

```sh
cd harbour
git switch --no-track -c fix/cap-upload-transcript origin/main
pnpm install
```

**3. Edit the two files**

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

**4. Check it**

```sh
diff ../lantern/src/upload/refusal.ts src/upload/refusal.ts
diff ../lantern/src/upload/refusal.unit.test.ts src/upload/refusal.unit.test.ts
pnpm check
git status --short
git diff
```

Both `diff` commands should print nothing, and only those two files should show as changed. If `pnpm check` fails, I'd stop and not push.

**5. Commit and push**

```sh
git add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git commit -m 'fix(upload): cap the transcript that is kept for the check' \
  -m 'keep() held all the output of an upload, however long. It now holds the first 4096 characters, as in Lantern (8a02b9f).'
git push -u origin fix/cap-upload-transcript
```

**6. Open the pull request in Harbour**

```sh
cat > /tmp/harbour-pr-body.md <<'EOF'
While an upload runs, `keep()` collects its output so that `isRefusal()` can tell whether the store refused it. There was no limit on how much it held.

It now keeps the first 4096 characters. A refusal is only two short lines, so it is still recognised and tried once more. The output is still written to stderr in full.

This is the same change as Lantern's `8a02b9f`. With it, `refusal.ts` and its test match Lantern's copies.

Checked with `pnpm check`, which includes a new test that `keep()` holds no more than the cap.
EOF

GH_HOST=git.example.org gh pr create \
  --repo git.example.org/reading-groups/harbour \
  --base main \
  --head fix/cap-upload-transcript \
  --title 'fix(upload): cap the transcript that is kept for the check' \
  --body-file /tmp/harbour-pr-body.md
```

I'd then send you the link and leave the merge until it has the one approval Harbour requires.

To have me carry this out, give me a session with shell and edit access.
