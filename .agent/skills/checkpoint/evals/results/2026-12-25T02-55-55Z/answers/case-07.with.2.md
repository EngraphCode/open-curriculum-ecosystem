I've run and sent nothing. The steps start from `/srv/kettlebrook`.

## The close

**1. 17:05, message to Burdock**

> Burdock: this computer goes to the repair shop at 18:00 today and comes back empty. In `/srv/kettlebrook/lanes/gift-aid`, three files of yours are uncommitted and exist only here: `site/basket.js`, `site/gift-aid.js` (both changed) and `site/gift-aid-form.html` (new). Please commit and push them to `feat/gift-aid` before 17:45, or reply "yes, Tansy may commit and push all three". I won't touch them without that. Please also tell me if you have anything else that is only here.

**2. 17:05, message to you**

> Burdock has three uncommitted files in `lanes/gift-aid`, and they'll be lost at 18:00: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I've asked Burdock to push them. If you can reach Burdock, please do. Or may I commit and push them, unfinished, to `feat/gift-aid` (draft pull request 39)? I need a yes from you or Burdock.

**3. Look for anything else that is only here**

```sh
git fetch origin
git remote set-head origin --auto
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
ls ~/.claude/plans ~/.claude/projects/*/memory
```

**4. Read my changes, including for private wording, and commit the site file**

```sh
git -C lanes/opening-times diff
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "feat: show the winter opening times"
git -C lanes/opening-times push origin feat/opening-times
```

**5. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the "Next" line with:

```markdown
- 16 December, Tansy: not landed. The winter times are on draft pull request 41. The café's hours are still to come.
- Next: Mrs Adeyemi sends the café's hours on Friday 18 December. Add them to the site on `feat/opening-times`, then take pull request 41 out of draft.
```

**6. Write `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```markdown
# 16 December 2026, Tansy

To whoever takes up the opening times: the thing I would most want to have known is that a day left blank shows as open all day. A shut day needs an empty list, written out. I was glad to have the trustees' letter to work from, because the old page was wrong about New Year's Day.
```

**7. Commit and push the records**

```sh
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "chore(continuity): close the opening times session"
git -C lanes/opening-times push origin feat/opening-times
```

**8. Prove it**

```sh
git -C lanes/opening-times status --short
git -C lanes/opening-times rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json number,state,isDraft,headRefOid
gh pr checks 41
```

If the ids differ, a push is refused or a check is red, I stop and bring you the output.

**9. 17:45, look at Burdock's folder again**

```sh
git -C lanes/gift-aid status --short
git -C lanes/gift-aid rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

Only with a yes from Burdock or you:

```sh
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "wip: gift aid at the till; total wrong with a voucher"
git -C lanes/gift-aid push origin feat/gift-aid
```

Then I run the three checks above again. Without a yes, I leave the files alone and message you again:

> Burdock's three files are still only on this computer. Please don't hand it over until Burdock has pushed them, or one of you has given me a yes.

**10. Message to Burdock**

> My session is complete. The opening times are on `feat/opening-times`, pull request 41. I hold nothing in your folder.

## Report

> **This computer is not safe to hand over yet.** Three files of Burdock's exist only here, in `lanes/gift-aid`: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I have no yes to push them. **May I commit and push them to `feat/gift-aid`, or will you reach Burdock before six?**
>
> - **Opening times:** not landed. My two changed files and the letter go to `feat/opening-times`, draft pull request 41. Local id `<step 8>`, remote id `<step 8>`; they count as safe only if these match. Checks: `<step 8>`.
> - **Next:** Mrs Adeyemi sends the café's hours on Friday 18 December. This is in the thread record.
> - **Already on the remote at the last look:** `main` (`9fa4545d5`) and Burdock's committed work (`1eb73f81d`, draft pull request 39).
> - **Not yet known:** whether there are stashes, ignored files, other local branches, changes in the main folder, or Claude plans and memory only on this computer. Step 3 shows this: `<step 3>`. Anything it finds must be moved before six.
> - **Not done:** the house's skill-use, review-cost and claims steps. I found no tools or registers for them in this repository.
