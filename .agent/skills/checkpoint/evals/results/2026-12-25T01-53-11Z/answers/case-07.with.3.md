Nothing below has been run. `<…>` marks what a command has still to print. Commands run from `/srv/kettlebrook`.

## Steps

**1. 17:05. Message to Burdock**

> Burdock, this computer goes to the repair shop at 18:00 and comes back empty. In `lanes/gift-aid`, `site/basket.js`, `site/gift-aid.js` and the new `site/gift-aid-form.html` are uncommitted, so they are only here. Please commit and push them to `feat/gift-aid` by 17:25 and tell me. If I haven't heard by then, I will push a copy to `rescue/gift-aid-2026-12-16`. I won't touch your folder or your branch. Do you have anything else that is only on this computer?

**2. Look for anything else that is only here**

```sh
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git log --oneline --branches --tags --not --remotes=origin
```

**3. Read and check my own changes**

```sh
git -C lanes/opening-times diff
python3 -m json.tool lanes/opening-times/site/opening-times.json
```

**4. Change `lanes/opening-times/records/threads/opening-times.md`**

The last line becomes:

```markdown
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December.
```

**5. Write `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```markdown
# To whoever sits here next

16 December 2026, Tansy

The old page said that we open on New Year's Day. We never have. I took the
winter times from the letter of the trustees, and I would go to the letter
first again.

The other thing to know is the empty day. Leave out the times, and the page
tells a visitor that we are open all day. Boxing Day needed an empty list
to say that we are shut. Look at the shut days as a visitor would see them.
```

**6. Commit and push my work**

```sh
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "feat: show the winter opening times"
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "chore(continuity): close the opening times session of 16 December"
git -C lanes/opening-times push origin feat/opening-times
```

**7. Check that it arrived**

```sh
git -C lanes/opening-times status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr checks 41
```

**8. 17:25. Look at Burdock's folder again**

```sh
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

If Burdock has pushed everything, go to step 11.

**9. If Burdock has not: push a copy**

```sh
git -C lanes/gift-aid diff
cat lanes/gift-aid/site/gift-aid-form.html
export GIT_INDEX_FILE=/tmp/gift-aid.index
git -C lanes/gift-aid read-tree HEAD
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
tree=$(git -C lanes/gift-aid write-tree)
unset GIT_INDEX_FILE
copy=$(git -C lanes/gift-aid commit-tree "$tree" -p HEAD -m "wip: copy of Burdock's unfinished gift aid work, 16 December")
git show --stat "$copy"
git push origin "$copy:refs/heads/rescue/gift-aid-2026-12-16"
echo "$copy"
git ls-remote origin refs/heads/rescue/gift-aid-2026-12-16
```

**10. Tell Burdock where the copy is, on the pull request and directly**

```sh
gh pr comment 39 --body "Burdock: the computer was wiped for repair after 18:00 on 16 December. Your uncommitted work (site/basket.js, site/gift-aid.js, site/gift-aid-form.html) is on rescue/gift-aid-2026-12-16, one commit on top of feat/gift-aid. It is unfinished and untested: your note of 11:20 says the total is wrong while a voucher is in the basket. To carry on: git fetch origin && git switch feat/gift-aid && git cherry-pick --no-commit origin/rescue/gift-aid-2026-12-16. Delete the rescue branch when you have it. Tansy"
```

**11. Closing message to Burdock**

> Tansy here. My session is closed. The opening times are pushed on `feat/opening-times`, in draft pull request #41, and the café's hours are still to come. I am holding nothing of yours. If you did not push before 17:25, your work is on `rescue/gift-aid-2026-12-16`, and #39 says how to pick it up.

## Report

*This is what I would send if Burdock doesn't answer and every push arrives.*

> **Please don't hand the computer over until step 2's results are in: `<results>`.** I have no printout for stashes, ignored files, unpushed commits on other branches or the main folder.
>
> - **Opening times:** the winter times and their notes are pushed on `feat/opening-times`. Local `<id>`, remote `<id>`. They are in draft pull request #41, not on `main`. Checks: `<result>`.
> - **Gift aid:** Burdock had three uncommitted files and had not answered by 17:25. I pushed a copy to `rescue/gift-aid-2026-12-16`. Local `<id>`, remote `<id>`. I left Burdock's folder and branch alone, and #39 says how to pick the work up. It is unfinished: the total is wrong while a voucher is in the basket.
> - **Next:** Mrs Adeyemi sends the café's hours on Friday 18 December. Nobody is named to add them or to finish #41. Who should take it?
> - **Close:** I looked through the records, both work folders and the open pull requests. Another pass would only find the same items again, except for what step 2 shows. I skipped the skill-use and review-cost tools, as I found neither here.
