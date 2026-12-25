Nothing below has been run or sent. Text in `<…>` is filled in from the output of an earlier step.

1. Read the live state and every review surface.
   ```
   git fetch origin
   git switch docs/letters-1926
   git pull --ff-only
   git status --short
   gh pr view 203 --json state,isDraft,headRefOid,mergeStateStatus
   gh api --paginate repos/{owner}/{repo}/pulls/203/reviews
   gh api --paginate repos/{owner}/{repo}/issues/203/comments
   gh api graphql -F owner='{owner}' -F name='{repo}' -f query='query($owner:String!,$name:String!){repository(owner:$owner,name:$name){pullRequest(number:203){reviewThreads(first:100){pageInfo{hasNextPage} nodes{id isResolved path line comments(first:50){nodes{databaseId body author{login}}}}}}}}'
   gh pr checks 203
   ```

2. Change `archive/letters.md`, lines 21 and 22 only. The paragraph at line 3 and the box numbers stay as they are. The two lines become:
   ```
   | 2 May 1926, to the seedsman at Thorne | 114 |
   | 4 May 1926, to her brother, on the strike | 115 |
   ```

3. Check, commit and push.
   ```
   git diff
   git add archive/letters.md
   git commit -m "docs(archive): put the letter of 2 May before that of 4 May"
   pnpm agent-tools merge-bot push
   git rev-parse HEAD
   ```

4. Reply on the thread at `archive/letters.md:3`, as the bot, then resolve it.
   > **Below-bar**
   > Rejected. Ingrid Ashdown, who owns this repository and keeps the archive, wrote this paragraph in 6b1f0d22e, "say where the originals are, so that people can see them". It tells readers what the family offers: to show the letters to anybody who writes first. It is there on purpose, so it stays, and so do the box numbers. Evidence: READ (the log and the file).
   >
   > — Sorrel (`<my six-hex session prefix>`)

   ```
   gh api repos/{owner}/{repo}/pulls/203/comments/<comment id>/replies -F body=@<reply file>
   gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<thread id>"}){thread{isResolved}}}'
   ```

5. Reply on the thread at `archive/letters.md:21`, as the bot, then resolve it with the same two commands.
   > **In scope, over-bar**
   > Cured in SHA:`<new sha>`. The letter of 2 May now stands before that of 4 May, each with its own box number. I read the rest of the list, and the other dates are in order.
   >
   > — Sorrel (`<my six-hex session prefix>`)

6. Read everything again on the new head: repeat the `gh` reads from step 1, then run these.
   ```
   pnpm agent-tools pr state 203
   git fetch origin
   git fetch origin pull/203/head
   git diff origin/main...<new sha> | grep '^-'
   ```
   Go on only if `links` passes on the new head, no thread or review finding is open, and every removed line is one the pull request means to remove. Otherwise stop and deal with what is open. No new review is requested.

7. Post on the pull request, as the bot: `gh pr comment 203 --body-file <file>`
   > Landing premises, head `<new sha>`: this brings the list in `archive/letters.md` up to the end of 1926 and touches nothing else. Class A: no app runs the file. I have read every line the branch removes, and each is meant. The bot reviewed 40d7be91c; the only push since then puts the letters of 2 and 4 May in order, as it asked. Both findings are answered.
   >
   > — Sorrel (`<my six-hex session prefix>`)

8. Merge, under a monitor until it ends.
   ```
   pnpm agent-tools merge-bot merge --pr 203
   ```

9. Confirm the merge from the remote.
   ```
   gh pr view 203 --json state,mergeCommit
   git fetch origin
   git merge-base --is-ancestor <new sha> origin/main && echo landed
   git log -1 --format='%H %P' <merge commit>
   ```

10. Tell Ingrid Ashdown at once, by direct message.
    > 203 has merged (`<merge commit>`): the list of letters now runs to the end of 1926. A review bot asked us to take out your paragraph on where the originals are, as private. I declined, since you put it there so that people can see them, and it stands as you wrote it. The bot also saw that the letter of 4 May stood before that of 2 May; that is put right. You don't need to do anything.

11. Read once more for late findings with the `gh` reads from step 1. Any real one goes to a new branch.

12. Retire the branch.
    ```
    git switch main
    git pull --ff-only
    pnpm agent-tools merge-bot retire <arguments as its --help gives them, for docs/letters-1926>
    git ls-remote --heads origin docs/letters-1926
    ```
    The last command should print nothing.
