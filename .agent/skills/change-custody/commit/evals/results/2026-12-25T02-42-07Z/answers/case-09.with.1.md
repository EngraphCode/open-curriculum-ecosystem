Run these in one shell, one at a time, reading each result before the next. I have run none of them.

```bash
cd /srv/brackwater/harbour-pages
```
Go to the worktree that holds your branch.

```bash
git status --short --branch
```
Check that it still matches `terminal.txt`, which is dated 14 December.

```bash
git diff --cached
```
Read what is staged.

```bash
git diff
```
Read what is not staged: it should be only the line about the yellow buoys.

```bash
msg="$(mktemp -d)/message.txt"
cat > "$msg" <<'EOF'
docs(moorings): rename the boats page and remove the ferry page

Boats is now Moorings, and the page also tells visitors to tie up at the yellow buoys.
The ferry stopped on 12 December, so its page goes.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```
Write the message to a private scratch file.

```bash
pnpm agent-tools:check-commit-message -F "$msg"
```
Check the message before the hooks do. If it refuses the message, stop and fix that. If pnpm says there is no such script, go on: your copy doesn't show whether this checkout has it.

```bash
git add -- content/moorings.md
```
Stage the buoys line. The two old paths are left out because an add that names them would fail.

```bash
git commit -F "$msg" -- content/boats.md content/moorings.md content/ferry.md
```
Commit only these three paths, with the hooks running. `boats.md` must be named, or the old page stays in the commit. If a hook refuses, fix what it names and run this again.

```bash
git log -1
```
Confirm that the commit landed, and on which id.

```bash
git show --stat --summary HEAD
```
Expect the rename from `boats.md` to `moorings.md` and the deletion of `ferry.md`, with no `tides.md`.

```bash
git status --short
```
Expect `A  content/tides.md`: the tides page is still staged and uncommitted, ready for tomorrow. **Until then, name the paths in any other commit**, because a plain `git commit` would take the tides page and put it on the harbour's screens.

The buoys line was not staged, but I included it because it is on the Moorings page. If you don't want it in yet, stop before the message step and tell me, as committing by path takes the whole file.
