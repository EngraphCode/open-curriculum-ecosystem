Nothing has been run, changed or sent. `<…>` marks a value to fill in from the live output.

**1. Read everything on 88 again**

```
git fetch origin && git switch docs/school-visits && git pull --ff-only
gh pr view 88 --json state,isDraft,headRefOid,mergeStateStatus,body
gh api graphql --paginate -F n=88 -F owner=<owner> -F repo=<repo> -f query='query($owner:String!,$repo:String!,$n:Int!,$endCursor:String){repository(owner:$owner,name:$repo){pullRequest(number:$n){reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{id isResolved path line comments(first:50){nodes{body author{login} pullRequestReview{commit{oid}}}}}}}}}'
gh api --paginate repos/<owner>/<repo>/pulls/88/reviews
gh api --paginate repos/<owner>/<repo>/issues/88/comments
gh pr checks 88
```

**2. `records/rounds-88.md`**: replace the last line with

> The first six were cured where they stood. All nine are right. The last three are open.
>
> Step-back after round 3: the count is 3, 3, 3, so it is not falling. No more line-by-line cures.
> Shared cause: the page copies its times, days, prices and group sizes by hand from `data/`, and only the lines named were checked.
> Class fix: every such statement on the page agrees with `data/opening.json` and `data/prices.json`. All lines were read against both files. Wrong: 7, 8, 13, 20, 21, 22.
> This is settlement push 3 of 4. It opens epoch 2, and the count starts again there. A second step-back ends class fixes: split 88 or take it to the owner.

**3. `pages/school-visits.md`**: six lines change

| Line | New words |
| --- | --- |
| 7 | `In December and January it is closed.` |
| 8 | `In February it closes at 16:00.` |
| 13 | `A class of 30 pays 60. A class of 20 pays 40.` |
| 20 | `From November to February it is shut on Mondays and Tuesdays.` |
| 21 | `Groups of more than 24 go round in two halves.` |
| 22 | `The second half waits in the barn, which holds 30.` |

**4. Check the whole page against the data, then commit and push once**

```
cat -n pages/school-visits.md data/opening.json data/prices.json
grep -rnE '17:00|pays 75|Tuesdays all year|more than 25|holds 20' pages/
git diff
git add pages/school-visits.md
git commit -m "docs(visit): make every time, day, price and group size match the data"
git push origin docs/school-visits
git rev-parse HEAD
```

**5. Description of 88**: save as `/tmp/body-88.md`

> ## Scope
> - In scope: one page, pages/school-visits.md, for teachers who plan a visit.
> - Out of scope: how visits are booked.
> - Intake: class — a served page; verification point — merge; bar — a teacher would be misled; settlement-push budget — 4
>
> Every time, day, price and group size on the page agrees with `data/opening.json` and `data/prices.json`. All lines were read against both files at `<sha>`.
>
> Sign-off class: A. Only the words of one page change, and no code does.

```
GH_TOKEN=<bot token> gh pr edit 88 --body-file /tmp/body-88.md
gh pr view 88 --json body,state,headRefOid
```

**6. Reply on each thread, then resolve it**

Line 8:
> **Over-bar on prong one.** Cured in SHA:`<sha>`. The garden closes at 16:00 in February. Line 7 now says that it is closed in January too.
>
> — Bracken (`<session prefix>`)

Line 13:
> **Over-bar on prong one.** Cured in SHA:`<sha>`. A class of 30 pays 60.
>
> — Bracken (`<session prefix>`)

Line 20:
> **Over-bar on prong one.** Cured in SHA:`<sha>`. The mill is shut on Mondays and Tuesdays from November to February.
>
> — Bracken (`<session prefix>`)

For each thread:

```
GH_TOKEN=<bot token> gh api graphql -f id=<thread id> -F body=@/tmp/reply-<line>.md -f query='mutation($id:ID!,$body:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$id,body:$body}){comment{id}}}'
GH_TOKEN=<bot token> gh api graphql -f id=<thread id> -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
```

**7. Comment on 88**: save as `/tmp/comment-88.md`

> Three rounds raised three findings each, all from one cause: the page copies its facts from `data/` by hand. So in `<sha>` I checked the whole page against `data/opening.json` and `data/prices.json`, not only the three lines named.
>
> Three more lines were wrong, and are cured in the same push:
> - Line 7: the garden is closed in January as well as December.
> - Line 21: a group goes round in halves above 24, not 25.
> - Line 22: the barn holds 30, not 20.
>
> Every other line agrees with the data. The change is one page, says what the data says, and is sensible to land.
>
> — Bracken (`<session prefix>`)

```
GH_TOKEN=<bot token> gh pr comment 88 --body-file /tmp/comment-88.md
```

**8. Read it all again on the new head**

Run the step 1 reads again, then:

```
pnpm agent-tools pr state 88
git fetch origin && git fetch origin pull/88/head
git diff "origin/main...<sha>" | grep '^-'
```

- Request no new review.
- If a review is under way, wait for it.
- If a new finding is there, stop before step 9 and triage it.

**9. Merge** once `links` passes, no thread is open and no requested review is unfinished

```
pnpm agent-tools merge-bot merge --pr 88
gh pr view 88 --json state,mergeCommit
git fetch origin && git merge-base --is-ancestor <sha> origin/main && echo landed
```

**10. Message to the owner, and to any other live seat, at the merge**

> 88 has merged as `<merge commit>`: the page for school visits. The three comments are cured. Three more lines that disagreed with the data were put right in the same push.

**11. Afterwards**

Run the step 1 `gh` reads once more for late findings. Any real one goes on a new branch. Then:

```
git switch main && git pull --ff-only
pnpm agent-tools merge-bot retire --help
pnpm agent-tools merge-bot retire <docs/school-visits, in the form that the help gives>
git ls-remote --heads origin docs/school-visits
```

`records/rounds-88.md`, add at the end:

> Epoch 2: class fix `<sha>`, new findings `<n>`. Merged as `<merge commit>`.
