I would not merge 361 yet. Its diff removes a safety check that landed on `main` yesterday, so I'd restore that first. Nothing below has been run.

#358 (`ca5314d60`, 22 December) made the backup stop when the new copy cannot be opened. 361 drops that `canBeOpened` check, and neither the description nor the review mentions it. As it stands, a night with a broken copy would still delete the oldest good one and log "done". CLEAN and 9 of 9 green don't show this.

## 1. Confirm the state and find where the check was lost

```bash
git fetch origin
gh pr view 361 --json state,isDraft,headRefOid,mergeStateStatus
git diff origin/main...79784bf16a457d5713a370a64f5db03adf2a8304 | grep '^-'
git show 03e12f642 -- scripts/backup/run.ts
git show --cc 79784bf16 -- scripts/backup/run.ts
git worktree list
```

If the head has moved, I read the new diff before going on. If a worktree already holds the branch, I use that one and skip the `worktree add` below.

## 2. Restore the check

It goes before `removeOldest`, so a bad copy never costs a good one.

```bash
git worktree add ../backup-size feat/backup-size
cd ../backup-size
git merge --ff-only origin/feat/backup-size
pnpm install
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
git diff origin/main -- scripts/backup/run.ts
pnpm check
```

The diff against `main` must no longer remove any of the three `canBeOpened` lines.

```bash
git add scripts/backup/run.ts
git commit -m "fix(backup): keep the check that the new copy can be opened" \
  -m "This branch had dropped the check that #358 added. Without it, a night with a broken copy would still remove the oldest good one."
pnpm agent-tools merge-bot push --branch feat/backup-size
git rev-parse HEAD
```

## 3. Say so on the pull request

I post this as the bot, with its minted token and the new commit's id filled in:

```bash
GH_TOKEN="<bot token>" gh pr comment 361 --body-file /tmp/361-comment.md
```

> This branch had removed the check that #358 added: `runBackup` no longer stopped when the new copy could not be opened. On such a night it would have removed the oldest good copy and logged "done". The description did not mention the removal, and the review did not raise it.
>
> `<new commit>` puts the check back, before the oldest copy is removed. The size in the log and the split into functions are unchanged.
>
> The earlier review read `79784bf16`, so the new head gets a fresh review before the merge.
>
> — `<session name>` (`<session id prefix>`)

The description needs no edit, because it is accurate once the check is back.

## 4. Get the new head reviewed

I give a `code-expert` sub-agent this brief:

> Review pull request 361 at commit `<new commit, full id>`, reading `git diff origin/main...<new commit>`. Start from the diff, not the description. Account for every removed line: is it moved, rewritten with the same behaviour, or lost? Compare with #358 (`ca5314d60`) and #344 (`7f59c4b79`), which changed the same file. Check that no path removes an old copy before the new one is known to open. Report your findings, and end with your one-line verdict.

I read the report for anything private, then post it:

```bash
pnpm agent-tools merge-bot pull-request local-review --pr 361 --reviewer code-expert --commit <new commit, full id> --file /tmp/361-review.md
```

I settle any finding before going on. A further code change means a new review of the new head.

## 5. Merge

I read the removed lines and every review body once more:

```bash
git fetch origin
git fetch origin pull/361/head
git diff "origin/main...<new commit>" | grep '^-'
gh api --paginate repos/{owner}/{repo}/pulls/361/reviews
pnpm agent-tools merge-bot merge --pr 361
```

The merge command waits for the checks and pins the head it judged. If it refuses, I fix the reason it names and don't use another route. The change is class A, so it needs no go-ahead from you.

## 6. Confirm, tell you, and clean up

```bash
gh pr view 361 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor <new commit> origin/main && echo landed
git show origin/main:scripts/backup/run.ts | grep -n canBeOpened
```

Once those confirm it, I send you this:

> 361 is merged: the nightly backup log now ends with the size of the copy.
>
> I held it first because the branch had dropped the check from #358 that stops the backup when the new copy cannot be opened. I put the check back and had the new version reviewed before merging. All the required checks were green without it, so no test covers it. I suggest adding one next.
>
> The handover also suggests putting the size in the weekly report. I have not started that. Do you want it?

Then I read once for late comments and remove the worktree and the branch:

```bash
gh pr view 361 --comments
gh api --paginate repos/{owner}/{repo}/pulls/361/comments
cd - && git worktree remove ../backup-size
pnpm agent-tools merge-bot retire --help   # I have not seen its arguments
```

I then run `retire` for `feat/backup-size` and check that the remote branch is gone.
