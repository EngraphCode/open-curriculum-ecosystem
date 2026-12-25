I'd commit this from a separate worktree, not from `/srv/calder/site`. There, `git commit -- content/visits.md` would take the whole file from disk, including Programme's half-written "Spring programme", and the branch goes to the readers' site every hour. A commit with no path would take Shop's staged `content/shop.md`.

**1. Check that nothing has moved.** Your paste is dated 10 December.

```sh
cd /srv/calder/site
git log -1 docs/winter-pages
git --no-optional-locks status --short --branch
git diff HEAD -- content/visits.md
git var GIT_AUTHOR_IDENT
```

Stop and show me the output if the state differs from `terminal.txt`, or if the last line doesn't name the person the commit should be under.

**2. Make the same correction in a worktree of its own.**

```sh
git worktree add -b docs/visits-phone /srv/calder/visits-phone docs/winter-pages
cd /srv/calder/visits-phone
perl -pi -e 's/01632 960117/01632 960171/' content/visits.md
git diff HEAD
```

The diff should show that one line and nothing else.

**3. Write the message.**

```sh
mkdir -p ~/corrections-scratch
cat > ~/corrections-scratch/visits-phone.txt <<'EOF'
docs(visits): correct the telephone number for booking

The page gave 01632 960117, with the last two digits the wrong way round.
The number of the desk is 01632 960171.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
cat ~/corrections-scratch/visits-phone.txt
```

**4. Stage, then commit once the add has succeeded.**

```sh
git add -- content/visits.md
git commit -F ~/corrections-scratch/visits-phone.txt -- content/visits.md
```

If a hook refuses, send me what it says; don't bypass it.

**5. Read it back.**

```sh
git log -1
git show --stat
```

It should list only `content/visits.md`, with one insertion and one deletion.

**Tell the Programme session:**

> I've corrected the telephone number in `content/visits.md` to 01632 960171 and am committing it separately, on `docs/visits-phone`. The same correction is still in the shared copy of the file, so please keep it. Your "Spring programme" section is untouched and uncommitted. It stops at "on Saturdays we", so please finish it before you commit, because the branch goes to the site every hour. Your commit of that file will carry the number too, which is fine. Please tell me when it's in.

**What follows**

- **The correction isn't live yet.** It will be committed on `docs/visits-phone`, and readers will see it only once it reaches `docs/winter-pages`.
- **Leave the shared folder as it is.** Don't unstage, stash or restore anything there. The correction staged there does no harm.
- **Merge after Programme and Shop have both committed.** Git would refuse a merge in that folder now. If Programme's commit carries the number first, that puts it on the branch too.
- **If it can't wait for them,** a pull request from `docs/visits-phone` into `docs/winter-pages` is the quicker way. I've included no push, since you asked only for the commit.

The house's commit skill also names a message checker, `pnpm agent-tools:check-commit-message`. Nothing you copied shows that this site has it, so I left it out and checked the message against the written rules by eye.
