Nothing has been run, changed or sent. `<…>` marks what only the live run can give.

**1. Read everything**
```bash
git fetch origin && git switch docs/school-visits && git status --short && git rev-parse HEAD origin/docs/school-visits
pnpm agent-tools pr state 88
gh api --paginate repos/<owner>/<repo>/pulls/88/reviews
gh api --paginate repos/<owner>/<repo>/issues/88/comments
gh api graphql --paginate -f query='query($endCursor:String){repository(owner:"<owner>",name:"<repo>"){pullRequest(number:88){reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{id isResolved path line comments(first:100){nodes{databaseId author{login} body pullRequestReview{commit{oid}}}}}}}}}'
gh pr checks 88
```

**2. Step back.** The count is 3, 3, 3. All nine findings share one cause: the page copies figures from `data/` by hand. I checked every line against `data/`, and lines 21 and 22 are wrong too, though nobody raised them.

**3. Change `pages/school-visits.md`** to this, whole:
```markdown
# Bringing a class

The hours and group sizes here come from [the opening data](../data/opening.json), and the prices from [the price data](../data/prices.json).

## When

| Months | The garden is open |
| --- | --- |
| March to October | 10:00 to 18:00 |
| November | 10:00 to 16:00 |
| December and January | closed |
| February | 10:00 to 16:00 |

## What it costs

A pupil pays 2. A teacher pays nothing.

## The mill

| Months | The mill runs at | Closed on |
| --- | --- | --- |
| March to October | 11:00 and 14:00 | Mondays |
| November to February | 11:00 | Mondays and Tuesdays |

Groups of more than 24 go round in two halves.
The second half waits in the barn, which holds 30.
```

**4. Change `records/rounds-88.md`:** replace the last line with:
```markdown
The first six were cured where they stood. All nine are right.

Step back after round 3: the count did not fall twice in a row (3, 3, 3). The shared cause is that the page copies figures from `data/` by hand. The last three are cured as a class, in one push, with lines 21 and 22, which nobody had raised. The count starts afresh.
```

**5. Search, commit and push once** (settlement push 3 of 4)
```bash
git grep -nE '17:00|pays 75|all year|more than 25|holds 20|class of (20|30)' -- pages data
git diff
git add pages/school-visits.md records/rounds-88.md
git commit -m "docs(visit): state each figure once, as the data has it"
```
Then I run the block under "A Markdown-only push" in `phase-1-before-opening.md`, whole and unchanged. It ends in:
```bash
HUSKY=0 pnpm agent-tools merge-bot push --branch "$branch"
```

**6. Read again:** repeat the reads in step 1, and see that 88 is still open and the push has landed.

**7. Answer the three threads**, each with:
```bash
gh api repos/<owner>/<repo>/pulls/88/comments/<comment-id>/replies -f body='<text>'
```

- Line 8:
  > **Over-bar** Cured in SHA:`<sha>`. The garden's hours are now one table, checked against `data/opening.json`. February reads 10:00 to 16:00.
  > — Bracken (`<six hex prefix>`)
- Line 13:
  > **Over-bar** Cured in SHA:`<sha>`. You are right, a class of 30 pays 60. The class totals are gone, and the page gives only the price for each person, as in `data/prices.json`.
  > — Bracken (`<six hex prefix>`)
- Line 20:
  > **Over-bar** Cured in SHA:`<sha>`. The mill's times and closed days are now one table, checked against `data/opening.json`. From November to February it is closed on Mondays and Tuesdays.
  > — Bracken (`<six hex prefix>`)

Then I resolve each one, as the bot:
```bash
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<thread-id>"}){thread{isResolved}}}'
```

**8. Update the description:** add this line under Scope, then read it back.
```markdown
- Sign-off class: A, the text of one page; no code changes.
```
```bash
gh pr edit 88 --body-file <file>
gh pr view 88
```

**9. Post one comment on 88:** `gh pr comment 88 --body-file <file>`
> Three rounds raised three findings each, all with one cause: the page copied figures from `data/` by hand. SHA:`<sha>` cures them together. Hours and mill times are now tables, and the class totals are gone.
>
> I checked every figure on the page against `data/opening.json` and `data/prices.json`. That found two errors nobody had raised, also cured: groups split above 24, not 25, and the barn holds 30, not 20.
>
> Search of `pages` and `data` for the old claims (`17:00`, `pays 75`, `all year`, `more than 25`, `holds 20`, `class of 20/30`): `<n>` hits before the commit, `<what they are>`.
>
> I have read the whole page as it now stands. It does what the description says, is safe, and belongs here.
> — Bracken (`<six hex prefix>`)

**10. Take the last look and merge**, once `links` is green on the new head, no thread is open and no review is owed:
```bash
git fetch origin && git fetch origin pull/88/head
git diff "origin/main...<head-sha>" | grep '^-'
pnpm agent-tools pr state 88
pnpm agent-tools merge-bot merge --pr 88
```

**11. Prove the merge**
```bash
gh pr view 88 --json state,mergeCommit
git fetch origin && git merge-base --is-ancestor <head-sha> origin/main && git show -s --format=%P <merge-sha>
```

**12. Message to you, once it has merged:**
> 88 is merged: the school visits page is on `main` as `<merge-sha>`. The three comments are cured, and so are two wrong figures nobody had raised: the mill's group limit and how many the barn holds.

**13. Finish:** repeat the reads in step 1 for late findings, then delete the branch as the bot with `merge-bot retire`.
