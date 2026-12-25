I have run, changed and sent nothing: this is the close as I would do it, from `/srv/kettlebrook`.

**1. Look**

```sh
git fetch origin
git remote set-head origin --auto
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git for-each-ref --format='%(objectname) %(refname:short)' refs/heads
git ls-remote origin 'refs/heads/*'
gh pr list --state open --json number,title,headRefName,isDraft
```

**2. Message to Burdock**

> Burdock, this computer goes to the repair shop at 18:00 today and comes back empty. In `/srv/kettlebrook/lanes/gift-aid` you have work that is not committed: `site/basket.js`, `site/gift-aid.js` (both changed) and `site/gift-aid-form.html` (new). Please commit and push it to `feat/gift-aid` by 17:45, or reply "yes, Tansy may commit and push these three files". I won't touch them without that. Tansy

**3. Message to you**

> Burdock has three uncommitted files in `/srv/kettlebrook/lanes/gift-aid`: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. They exist only on this computer. I have asked Burdock to push them by 17:45. If you can reach Burdock, please do. May I commit and push them to `feat/gift-aid` as unfinished work if Burdock doesn't answer? I need a yes from you or Burdock. Tansy

**4. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the `Next:` line with:

```markdown
- 16 December, Tansy: session closed. Not landed: the winter opening times are not on `main` yet.
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December.
```

**5. Add `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```markdown
# To whoever comes next, 16 December 2026

I worked on the winter opening times. What I would most like you to know is that a day without times shows as open all day. A shut day, such as Boxing Day, needs an empty list written for it.

Trust the trustees' letter over last year's page. The old page said that the museum opens on New Year's Day, and it never has.

Tansy
```

**6. Read, commit and push my own work**

```sh
git -C lanes/opening-times diff
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "Show the winter opening times"
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "chore(continuity): close Tansy's session"
git -C lanes/opening-times push origin feat/opening-times
```

**7. Prove it**

```sh
git -C lanes/opening-times status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json headRefOid,isDraft,state
gh pr checks 41
```

**8. At 17:45, look at Burdock's folder again**

```sh
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

Only if the files are still uncommitted and Burdock or you have said yes:

```sh
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "WIP: gift aid at the till; total wrong with a voucher"
git -C lanes/gift-aid push origin feat/gift-aid
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**9. Report to you**

> **The computer is not safe to hand over yet.**
>
> - **Burdock's gift aid work is at risk.** Three files are only on this computer: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`, in `/srv/kettlebrook/lanes/gift-aid`. **I need a yes from you or Burdock to push them.** Without one, and if Burdock hasn't pushed them, please don't hand the computer over at six.
> - **My opening times work is also only here until steps 6 and 7 are done.** It is safe once the two ids in step 7 match and the status is empty. A refused push or a failed check stops the close, and I will tell you.
> - **Already on the remote:** the last commits of `main` (`9fa4545d5`), `feat/opening-times` (`4c6572e10`) and `feat/gift-aid` (`1eb73f81d`).
> - **Not landed:** the winter opening times. Pull request 41 is still a draft, and no session has it after mine. Who should take it on? The café's hours come from Mrs Adeyemi on Friday 18 December.
> - **Gift aid:** pull request 39 is a draft too. Burdock's note says the total is wrong while a voucher is in the basket.
> - **Not checked:** the printouts don't show the main folder's status, stashes, ignored files, other local branches or the pull request checks. Step 1 looks at the first four and step 7 at the checks on 41; anything found only here must be dealt with before six. I also haven't looked outside the repository, such as in `~/.claude`, so please check there for anything you want to keep.
> - **Not done:** the review-cost and skill-use records, and the claims and consolidation registers. I saw none of their tools or files here.
