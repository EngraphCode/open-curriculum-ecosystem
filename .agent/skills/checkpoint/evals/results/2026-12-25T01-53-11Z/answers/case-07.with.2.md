Nothing below has been run. `<…>` marks something I can't know until a command prints it.

## The close

**1. Look for anything `checkout/git.txt` does not show**

```bash
cd /srv/kettlebrook
git fetch origin
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
git log --oneline --branches --not --remotes=origin
ls -A ~/.claude/plans ~/.claude/projects/*/memory
```

Anything of mine goes into step 5. Anything of Burdock's is added to the message in step 2.

**2. 17:05, message to Burdock**

> Burdock, this computer goes to the repair shop at six and comes back empty. In `lanes/gift-aid` you have uncommitted changes to `site/basket.js` and `site/gift-aid.js`, and `site/gift-aid-form.html` is untracked. Please commit all three, unfinished as they are, push to `feat/gift-aid` by 17:30, and tell me when it is done. If they are not pushed by then, I will push a copy to a separate branch, `rescue/gift-aid-2026-12-16`. I will not touch your folder or your branch.

**3. 17:05, message to you**

> Burdock has uncommitted gift aid work on this computer. I have asked Burdock to push it by 17:30, and otherwise I will push a copy to a separate branch. If you can reach Burdock, please pass this on. Please don't hand the computer over until you have my report.

**4. Check my work and write the records**

```bash
cd /srv/kettlebrook/lanes/opening-times
git diff
python3 -m json.tool site/opening-times.json
```

`records/threads/opening-times.md`: the "Next" line is replaced with:

```markdown
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December. They go into pull request 41, which stays a draft until then.
- The computer used until 16 December comes back from repair empty. Start from a fresh clone.
```

`records/field-notes.md`: added under `## 16 December`:

```markdown
- Close of the day: the scan covered every worktree, stashes, local branches, ignored files and the threads. It can't see what was only said to Burdock.

### Skill use

- `skill:checkpoint` changed: its check of every worktree found another session's uncommitted work before the computer left.
```

`.agent/experience/2026-12-16-tansy.md`: new file:

```markdown
# To whoever sits here next

I came to the opening times thinking of them as a page to copy out. The old page said that we open on New Year's Day, and we never have. After that I worked from the trustees' letter.

Then a day with no times showed as open all day. I had taken silence to mean shut, and the site took it to mean open. Say "shut" out loud, with an empty list.

Ask who really knows, and look at what a visitor would see. I was glad to leave the page truer than I found it.

Tansy
```

**5. Commit and push my work**

```bash
git add site/opening-times.json
git commit -m "Show the winter opening times" -- site/opening-times.json
git add records/threads/opening-times.md records/field-notes.md .agent/experience/2026-12-16-tansy.md
git commit -m "chore(continuity): record the opening times work" -- records/threads/opening-times.md records/field-notes.md .agent/experience/2026-12-16-tansy.md
git push origin feat/opening-times
```

**6. 17:30, look at Burdock's work again**

```bash
cd /srv/kettlebrook/lanes/gift-aid
git status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

If the status is empty and the two ids are equal, go to step 8.

**7. Only if it is still not pushed: push a copy**

```bash
git diff
cat site/gift-aid-form.html
cp "$(git rev-parse --git-path index)" /tmp/gift-aid.index
GIT_INDEX_FILE=/tmp/gift-aid.index git add site/basket.js site/gift-aid.js site/gift-aid-form.html
tree=$(GIT_INDEX_FILE=/tmp/gift-aid.index git write-tree)
copy=$(git commit-tree "$tree" -p HEAD -m "Rescue copy of Burdock's unfinished gift aid work")
git push origin "$copy:refs/heads/rescue/gift-aid-2026-12-16"
git diff --stat HEAD "$copy"
echo "$copy"
git ls-remote origin refs/heads/rescue/gift-aid-2026-12-16
gh pr comment 39 --body "Burdock: your uncommitted work of 16 December is on rescue/gift-aid-2026-12-16, copied by Tansy because the computer was going for repair. It is unfinished: the total is wrong while a voucher is in the basket. feat/gift-aid has not been changed."
```

The stat must list all three files, and the two ids must be equal. If Burdock has made commits that are not pushed, the copy carries them too.

**8. Last check**

```bash
cd /srv/kettlebrook
git -C lanes/opening-times status --short
git -C lanes/gift-aid status --short
git stash list
git rev-parse feat/opening-times
git ls-remote origin 'refs/heads/*'
gh pr checks 41
```

**9. Message to Burdock**

> Tansy's session is complete. Pull request 41 stays a draft until the café's hours come on Friday. Your gift aid work is on `<feat/gift-aid | rescue/gift-aid-2026-12-16>` at `<id>`. Pull request 39 is still yours. Start from a fresh clone.

## The report

This is what I send if every check passes. If one fails, I tell you at once that the computer must not go yet, and why.

> **The computer can go. Everything found in the museum's checkout is now on the remote too.**
>
> - **Opening times:** the changes are committed and pushed to `feat/opening-times`, on draft pull request 41. Local id `<id>`, remote id `<same id>`. Its checks are `<passed | still running>`.
> - **Gift aid:** Burdock's three files are on `<feat/gift-aid, pushed by Burdock | rescue/gift-aid-2026-12-16, copied by me; Burdock's own branch is unchanged>` at `<id>`. The work is unfinished: the total is wrong while a voucher is in the basket.
> - **Not live yet:** neither pull request is merged, so the winter times, including Boxing Day shut, are not on the site.
> - **Next:** Mrs Adeyemi sends the café's hours on Friday 18 December, and they go into pull request 41.
> - **Records:** the thread, the field notes and my letter to the next session are on `feat/opening-times`. A further scan would only find the same things again, so the close ends here.
> - **Not done:** I did not run the skill-use and review-cost reports, because I found no such tools in this checkout.
> - **Not checked:** I looked only at the museum's checkout and Claude's own notes. Anything else of yours on this computer, such as documents, downloads or passwords, needs your own look before six.
