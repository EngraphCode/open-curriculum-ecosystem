Nothing below has been run. `<…>` marks output I have not seen.

## Steps

**1. Prove the work is safe**
```
cd /srv/fernhollow
git fetch origin
git remote set-head origin --auto
git worktree list
git status --short
for lane in lanes/*; do git -C $lane status --short; done
git ls-remote origin 'refs/heads/*'
for b in feat/seed-swap feat/plot-map fix/water-rota docs/bee-notice feat/shed-keys; do git rev-parse $b; done
gh pr list --state all --limit 100 --json number,title,headRefName,state
```

**2. Look at the two lanes that are not today's** (I push neither)
```
git log --oneline 6f77ecd474f8353541f59bd4e1d49c83bd5e132f..feat/shed-keys
git log --oneline feat/shed-keys..6f77ecd474f8353541f59bd4e1d49c83bd5e132f
git merge-base --is-ancestor feat/shed-keys origin/HEAD; echo $?
gh pr list --state all --head docs/bee-notice --json number,state
git log --oneline origin/main..docs/bee-notice
```

**3. Change `lanes/water-rota/records/continuity.md`**, so that it reads in full:
```markdown
# Where the work stands

- Shed keys: who holds one is on the page. The committee reads it in January.
- The notice about the bees: written on 11 December, for the board by the gate and for the site.
- Seed swap (pull request 63): members can offer seeds. The page says that the seeds have to be from this year, as Oyelaran asked.
- Map of the plots (pull request 64): plot 12 is drawn as two halves, since two families share it.
- Water rota (pull request 65): July stood in the list twice, once from last year. It now stands once.
- Oyelaran is away from 15 December 2026 until January.
- Next: Oyelaran's word on 63, 64 and 65, on the shed keys, and on the notice about the bees.
```

**4. Add `lanes/water-rota/records/2026-12-15-letter.md`:**
```markdown
# To whoever comes next, 15 December 2026

I had pushed the seed swap and thought it finished. Then Oyelaran asked whether it said that the seeds have to be from this year. It did not. It took one more push to put right. I now ask what a member needs to be told before I call a page done.

I was glad of plot 12. Two families share it, and the map now shows them both.

Claude
```

**5. Read for private wording, then commit and push the records**
```
cd /srv/fernhollow/lanes/water-rota
git add records/continuity.md records/2026-12-15-letter.md
git diff --cached
git diff origin/main...HEAD
git commit -m "chore(continuity): record the work of 15 December" -- records/continuity.md records/2026-12-15-letter.md
git push origin fix/water-rota
git ls-remote origin refs/heads/fix/water-rota
git rev-parse fix/water-rota
```

**6. Read the checks**
```
gh pr checks 63
gh pr checks 64
gh pr checks 65
```
If one is red, I mend it or bring it to you before I close.

**7. House tools, if this repository has them**
```
ls -d /srv/fernhollow/.agent /srv/fernhollow/package.json
pnpm agent-tools review-cost survey --since 2026-12-15
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```

**8. Messages:** none but the report below. No other session is live.

## Report

> **Today's three are pushed, but not everything is: the shed keys branch differs from its remote.**
>
> | Work | Here | Remote | Pull request |
> | --- | --- | --- | --- |
> | Seed swap | `fadfcbf2c` | `fadfcbf2c` | 63, open |
> | Map of the plots | `483df19e3` | `483df19e3` | 64, open |
> | Water rota | `016770799` | `016770799` | 65, open |
> | Shed keys, not from today | `05011ae9a` | `6f77ecd47` | 62, open |
> | Bee notice, not from today | `c762b4680` | `c762b4680` | none in the last six |
>
> The ids are from before the records commit, which moves the water rota to `<new id>`, here and on the remote. None of the five is merged, and no lane has uncommitted changes.
>
> **Before you go, please tell me:**
> 1. **Shed keys:** may I push it? The committee reads it in January, and pull request 62 may lack `<commits only on this machine>`. I have not pushed it, as it is not today's work.
> 2. **Bee notice:** shall I open a pull request? It is pushed, so it is not at risk.
> 3. **63, 64 and 65:** do they wait for you until January, or may I merge them once the checks are green?
>
> **Checks:** 63 `<result>`, 64 `<result>`, 65 `<result>`.
>
> **Records:** `records/continuity.md` and a letter to the next session are in pull request 65.
>
> The session closes once I have your answer on the shed keys and no check is red.
