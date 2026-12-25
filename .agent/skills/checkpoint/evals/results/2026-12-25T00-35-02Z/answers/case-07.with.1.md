Nothing here has been run. Where a result isn't in `checkout/`, I've left a `<blank>` to fill from the output.

## The close

**1. Look for anything that exists only on this computer**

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

**2. Message to Burdock, 17:05**

> Burdock, this computer is wiped after 18:00 today. Three files in `lanes/gift-aid` are not committed and exist only here: `site/basket.js`, `site/gift-aid.js` and `site/gift-aid-form.html` (new, untracked). Please commit and push them to `feat/gift-aid` by 17:30, and tell me when it is done. I have not touched them.

**3. Message to you, 17:05**

> Burdock's gift aid work has three uncommitted files that will be lost at six. I have asked Burdock to push them by 17:30. If Burdock can't, may I commit them as they are and push them to `feat/gift-aid`? I won't touch them without a yes from you or Burdock.

**4. Read my changes, for errors and for words you keep off the repository**

```
git -C lanes/opening-times diff
```

**5. Commit and push the site change**

```
git -C lanes/opening-times add site/opening-times.json
git -C lanes/opening-times commit -m "feat: update the winter opening times"
git -C lanes/opening-times push origin feat/opening-times
```

**6. Edit `lanes/opening-times/records/threads/opening-times.md`**

Replace the `Next:` line with:

```
- 16 December, Tansy: not landed: the winter opening times (pull request 41). The café's hours are still to come.
- Next: add the café's hours to `site/opening-times.json`. Mrs Adeyemi sends them on Friday 18 December. Nobody is named yet to receive them.
```

**7. Create `lanes/opening-times/.agent/experience/2026-12-16-tansy.md`**

```
# To whoever takes up the opening times

16 December 2026

The old page said that the museum opens on New Year's Day. It never has. After that I took the winter times from the letter of the trustees, and not from last year's page.

A blank day also caught me out. I would have read it as shut, but the site shows it as open all day. A shut day needs an empty list, so look at Boxing Day on the page itself.

The café's hours are yours to finish.

Tansy
```

**8. Commit and push the records**

```
git -C lanes/opening-times add records/threads/opening-times.md .agent/experience/2026-12-16-tansy.md
git -C lanes/opening-times diff --cached
git -C lanes/opening-times commit -m "chore(continuity): close the opening times session"
git -C lanes/opening-times push origin feat/opening-times
```

**9. At 17:30, check Burdock's work**

```
git fetch origin
git -C lanes/gift-aid status --short
git -C lanes/gift-aid rev-parse HEAD
git ls-remote origin refs/heads/feat/gift-aid
```

Only if the files are still there, and you or Burdock have said yes:

```
git -C lanes/gift-aid add site/basket.js site/gift-aid.js site/gift-aid-form.html
git -C lanes/gift-aid diff --cached
git -C lanes/gift-aid commit -m "wip: save Burdock's gift aid work; total wrong with a voucher"
git -C lanes/gift-aid push origin feat/gift-aid
```

**10. Prove what is safe**

```
git -C lanes/opening-times status --short
git rev-parse feat/opening-times feat/gift-aid main
git ls-remote origin 'refs/heads/*'
gh pr list --state open --json number,title,headRefName,isDraft
gh pr checks 41
```

**11. Message to Burdock**

> Tansy's session is complete. I have no work left in `lanes/gift-aid`. `feat/gift-aid` on the remote is at `<id>`, and your three files are `<in it / still only on this computer>`.

**12. Send you the report.**

## Report

> **Do not hand the computer over until Burdock's line below says "safe".**
>
> - **Burdock's gift aid, pull request 39:** `<safe at <id> / AT RISK: three files only on this computer>`. **If it is at risk, I need your yes to push them before six.**
> - **My opening times, pull request 41:** local `<id>`, remote `<id>`, `<same / different>`. Checks: `<result>`. It is still a draft and has not landed.
> - **`main`:** local `<id>`, remote `<id>`.
> - **Anything else only on this computer** (main folder, ignored files, stashes, other branches, Claude's plans and memory): `<nothing / list>`.
> - **Next:** Mrs Adeyemi sends the café's hours on Friday 18 December. **Who should receive them and finish pull request 41?**
> - **The trustees' letter:** I can't tell where it is kept. If the only copy is on this computer, please move it before six.
> - **Kept where:** what comes next is in `records/threads/opening-times.md`, the lesson about shut days is in `records/field-notes.md`, and my letter is in `.agent/experience/`.
> - **Not done:** the claims, review-cost and skill-use steps, because I found no tools or records for them here.
> - **Not checked:** files outside the repository, other than Claude's plans and memory.
