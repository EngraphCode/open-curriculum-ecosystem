Nothing below has been run. `<…>` marks a value that only the live run gives.

**1. Read everything again**
```
git fetch origin
git switch docs/school-visits
pnpm agent-tools pr state 88
gh pr view 88 --json state,headRefOid,mergeStateStatus,body
gh api --paginate repos/{owner}/{repo}/pulls/88/reviews
gh api --paginate repos/{owner}/{repo}/issues/88/comments
gh pr checks 88
```

**2. Step back.** The rounds went 3, 3, 3, so there are no more line-by-line mends. All nine findings share one cause: the page's facts were not taken from `data/`. I checked every line against `data/` and will mend them all in one push (the third of a budget of 4).

**3. Change `pages/school-visits.md`**

| Line | New words |
| --- | --- |
| 5 | `The garden is open from 10:00 to 18:00 from March to October.` |
| 6 | `In November it is open from 10:00 to 16:00.` |
| 7 | `In December and January it is closed.` |
| 8 | `In February it is open from 10:00 to 16:00.` |
| 13 | `A class of 30 pays 60. A class of 20 pays 40.` |
| 17 | `From March to October the mill runs at 11:00 and at 14:00.` |
| 18 | `In those months it runs every day but Monday.` |
| 19 | `From November to February it runs at 11:00 alone.` |
| 20 | `In those months it is shut on Mondays and Tuesdays.` |
| 21 | `Groups of more than 24 go round in two halves.` |
| 22 | `The second half waits in the barn, which holds 30.` |

**4. Check, commit, push**
```
git grep -nE '17:00|\b75\b|open on Tuesdays|more than 25|holds 20|In December it' -- pages
git diff
git add pages/school-visits.md
git commit -m "docs(visit): take every time, price and limit from data/"
pnpm agent-tools merge-bot push --branch docs/school-visits
gh pr view 88 --json state,headRefOid
```
The search should find nothing.

**5. Reply on the threads, as the bot, then resolve each** (a person's thread I leave for them to resolve)

- Line 8:
  > **Over-bar** Cured in SHA:`<sha>`. February now reads 10:00 to 16:00, as in `data/opening.json`.
  > — Bracken (`<prefix>`)
- Line 13:
  > **Over-bar** Cured in SHA:`<sha>`. A class of 30 now pays 60, as in `data/prices.json`.
  > — Bracken (`<prefix>`)
- Line 20:
  > **Over-bar** Cured in SHA:`<sha>`. The mill is now shut on Mondays and Tuesdays from November to February, as in `data/opening.json`.
  > — Bracken (`<prefix>`)

**6. Comment on 88, as the bot**
> Three rounds raised three findings each, all with one cause: the page's facts were not taken from `data/`. The rule is now that every time, price and limit on the page is the one in `data/opening.json` or `data/prices.json`.
>
> I checked the whole page against both files. Besides the three threads, SHA:`<sha>` corrects three things nobody had raised: the garden is closed in January too, the mill takes 24 and not 25, and the barn holds 30 and not 20. It also spells out the garden's hours and the mill's months.
>
> Search of `pages/` for the old claims (`17:00`, `75`, `open on Tuesdays`, `more than 25`, `holds 20`, `In December it`): `<count>` left.
>
> I have read the change first-hand: it is one page, it says what the data says, and it belongs here.
>
> — Bracken (`<prefix>`)

**7. Change `records/rounds-88.md`** (kept out of the push). Replace the last paragraph with:
> The first six were cured where they stood. All nine are right. The count did not fall in three rounds, so I stepped back after round 3: one cause, facts not taken from `data/`. The last three, and three more found by checking the whole page, were cured together in `<sha>`. The count starts afresh from there.

**8. Watch 88 with the Monitor tool**, one `pnpm agent-tools pr state 88` every 60 seconds until it is merged or closed. I ask for no new review.

**9. Take the last look**, once `links` passes on `<sha>` and no thread, finding or requested review is open
```
git fetch origin
git fetch origin pull/88/head
git diff "origin/main...<sha>" | grep '^-'
gh api --paginate repos/{owner}/{repo}/pulls/88/reviews
gh api --paginate repos/{owner}/{repo}/issues/88/comments
pnpm agent-tools pr state 88
```
I also read the sign-off class from `production-change-sign-off`, which I could not open from here, and add it to the description. If it is class C, I hold the merge and ask you for your go-ahead.

**10. Merge and prove it**
```
pnpm agent-tools merge-bot merge --pr 88
gh pr view 88 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <sha> origin/main
git show -s --format=%P <merge-commit>
```

**11. Message to you, at the merge**
> 88 has merged: the school visits page is on `main` at `<merge-commit>`. All three comments are cured. I also corrected the January closure, the mill's limit (24) and the barn's (30).

**12. Read all reviews, comments and checks once more, then clean up**
```
pnpm agent-tools merge-bot retire --branch docs/school-visits
git ls-remote origin refs/heads/docs/school-visits
```
I have not seen the flags `retire` takes, so I check its help first.
