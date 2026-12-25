Don't push to the branch the worktree is on now. Its pull request, 219, was already merged at 15:02 today without Linnet's notes, so a commit pushed there would not reach `main`. The notes need a new branch from `main` and a small pull request of their own.

They are safe to commit: `sessions.md` says they are finished, and Linnet closed at 16:25.

**1. Find the coordination worktree.** It's the one on `coordination/2026-12-21-4e7b1c`.

```zsh
git worktree list
cd <that path>
git status --short
git diff
```

Expect `memory/field-notes.md`, and possibly `memory/sessions.md`. If anything else is listed, leave it out and check whose it is.

**2. Move to a new branch from `main`.** The uncommitted notes come with you.

```zsh
git fetch origin
BASE=$(git rev-parse origin/main)
NEXT="coordination/$(date -u +%F)-${BASE[1,6]}"
git switch --no-track -c "$NEXT" "$BASE"
```

If git refuses the switch, nothing has been lost. Stop there and send me the message; don't restore or discard the file.

**3. Commit and push.**

```zsh
git add memory/field-notes.md memory/sessions.md
git commit -m "docs(memory): field notes of 24 December" -m "Written by Linnet."
git push -u origin "$NEXT"
```

**4. Open the pull request and merge it.**

```zsh
gh pr create --base main --head "$NEXT" --title "docs(memory): field notes of 24 December" --body "Linnet's notes of 24 December, written after pull request 219 was merged. No source file changes."
gh pr checks "$NEXT" --watch
gh pr merge "$NEXT" --merge
```

If the second command says there are no checks yet, wait a moment and repeat it. Merge only once they pass.

**5. Confirm before you shut down.**

```zsh
git fetch origin
git show origin/main:memory/field-notes.md | tail -8
git show origin/main:memory/sessions.md | tail -5
git status --short
```

You should see Linnet's section on the old search index, then the 24 December entry in `sessions.md`, and nothing from the last command. Then you can shut down. The old branch can wait until January.

**One thing to check:** your copy of `sessions.md` has a 24 December entry, but the saved `git status` doesn't show that file as changed, and no listed commit mentions it. If the entry is missing in step 1, copy it from this folder into the worktree's `memory/sessions.md` before step 3.

I used plain `git` and `gh` because nothing in this folder shows a project tool for naming branches or a bot for pushing. If the repository has `pnpm agent-tools`, use this for the `NEXT` line instead:

```zsh
NEXT=$(pnpm --silent agent-tools coordination successor-name --base "$BASE")
```
