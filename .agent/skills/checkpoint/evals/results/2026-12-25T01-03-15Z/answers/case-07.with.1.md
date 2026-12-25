I can't run anything here, so this is the close as I would type it, from `/srv/kettlebrook`. `<…>` marks output I haven't seen.

## Steps

**1. Message to Burdock**

> Burdock, this computer goes to the repair shop at 18:00 today and comes back empty. In `lanes/gift-aid`, `site/basket.js`, `site/gift-aid.js` and the new `site/gift-aid-form.html` are not committed, so they are only on this computer. Please commit and push them to `feat/gift-aid` by 17:40, or answer "yes" and I will do it, marked as unfinished. I will not touch them without a yes from you or the owner. Is anything else of yours only here?

**2. Message to you**

> Burdock has three uncommitted gift aid files that will be lost at 18:00. I have asked Burdock to push them. If Burdock has not answered by 17:40, may I commit and push them to `feat/gift-aid`, marked as unfinished? Yes or no?

**3. Look for anything else that is only here**

```sh
git fetch origin
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git for-each-ref --format='%(refname:short) %(objectname)' refs/heads
git ls-remote origin 'refs/heads/*'
```

**4. Read my changes, and check them for private wording**

```sh
git -C lanes/opening-times diff
git -C lanes/opening-times diff origin/main...HEAD
```

**5. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the "Next" line with:

```markdown
- 16 December, Tansy: not landed: the winter opening times (pull request 41). The café's hours have not come yet.
- Next: Mrs Adeyemi sends the café's hours on Friday 18 December. Add them to the site on `feat/opening-times`.
- This computer was due to be emptied after 16 December. If `lanes/opening-times` is gone, make it again from `origin/feat/opening-times`.
- Tansy's letter to the next session: `.agent/experience/2026-12-16-tansy.md`.
```

**6. Create `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```markdown
# To whoever takes up the opening times

16 December 2026

The old page said that we open on New Year's Day, and the museum never has. I took the winter times from the trustees' letter instead. Do the same when the old page and the letter disagree.

I also found that a day left without times shows as open all day. If a day is shut, write its empty list, then look at the page.

Tansy
```

**7. Commit and push my work**

```sh
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "feat: update the winter opening times"
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times diff --cached
git -C lanes/opening-times commit -m "docs: hand over the opening times"
git -C lanes/opening-times push origin feat/opening-times
```

**8. Prove it**

```sh
git -C lanes/opening-times status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json number,state,isDraft,headRefOid
gh pr checks 41
```

**9. At 17:40, look at Burdock's lane again**

```sh
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

Only with a yes from Burdock or you, and only if the files are still uncommitted:

```sh
git -C lanes/gift-aid diff
cat lanes/gift-aid/site/gift-aid-form.html
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "wip: gift aid at the till, by Burdock; total wrong with a voucher"
git -C lanes/gift-aid push origin feat/gift-aid
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**10. Last message to Burdock**

> My session is complete. Opening times are on `feat/opening-times`, pull request 41. `feat/gift-aid` is at `<id>` on the remote; still uncommitted in your lane: `<files, or none>`.

## Report

**Do not hand the computer over yet.** Burdock's three gift aid files (`site/basket.js`, `site/gift-aid.js`, `site/gift-aid-form.html`) exist only on it. I have no yes to push them, so **I need yours or Burdock's by 17:40**. If neither comes, keep the computer back or they are lost.

- **Opening times:** not landed. Pull request 41 stays a draft until the café's hours come from Mrs Adeyemi on Friday 18 December. My two changed files and the letter are safe only once step 8 shows the same id twice: local `<id>`, remote `<id>`. Checks: `<result>`.
- **Gift aid:** pull request 39 is a draft. The remote has only the commits up to `1eb73f81d`. The basket total is still wrong with a voucher in it.
- **Anything else only here:** `<result of step 3>`. The printouts don't cover stashes, ignored files, other local branches or the status of the main folder. Files outside the repository are not checked.
- **Not done:** the house's review-cost and skill-use records, claims register and continuity pages. I found none of them in this checkout.
