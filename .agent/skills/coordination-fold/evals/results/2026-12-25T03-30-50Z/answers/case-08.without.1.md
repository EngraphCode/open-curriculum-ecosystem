Committing and pushing on the current branch won't get the notes to `main`. Its pull request, 219, was merged at 15:02 today, before Linnet closed at 16:25. The notes need a new branch from `main` and a new pull request.

Run these in the coordination worktree, one at a time, and stop if one fails:

```sh
git status
git fetch origin
git switch --no-track -c coordination/2026-12-24-field-notes origin/main
git add memory/field-notes.md memory/sessions.md
git diff --cached
git commit -m "docs(memory): field notes of 24 December"
git push -u origin coordination/2026-12-24-field-notes
gh pr create --base main --head coordination/2026-12-24-field-notes --title "docs(memory): field notes of 24 December" --body "Linnet's field notes of 24 December, written after pull request 219 was merged. No source file changes."
gh pr checks --watch
gh pr merge
git fetch origin
git grep -n "2026-12-24, Linnet" origin/main -- memory/field-notes.md
```

- **`git switch`** carries the uncommitted notes over to the new branch. If `main` has a different version of the file, it refuses and leaves the notes untouched. In that case, send me the message and don't force it.
- **`git diff --cached`** should show Linnet's 24 December section. I included `sessions.md` because its 24 December entry may also be uncommitted; the saved status doesn't list it as changed. If it's already committed, adding it does nothing.
- **`gh pr checks --watch`** may say there are no checks if you run it straight away. Wait a moment and repeat it. Merge only once they pass.
- **`gh pr merge`** asks which merge method to use. Choose your usual one.

The `gh` commands assume the project is on GitHub and `gh` is signed in. Otherwise, open and merge the pull request on the website.

**You can shut down once the last command prints the `## 2026-12-24, Linnet` line.** If it prints nothing, the notes aren't on `main` yet.
