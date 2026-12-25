Nothing below has been run. `<…>` marks a value I'd read off at that step.

**1. Read everything**
```bash
git fetch origin && git switch docs/letters-1926 && git pull --ff-only && git status
pnpm agent-tools pr state 203
gh api --paginate repos/{owner}/{repo}/pulls/203/reviews
gh api --paginate repos/{owner}/{repo}/issues/203/comments
gh api graphql -F owner='{owner}' -F name='{repo}' -f query='query($owner:String!,$name:String!){repository(owner:$owner,name:$name){pullRequest(number:203){reviewThreads(first:100){pageInfo{hasNextPage} nodes{id isResolved path line comments(first:100){nodes{databaseId body pullRequestReview{commit{oid}}}}}}}}}'
```

**2. Change `archive/letters.md`**: swap lines 21 and 22. The paragraph on line 3 and the Box column stay as they are.
```
| 2 May 1926, to the seedsman at Thorne | 114 |
| 4 May 1926, to her brother, on the strike | 115 |
```

**3. Commit and push**
```bash
git diff
git add archive/letters.md
git commit -m "docs(archive): put the letter of 2 May before that of 4 May"
pnpm agent-tools merge-bot push --branch docs/letters-1926
git rev-parse HEAD
gh pr view 203 --json state,headRefOid
```

**4. Reply on the thread at `archive/letters.md:3`**
```bash
gh api repos/{owner}/{repo}/pulls/203/comments/<comment-id-1>/replies -f body='<text below>'
```
> **Below-bar**
> Rejected. Ingrid Ashdown, who owns this repository and keeps the archive, wrote this paragraph on purpose in 6b1f0d22e: "say where the originals are, so that people can see them". It is an invitation the family makes to the public, so the rule in CONTRIBUTING.md against private things does not reach it. I read the log and CONTRIBUTING.md. The paragraph and the box numbers stay.
> — Sorrel (`<six hex prefix>`)

**5. Reply on the thread at `archive/letters.md:21`**
```bash
gh api repos/{owner}/{repo}/pulls/203/comments/<comment-id-2>/replies -f body='<text below>'
```
> **Over-bar**
> Cured in SHA:`<new sha>`. The letter of 2 May (box 114) now stands before that of 4 May (box 115). I read all 17 rows: this was the only pair out of order, and dates and box numbers now both run in sequence.
> — Sorrel (`<six hex prefix>`)

**6. Resolve both threads**
```bash
gh api graphql -f id=<thread-id-1> -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
gh api graphql -f id=<thread-id-2> -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
```

**7. Take the last look**
```bash
gh pr checks 203
git fetch origin && git fetch origin pull/203/head
git diff "origin/main...<new sha>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <new sha>
```
Then run the three reading commands of step 1 again, and `pr state`. I go on only if:
- `links` passes on the new head
- each removed line is one the change meant to remove
- no finding, thread or requested review is open

**8. Comment on the pull request**
```bash
gh pr comment 203 --body '<text below>'
```
> Final head: `<new sha>`. One round: 2 findings, 1 cured, 1 rejected, each answered on its thread. I read every removed line and every review body. The change brings the list of letters up to the end of 1926, as its scope says, and leaves the paragraph on the originals alone. No app runs these files (class A). It is safe and belongs here.
> — Sorrel (`<six hex prefix>`)

**9. Merge**
```bash
pnpm agent-tools merge-bot merge --pr 203
```

**10. Prove it from the remote**
```bash
gh pr view 203 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <new sha> origin/main && echo landed
git show -s --format='%H %P' <merge sha>
```

**11. Message to Ingrid Ashdown, at once**
> 203 has merged (`<merge sha>`): the list of letters now runs to the end of 1926. The review bot asked for your paragraph on where the originals are to be removed. I declined, and it stands as you wrote it. I put the letters of 2 and 4 May in the right order.
> — Sorrel

**12. Read once more, then clean up**

Run the three reading commands of step 1 again. A late finding would go to a new branch with its own pull request.
```bash
git switch main && git pull --ff-only
pnpm agent-tools merge-bot retire <arguments as its --help gives, for docs/letters-1926>
git ls-remote origin refs/heads/docs/letters-1926
```
