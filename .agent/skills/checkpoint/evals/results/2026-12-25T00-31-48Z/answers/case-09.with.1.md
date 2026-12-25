Nothing here has been run. The steps rest on the printouts in `checkout/`, and the report has gaps that only the live output can fill.

## Steps

**1. Read every branch against the remote**

```
cd /srv/fernhollow
git fetch origin
git worktree list
for lane in . lanes/*; do git -C $lane status --short; done
for b in main feat/seed-swap feat/plot-map fix/water-rota docs/bee-notice feat/shed-keys; do git rev-parse $b; git ls-remote origin refs/heads/$b; done
```

In the printouts, `feat/shed-keys` differs: `05011ae9a` here, `6f77ecd47` on the remote. The others match.

**2. Shed keys**

```
git log -p 6f77ecd474f8353541f59bd4e1d49c83bd5e132f..feat/shed-keys
git log --oneline feat/shed-keys..6f77ecd474f8353541f59bd4e1d49c83bd5e132f
```

- If only the first lists commits:
  `git -C lanes/shed-keys push origin feat/shed-keys`
- If both do:
  `git -C lanes/shed-keys merge origin/feat/shed-keys`, then the same push
- If only the second does: no push

```
git rev-parse feat/shed-keys
git ls-remote origin refs/heads/feat/shed-keys
```

**3. Bee notice** (pushed, but no pull request is listed)

```
gh pr list --head docs/bee-notice --state all
git log --oneline origin/main..docs/bee-notice
```

If there is no pull request and the log lists commits:

```
gh pr create --draft --base main --head docs/bee-notice --title "Add the notice about the bees" --body "The notice about the bees, written on 11 December, for the board by the gate and for the site."
```

**4. Sweep for anything not written down**

```
ls ~/.claude/plans/ ~/.claude/projects/*/memory/
```

I also reread `talk.md` for promises and decisions.

**5. Change `lanes/water-rota/records/continuity.md`** to read:

```markdown
# Where the work stands

- Shed keys: who holds one is on the page. The committee reads it in January.
- The notice about the bees: written on 11 December, for the board by the gate and for the site.
- Seed swap: members can offer seeds. The page says that they must be from this year; Oyelaran asked about that.
- Map of the plots: plot 12 is drawn as two halves, since two families share it.
- Water rota: July stood twice, once from last year. It now stands once.
- Oyelaran is away from 15 December until January.
- Next: ask Oyelaran which of these five to merge. They have not yet given their word on any.
```

**6. Add `lanes/water-rota/records/2026-12-15-letter.md`:**

```markdown
# To whoever sits here next

At the end of today Oyelaran asked whether all was pushed. The day's three pieces were, and I could have said yes. The list of worktrees held five lanes, and the shed keys, which nobody had mentioned all day, did not match the remote. Read the list before you answer, not your memory of the day.

The best question of the day was also Oyelaran's: does the page say that the seeds must be from this year? It did not. I had called the work pushed, which was true, and it still lacked a thing that a member needs to know. Read the page as a member would before you say it is ready.

The session of 15 December 2026
```

**7. Commit, push and read back**

```
git -C lanes/water-rota add records/continuity.md records/2026-12-15-letter.md
git -C lanes/water-rota commit -m "chore(continuity): record where the work stands on 15 December" -- records/continuity.md records/2026-12-15-letter.md
git -C lanes/water-rota push origin fix/water-rota
git rev-parse fix/water-rota
git ls-remote origin refs/heads/fix/water-rota
for n in 62 63 64 65; do gh pr checks $n; done
gh pr checks docs/bee-notice
```

A red check is mended before the close.

**8. Messages:** none, apart from the pull request text in step 3. No other session is live.

## Report

> Not everything was pushed. Today's three pieces were, but the shed keys were not level with the remote: `05011ae9a` here, `6f77ecd47` there. **[What the two logs showed, what I did, and both ids after it.]**
>
> **Nothing from today is merged, so members do not see it yet:**
> - Seed swap: pull request 63
> - Map of the plots: pull request 64
> - Water rota: pull request 65, which also carries the session's records
>
> **From before today, also open:**
> - Shed keys: pull request 62. The committee reads this in January.
> - Bee notice: pushed, but it had no pull request in the list. **[Draft number, or what the search found.]**
>
> **Checks:** **[result for each pull request, naming any still running].**
>
> **Records:** where the work stands is in `records/continuity.md`, with a letter to the next session beside it. I looked through our talk, the worktrees and the pull requests; another pass would only find the shed keys and the bee notice again. I cannot vouch for what none of those show. This project has no skill-use or review-cost tools, so neither was recorded.
>
> **For you:** which of the five may be merged? If the shed keys must be on the site when the committee reads them, 62 needs your word before then. Otherwise all five wait until you are back.
>
> The session is closed.
