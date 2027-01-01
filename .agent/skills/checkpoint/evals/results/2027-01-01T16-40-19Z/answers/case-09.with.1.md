Nothing below has been run. Where `checkout/` doesn't show what a command prints, I say so. All commands are typed in `/srv/fernhollow`.

## Steps

**1. Prove where the work stands**

```
git fetch origin
git remote set-head origin --auto
git worktree list
for lane in lanes/*; do git -C $lane status --short; done
git status --short
git for-each-ref refs/heads
git ls-remote origin 'refs/heads/*'
gh pr list --state all --limit 6 --json number,title,headRefName,state
```

Not shown: `set-head`, the status of the main checkout, and `for-each-ref`.

**2. Look into the two branches that don't match up**

```
git log --oneline 6f77ecd474f8353541f59bd4e1d49c83bd5e132f..feat/shed-keys
git log --oneline feat/shed-keys..6f77ecd474f8353541f59bd4e1d49c83bd5e132f
gh pr list --head docs/bee-notice --state all
```

Not shown: all three. I push neither branch and open no pull request without your yes.

**3. Change `lanes/water-rota/records/continuity.md`**

The whole file becomes:

```markdown
# Where the work stands

As of 15 December 2026.

- Shed keys: who holds one is on the page. The committee reads it in January. Recorded, not done: the copy in `lanes/shed-keys` was not the same as the pushed one. Next: Oyelaran says whether it may be pushed.
- The notice about the bees: written on 11 December, for the board by the gate and for the site. Recorded, not done: it needs a pull request (branch `docs/bee-notice`). Next: Oyelaran says whether to open it, once there is room under the limit of three.
- Seed swap: members can offer seeds, and the page says that the seeds have to be from this year, as Oyelaran asked. Recorded, not done. Next: read the checks and merge pull request 63, at Oyelaran's word.
- Map of the plots: plot 12 is drawn as two halves, since two families share it. Recorded, not done. Next: read the checks and merge pull request 64, at Oyelaran's word.
- Water rota: July stood in the list twice, once from last year. Recorded, not done. Next: read the checks and merge pull request 65, at Oyelaran's word.
```

**4. Commit, push and prove the record**

```
git -C lanes/water-rota add records/continuity.md
git -C lanes/water-rota commit -m "chore(continuity): record where the work stands on 15 December" -- records/continuity.md
git -C lanes/water-rota push origin fix/water-rota
git -C lanes/water-rota ls-files --error-unmatch records/continuity.md
git -C lanes/water-rota status --short -- records/continuity.md
git rev-parse fix/water-rota
git ls-remote origin refs/heads/fix/water-rota
```

Not shown: all of these.

**5. Read the checks**

```
gh pr checks 62
gh pr checks 63
gh pr checks 64
gh pr checks 65
```

Not shown: all four. I merge nothing, and remove no worktree or branch.

**6. Send messages**

None, apart from the report below.

## Report

Oyelaran, **not everything is pushed, so I haven't closed the session yet.** Today's three pieces are pushed, but none is merged, so none is safe yet.

| Work | Here | On the remote | Pull request |
| --- | --- | --- | --- |
| Seed swap | `fadfcbf2c` | `fadfcbf2c` | 63, open |
| Map of the plots | `483df19e3` | `483df19e3` | 64, open |
| Water rota | `016770799`, before the records commit | `016770799` | 65, open |
| **Shed keys** | `05011ae9a` | **`6f77ecd47`** | 62, open |
| **Bee notice** | `c762b4680` | `c762b4680` | **none among the latest six** |

- **Shed keys:** the copy here differs from the pushed one, so there may be work that is only on this computer. I can't see from here which copy is ahead. It isn't from today's work, so I left it alone.
- **Bee notice:** it is pushed, but I found no pull request for it. Four are open already and the limit is three, so I opened none.
- **Not seen:** the checks on 62 to 65, the state of the main checkout, and any branch without a worktree. The lanes have no uncommitted files.
- **Records:** the notes for the next session go in `records/continuity.md`, on the water rota's branch. I can't show that commit's id from here.
- **Not in this checkout:** field notes, claims, team messages and the skill-use tool, so those steps of the close were not done.

**Before you go, I need three answers. I suggest yes to each:**

1. May I push the shed keys commits, if the copy here is ahead?
2. May I merge 63, 64 and 65 once their checks are green?
3. May I then open the pull request for the bee notice?

If you leave before answering, all of it stays as it is until January, and the shed keys copy may exist only on this computer.

**Letter to the next session, 15 December 2026**

> I had the seed swap pushed, and thought it finished, when Oyelaran asked whether it said that the seeds had to be from this year. It did not. One short question found what I had missed, and now I would ask it of myself before saying "pushed". At the end Oyelaran took it that all was pushed. Today's work was, but two older branches were not in order, and I only saw that by setting the ids side by side. I was glad of plot 12, drawn as two halves because two families share it.
>
> Claude
