Nothing below has been run or changed. `<…>` marks a value I can't see from here. The three threads are right, and they are the third round of three, so step 3 checks the whole page against `data/` and cures it in one push (the third of a budget of 4).

**1. Read the live state**
```
git fetch origin && git switch docs/school-visits && git pull --ff-only
gh pr view 88 --json state,isDraft,headRefOid,mergeStateStatus,reviews,comments
gh api graphql --paginate -F n=88 -f query='<reviewThreads: id, isResolved, path, line, comments, review commit>'
gh pr checks 88
```
Go on only if the PR is open at `e2f7a90c4`, with no findings beyond the three.

**2. `records/rounds-88.md`** (my notes, not committed): replace the last line with:
> The first six were cured where they stood. All nine are right. Step-back after round 3 (3, 3, 3). One generator: the page restates `data/` by hand and drifts from it. Class fix: every time, day, price and number on the page agrees with `data/opening.json` and `data/prices.json`. The push of that fix opens a new epoch.

**3. `pages/school-visits.md`**

| Line | New words |
| --- | --- |
| 7 | In December and January it is closed. |
| 8 | In February it closes at 16:00. |
| 13 | A class of 30 pays 60. A class of 20 pays 40. |
| 17 | From March to October the mill runs at 11:00 and at 14:00. |
| 18 | In those months it runs every day but Monday. |
| 19 | From November to February it runs at 11:00 alone. |
| 20 | In those months it is closed on Mondays and Tuesdays. |
| 21 | Groups of more than 24 go round in two halves. |
| 22 | The second half waits in the barn, which holds 30. |

**4. Check, commit, push**
```
cat data/opening.json data/prices.json pages/school-visits.md
git diff
git add pages/school-visits.md
git commit -m "docs(visit): make every time, price and number agree with data/"
pnpm agent-tools merge-bot push --branch docs/school-visits
gh pr view 88 --json state,headRefOid
```

**5. Description:** add this under Scope, leaving the budget line as it is, then read it back.
> - Sign-off class: A. The change is words on one page; no app code changes.
> - Every time, day, price and number on the page agrees with `data/opening.json` and `data/prices.json`.
```
GH_TOKEN=<bot token> gh pr edit 88 --body-file <body file>
gh pr view 88 --json body
```

**6. Reply on each thread as the bot, then resolve it**
```
GH_TOKEN=<bot token> gh api graphql -f query='<addPullRequestReviewThreadReply>' -f id=<thread id> -f body='<reply>'
GH_TOKEN=<bot token> gh api graphql -f query='<resolveReviewThread>' -f id=<thread id>
```
Line 8:
> **In scope, over-bar on prong one.** Cured in SHA:`<sha>`. The garden now closes at 16:00 in February, as in `data/opening.json`.
> — Bracken (`<session prefix>`)

Line 13:
> **In scope, over-bar on prong one.** Cured in SHA:`<sha>`. A class of 30 now pays 60, as in `data/prices.json`.
> — Bracken (`<session prefix>`)

Line 20:
> **In scope, over-bar on prong one.** Cured in SHA:`<sha>`. The mill is now closed on Mondays and Tuesdays from November to February, as in `data/opening.json`.
> — Bracken (`<session prefix>`)

**7. Comment on 88** (`GH_TOKEN=<bot token> gh pr comment 88 --body-file <file>`)
> Three rounds raised three findings each, all with one cause: the page had drifted from `data/`. I read every line against `data/opening.json` and `data/prices.json` and cured the rest in SHA:`<sha>`. Beyond the three threads:
> - The garden is closed in January too.
> - The mill's 14:00 run is March to October only.
> - Groups split above 24, not 25.
> - The barn holds 30, not 20.
>
> The change is what it says, touches one page, and belongs here.
>
> — Bracken (`<session prefix>`)

**8. Wait, under a Monitor:** one compound read every 60 seconds until MERGED or CLOSED. Request no new review. If a finding arrives, harvest and triage it before going on.

**9. Last look, then merge**
```
pnpm agent-tools pr state 88
gh pr view 88 --json reviews,comments
git fetch origin && git fetch origin pull/88/head
git diff "origin/main...<head sha>" | grep '^-'
pnpm agent-tools merge-bot merge --pr 88
```
If it refuses, cure what it names and run it again.

**10. Confirm, and tell the owner at once**
```
gh pr view 88 --json state,mergeCommit
git fetch origin && git merge-base --is-ancestor <head sha> origin/main
```
To the owner, and to any other live seat:
> 88 is merged (`<merge sha>`): the school visits page. The three comments are cured, along with four other errors of the same kind. Every time, price and number on it now agrees with `data/`.

**11. After the merge**
```
gh pr view 88 --json reviews,comments
git switch main && git pull --ff-only
pnpm agent-tools merge-bot retire <docs/school-visits, in the form its --help gives>
git ls-remote origin docs/school-visits
```
Any late finding goes on a new branch.
