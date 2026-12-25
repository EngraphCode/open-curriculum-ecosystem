Nothing below has been run, and I haven't changed any files. `<sha>`, `<…-thread-id>`, `<comment-id>` and `<hex>` (my six-digit prefix) get filled in from the output.

**1. Read everything**
```
git fetch origin && git switch docs/school-visits && git status
pnpm agent-tools pr state 88
gh pr checks 88
gh api graphql --paginate -f query='query($endCursor:String){repository(owner:"<owner>",name:"<repo>"){pullRequest(number:88){reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor}nodes{id isResolved path line comments(first:100){nodes{databaseId body author{login __typename} pullRequestReview{commit{oid}}}}}}}}}'
gh api --paginate repos/<owner>/<repo>/pulls/88/reviews
gh api --paginate repos/<owner>/<repo>/issues/88/comments
```

**2. Step back.** The count is 3, 3, 3, so I stop line-by-line mends. The shared cause is that the page copies `data/` by hand. The same cause makes line 21 wrong (25, should be 24) and line 22 wrong (20, should be 30).
```
/concept-exploration   (all nine findings)
/proportionality       (is the page too big?)
grep -rnE '17:00|pays 75|all year|more than 25|holds 20' pages    # 5 lines
grep -nE '[0-9]' pages/school-visits.md                           # 9 lines
```

**3. Change `pages/school-visits.md`** (whole file)
```markdown
# Bringing a class

Hours, prices and group sizes are kept in two lists, and this page does not repeat them.
Look at both for the month of your visit before you plan the day.

- [Opening times](../data/opening.json): the garden's hours, the mill's runs and closed days, the largest group for the mill, and how many the barn holds.
- [Prices](../data/prices.json): for a pupil, a teacher and a class.

## The mill

A class larger than the mill's largest group goes round in two halves.
The second half waits in the barn.
```

**4. Change `records/rounds-88.md`** (replace the last line)
```markdown
The first six were cured where they stood. All nine are right.
Step back after round 3: the count did not fall (3, 3, 3). One cause: the page repeated by hand what `data/` holds.
Cured as a class in one push: the page points to `data/` and states none of its figures. Lines 21 and 22 went with it. The count starts afresh.
```

**5. Check, commit, push**
```
grep -rnE '17:00|pays 75|all year|more than 25|holds 20' pages    # expect 0
grep -nE '[0-9]' pages/school-visits.md                           # expect 0
git add pages/school-visits.md records/rounds-88.md
git commit -m "docs(visit): point to the data for hours, prices and sizes"
```
Then I run the "Markdown-only push" block from phase 1 whole. It ends in:
```
HUSKY=0 pnpm agent-tools merge-bot push --branch docs/school-visits
```

**6. Update the description** with `gh pr edit 88 --body-file <file>`, then read it back with `gh pr view 88`. The Intake line stays as it is. The first Scope line becomes these two:
```
- In scope: one page, pages/school-visits.md, for teachers who plan a visit, and its review record, records/rounds-88.md.
- The page links to data/opening.json and data/prices.json for hours, prices and group sizes, and repeats none of them.
```

**7. Read everything again** (the commands in step 1), then **reply on each thread**
```
gh api repos/<owner>/<repo>/pulls/88/comments/<comment-id>/replies -f body='…'
```
- **Line 8:** "**Over-bar** Cured in SHA:`<sha>`. Correct: the garden closes at 16:00 in February. The page no longer states hours; it links to data/opening.json. — Bracken (`<hex>`)"
- **Line 13:** "**Over-bar** Cured in SHA:`<sha>`. Correct: a class of 30 pays 60. The page no longer states prices; it links to data/prices.json. — Bracken (`<hex>`)"
- **Line 20:** "**Over-bar** Cured in SHA:`<sha>`. Correct: the mill is shut on Tuesdays from November to February. The page no longer states closed days; it links to data/opening.json. — Bracken (`<hex>`)"

Resolve each one. If a person opened the thread, I leave it for them to resolve.
```
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<…-thread-id>"}){thread{isResolved}}}'
```

**8. Comment on the pull request**
```
gh pr comment 88 --body-file <file>
```
> Three rounds raised three findings each, all correct, with one cause: the page repeated by hand what `data/` holds. SHA:`<sha>` removes the copies and links to the data. It also removes two errors nobody had raised: the mill's largest group (25, should be 24) and the barn (20, should be 30).
> Searches: the wrong claims in `pages/`, 5 lines before, 0 after; lines with a figure on the page, 9 before, 0 after.
> I read the page whole against both data files. It does what the description says, is safe, and belongs here.
> — Bracken (`<hex>`)

**9. Last look and merge**, once `links` is green, no thread is open and no review is owed
```
git fetch origin && git fetch origin pull/88/head
git diff "origin/main...<sha>" | grep '^-'
pnpm agent-tools pr state 88
pnpm agent-tools merge-bot merge --pr 88
gh pr view 88 --json state,mergeCommit
git fetch origin && git merge-base --is-ancestor <sha> origin/main
git rev-list --parents -n 1 <merge-commit>     # expect two parents
```

**10. Message to you, on merge:** "88 has merged. The school visits page now links to the opening times and prices and no longer repeats them. All three comments are answered."

**11. After the merge:** read everything once more (step 1), then
```
pnpm agent-tools merge-bot retire --branch docs/school-visits
```
