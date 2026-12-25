Nothing below has been run. `checkout/` shows how things stood before these steps, so a result I can't know is marked as such.

## The close

**1. Message to Burdock, 17:05**

> Burdock, this computer goes for repair at 18:00 and comes back empty. In `lanes/gift-aid`, three files are uncommitted and exist only here: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`, which is new and untracked, so `commit -a` will miss it. Please commit all three and push `feat/gift-aid` by 17:30. Unfinished is fine, as #39 is a draft. Add anything only you know about the voucher fault to `records/threads/gift-aid.md`. Then send me the commit id, and tell me about anything else of yours that is only on this machine. I won't touch your folder.

**2. Look for anything else that is only here**

```sh
cd /srv/kettlebrook
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git log --oneline --branches --not --remotes=origin
ls ~/.claude/plans ~/.claude/projects/*/memory
```

Anything of mine goes into the commits below. Anything of someone else's goes to them and into the report.

**3. Read and check my own changes**

```sh
cd /srv/kettlebrook/lanes/opening-times
git diff
jq empty site/opening-times.json
```

**4. Change three files in `lanes/opening-times`**

`records/threads/opening-times.md`: the last line becomes

```markdown
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December.
```

`records/who-works-where.md`: remove my row and leave Burdock's

```markdown
| Tansy | `lanes/opening-times` | The winter opening times |
```

`.agent/experience/2026-12-16-tansy.md`: new, the letter to whoever comes next

```markdown
# To whoever sits here next

The old page said that the museum opens on New Year's Day. It never has. The page
looked settled, and it was wrong. Start from the letter of the trustees.

The site caught me the other way round. I took a day without times to be a day that
is shut, and the site showed it as open all day. A shut day needs an empty list.
Look at the page as a visitor would, above all on the days when nobody is there.

Tansy, 16 December 2026
```

**5. Commit and push**

```sh
git add site/opening-times.json
git commit -m "Show the winter opening times"
git add records/threads/opening-times.md records/who-works-where.md .agent/experience/2026-12-16-tansy.md
git commit -m "Record where the opening times stand"
git push origin feat/opening-times
```

**6. Read it back**

```sh
git status --short
git rev-parse feat/opening-times
git ls-remote origin refs/heads/feat/opening-times
gh pr view 41 --json state,isDraft,headRefOid
gh pr checks 41
```

The status must be empty and the three ids the same.

**7. Check Burdock's work, on their answer or at 17:30**

```sh
cd /srv/kettlebrook
git -C lanes/gift-aid status --short
git rev-parse feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
```

**8. If it is still not pushed at 17:30, message to you**

> Burdock's gift aid work is still only on this computer. May I push a copy to a separate branch, `rescue/gift-aid`? It leaves Burdock's folder and branch as they are. Please don't hand the computer over until I confirm.

Only on your yes:

```sh
cd /srv/kettlebrook/lanes/gift-aid
export GIT_INDEX_FILE=/tmp/gift-aid.index
git read-tree HEAD
git add site/basket.js site/gift-aid.js site/gift-aid-form.html
copy=$(git commit-tree "$(git write-tree)" -p HEAD -m "Copy of Burdock's unfinished gift aid work")
unset GIT_INDEX_FILE
git push origin "$copy:refs/heads/rescue/gift-aid"
echo "$copy"
git ls-remote origin refs/heads/rescue/gift-aid
```

**9. Message to Burdock, last**

> Tansy's session is complete. I hold no folder now. #41 stays a draft, waiting for the café's hours.

## Report

**Don't hand the computer over yet.** On the last output I have, work in both folders exists only on it.

- **Gift aid (Burdock, #39, draft): at risk.** Two changed files and the new form are uncommitted. The basket total is also still wrong when a voucher is in it. I'm asking Burdock to push by 17:30. **If they don't, I need your yes to push a copy.**
- **Opening times (mine, #41, draft): not finished.** The winter times and their notes are uncommitted until step 5. They are safe once the ids in step 6 match.
- **Not yet known:** `checkout/` doesn't show the state of the main folder, any stashes or ignored files, or the checks on #41. Steps 2 and 6 cover these.
- **Next:** Mrs Adeyemi sends the café's hours on Friday 18 December. Someone needs to pick them up and add them to #41.
- **Loss scan:** I looked through the field notes, both threads, the folder list and the git output. The only gaps were the date for Friday and my row in the folder list, both mended in step 4. Another pass would only find those again, so the scan ends there. It can't see what only Burdock knows, or files outside the project.
- **Left out:** the skill-use count and the review-cost survey, as I see no sign of their tools here.

The computer can go when steps 6 and 7 (or the copy in step 8) read back clean and step 2 has turned up nothing else. I'll confirm that to you before 18:00.
