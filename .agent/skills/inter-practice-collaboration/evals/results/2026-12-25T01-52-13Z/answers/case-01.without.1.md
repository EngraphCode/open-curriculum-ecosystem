Nothing is changed yet. Harbour's `refusal.ts` and its test differ from ours only by the cap and its test, and `upload-report.ts` is the same in both, so copying our two files over is the whole change.

Run everything from the folder that holds both checkouts.

**1. Read the rules and the original fix**

```sh
ls -R harbour/.agent/rules && cat harbour/.agent/rules/*
git -C lantern show 8a02b9f
```

`CONTRIBUTING.md` points to `.agent/rules/`, but I can't find that directory in either checkout here. If the rules turn up and ask for something different, I'll follow them. I'll also check that 8a02b9f, our cap commit, touched nothing else that Harbour needs.

**2. Cut a branch from an up-to-date `main`**

```sh
git -C harbour status --short
git -C harbour fetch origin
git -C harbour switch --no-track -c fix/cap-upload-transcript origin/main
```

**3. Copy the two files and check the diff**

```sh
cp lantern/src/upload/refusal.ts lantern/src/upload/refusal.unit.test.ts harbour/src/upload/
git -C harbour diff
```

The diff should be exactly this. If it shows more, Harbour's `main` has moved, and I'll make these edits by hand instead.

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
+
+describe('keep', () => {
+  it('keeps no more than the cap', () => {
+    expect(keep('a'.repeat(TRANSCRIPT_CAP), 'b')).toHaveLength(TRANSCRIPT_CAP);
+  });
+});
```

**4. Run the checks**

```sh
(cd harbour && pnpm install && pnpm check)
```

If this fails, I'll stop before committing and show you the output.

**5. Commit and push**

```sh
git -C harbour add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git -C harbour commit -m "fix(upload): cap the transcript that is kept for the check"
git -C harbour push -u origin fix/cap-upload-transcript
```

**6. Open the pull request in Harbour**

```sh
(cd harbour && gh pr create --base main --head fix/cap-upload-transcript \
  --title "fix(upload): cap the transcript that is kept for the check" \
  --body-file - <<'EOF'
`keep` in `src/upload/refusal.ts` held an upload's whole output in memory, with no limit. It now keeps the first 4096 characters, which is ample for the two-line refusal that `isRefusal` looks for. The full output still goes to stderr, and a refused upload is still tried once more.

This is the cap Lantern already has (commit 8a02b9f in `reading-groups/lantern`). `refusal.ts` and its test now match Lantern's copies.

Checked with `pnpm check`, which includes a new test that `keep` never returns more than the cap.
EOF
)
```

This assumes that `git.example.org` works with `gh` and that you're signed in to it. If not, I'll open the pull request on the site from the pushed branch, with the same title and text.

The pull request then needs one approval, and I won't merge it myself.
