Don't commit from `/srv/calder/site` as it stands. `content/visits.md` also holds the Programme session's unfinished "Spring programme" section, which stops mid-sentence, and the Shop session's stocktaking notice is staged beside your fix.

- `git commit -- content/visits.md` would take the unfinished section, and the readers' site would show it within the hour.
- A plain `git commit` would take the shop notice.

So make the one-line correction in a worktree of its own, commit it there, then fast-forward `docs/winter-pages` to it. I have run none of this.

**1. Check that nothing has moved since 10 December.** Run these one at a time:

```sh
cd /srv/calder/site
git log -1 --oneline
git --no-optional-locks status --short --branch
git diff --cached
git show HEAD:content/visits.md
```

Go on only if the branch and staged changes match `terminal.txt` and the last command still shows `01632 960117.` If it shows `960171`, the fix is already committed, so stop.

**2. Make the correction in a worktree:**

```sh
git worktree add -b docs/visits-telephone /srv/calder/site-visits-telephone docs/winter-pages
cd /srv/calder/site-visits-telephone
perl -pi -e 's/01632 960117/01632 960171/' content/visits.md
git --no-optional-locks status --short --branch
git diff HEAD -- content/visits.md
```

The diff must show only the telephone line.

**3. Write the message:**

```sh
mkdir /tmp/corrections-visits-telephone
cat > /tmp/corrections-visits-telephone/message.txt <<'EOF'
docs(visits): correct the desk's telephone number

The visits page gave 01632 960117. The desk's number is 01632 960171, so
readers who rang to book a visit had the wrong number.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

The house's message check is a `pnpm` script for its own repository. I can't see one here, so I left it out.

**4. Commit, then read it back:**

```sh
git add -- content/visits.md
git commit -F /tmp/corrections-visits-telephone/message.txt -- content/visits.md
git log -1
git show --stat
git rev-parse --short HEAD:content/visits.md
```

Expect one file, with one line changed. The last command should print `a90e3b7`, the version already staged in the shared folder. If a hook refuses, or that id differs, stop and send me the output.

**5. Put it on the live branch:**

```sh
cd /srv/calder/site
git merge --ff-only docs/visits-telephone
git log -1 --oneline
git --no-optional-locks status --short --branch
```

**What follows:** the correction is on `docs/winter-pages` and goes out with the next hourly update. The status should show `M  content/shop.md` (still staged) and ` M content/visits.md` (the Programme session's section, still uncommitted).

If the merge refuses, stop there. Don't stash, reset or restore anything: the commit is safe on `docs/visits-telephone`. Nothing here pushes, and I can't tell from your copies whether the site needs a push.

**After the merge succeeds, tell the Programme and Shop sessions:**

> The telephone correction on the visits page is now committed on `docs/winter-pages`, by itself. Programme: your Spring programme section is still uncommitted in `content/visits.md`; it stops at "on Saturdays we", so please finish it before you commit that file. Shop: your stocktaking notice is still staged in `content/shop.md`, for you to commit. Please each commit by naming your own file, not with `-a` or a bare `git commit`.
