Nothing has been run. The commit should hold only the telephone number, but the obvious commands take more:

- `git commit -- content/visits.md` takes the file as it is on disk, including the unfinished "Spring programme" section, which looks like the Programme session's.
- A plain `git commit` takes everything staged, including the shop's stocktaking notice.

So I would commit through a private index, leaving the shared one and the files alone.

**1. Check that nothing has moved.** `terminal.txt` is dated 10 December.

```bash
cd /srv/calder/site
git status --short --branch
git diff --cached
git diff
git var GIT_AUTHOR_IDENT
ls -a . .husky
```

Go on only if the branch is `docs/winter-pages`, the staged change to `visits.md` is still just the number, and the identity is right. If there is a commitlint config or `.husky/commit-msg`, read it before step 2. I checked the message by hand against the conventional defaults only.

**2. Write the message.**

```bash
d=$(mktemp -d)
cat > "$d/message" <<'EOF'
docs(visits): correct the desk telephone number

The last two digits were transposed, so readers booking a visit
were given the wrong number. The desk is on 01632 960171.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**3. Build the private index from the staged correction.**

```bash
base=$(git rev-parse HEAD)
git diff --cached --binary -- content/visits.md > "$d/visits.patch"
GIT_INDEX_FILE="$d/index" git read-tree "$base" &&
GIT_INDEX_FILE="$d/index" git apply --cached "$d/visits.patch"
GIT_INDEX_FILE="$d/index" git diff --cached
```

The last command must show one file and one changed line, `960117` to `960171`. If not, stop.

**4. Commit, with hooks running, only if no one else has committed meanwhile.**

```bash
test "$(git rev-parse HEAD)" = "$base" && GIT_INDEX_FILE="$d/index" git commit -F "$d/message"
```

If `HEAD` has moved, nothing is committed: repeat step 3. If a hook refuses, stop and send me its output. Don't use `--no-verify`.

**5. Read it back.**

```bash
git log -1
git show --stat HEAD
git status --short --branch
```

The commit should list only `content/visits.md`. Status should then show:

```text
M  content/shop.md
 M content/visits.md
```

The shop's notice is still staged, and the Spring programme text is still on disk, uncommitted.

**What follows:** I would stop there, without pushing, since you asked only for the commit. The README says whatever is on `docs/winter-pages` goes to the readers' site every hour. It doesn't say whether that means this checkout or a remote, so the correction may go live within the hour, or only after a push.

I would message nobody, as neither of the other sessions has to do anything.

The skill refers to a separate rule, `stage-by-explicit-pathspec`, for files that hold someone else's edits. I couldn't look it up here, so the private index is my own choice. If that rule sets another method, follow it.
