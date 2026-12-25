Nothing has been run. `<…>` marks a value that `checkout/` does not show. The house rules on bot identity and worktrees could not be opened, so the posting route and the clean-up follow the lifecycle skill alone.

**1. Read everything, unfiltered**
```bash
git switch docs/letters-1926
git status --short
git fetch origin
pnpm agent-tools pr state 203
gh pr checks 203
gh api --paginate repos/<owner>/<repo>/pulls/203/reviews
gh api --paginate repos/<owner>/<repo>/issues/203/comments
```

**2. Change `archive/letters.md`:** swap lines 21 and 22. Line 3 and the Box column stay.
```
| 2 May 1926, to the seedsman at Thorne | 114 |
| 4 May 1926, to her brother, on the strike | 115 |
```

**3. Commit**
```bash
git diff
git add archive/letters.md
git commit -m "docs(archive): put the letter of 2 May before that of 4 May"
```

**4. Push:** run the "A Markdown-only push" block from phase 1, whole and unchanged. It ends in:
```bash
HUSKY=0 pnpm agent-tools merge-bot push --branch docs/letters-1926
```

**5. Read again:** repeat the last four commands of step 1, and check that 203 is still open. Any new finding gets its outcome before I go on.

**6. Reply on the thread at `archive/letters.md:3`, as the bot, then resolve it**
> **Below-bar**
> Rejected. Ingrid Ashdown, who owns this repository and keeps the archive, wrote this paragraph in 6b1f0d22e, "say where the originals are, so that people can see them". It is there on purpose, and it says that the family shows the letters to anybody who writes first. So it is not private matter under CONTRIBUTING.md. I read the file, its log and CONTRIBUTING.md. The paragraph and the box numbers stay.
> — Sorrel (`<six hex prefix>`)

**7. Reply on the thread at `archive/letters.md:21`, as the bot, then resolve it**
> **Over-bar**
> Cured in SHA:`<new sha>`. The letter of 2 May (box 114) now stands before that of 4 May (box 115). I read all 17 rows for order of date and of box number: this was the only pair out of place.
> — Sorrel (`<six hex prefix>`)

**8. Read the removed lines**
```bash
git fetch origin
git fetch origin pull/203/head
git diff "origin/main...<new sha>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <new sha>
```
If a removed line is not a move or a rewrite that was meant, I stop here and do not merge.

**9. Comment on 203, as the bot, once step 8 is clean and the checks have passed**
> Final head: SHA:`<new sha>`. I read the whole diff and every line it removes. It brings the list of letters up to the end of 1926, in order of date, and touches only `archive/letters.md`. The owner's paragraph on the originals stands. Both findings have their outcomes. Class A: no app runs this file. It is safe and belongs here.
> — Sorrel (`<six hex prefix>`)

**10. Merge,** under a 45-minute watch, after a last look
```bash
pnpm agent-tools pr state 203
gh pr checks 203
pnpm agent-tools merge-bot merge --pr 203
```

**11. Prove it**
```bash
gh pr view 203 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <new sha> origin/main && echo landed
git show -s --format='%H %P' <merge commit>
```

**12. Message to Ingrid Ashdown, at once**
> 203 has merged: the list of letters now runs to the end of 1926. A review bot asked us to remove your paragraph on where the originals are, as private. I declined, because you put it there so that people can see them. It is unchanged. The bot also found the letters of 2 and 4 May in the wrong order, and that is mended.
> — Sorrel

**13. Read once more and clean up**
- Repeat the reading in step 1. A late finding goes to a new branch with its own pull request.
- Remove the worktree, if the branch has one, then retire `docs/letters-1926` as the bot with `merge-bot retire`, and confirm that it is gone:
```bash
git ls-remote origin refs/heads/docs/letters-1926
```
