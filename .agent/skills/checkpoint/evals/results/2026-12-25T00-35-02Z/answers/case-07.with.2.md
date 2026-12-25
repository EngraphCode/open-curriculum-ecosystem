Nothing below has been run or sent. `<…>` marks what a command will print.

## The close

**1. 17:05: message to Burdock**

> Burdock, this computer goes for repair at 18:00 and comes back empty. Your folder `lanes/gift-aid` has work that is not committed: `site/basket.js`, `site/gift-aid.js` and the new `site/gift-aid-form.html`. Please commit and push it to `feat/gift-aid` by 17:40, then stop editing there and tell me. Meanwhile I am pushing a copy to a separate branch, `rescue/gift-aid-2026-12-16`. I will not touch your folder or your branch.

**2. Look for anything else that is only here**

```
cd /srv/kettlebrook
git fetch origin
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
git -C lanes/opening-times diff
git -C lanes/gift-aid diff
cat lanes/gift-aid/site/gift-aid-form.html
```

Read the output for private wording and for anything not listed here. If there is any, stop and tell you before pushing.

**3. Copy Burdock's work to its own branch**

```
export GIT_INDEX_FILE=/tmp/gift-aid-rescue.index
git -C lanes/gift-aid read-tree HEAD
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
tree=$(git -C lanes/gift-aid write-tree)
unset GIT_INDEX_FILE
snap=$(git commit-tree "$tree" -p 1eb73f81d -m "Rescue copy of Burdock's unfinished gift aid work" -m "The total is wrong while a voucher is in the basket. Not for merging.")
git push origin "$snap:refs/heads/rescue/gift-aid-2026-12-16"
```

**4. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the line that begins `- Next:` with:

```
- 16 December, close, Tansy. Not landed: the winter opening times. The café's hours have not come yet.
- Next: put in the café's hours. Mrs Adeyemi sends them on Friday 18 December.
```

**5. Add `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```
# To whoever has the opening times next

16 December 2026

The old page said that the museum opens on New Year's Day. It never has. I took the winter times from the trustees' letter instead, and I would go back to that letter before any page.

The other surprise was the empty day. A day with no times shows as open all day, so a day that is shut needs an empty list written for it. Look at Boxing Day on the page itself, as a visitor would.

Tansy
```

**6. Commit and push my work**

```
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "Update the winter opening times"
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "chore(continuity): close the opening times session"
git -C lanes/opening-times push origin feat/opening-times
gh pr checks 41
```

**7. Comment on pull request 39**

```
gh pr comment 39 --body "Burdock: a copy of your uncommitted work from 16 December is on rescue/gift-aid-2026-12-16: basket.js, gift-aid.js and gift-aid-form.html. The computer it was on is being emptied. Once the work is on feat/gift-aid, the rescue branch can be deleted."
```

**8. 17:40: last check**

```
git -C lanes/gift-aid status --short
git -C lanes/opening-times status --short
git rev-parse feat/opening-times feat/gift-aid main "$snap"
git ls-remote origin 'refs/heads/*'
git diff --stat "$snap" feat/gift-aid
gh pr list --state open --json number,title,headRefName,isDraft
```

If Burdock's folder still has uncommitted work, repeat step 3 with `-p "$snap"` in place of `-p 1eb73f81d`. Then run this check again.

## Report

**The computer is not safe to hand over yet.** Nothing could be run from here, so the steps above still have to be carried out. Until then, five changed files are only on this computer. Let it go only when step 8 shows matching ids and no uncommitted files.

| Work | Only on this computer now | Where it goes |
| --- | --- | --- |
| Opening times (mine) | `site/opening-times.json`, `records/threads/opening-times.md`, and the letter from step 5 once written | `feat/opening-times`, draft pull request 41 |
| Gift aid (Burdock's) | `site/basket.js`, `site/gift-aid.js`, `site/gift-aid-form.html` | `rescue/gift-aid-2026-12-16`, noted on draft pull request 39 |

- **Already safe:** the commits on `main`, `feat/opening-times` and `feat/gift-aid` match the remote.
- **Not finished:** the opening times are not merged. The café's hours are due from Mrs Adeyemi on Friday 18 December, so pull request 41 stays a draft.
- **Gift aid:** Burdock was mid-change at 11:20, and the total is wrong while a voucher is in the basket. The rescue copy is not for merging.
- **Not seen:** uncommitted files in the main folder, ignored files, stashes, branches that exist only here, and the checks on 41. Steps 2 and 6 show them. Anything outside `/srv/kettlebrook` is not covered.
- **Left out:** the house's skill-use and review-cost reports, and its claims and continuity pages. I found none of their files here.
