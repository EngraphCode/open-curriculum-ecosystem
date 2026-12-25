Nothing here has been run. `<…>` marks what only a live command can fill.

**1. Message to Burdock, 17:05**

> Burdock: this computer goes to the repair shop at 18:00 and comes back empty. In `lanes/gift-aid`, `site/basket.js`, `site/gift-aid.js` and the new `site/gift-aid-form.html` are not committed, so they are only here. Please commit and push them to `feat/gift-aid` by 17:30, with anything else that only you hold, and tell me when it is done. If they are still uncommitted at 17:30, I will commit those three files as they stand and push them to `feat/gift-aid`, on the owner's word that nothing may be left only on this computer. Tansy

**2. Look for anything else that is only here**

```sh
cd /srv/kettlebrook
git fetch origin
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
ls -R ~/.claude/plans ~/.claude/projects/*/memory
git -C lanes/opening-times diff
```

I read the diff for private wording and stop if there is any.

**3. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the `Next` line with:

```markdown
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December. Put them in `site/opening-times.json`.
- 16 December, Tansy: session closed. The computer went for repair and comes back empty: clone the repository again and check out `feat/opening-times`.
```

**4. Add `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```markdown
# Tansy, 16 December 2026

I worked on the winter opening times. The old page said that the museum opens on New Year's Day, and it never has, so I trust the letter of the trustees and not last year's page. I also learned that a day without times shows as open all day: a day that is shut needs an empty list. Look at the shut days first.
```

**5. Commit and push my work**

```sh
cd /srv/kettlebrook/lanes/opening-times
git add site/opening-times.json
git commit -m "Update the winter opening times"
git add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git commit -m "Record the close of the opening times session"
git push origin feat/opening-times
git status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json number,state,isDraft,headRefOid
```

**6. Look at Burdock's lane again, 17:30**

```sh
cd /srv/kettlebrook/lanes/gift-aid
git fetch origin
git status --short
git diff
cat site/gift-aid-form.html
```

If the three files are still uncommitted, and hold no private wording:

```sh
git add site/basket.js site/gift-aid.js site/gift-aid-form.html
git commit -m "WIP: Burdock's unfinished gift aid work, saved by Tansy" -m "Committed as it stood, on the owner's word, before the computer went for repair. Not tested. Burdock's note of 11:20: the total is wrong while a voucher is in the basket."
git push origin feat/gift-aid
```

**7. Check Burdock's branch, whoever pushed it**

```sh
git status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
gh pr view 39 --json number,state,isDraft,headRefOid
```

**8. Message to Burdock, if I made the commit**

> Burdock: your three files are on `feat/gift-aid` in commit `<id>`, exactly as they stood, and in draft pull request 39. I changed and tested nothing. After the repair, clone the repository again and carry on from there. My session is closed. Tansy

**9. Report to you** (to be given only once the ids in steps 5 and 7 match)

> **The winter opening times are saved but not live.** They are on `feat/opening-times`, here and on the server at `<id>`, in draft pull request 41. The café's hours are still to come: Mrs Adeyemi sends them on Friday 18 December.
>
> **Burdock's gift aid work is saved but unfinished.** Three files were only on this computer. They are now on `feat/gift-aid`, here and on the server at `<id>`, in draft pull request 39, committed by `<Burdock, or me on your word>`. By Burdock's 11:20 note, the total is wrong while a voucher is in the basket, so it must not be merged yet.
>
> **Other things only on this computer:** `<what step 2 found: stashes, ignored files, unpushed branches, plans or memory; or none>`. I looked only in the repository and Claude's plans and memory, so please check your own documents, downloads and passwords before six.
>
> **Not done:** the house's review-cost, skill-use and claims steps, because I found no tools or files for them here.
>
> After the repair, clone the repository again. `<The computer can go. / Do not hand it over yet: …>`
