**Don't commit this in `/srv/calder/site`.** `content/visits.md` also holds the Programme session's unfinished "Spring programme" text, and the Shop session's `content/shop.md` is staged.
- Naming `visits.md` in the commit would take the half sentence.
- Naming no file would take the shop's change. Either would go to readers within the hour.

So I would commit the correction in a separate worktree, on its own branch. I have run nothing.

## Commands

Your terminal copy is from 10 December, so look again first:

```sh
cd /srv/calder/site
git --no-optional-locks status --short --branch
git diff --cached -- content/visits.md
git show HEAD:content/visits.md
```

Go on only if the staged difference is still just `960117` to `960171`, and `HEAD` still has `960117`. If `HEAD` already has `960171`, the correction is committed, so stop there.

Make the worktree and copy the staged correction into it. This only reads from the shared folder:

```sh
git worktree add -b docs/visits-telephone /srv/calder/site-visits-telephone docs/winter-pages
cd /srv/calder/site-visits-telephone
git -C /srv/calder/site diff --cached -- content/visits.md | git apply
git status --short
git diff HEAD -- content/visits.md
```

You should see one file and one changed line. Then write the message:

```sh
cat > /tmp/visits-telephone-message.txt <<'EOF'
docs(visits): correct the telephone number

The visits page gave 01632 960117 for booking a visit.
The right number is 01632 960171.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

Commit, one command at a time. If a hook refuses, stop and send me its output.

```sh
git add -- content/visits.md
git commit -F /tmp/visits-telephone-message.txt -- content/visits.md
```

Read it back:

```sh
git log -1
git show --stat
```

It should list `content/visits.md` alone.

## To the Programme session

> `content/visits.md` in `/srv/calder/site` holds two changes: my telephone correction (01632 960117 to 01632 960171), which is staged, and your unfinished "Spring programme" section, which is not. I have left both as they are and committed the correction separately, on `docs/visits-telephone`. When your section is finished, committing `content/visits.md` by name will include the correction, which is fine. Please name the file in the commit, because the Shop session's `content/shop.md` is staged too. When do you expect to commit, and will you tell me when it is done?

## What follows

**Readers will still see the wrong number after this commit.** The site publishes `docs/winter-pages`, and the correction gets there in one of two ways:

- **Programme finishes soon:** its commit of `visits.md` carries the correction, and my branch is no longer needed.
- **It will take a while:** ask Programme to move its own unfinished lines into a draft elsewhere. Once `visits.md` holds only the correction, I can commit it by name directly on `docs/winter-pages`.

As the wrong number is live, I recommend the second unless Programme can finish today.

I left out a push because you asked only for a commit, and the terminal copy shows no upstream. I also left out the house's `pnpm` message check, as nothing here shows that this site has it.
