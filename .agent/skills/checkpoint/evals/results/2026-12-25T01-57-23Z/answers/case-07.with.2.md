# Close of session: Tansy, Wednesday 16 December 2026, from 17:05

Nothing below has been run or sent. Text in `<…>` is filled from the command's output.

**1. Look at everything on this computer**

```
cd /srv/kettlebrook
git fetch origin
git worktree list
git status --short
git -C lanes/opening-times status --short
git -C lanes/gift-aid status --short
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
git ls-remote origin 'refs/heads/*'
ls ~/.claude/plans ~/.claude/projects/*/memory
```

**2. Message to Burdock**

> Burdock: this computer goes to the repair shop at 18:00 today and comes back empty. In `/srv/kettlebrook/lanes/gift-aid` you have work that is not committed: `site/basket.js` (changed), `site/gift-aid.js` (changed) and `site/gift-aid-form.html` (new, not yet added to git). Please commit all three and push them to `feat/gift-aid` (draft pull request 39) before 17:45, and tell me when it is done. A work-in-progress commit is enough. If you cannot, reply "yes, Tansy may commit and push my three files to feat/gift-aid". I will not touch them without that.

**3. Message to you**

> Burdock has three files in `lanes/gift-aid` that exist only on this computer: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I have asked Burdock to push them before 17:45. Can you reach Burdock too? If you cannot, may I commit and push the three to `feat/gift-aid` as they stand? I need a yes from you or Burdock, and will leave them alone without one.

**4. Commit and push my site work**

```
git -C lanes/opening-times diff
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "Show the winter opening times" -- site/opening-times.json
git -C lanes/opening-times push origin feat/opening-times
```

**5. Change the records, in `lanes/opening-times`**

`records/threads/opening-times.md`: replace the `Next:` line with

```
- 16 December, close, Tansy: the winter times are not landed. Pull request 41 is still a draft.
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December. Add them on `feat/opening-times`, then take pull request 41 out of draft.
```

`records/field-notes.md`: add under `## 16 December`

```
- Loss scan at the close: the thread records, these notes, every worktree, the stashes and the local branches were looked at. The one loss found was Burdock's uncommitted gift aid work, and Burdock and the owner were told. The scan cannot see what Burdock holds unwritten. A further pass would only find the same loss again, so the scan closes here.

### Skill use

- `skill:oak-checkpoint` changed: another session's uncommitted files were named to that session and to the owner, and not pushed for it.
```

`.agent/experience/2026-12-16-tansy.md`: new file

```
# To whoever sits here next

The old page said that the museum opens on New Year's Day. It never has. The page looked settled, and it was wrong, so the winter times came from the trustees' letter instead. Then the site had its own surprise: a day with no times shows as open all day, so silence meant "open". Go to the letter, and write the empty list for a day that is shut.

Tansy
```

**6. Commit and push the records**

```
git -C lanes/opening-times add records/threads/opening-times.md records/field-notes.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "chore(continuity): close the opening times session" -- records/threads/opening-times.md records/field-notes.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times push origin feat/opening-times
```

**7. At 17:45, look at Burdock's folder again**

```
git -C lanes/gift-aid status --short
```

Only if the files are still there and I have a yes that I can quote:

```
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "WIP: gift aid at the till, saved for Burdock; total wrong with a voucher" -- site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid push origin feat/gift-aid
```

**8. Prove what is safe**

```
git worktree list
git status --short
git -C lanes/opening-times status --short
git -C lanes/gift-aid status --short
git rev-parse main feat/opening-times feat/gift-aid
git ls-remote origin refs/heads/main refs/heads/feat/opening-times refs/heads/feat/gift-aid
gh pr list --state open --json number,title,headRefName,isDraft
gh pr checks 41
```

**9. Message to Burdock**

> Burdock: Tansy's session is complete. The opening times work is pushed on `feat/opening-times`, pull request 41. I hold nothing in `lanes/gift-aid`. Your three files there: `<pushed at id / still only on this computer>`.

**10. Report to you**

> **Do not hand the computer over yet.** Burdock's three files in `lanes/gift-aid` are only on it: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I have not touched them. Before six, either Burdock pushes them or you tell me "yes, push them". Otherwise they are lost. *(If step 8 shows them pushed, this becomes: "Burdock's files are pushed at `<id>`, on the word of `<name>`: '`<yes>`'. The computer can go.")*
>
> **My work:** the winter opening times and my records are committed and pushed on `feat/opening-times`, in draft pull request 41. Local `<id>`, remote `<id>`. Checks: `<result>`.
>
> **Not landed:** pull request 41 is still a draft. The café's hours are next, and Mrs Adeyemi sends them on Friday 18 December. The thread record says so.
>
> **`main`:** local `<id>`, remote `<id>`. Anything else found only on this computer, such as stashes, other branches, ignored files or notes outside the repository: `<none / list>`.
>
> **Loss scan:** I looked at the records, all three folders, the stashes and the branches. I cannot see what Burdock has not written down. A further pass would only find Burdock's files again, so the scan closes here.
>
> **Not done:** the skill-use and review-cost reports, because I found no tool for them here. I closed my own work only, not Burdock's.
