Nothing below has been run. `<…>` marks a value the files here do not give. `gh` writes go out under the bot's token.

**1. Read the live state**
```
git fetch origin
git switch docs/school-visits && git pull --ff-only
gh pr view 88 --json state,headRefOid,mergeStateStatus,body,comments,reviews
gh api graphql --paginate -F n=88 -f query='query($n:Int!,$endCursor:String){repository(owner:"<owner>",name:"<repo>"){pullRequest(number:$n){reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{id isResolved path line comments(first:50){nodes{body author{login} pullRequestReview{commit{oid}}}}}}}}}'
gh pr checks 88
```

**2. Change `records/rounds-88.md`**: replace "The last three are open." with:
> Three rounds of 3, 3, 3: the step-back fires. One cause: the page's facts were not read against `data/`. Round 3 is cured by reading every line of the page against `data/opening.json` and `data/prices.json`, in one push. A new count starts at that push.

**3. Change `pages/school-visits.md`**

| Line | New words |
| --- | --- |
| 7 | In December and January it is closed. |
| 8 | In February it closes at 16:00. |
| 13 | A class of 30 pays 60. A class of 20 pays 40. |
| 19 | From November to February it runs at 11:00 alone. |
| 20 | In those months it is shut on Mondays and Tuesdays. |
| 21 | Groups of more than 24 go round in two halves. |
| 22 | The second half waits in the barn, which holds 30. |

Lines 5, 6, 12, 17 and 18 agree with the data and stay.

**4. Check, commit, push**
```
git diff pages/school-visits.md
git add pages/school-visits.md
git commit -m "docs(visit): true every fact on the school visits page to data/"
git push origin docs/school-visits
git rev-parse HEAD
```

**5. Add to the description, under Scope** (`gh pr edit 88 --body-file <file>`, then `gh pr view 88` to read it back):
> - Sign-off class: A. Only the words of one page change; no code does.
> - Every time, price, day and group size on the page matches `data/opening.json` and `data/prices.json`.

**6. Reply on each thread, then resolve it**
```
gh api graphql -f id=<thread id> -f body='<reply>' -f query='mutation($id:ID!,$body:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$id,body:$body}){comment{url}}}'
gh api graphql -f id=<thread id> -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
```
- Line 8:
  > **Over-bar on prong one.** Cured in SHA:`<sha>`: the garden closes at 16:00 in February.
  >
  > — Bracken (`<session prefix>`)
- Line 13:
  > **Over-bar on prong one.** Cured in SHA:`<sha>`: a class of 30 pays 60.
  >
  > — Bracken (`<session prefix>`)
- Line 20:
  > **Over-bar on prong one.** Cured in SHA:`<sha>`: from November to February the mill is shut on Mondays and Tuesdays.
  >
  > — Bracken (`<session prefix>`)

**7. Comment on 88** (`gh pr comment 88 --body-file <file>`)
> Three rounds each found three wrong facts, so I read the whole page against `data/opening.json` and `data/prices.json`. SHA:`<sha>` cures the three open findings and four more lines that nobody had raised:
> - Line 7: the garden is closed in January too.
> - Line 19: the 11:00-only months are November to February.
> - Line 21: a mill group is at most 24.
> - Line 22: the barn holds 30.
>
> The other lines agree with the data.
>
> — Bracken (`<session prefix>`)

**8. Read everything again on the new head**
```
gh pr checks 88
pnpm agent-tools pr state 88
```
Run the step 1 reads again, and read every review body whole. I request no new review. I go on only with `links` green, no thread open and no finding unanswered.

**9. Read the removed lines, then merge**
```
git fetch origin
git fetch origin pull/88/head
git diff "origin/main...<head sha>" | grep '^-'
pnpm agent-tools merge-bot merge --pr 88
```

**10. Confirm the merge**
```
gh pr view 88 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <head sha> origin/main && echo landed
```

**11. Message to you, and to any other live seat, once it has merged**
> 88 has merged: the school visits page is on main at `<merge sha>`. The three comments are cured, along with four other wrong facts on the page. I am reading once more for late comments.

**12. Clean up**

Run the step 1 `gh` reads once more; any real finding goes to a new branch. Then:
```
git switch main && git pull --ff-only
pnpm agent-tools merge-bot retire <docs/school-visits, in the form its --help gives>
git ls-remote --heads origin docs/school-visits
```
