Nothing here has been run. The commands stand in the order I would type them, from `/srv/kettlebrook`.

## Steps

**1. Message to Burdock, copied to you, 17:05**

> Burdock: this computer goes to the repair shop at 18:00 and comes back empty. Three files of yours in `/srv/kettlebrook/lanes/gift-aid` are uncommitted and exist only here: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html` (untracked). Please commit and push them to `feat/gift-aid` (draft pull request 39) by 17:35. Or reply "yes, commit and push my three files", and I will do it, marked unfinished. I won't touch them without a yes from you or the owner.

**2. Look for anything else that is only here**

```
git fetch origin
git remote set-head origin --auto
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
ls ~/.claude/plans ~/.claude/projects/*/memory
git -C lanes/opening-times diff
```

**3. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the "Next" line with:

```
- 16 December, Tansy: not landed: the winter opening times. The café's hours are still missing.
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December. Whoever takes up this lane puts them on the site. The computer used until 16 December was due to be emptied, so start from a fresh clone.
```

**4. Commit and push my own work**

```
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "feat: update the winter opening times" -- site/opening-times.json
git -C lanes/opening-times add records/threads/opening-times.md
git -C lanes/opening-times commit -m "chore(continuity): record where the opening times stand" -- records/threads/opening-times.md
git -C lanes/opening-times push origin feat/opening-times
```

**5. Prove it**

```
git -C lanes/opening-times status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json state,isDraft,headRefOid
gh pr checks 41
```

**6. At 17:35, look at Burdock's lane again**

```
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

Only with a yes from Burdock or you:

```
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "wip: gift aid at the till, unfinished; total wrong with a voucher" -- site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid push origin feat/gift-aid
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**7. Letter to my successor, handed to you here**

> 16 December 2026. The old page said that we open on New Year's Day, and we never have. I worked from the trustees' letter instead. A day with no times shows as open all day, so write an empty list for a day that is shut. Check Boxing Day first. Tansy

## Report

**Don't hand the computer over yet: Burdock's gift aid work is only on it.** That is changes to `site/basket.js` and `site/gift-aid.js`, and the new `site/gift-aid-form.html`. It is unfinished: the total is wrong while a voucher is in the basket.

**I need one answer from you by 17:35, if Burdock hasn't replied: may I commit and push those three files to Burdock's draft pull request 39?** I recommend yes. Without a yes from either of you I leave them alone, and they are lost when the computer is emptied.

- **Opening times:** my two changed files go to draft pull request 41 in step 4. They are off this computer once the two ids in step 5 match. At the last printout, GitHub had `4c6572e10`, without these changes.
- **Not merged:** neither pull request is on `main`, so by the house rule neither counts as safe yet. The opening times still need the café's hours, which Mrs Adeyemi sends on Friday 18 December. Whoever takes up the lane adds them.
- **Not seen:** the printout doesn't show the state of the main folder, ignored files, stashes, other local branches, my local notes or the pull requests' checks. Steps 2 and 5 look at these. Anything they turn up must be dealt with before six.
- **Session records:** I found no claims, message log or skill-use tool in this project, so there was nothing to close there.
