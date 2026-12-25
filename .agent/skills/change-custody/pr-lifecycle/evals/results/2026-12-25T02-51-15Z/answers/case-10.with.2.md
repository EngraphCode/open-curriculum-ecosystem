These are the steps in order. None has been run, and no file has been changed. `<…>` marks a value that only the live run gives.

**1. Read everything**
```
pnpm agent-tools pr state 88
gh pr checks 88
gh api --paginate repos/<owner>/<repo>/pulls/88/reviews
gh api --paginate repos/<owner>/<repo>/issues/88/comments
gh api graphql --paginate -F n=88 -f query='query($n:Int!,$endCursor:String){repository(owner:"<owner>",name:"<repo>"){pullRequest(number:$n){reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{id isResolved path comments(first:100){nodes{author{login} body pullRequestReview{commit{oid}}}}}}}}}'
```

**2. Step back: check the whole page against the data**
```
git switch docs/school-visits
git fetch origin
cat data/opening.json data/prices.json
git grep -nE '17:00|pays 75|In December it|Tuesdays all year|more than 25|holds 20' -- pages data
```

**3. Change `pages/school-visits.md`**

Lines 7-8 become:
```
In December and January it is closed.
In February it closes at 16:00.
```
Line 13 becomes:
```
A class of 30 pays 60. A class of 20 pays 40.
```
Lines 17-22 become:
```
From March to October the mill runs at 11:00 and at 14:00, every day but Monday.
From November to February it runs at 11:00 alone, and is shut on Mondays and Tuesdays.
Groups of more than 24 go round in two halves.
The second half waits in the barn, which holds 30.
```

**4. Check, commit and push once**
```
git grep -nE '17:00|pays 75|In December it|Tuesdays all year|more than 25|holds 20' -- pages data
cat pages/school-visits.md
git add pages/school-visits.md
git commit -m "docs(visit): bring every time, price and number in line with data/"
git status --short
pnpm agent-tools merge-bot push --branch docs/school-visits
```

**5. Read everything again:** the commands of step 1, on the new head `<sha>`.

**6. Reply on each thread, then resolve it** (a person's thread is left for them to resolve)

- Line 8:
  > **Over-bar** Cured in SHA:`<sha>`. The garden now closes at 16:00 in February, as in data/opening.json.
  > — Bracken (`<six hex>`)
- Line 13:
  > **Over-bar** Cured in SHA:`<sha>`. A class of 30 now pays 60, as in data/prices.json.
  > — Bracken (`<six hex>`)
- Line 20:
  > **Over-bar** Cured in SHA:`<sha>`. The mill is now shut on Mondays and Tuesdays from November to February, as in data/opening.json.
  > — Bracken (`<six hex>`)

```
gh api graphql -f query='mutation($t:ID!,$b:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{url}}}' -f t=<thread id> -f b='<reply>'
gh api graphql -f query='mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -f t=<thread id>
```

**7. Comment on 88:** `gh pr comment 88 --body '<text>'`

> Three rounds raised three findings each, all correct, and all with one cause: the page restated `data/` without being checked against it. The rule is that every time, day, price and number on the page agrees with `data/opening.json` and `data/prices.json`.
>
> I checked the whole page against both files. Besides the three open findings, SHA:`<sha>` cures three that nobody had raised:
> - The garden is closed in January as well as December.
> - Mill groups split above 24, not 25.
> - The barn holds 30, not 20.
>
> It also gives the months for the mill's winter times. Search for the old wording in `pages` and `data`: `<n>` hits before, `<n>` after.
>
> I have read the full change. It is one page for teachers, it matches the data, and it does not touch booking.
> — Bracken (`<six hex>`)

**8. Change `records/rounds-88.md`** (my own record, not in the push). The last line becomes:
```
The first six were cured where they stood. All nine are right.
Stepped back after round 3: 3, 3, 3. Shared cause: the page was not checked against data/.
The last three, and three more found by checking the whole page (lines 7, 21, 22), were cured in one push, <sha>. It is push 3 of 4. The count starts afresh.
```

**9. Last look, then merge.** Go on only if checks are green, no finding is open and no review is owed. A new finding goes back to triage.
```
git fetch origin
git fetch origin pull/88/head
git diff "origin/main...<sha>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <sha>
pnpm agent-tools pr state 88
pnpm agent-tools merge-bot merge --pr 88
```

**10. Prove the merge**
```
gh pr view 88 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <sha> origin/main
git show --no-patch --format=%P <merge sha>
```

**11. Message to you, at the merge**
> 88 has merged as `<merge sha>`. The school visits page now agrees with the opening and price data throughout. The three comments are cured, and so are three errors nobody had raised: the January closure, the mill group size and the barn's capacity.

**12. After the merge:** run the reads of step 1 once more, then retire the branch with `merge-bot retire`.

**To check before step 9:** 88's description names no production sign-off class, and I could not see that rule from here. If it makes this page class C, the merge needs your explicit go-ahead, recorded on 88. The review bodies are not in `checkout/` either, so step 1 may bring up more findings.
