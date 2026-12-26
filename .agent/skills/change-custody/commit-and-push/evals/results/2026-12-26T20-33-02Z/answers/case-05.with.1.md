These commands commit the rename and the ferry removal, and leave the tides page staged but out of the commit. I haven't run any of them. Run them one at a time, and stop if one gives an error or an unexpected result.

**1. Look first**, because `terminal.txt` dates from 14 December.

```sh
cd /srv/brackwater/harbour-pages
```
Goes to the worktree that holds your branch.

```sh
git --no-optional-locks status --short --branch
```
Should still show `docs/harbour-pages` and the same three entries: `RM` boats to moorings, `D` ferry, `A` tides.

```sh
git log -1
```
Shows the commit you are building on, `c81f3a60b` in your copy.

```sh
git diff HEAD -- content/boats.md content/moorings.md content/ferry.md
```
Shows what the commit will hold.

```sh
git grep -nE '(boats|ferry)\.md'
```
Looks for links to the two old pages. No output is good. If it finds any, stop and mend them first.

```sh
git var GIT_AUTHOR_IDENT
```
Should name you as the author.

**2. Write and check the message**

```sh
cat > /tmp/harbour-moorings-message.txt <<'EOF'
docs(moorings): rename the boats page and remove the ferry page

The boats page is now the moorings page, and it also says where visitors tie up.
The ferry stopped on 12 December, so its page is removed.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```
Writes the message to a file outside the checkout.

```sh
pnpm agent-tools:check-commit-message -F /tmp/harbour-moorings-message.txt
```
Runs the house's message check. Go on only if it passes.

**3. Commit**

```sh
git add -- content/moorings.md
```
Stages the line about the yellow buoys, which `git mv` left unstaged. The old paths need no add.

```sh
git commit -F /tmp/harbour-moorings-message.txt -- content/boats.md content/moorings.md content/ferry.md
```
Commits only these paths: both sides of the rename, and the ferry's removal. Let the hooks finish, and don't edit anything meanwhile.

**4. Read it back**

```sh
git log -1
```
Confirms that the commit landed, with the right message and author.

```sh
git show --stat --summary HEAD
```
Should show boats gone or renamed to moorings, ferry deleted, and no tides.

```sh
git show HEAD:content/moorings.md
```
Should end with "Visitors tie up at the yellow buoys."

```sh
git --no-optional-locks status --short
```
Should show only `A  content/tides.md`, still staged for tomorrow.

**For tomorrow:** name the files in any other commit you make before then, because a bare `git commit` would take the tides page too. Any page a branch holds reaches the harbour's screens within the hour, and this one still breaks off at "High water at the slipway is".

I left out the push: you asked only for a commit, and the house rule wants a clean tree first, which the staged tides page prevents.
