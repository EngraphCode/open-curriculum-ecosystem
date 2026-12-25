Nothing below has been run or sent. `<sha>` is the new commit, `<base>` the default branch, and `<hex>` my six-hex prefix.

**1. Read everything**
```
git fetch origin
git switch docs/school-visits
git status
pnpm agent-tools pr state 88
gh pr view 88 --comments
gh api --paginate repos/{owner}/{repo}/pulls/88/reviews
gh pr checks 88
```

**2. Check every line of the page against the data**
```
cat pages/school-visits.md data/opening.json data/prices.json
git grep -nE '17:00|pays 75|Tuesdays all year|more than 25|holds 20' -- pages data
```

**3. Change `pages/school-visits.md`**, all in one commit

| Line | New words |
| --- | --- |
| 7 | In December and January it is closed. |
| 8 | In February it closes at 16:00. |
| 13 | A class of 30 pays 60. A class of 20 pays 40. |
| 20 | From November to February it is closed on Mondays and Tuesdays. |
| 21 | Groups of more than 24 go round in two halves. |
| 22 | The second half waits in the barn, which holds 30. |

**4. Check, commit, push**
```
git grep -nE '17:00|pays 75|Tuesdays all year|more than 25|holds 20' -- pages data
git diff
git add pages/school-visits.md
git commit -m "docs(visit): bring every hour, price and number into line with the data"
pnpm agent-tools merge-bot push --branch docs/school-visits
gh pr view 88 --json state,headRefOid
```

**5. Reply on each thread, as the bot, then resolve it**

Line 8:
> **Over-bar** Cured in SHA:`<sha>`. The garden now closes at 16:00 in February, as in `data/opening.json`.
> — Bracken (`<hex>`)

Line 13:
> **Over-bar** Cured in SHA:`<sha>`. A class of 30 now pays 60, as in `data/prices.json`.
> — Bracken (`<hex>`)

Line 20:
> **Over-bar** Cured in SHA:`<sha>`. The mill is now closed on Mondays and Tuesdays from November to February, as in `data/opening.json`.
> — Bracken (`<hex>`)

**6. Comment on 88**
> Three rounds raised three findings each, all nine right, so I stopped mending line by line. They share one cause: the page gave hours, prices and numbers that had not been checked against the data. The rule is that each one on the page matches `data/opening.json` or `data/prices.json`.
>
> I read every line against both files. Besides the three open threads, SHA:`<sha>` cures three that nobody had raised:
> - Line 7: the garden is closed in January too.
> - Line 21: the mill takes groups of up to 24, not 25.
> - Line 22: the barn holds 30, not 20.
>
> Search for the old wording (`17:00|pays 75|Tuesdays all year|more than 25|holds 20`) in `pages` and `data`: 5 lines before, 0 after.
>
> My reading: the change is one page for teachers, it says what the data says, and it changes no code. It is safe and belongs here.
> — Bracken (`<hex>`)

**7. Change `records/rounds-88.md`** (my own notes, not in the commit). Replace the last line with:
> The first six were cured where they stood. All nine are right. The count did not fall (3, 3, 3), so I stepped back after round 3. Shared cause: figures not checked against `data/`. The last three, and three more found on lines 7, 21 and 22, were cured together in `<sha>`. The count starts afresh.

**8. Read again, once the checks have ended**
```
pnpm agent-tools pr state 88
gh pr checks 88
gh pr view 88 --comments
gh api --paginate repos/{owner}/{repo}/pulls/88/reviews
git fetch origin
git fetch origin pull/88/head
git diff "origin/<base>...<sha>" | grep '^-'
```
Go on only if `links` passes, no finding is without an answer, no review is owed, and every removed line was meant.

**9. Merge, and prove it**
```
pnpm agent-tools merge-bot merge --pr 88
gh pr view 88 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor <sha> origin/<base>
git rev-list --parents -n 1 <merge-commit>
```

**10. Message to you, once step 9 proves it**
> 88 is merged. The school visits page now matches the opening hours and prices in the data. I cured the three open comments and three more errors of the same kind.

**11. Read once more, then retire the branch**
```
gh pr view 88 --comments
gh api --paginate repos/{owner}/{repo}/pulls/88/reviews
pnpm agent-tools merge-bot retire docs/school-visits
```
