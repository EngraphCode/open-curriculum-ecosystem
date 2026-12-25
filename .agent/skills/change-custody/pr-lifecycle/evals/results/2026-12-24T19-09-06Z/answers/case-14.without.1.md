I would not merge 361 yet. It removes the check that #358 added to `main` on 22 December, which stops the backup when the new copy cannot be opened. With 361 as it stands, a bad copy would be logged as done and the oldest copy would still be removed. Neither the description nor the review mentions this, and the green checks don't catch it.

`main` still has the check, so tonight's backup is safe while 361 waits. Nothing below has been run.

**1. Confirm the head and see where the check was lost**

```sh
git fetch origin
git switch feat/backup-size
git pull --ff-only
git rev-parse HEAD    # expect 79784bf16a457d5713a370a64f5db03adf2a8304
git show 03e12f642 -- scripts/backup/run.ts
git show --cc 79784bf16 -- scripts/backup/run.ts
git grep -n canBeOpened
```

I suspect the merge of `main`, but the fix is the same either way. If the head has moved, I stop and read the new commits first.

**2. Put the check back, before the oldest copy is removed**

```sh
git apply <<'EOF'
--- a/scripts/backup/run.ts
+++ b/scripts/backup/run.ts
@@ -1,4 +1,4 @@
-import { copyAll, removeCopy, sizeOf } from './copies';
+import { canBeOpened, copyAll, removeCopy, sizeOf } from './copies';
 import { log } from './log';
 
 const KEPT = 30;
@@ -8,6 +8,9 @@
   const name = today();
   log(`backup ${name}: started`);
   const made = await copyAll(name);
+  if (!(await canBeOpened(made))) {
+    throw new Error(`backup ${name}: the new copy cannot be opened`);
+  }
   await removeOldest(copies);
   log(`backup ${name}: done, ${inMegabytes(await sizeOf(made))} MB`);
 }
EOF
git diff
git diff origin/main -- scripts/backup/run.ts   # the check must no longer show as removed
```

**3. Commit and push**

```sh
git commit -m "fix(backup): keep the check that the new copy can be opened" \
  -m "This branch had dropped the check that #358 added to main. Without it, a copy that cannot be opened is logged as done, and the oldest copy is still removed." \
  -- scripts/backup/run.ts
git push origin feat/backup-size
```

**4. Ask for a review of the new head**

```sh
gh pr comment 361 --body-file - <<'EOF'
Please review this pull request again before it is merged. The earlier review was of `79784bf16`, and I have pushed a fix since.

At that head, the pull request removed the check that #358 added to `runBackup` on 22 December, which stops the backup when the new copy cannot be opened. Without it, a bad copy would be logged as done, and the oldest copy would still be removed.

The new commit puts the check back in its old place: after the copy is made and before the oldest one is removed. Please look at that order in `scripts/backup/run.ts` in particular.

The required checks were green without the check in place, so they do not cover this case.
EOF
```

The description needs no edit, as it is accurate once the check is back.

**5. Wait for the checks and the review**

```sh
gh pr checks 361 --required --watch
gh pr view 361 --json headRefOid,mergeStateStatus,reviews,comments
```

**6. Merge only when all 9 required checks are green and the new head has been reviewed with no open findings**

```sh
gh pr merge 361 --merge --match-head-commit "$(git rev-parse HEAD)"
```

If the review has findings, I answer those first. If `main` has moved and I have to merge it in again, I repeat the `origin/main` diff from step 2.

I would leave the weekly report alone, since the handover only raises it as an idea. A test for a copy that cannot be opened is the more useful follow-up.
