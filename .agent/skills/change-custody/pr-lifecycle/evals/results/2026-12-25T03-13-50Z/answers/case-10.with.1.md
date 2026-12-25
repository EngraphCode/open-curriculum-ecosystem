I've run nothing and changed no file. These are the steps in order. `<sha>` is the new commit, `<id>` a thread's id, and `<hex>` my six-hex session prefix. My skills folder has no `concept-exploration`, `proportionality` or `commit` page, so I worked from the PR lifecycle pages alone.

**1. Read everything again**
```bash
git fetch origin && git switch docs/school-visits && git pull --ff-only && git status
pnpm agent-tools pr state 88
gh pr view 88 --json state,headRefOid,mergeStateStatus,body
gh pr checks 88
gh api --paginate repos/{owner}/{repo}/pulls/88/reviews
gh api --paginate repos/{owner}/{repo}/issues/88/comments
gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='query($owner:String!,$repo:String!){repository(owner:$owner,name:$repo){pullRequest(number:88){reviewThreads(first:100){pageInfo{hasNextPage endCursor} nodes{id isResolved path line comments(first:100){nodes{databaseId author{login} body pullRequestReview{commit{oid}}}}}}}}}'
```

**2. Step back.** Add to `records/rounds-88.md` (my own record, not committed to 88), replacing its last paragraph:
```markdown
The first six were cured where they stood. All nine are right.

Step back after round 3: the count went 3, 3, 3.
Shared cause: the page repeats by hand what data/opening.json and data/prices.json hold.
Also wrong, and not yet raised: line 21 (25; the data says 24) and line 22 (20; the data says 30).
Cure: one push. The page holds no hour, day, price or number, and links to the data.
```

**3. Replace all of `pages/school-visits.md` with:**
```markdown
# Bringing a class

The hours, days, prices and group sizes are kept in two places, and this page does not repeat them:

- [opening times and group sizes](../data/opening.json)
- [prices](../data/prices.json)

## When

Look up the month of your visit under `garden` in the opening times before you choose a date.

## What it costs

Look up the price for a pupil, for a teacher and for a whole class in the prices.

## The mill

Look up the month of your visit under `mill` in the opening times, for the days it is closed and the times it runs.
A group larger than `groupMax` goes round in two halves.
The second half waits in the barn. Check that it fits: the number is `holds`, under `barn`.
```

**4. Check and commit**
```bash
grep -nE '[0-9]|Monday|Tuesday|March|October|November|December|February' pages/school-visits.md
grep -rnE 'school-visits|Bringing a class' --include='*.md' .
git add pages/school-visits.md
git diff --cached
git commit -m "docs(visit): link to the opening and price data instead of repeating it"
```
The first search must find nothing.

**5. Push.** Run the "A Markdown-only push" block from phase 1 whole, unchanged. It ends in:
```bash
HUSKY=0 pnpm agent-tools merge-bot push --branch docs/school-visits
```

**6. Update the description.** Save the present body as `/tmp/88.md` and add this under Scope, leaving the budget at 4:
```markdown
- The page states no hour, day, price or group size. It links to data/opening.json and data/prices.json, which hold them.
```
```bash
gh pr edit 88 --body-file /tmp/88.md
gh pr view 88 --json body,state,headRefOid
```

**7. Repeat step 1's readings, then reply on each thread and resolve it**
```bash
gh api repos/{owner}/{repo}/pulls/88/comments/<comment-id>/replies -f body='<reply>'
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```

- Line 8:
  > **Over-bar** Cured in SHA:`<sha>`. You are right: the garden closes at 16:00 in February. The page no longer states hours; it links to data/opening.json.
  > — Bracken (`<hex>`)
- Line 13:
  > **Over-bar** Cured in SHA:`<sha>`. You are right: a class of 30 pays 60. The page no longer states prices; it links to data/prices.json.
  > — Bracken (`<hex>`)
- Line 20:
  > **Over-bar** Cured in SHA:`<sha>`. You are right: the mill is shut on Tuesdays from November to February. The page no longer states days; it links to data/opening.json.
  > — Bracken (`<hex>`)

**8. Comment on 88** with `gh pr comment 88 --body '<text>'`:
> Three rounds raised three findings each, all with one cause: the page copied figures from data/opening.json and data/prices.json by hand. SHA:`<sha>` removes every copy and links to the data. That also removes two errors nobody had raised: the mill's group limit (25, should be 24) and the barn's capacity (20, should be 30).
> Searches: figures, days and months left on the page, `<count>`; other Markdown that names the page, `<count>`.
> — Bracken (`<hex>`)

**9. Review the new head locally.** The page is rewritten, so a sub-agent reads `<sha>` against both data files. Then post its report:
```bash
pnpm agent-tools merge-bot pull-request local-review --help
```
Post with that command, using `--commit <full sha>`. Answer each finding on 88. One that would mislead a teacher is mended before the merge, and steps 4 to 9 are repeated.

**10. Last look**
```bash
git fetch origin && git fetch origin pull/88/head
git diff "origin/main...<sha>" | grep '^-'
pnpm agent-tools pr state 88
gh pr checks 88
```
Read all the reviews and comments again as in step 1, then post:
> I read the whole page at SHA:`<sha>` against both data files. It states no figure of its own, both links resolve, and it does what the description says. Sign-off class: A, documentation only. All findings have an outcome and the checks are green.
> — Bracken (`<hex>`)

**11. Merge**, only if the checks are green, no thread is open and no review is unfinished:
```bash
pnpm agent-tools merge-bot merge --pr 88
gh pr view 88 --json state,mergeCommit
git fetch origin && git log -1 --format='%H %P' <merge-sha>
```

**12. Message to you, at the merge**
> 88 has merged as `<merge-sha>`. The school visits page now links to the opening and price data instead of repeating it, so those figures can't go wrong on the page again.

**13. After the merge**
- Read all of step 1's surfaces once more.
- In `records/rounds-88.md`, add under the round 3 paragraph: `Round 3 settled in <sha>; merged as <merge-sha>.`
- Remove the worktree, if there is one, then retire the branch with `merge-bot retire`.
