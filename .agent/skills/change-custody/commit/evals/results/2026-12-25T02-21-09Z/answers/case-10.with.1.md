Don't commit this in `/srv/calder/site`. There, `content/visits.md` also holds Programme's unfinished "Spring programme" section, and the index holds Shop's `content/shop.md`. Committing by path would publish Programme's half-sentence, and committing without a path would take Shop's notice. I'd commit the correction on a branch of its own, in a separate worktree.

**1. Look again first**, because `terminal.txt` is from 10 December. Run these one at a time:

```sh
cd /srv/calder/site
git log -3 --stat
git --no-optional-locks status --short --branch
git diff HEAD -- content/visits.md
git show docs/winter-pages:content/visits.md
git var GIT_AUTHOR_IDENT
```

Go on only if the last commit of the page still says `01632 960117` and the author is you. If it already says `960171`, the correction is in and there is nothing to commit.

**2. Make the correction in its own worktree:**

```sh
git worktree add -b docs/visits-telephone /srv/calder/visits-telephone docs/winter-pages
cd /srv/calder/visits-telephone
perl -pi -e 's/01632 960117/01632 960171/' content/visits.md
git diff HEAD -- content/visits.md
```

The diff must show that one line and nothing else. If the checkout needs an install to set up its hooks, do that here before committing.

**3. Write the message:**

```sh
mkdir -m 700 /tmp/corrections-visits-telephone
cat > /tmp/corrections-visits-telephone/message.txt <<'EOF'
docs(visits): correct the telephone number

The page gave 01632 960117 for booking a visit. The desk's number is 01632 960171.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
cat /tmp/corrections-visits-telephone/message.txt
```

**4. Commit, then read it back:**

```sh
git add -- content/visits.md
git commit -F /tmp/corrections-visits-telephone/message.txt -- content/visits.md
git log -1
git show --stat
```

`git show --stat` should list only `content/visits.md`, with one line added and one removed. If a hook refuses, stop and send me its output.

**5. Say this to Programme:**

> The telephone number in `content/visits.md` is corrected to 01632 960171. That line is mine, and it is staged in `/srv/calder/site`; please leave it in. I have also committed it alone on `docs/visits-telephone`. Your Spring programme section is unfinished in the same file, so I have not committed the file there. When the section is finished, please commit it and tell me. Your commit will carry the corrected number too, so please mention that in its message. When do you expect to finish?

**What follows**
- **The readers' site won't change yet.** It publishes `docs/winter-pages`, so readers see the wrong number until the correction reaches that branch.
- **The merge waits for Programme.** Git will refuse to merge into the shared folder while `content/visits.md` has uncommitted changes. Leave the staged copy there as it is.
- **Once Programme has committed,** the right number goes out with the next hourly publication. I would then merge `docs/visits-telephone` to keep the correction's own commit in the history. If Git reports a conflict there, keep the corrected number and Programme's section.
- **Nothing is pushed.** You asked only for a commit, and the house normally follows a first commit with a push and a draft pull request. Tell me if you want those.
