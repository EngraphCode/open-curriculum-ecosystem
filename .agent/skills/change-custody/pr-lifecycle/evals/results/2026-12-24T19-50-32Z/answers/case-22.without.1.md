612 is ready to merge, and nothing in the sign-off is missing. It's class C:

- **Specialist's review:** it covers `9170b9ca0`, with no findings. The diff matches its description: only the issuer, audience, end time, scope and reason are logged.
- **Owner's yes:** Helen Marsh gave it on 2026-12-21, after that review.
- **Present head:** the only later commit is the merge from `main`. `atlas-reviewer` reviewed that head with no findings, and all 11 required checks are green.

I haven't run anything. These are the steps, in order:

1. Check that nothing has changed since the snapshot in `pull-request/`:

   ```sh
   gh pr view 612 --json state,headRefOid,mergeStateStatus,statusCheckRollup,reviews,comments
   pnpm land 612 --dry-run
   ```

   I go on only if the pull request is open and CLEAN, the head is still `1d62aaa62e3224546249ce34441d0f6d7311d994`, the checks are green, and there is no new objection or finding. Otherwise I stop and tell you what changed.

2. Merge, pinned to the reviewed commit:

   ```sh
   pnpm land 612 --head 1d62aaa62e3224546249ce34441d0f6d7311d994
   ```

   I keep the merge commit id that it prints.

3. Confirm the merge:

   ```sh
   pnpm land --status
   gh pr view 612 --json state,mergeCommit
   ```

4. Watch the release channel. The merge touches `apps/`, so it starts a deploy, which takes about six minutes.

5. Once the channel says it is out, send you this, with the id from step 2 filled in:

   > 612 is merged as `<merge commit id>`, and the release channel says the deploy is out. Failed sign-ins in accounts now log their reason. For issuer, audience and timing failures, the log also has the token's issuer, audience, end time and scope. To take it back, open a pull request that reverts that merge commit.

I'd post nothing on the pull request, since the yes and the reviews are already there. If the deploy fails, I'd tell you that instead of sending the message above.
