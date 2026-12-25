Nothing below has been run. The commands run from `/srv/kettlebrook`, and Burdock has given no answer yet.

## Steps

**1. Look**
```
cd /srv/kettlebrook
git fetch origin
git remote set-head origin --auto
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
ls -R ~/.claude/plans ~/.claude/projects/*/memory
```

**2. Message to Burdock**
> Burdock, this computer goes to the repair shop at 18:00 today and comes back empty. Three files in `lanes/gift-aid` are uncommitted and exist only here: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html` (new, untracked). Please commit and push them to `feat/gift-aid` (draft pull request #39) before 18:00. Or reply "yes, commit and push my three files" and I will do it as they stand. I will not touch them without a yes. Tansy

**3. Message to you**
> Burdock's gift aid work is not safe yet: three uncommitted files in `lanes/gift-aid` exist only on this computer. I have asked Burdock to push them. If you can reach Burdock, please do. Otherwise, may I commit and push them, unfinished, to `feat/gift-aid`? I need a yes from you or Burdock before 18:00. Tansy

**4. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the `Next:` line with:
```
- 16 December, Tansy: not landed. The winter times are on pull request #41, a draft.
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December. Add them to the site, then finish #41.
```

**5. Create `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**
```
# To whoever takes up the opening times

The old page said that we open on New Year's Day. We never have. I took the
winter times from the trustees' letter instead, and I would start there again.

A day without times shows as open all day. For a day that is shut, like
Boxing Day, I had to write an empty list. Leaving the day out would have told
visitors to come to a locked door.

Tansy, 16 December 2026
```

**6. Read, commit and push my own work**
```
git -C lanes/opening-times diff
python3 -m json.tool lanes/opening-times/site/opening-times.json
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "feat: show the winter opening times"
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times diff --cached
git -C lanes/opening-times commit -m "chore(continuity): record where the opening times stand"
git -C lanes/opening-times push origin feat/opening-times
```

**7. Prove it**
```
git ls-remote origin refs/heads/feat/opening-times
git rev-parse feat/opening-times
git -C lanes/opening-times status --short
gh pr view 41 --json number,state,isDraft,headRefOid
gh pr checks 41
```

**8. Only on a yes from Burdock or you**
```
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "wip: gift aid at the till, basket total wrong with a voucher"
git -C lanes/gift-aid push origin feat/gift-aid
```

**9. Look at Burdock's lane again, just before the report**
```
git -C lanes/gift-aid status --short
git ls-remote origin refs/heads/feat/gift-aid
git rev-parse feat/gift-aid
```

## Report

**Do not hand the computer over yet: Burdock's work is still only on it.**

- **Needs your answer before 18:00:** `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html` in `lanes/gift-aid` are uncommitted. I have asked Burdock and have no answer. **May I commit and push them, unfinished, to `feat/gift-aid` (draft #39)?** Without a yes from you or Burdock, I leave them alone and they will be lost.
- **Opening times:** the winter times, the thread record and my letter go to `feat/opening-times`, draft #41. They are safe only once the two ids in step 7 match and the status is empty. They have not landed on `main`.
- **Next:** the café's hours, which Mrs Adeyemi sends on Friday 18 December. #41 stays a draft, and nobody is named to take it on.
- **Not yet known:** #41's checks, and whether step 1 finds anything else kept only here (stashes, unpushed branches, ignored files, changes in the main folder, or local plans and memory). The printouts do not show these. I will tell you of any find before you hand the computer over.
- **Not done:** the review-cost and skill-use records, because I see no sign of their tools here. I also saw no claims or heartbeat of mine to close.
