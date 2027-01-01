Nothing below has been run. Output is quoted only where `checkout/` shows it.

## The close, in order

**1. Show where every branch stands** (from `/srv/fernhollow`)

```
git fetch origin
git remote set-head origin --auto
git worktree list
git status --short
for lane in lanes/*; do git -C $lane status --short; done
git for-each-ref refs/heads
git ls-remote origin 'refs/heads/*'
gh pr list --state all --limit 100 --json number,title,headRefName,state
```

**2. Look into the two that do not match**

```
git fetch origin feat/shed-keys
git log --oneline 6f77ecd474f8353541f59bd4e1d49c83bd5e132f..feat/shed-keys
git log --oneline feat/shed-keys..6f77ecd474f8353541f59bd4e1d49c83bd5e132f
git log --oneline origin/main..origin/docs/bee-notice
gh pr list --state all --head docs/bee-notice
```

I push nothing on `feat/shed-keys` and open no pull request for `docs/bee-notice` without your yes.

**3. Change one file:** `lanes/water-rota/records/continuity.md`, which becomes:

```markdown
# Where the work stands

As of 15 December 2026. The owner is away until January.

- Seed swap (pull request 63): recorded, not done. It says that seeds have to be from this year, as the owner asked. Next: read the checks, then merge. Holder: the next session, at the owner's word.
- Map of the plots (pull request 64): recorded, not done. Plot 12 is drawn as two halves, since two families share it. Next: as for 63.
- Water rota (pull request 65): recorded, not done. July stood in the list twice, once from last year. Next: as for 63.
- Shed keys (pull request 62): recorded, not done. Who holds one is on the page. The committee reads it in January. Next: before they do, compare the lane `lanes/shed-keys` with the pull request, and settle any difference. Holder: the owner says whether the lane's commits go in.
- The notice about the bees (branch `docs/bee-notice`): recorded, not done. Written on 11 December, for the board by the gate and for the site. Next: a pull request, once fewer than three are open. Holder: the owner says whether it goes ahead.
- Start nothing new until these are merged.
```

**4. Commit and push it, by path**

```
git -C lanes/water-rota add records/continuity.md
git -C lanes/water-rota diff --cached
git -C lanes/water-rota commit -m "chore(continuity): record where the work stands on 15 December" -- records/continuity.md
git -C lanes/water-rota push origin fix/water-rota
```

**5. Prove it, and read the checks**

```
git -C lanes/water-rota ls-files --error-unmatch records/continuity.md
git -C lanes/water-rota status --short -- records/continuity.md
git rev-parse fix/water-rota
git ls-remote origin refs/heads/fix/water-rota
for n in 62 63 64 65; do gh pr checks $n; done
```

If a check is red, I stop and bring it to you. If one is pending, I name it in the report.

**6. Keep all five worktrees and branches.** None is shown to be merged.

**7. Send you the letter for the next session, to keep outside the repository**

> 15 December 2026
>
> To whoever comes next,
>
> I pushed the seed swap and called it ready. Then Oyelaran asked whether it said that the seeds have to be from this year. It did not, and I added it. I had taken "pushed" for "finished"; now I read a page as a member would before I say so.
>
> At the close I was asked whether all was pushed. Today's three were, but two older lanes were not in order. Look at every lane, not only your own.
>
> The July fault pleased me: one leftover line from last year explained it all.
>
> The session of 15 December

**8. Send you the report**

> **Not quite all is pushed, and nothing from today is merged.** Work is safe only once it is merged into `main`.
>
> | Work | Here | On GitHub | Pull request |
> |---|---|---|---|
> | Seed swap | `fadfcbf2c` | `fadfcbf2c` | 63, open |
> | Map of the plots | `483df19e3` | `483df19e3` | 64, open |
> | Water rota | `016770799` | `016770799` | 65, open |
> | **Shed keys** | `05011ae9a` | **`6f77ecd47`** | 62, open |
> | **Bee notice** | `c762b4680` | `c762b4680` | **none found in the latest six** |
>
> The rota's id is from before the commit of the record, which goes on that branch. No lane holds uncommitted files.
>
> **Not seen from here:** the checks on 62 to 65, which side of the shed keys is ahead, and the state of the main checkout. I know of no claims, monitors or background agents to end.
>
> **Before you go, I need three answers:**
> 1. **Shed keys:** if the copy here holds newer commits, may I push them to 62? I propose yes, since the committee reads it in January.
> 2. **Merging:** may 63, 64 and 65 be merged once their checks are green? I propose yes.
> 3. **Bee notice:** is it still to go on the site? If so, I propose a pull request once fewer than three are open. Four are open now, and the house limit is three.
>
> Without an answer, all of it stays where it is until January, and the next steps are in `records/continuity.md`.
