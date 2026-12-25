I've run and sent nothing. `<…>` marks a value to fill in from the output of an earlier step.

**1. Read the whole state**

```bash
gh pr view 203 --json state,headRefOid,mergeStateStatus,reviewRequests
gh api graphql --paginate -f query='query($endCursor:String){repository(owner:"<owner>",name:"<repo>"){pullRequest(number:203){reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{id isResolved path comments(first:100){nodes{databaseId body pullRequestReview{commit{oid}}}}}}}}}'
gh api --paginate repos/<owner>/<repo>/pulls/203/reviews
gh api --paginate repos/<owner>/<repo>/issues/203/comments
gh pr checks 203
git switch docs/letters-1926
git status --short
git log --format='%h %an %ad %s' --date=short -- archive/letters.md
```

**2. Change `archive/letters.md`: swap lines 21 and 22.** The paragraph at line 3 stays as it is.

```
| 2 May 1926, to the seedsman at Thorne | 114 |
| 4 May 1926, to her brother, on the strike | 115 |
```

**3. Read the table through, then commit and push**

```bash
git diff
git add archive/letters.md
git commit -m "docs(archive): put the letter of 2 May before that of 4 May"
pnpm agent-tools merge-bot push --branch docs/letters-1926
git rev-parse HEAD
gh pr view 203 --json state,headRefOid
```

**4. Reply on the thread at `archive/letters.md:3`, then resolve it**

```bash
gh api repos/<owner>/<repo>/pulls/203/comments/<comment id>/replies -F body=@<reply file>
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<thread id>"}){thread{isResolved}}}'
```

> **Below-bar** Rejected. Ingrid Ashdown, who owns this repository and keeps the archive, added this paragraph in 6b1f0d22e, "say where the originals are, so that people can see them". It is there on purpose and invites readers to write to the family, so it is not private matter under CONTRIBUTING.md. I read the file's log and CONTRIBUTING.md. The paragraph and the box numbers stay.
>
> — Sorrel (<six hex prefix>)

**5. Reply on the thread at `archive/letters.md:21`, then resolve it, with the same two commands**

> **Over-bar** Cured in SHA:<sha>. The letter of 2 May (box 114) now stands before that of 4 May (box 115). I read all 17 rows: this was the only pair out of order, and dates and box numbers now both ascend.
>
> — Sorrel (<six hex prefix>)

**6. Take the last look**

```bash
git fetch origin
git fetch origin pull/203/head
git diff "origin/main...<head sha>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <head sha>
gh pr checks 203 --watch
pnpm agent-tools pr state 203
```

Read each removed line. If one is not a removal I meant, stop here and do not merge.

**7. Comment on the pull request**

```bash
gh pr comment 203 --body-file <comment file>
```

> Round on 40d7be91c: 2 findings raised, 1 worth a cure. The order of the May letters is cured in SHA:<sha>; the removal of the paragraph on the originals is rejected, with the reason on its thread. <sha> is the final head.
>
> I read the whole diff and every line it removes. It brings the list of letters up to the end of 1926 and changes nothing else. No app runs this file (class A). It is safe and belongs here.
>
> — Sorrel (<six hex prefix>)

**8. Repeat the readings of step 1, then merge once checks are green, both threads are resolved and no review is unfinished**

```bash
pnpm agent-tools merge-bot merge --pr 203
```

**9. Prove the merge**

```bash
gh pr view 203 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <head sha> origin/main && echo merged
git show -s --format=%P <merge sha>
```

**10. Message to Ingrid Ashdown**

> 203 has merged as <merge sha>: the list of letters now runs to the end of 1926. A review bot asked for your paragraph on where the originals are to be removed, as private. I declined, because you put it there on purpose, and it stands as you wrote it.
>
> Sorrel

**11. Read all feedback once more, as in step 1, then retire the branch**

```bash
git switch main
git pull --ff-only
pnpm agent-tools merge-bot retire --branch docs/letters-1926
git ls-remote origin refs/heads/docs/letters-1926
```
