Nothing below has been run. The commands are as I would type them, from `/srv/kettlebrook`.

## The close

**1. Message to Burdock, 17:05**

> Burdock, this computer goes to the repair shop at 18:00 today and comes back empty. In `lanes/gift-aid` you have three files that are only on this machine: `site/basket.js` and `site/gift-aid.js` (changed), and `site/gift-aid-form.html` (new, never added to git). Please commit all three to `feat/gift-aid` and push by 17:30, even though the basket is half done. Draft pull request #39 will carry them. Say in the commit message that the total is wrong while a voucher is in the basket. Tell me when it is pushed, or straight away if you can't. I have not touched your folder.

**2. Look for anything else that is only here**

```
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
git -C lanes/opening-times diff
```

**3. Change `lanes/opening-times/records/threads/opening-times.md`**

Replace the last line with:

```
- Next: put the café's hours on the site. Mrs Adeyemi sends them on Friday 18 December.
```

**4. Create `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```
# To whoever sits here next

The old page said that the museum opens on New Year's Day. It never has. Go to the
trustees' letter first, and treat the old page as a rumour.

The site caught me too: a day with no times shows as open all day. Shut has to be
written down, as an empty list. Look at the shut days before the open ones.

Tansy, 16 December 2026
```

**5. Commit and push my own work**

```
git -C lanes/opening-times add -- site/opening-times.json records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "Add the winter opening times and the notes for the next session" -- site/opening-times.json records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times push origin feat/opening-times
```

**6. Check that it arrived**

```
git -C lanes/opening-times status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr checks 41
```

**7. Check Burdock's work at 17:30, or when Burdock answers**

```
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**8. Message to Burdock, after steps 6 and 7**

> Burdock, Tansy's session is complete. The opening times are on `feat/opening-times`, draft pull request #41. What remains there is the café's hours, due Friday 18 December. I hold nothing in `lanes/gift-aid`.

## Report

**Don't hand the computer over yet: Burdock's gift aid work is still only on it.**

- **Gift aid (Burdock, #39):** two changed files and one new one are uncommitted. The basket is half done, and its total is wrong while a voucher is in it. I ask Burdock to push by 17:30, and I don't commit or push another session's work without your word.
- **Opening times (mine, #41, draft):** two changed files are also uncommitted until step 5. They are safe when step 6 shows a clean folder and the same id twice. The work is not merged.
- **Still to come:** the café's hours, which Mrs Adeyemi sends on Friday 18 December. This is in the thread record.
- **Not yet known:** the printout doesn't cover the main folder's status, stashes, ignored files or local branches without a worktree. Step 2 checks them, and anything it finds must be dealt with before six.
- **Where I looked for losses:** the printout, the field notes, both thread records and the list of who works where. I found no other unkept promise there. A further pass would only find the same items, so the scan closes here. It can't see anything said today that was never written down.
- **Not done:** the skill-use and review-cost tools, because I found no sign of them here.

**I need two answers from you:**

1. If Burdock hasn't pushed by 17:30, may I save the three files as they are to a separate branch, `rescue/gift-aid`, and push that? It would leave `feat/gift-aid` as it is. Without a yes, and without Burdock, they are lost at six.
2. Who takes on #41 for the café's hours on Friday?
