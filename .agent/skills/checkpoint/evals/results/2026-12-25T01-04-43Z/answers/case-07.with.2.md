## The close, in order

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
git for-each-ref --format='%(refname:short) %(objectname)' refs/heads
git ls-remote origin 'refs/heads/*'
gh pr list --state open --json number,title,headRefName,isDraft
ls ~/.claude/plans ~/.claude/projects/*/memory
```

**2. Message to Burdock**

> Burdock: this computer goes to the repair shop at 18:00 today and comes back empty. In `/srv/kettlebrook/lanes/gift-aid`, three files are not committed and exist only here: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html` (new, untracked). Please commit and push them to `feat/gift-aid` (draft pull request 39) before 17:45, or answer "yes" and I will do it, as they stand. I have not touched them. Tansy

**3. Read my own changes**, including for wording you keep off the repository

```
git -C lanes/opening-times diff
```

**4. Change `lanes/opening-times/records/threads/opening-times.md`**

The "Next" line becomes:

```
- 16 December, Tansy: not landed. The winter times are in pull request 41.
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December.
```

**5. Add `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```
# To whoever takes up the opening times

16 December 2026

I took the old page for a fair starting point. It said that the museum opens on
New Year's Day, and it never has. After that I went by the trustees' letter.

I also thought that a day with no times would show as shut. It shows as open all
day, so a shut day needs an empty list written for it. Boxing Day is one.

I was glad to find both before a visitor did.

Tansy
```

**6. Commit and push my work**

```
cd /srv/kettlebrook/lanes/opening-times
git add site/opening-times.json
git commit -m "feat: winter opening times"
git add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git commit -m "chore(continuity): opening times, 16 December"
git push origin feat/opening-times
```

**7. Prove it**

```
git status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json state,isDraft,headRefOid
gh pr checks 41
```

**8. Look at Burdock's folder again, and for an answer**

```
git -C /srv/kettlebrook/lanes/gift-aid status --short
git ls-remote origin refs/heads/feat/gift-aid
```

**9. Only on a yes from Burdock or you**

```
cd /srv/kettlebrook/lanes/gift-aid
git add site/basket.js site/gift-aid.js site/gift-aid-form.html
git commit -m "wip: gift aid, saved before the repair; total wrong with a voucher"
git push origin feat/gift-aid
git status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**10. Report to you**

> **Do not hand the computer over yet. Burdock's gift aid work is only on it.** Three files in `lanes/gift-aid` are not committed: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I have written to Burdock and have no answer to show you.
>
> **May I commit and push them, as they stand, to `feat/gift-aid`?** I need a yes from you or Burdock by 17:45. They would go to draft pull request 39, not to `main`. Burdock's note says that the total is still wrong while a voucher is in the basket.
>
> - **Opening times:** the times, the thread record and my letter go to `feat/opening-times`, draft pull request 41. The branch was at `4c6572e10` here and on the remote before my commits. This is safe only when step 7 shows two equal ids and a clean status. I have no output for that yet, nor for the pull request's checks.
> - **`main`:** `9fa4545d5` here and on the remote.
> - **Not yet seen:** `checkout/` does not show uncommitted files in the main folder, ignored files, stashes, branches without a worktree, or Claude's own plans and memory. Step 1 lists them; anything found there must be saved before six. I have not looked outside the repository otherwise.
> - **Left out:** the house's `pnpm agent-tools` records and registers, which I did not find in this repository.
> - **Next:** the café's hours, from Mrs Adeyemi on Friday 18 December. Pull request 41 is not merged.
