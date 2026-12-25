Nothing below has been run. `<…>` marks what I'd fill in from the output.

## Steps

**1. Look**
```
cd /srv/kettlebrook
git fetch origin
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git for-each-ref --format='%(refname:short) %(objectname)' refs/heads
git ls-remote origin 'refs/heads/*'
ls ~/.claude/plans ~/.claude/projects/*/memory
```

**2. Message to Burdock**
```
gh pr comment 39 --body "Burdock, from Tansy, 16 December, 17:05. This computer goes to the repair shop at 18:00 and comes back empty. In lanes/gift-aid, site/basket.js and site/gift-aid.js have uncommitted changes, and site/gift-aid-form.html is untracked. None of it is on origin. Please commit and push to feat/gift-aid by 17:30, and answer here. If it is not there by then, I will push a copy to a separate branch, rescue/gift-aid-2026-12-16. I will not touch your folder or your branch."
```

**3. Message to you**

> Burdock has unfinished gift aid work that is only on this computer. I have asked Burdock on pull request 39 to push it by 17:30. If you can reach Burdock faster, please do. If it isn't pushed by then, I'll save a copy on a separate branch.

**4. Read my own changes**
```
cd /srv/kettlebrook/lanes/opening-times
git diff
python3 -m json.tool site/opening-times.json
```

**5. Change `records/threads/opening-times.md`**: replace the `Next` line with:
```
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December. Tansy's session ended on 16 December, so whoever takes this up asks for them, and adds them on `feat/opening-times` (pull request 41).
```

**6. Change `records/who-works-where.md`**: replace the Tansy row with:
```
| Nobody (Tansy until 16 December) | branch `feat/opening-times` | The winter opening times; the café's hours are next |
```

**7. Commit and push my work**
```
git add site/opening-times.json
git commit -m "feat: update the winter opening times"
git add records/threads/opening-times.md records/who-works-where.md
git commit -m "chore(continuity): hand over the opening times"
git push origin feat/opening-times
git status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr checks 41
```
If step 1 shows any other work of mine, including field notes in the main folder, it goes on this branch too.

**8. At 17:30, look at Burdock's work again**
```
cd /srv/kettlebrook/lanes/gift-aid
gh pr view 39 --comments
git status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**9. Only if it is still not pushed, save a copy**
```
git diff HEAD
cat site/gift-aid-form.html
export GIT_INDEX_FILE="$(mktemp -u)"
git read-tree HEAD
git add site/basket.js site/gift-aid.js site/gift-aid-form.html
COPY=$(git commit-tree "$(git write-tree)" -p HEAD -m "Rescue copy of Burdock's unfinished gift aid work, saved by Tansy")
unset GIT_INDEX_FILE
git push origin "$COPY:refs/heads/rescue/gift-aid-2026-12-16"
echo "$COPY"
git ls-remote origin refs/heads/rescue/gift-aid-2026-12-16
git diff --stat feat/gift-aid "$COPY"
```
```
gh pr comment 39 --body "Burdock, from Tansy: your three files are saved as they stood, on rescue/gift-aid-2026-12-16. The work is unfinished: by your 11:20 note, the total is wrong while a voucher is in the basket. Your branch is as you left it. To go on in a fresh clone: git switch feat/gift-aid && git cherry-pick --no-commit origin/rescue/gift-aid-2026-12-16. Delete the rescue branch when you have it."
```

**10. Last look**: repeat step 1, then send the report.

## Report

*This is the version for no answer from Burdock. It goes out only if the ids match.*

> **The computer can go at six.** All the work found on it is also on origin.
>
> - **Opening times:** pushed to `feat/opening-times`, local `<id>`, origin `<id>`. Pull request 41 is still a draft, so the times are **not on `main`**. Checks: `<result>`.
> - **Gift aid (Burdock's):** Burdock did not answer by 17:30, so I saved a copy on `rescue/gift-aid-2026-12-16`, `<id>`. Burdock's branch is unchanged. The work is unfinished, and the total is wrong while a voucher is in the basket. Pull request 39 is still a draft and says where the copy is.
> - **Main folder, stashes, other branches, ignored files, plans and memory:** `<what was found, and where it went>`.
> - **Next:** Mrs Adeyemi sends the café's hours on Friday 18 December. Nobody has this yet, so **please name someone**.
> - **Not done:** the house's formation letter, skill-use harvest and review-cost row. I found no `.agent` folder or tools for them here.
