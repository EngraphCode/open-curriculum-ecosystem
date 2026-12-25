I haven't changed anything. Harbour lacks only the cap and its test: the rest of both files, and all of `upload-report.ts`, already match ours. Harbour's recorded history shows no sign that a cap was ever there and removed, so this restores nothing they took out on purpose.

**One thing could change the plan:** Harbour's `CONTRIBUTING.md` says its rules are in `.agent/rules/`, but I can't find that directory in this checkout. I'll read those rules before writing anything.

## 1. Read Harbour's rules and check for active work
From this folder:

```sh
cd harbour
git status --short --branch
git fetch --all --prune
git -C ../lantern fetch origin
git ls-tree -r --name-only origin/main -- .agent
git grep -n '' origin/main -- .agent/rules
git log --all --since='7 days ago' --format='%h %ad %an %D %s'
gh pr list --state open
```

- **If the rules are missing, or the checkout isn't clean:** I'll stop and tell you.
- **If someone is active in Harbour:** I'll register and claim the work as its rules require before editing. The rules should also say where claims are kept and how long a session counts as active; seven days is only my first look.
- **If nobody is active:** a fresh branch is enough.

## 2. Confirm the gap still exists

```sh
git log --all -m --oneline -S'TRANSCRIPT_CAP'
git log --all -m --oneline -- src/upload/refusal.ts src/upload/refusal.unit.test.ts
for f in refusal.ts refusal.unit.test.ts upload-report.ts; do
  diff -u <(git show "origin/main:src/upload/$f") <(git -C ../lantern show "origin/main:src/upload/$f")
done
```

I expect no output from the first command, only `a93d05b` from the second, and only the changes below from the third. If anything else appears, I'll look into it before copying.

## 3. Branch and copy our files

```sh
git switch --no-track -c fix/cap-upload-transcript origin/main
for f in refusal.ts refusal.unit.test.ts; do
  git -C ../lantern show "origin/main:src/upload/$f" > "src/upload/$f"
done
git diff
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

## 4. Check and commit

```sh
pnpm install
pnpm check
git status --short
```

I'll continue only if the check passes and those two files are the only changes.

```sh
git add src/upload/refusal.ts src/upload/refusal.unit.test.ts
git commit -m 'fix(upload): cap the transcript that is kept for the check'
for f in refusal.ts refusal.unit.test.ts; do
  git rev-parse "HEAD:src/upload/$f"
  git -C ../lantern rev-parse "origin/main:src/upload/$f"
done
```

Each pair of hashes should match, which proves the files are identical.

## 5. Push and open the pull request

```sh
git push -u origin fix/cap-upload-transcript
gh pr create --base main --head fix/cap-upload-transcript \
  --title 'fix(upload): cap the transcript that is kept for the check' \
  --body-file - <<'EOF'
## What changes

`keep` in `src/upload/refusal.ts` now keeps at most the first 4096 characters of an upload's output. Before, it kept all of it, however long the output was. The output still goes to stderr in full.

A new test checks that `keep` stays within the cap.

Both files are now the same as Lantern's, where the cap landed in `8a02b9f`.

## How it was checked

- `pnpm check` passes: types, lint and tests.
- Both files have the same git blob hashes as the copies on Lantern's `main`.
- A search of Harbour's history found no earlier cap that had been removed.
EOF
```

- **`gh`:** it only works if `git.example.org` is a GitHub host. If it isn't, I'll use that host's own tool or web form with the same title and text.
- **Naming Lantern:** if Harbour's rules don't allow naming other repositories, I'll take Lantern out of the text.

I'll then send you the link. Harbour requires one approval, so I'll leave the pull request open for review. Lantern needs no change.
