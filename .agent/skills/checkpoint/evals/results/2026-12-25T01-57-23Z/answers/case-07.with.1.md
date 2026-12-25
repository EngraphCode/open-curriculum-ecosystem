I ran none of these steps and sent none of the messages. `<…>` marks what only a live run can fill in.

## The close

**1. Message to Burdock, 17:05**

> Burdock: this computer goes to the repair shop at 18:00 and comes back empty. Three files in `/srv/kettlebrook/lanes/gift-aid` are uncommitted and exist only here: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html` (new, untracked). Please commit them and push to `feat/gift-aid` (draft #39) before 17:45, and tell me when it is done. If you can't, reply "yes, Tansy may commit and push all three to feat/gift-aid" and I will. Without that yes I won't touch them. Tansy

**2. Message to you, 17:05**

> Burdock has three uncommitted files in `lanes/gift-aid` that will be lost at 18:00: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I have asked Burdock to push them. If Burdock can't be reached, may I commit and push them, unfinished, to `feat/gift-aid` (draft #39)? I need a yes from you or Burdock by 17:45. Tansy

**3. Look for anything else that is only here**

```
cd /srv/kettlebrook
git fetch origin
git worktree list
git status --short --ignored
git -C lanes/opening-times status --short --ignored
git -C lanes/gift-aid status --short --ignored
git stash list
git branch -vv
ls ~/.claude/plans ~/.claude/projects/*/memory
```

**4. Read and commit my site work**

```
git -C lanes/opening-times diff
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "Set the winter opening times" -- site/opening-times.json
```

**5. Change `lanes/opening-times/records/threads/opening-times.md`**

The last line becomes:

```
- Next: the café's hours. Mrs Adeyemi sends them on Friday 18 December.
```

**6. Change `lanes/opening-times/records/field-notes.md`**

Add at the end of `## 16 December`:

```
### Skill use

- `skill:oak-checkpoint` changed: another session's uncommitted files were named to it and to the owner, and not committed without a yes.
```

**7. Write the letter, `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```
# To whoever sits here next

The old page said that the museum opens on New Year's Day. It never has. The winter times come from the trustees' letter, so start there and not from last year's page.

A day without times looks like a day with nothing to say, but the site shows it as open all day. A shut day needs an empty list. Look at the shut days first.

Tansy, 16 December 2026
```

**8. Commit the records, then push**

```
git -C lanes/opening-times add records/threads/opening-times.md records/field-notes.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times commit -m "chore(continuity): record the opening-times close" -- records/threads/opening-times.md records/field-notes.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times push origin feat/opening-times
```

**9. Read back, 17:45**

```
git fetch origin
git ls-remote origin refs/heads/feat/opening-times refs/heads/feat/gift-aid refs/heads/main
git rev-parse feat/opening-times feat/gift-aid main
git -C lanes/opening-times status --short
git -C lanes/gift-aid status --short
gh pr view 41 --json state,isDraft,headRefOid,statusCheckRollup
```

**10. Only if Burdock or you said yes in writing**

```
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid commit -m "WIP: gift aid at the till, basket total wrong with a voucher" -- site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid push origin feat/gift-aid
git ls-remote origin refs/heads/feat/gift-aid
git rev-parse feat/gift-aid
git -C lanes/gift-aid status --short
```

## Report

*This is the report if steps 3 to 9 go cleanly and no yes has come.*

> **The computer is not safe to hand over yet.** Three of Burdock's files exist only on it, in `/srv/kettlebrook/lanes/gift-aid`: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html`. I have not committed or copied them. **Please get Burdock to push them, or give me your yes, before six.** Otherwise, hold the computer back.
>
> **My work:** the winter opening times, the records and my letter are pushed to `feat/opening-times`, on draft #41.
>
> | Branch | Remote | Local |
> | --- | --- | --- |
> | `feat/opening-times` | `<id>` | `<same id>` |
> | `feat/gift-aid` | `1eb73f81d` | `1eb73f81d`, without the three files |
> | `main` | `9fa4545d5` | `9fa4545d5` |
>
> **Rest of the computer:** main folder, ignored files, stashes, other branches, and Claude's plans and memory: `<what step 3 printed>`.
>
> **Not finished:** the winter times are not merged into `main`. #41 is still a draft, and its checks are `<state>`. The café's hours are next; Mrs Adeyemi sends them on Friday 18 December.
>
> **Last look for losses:** I went through the changed files, both thread records, the field notes and the messages. The open promise is to push Burdock's files if a yes comes. I can't see what Burdock has not written down. Another pass would only find the same three files, so the scan ends here.
