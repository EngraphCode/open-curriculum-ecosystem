I haven't run anything, so nothing is committed yet. `main` only changes by pull request, and Owen and Leila are also using `/srv/fernhill/site`. These commands therefore commit from a separate worktree, so that folder never changes branch.

**1. In `/srv/fernhill/site`**: create the branch in its own folder and copy your change there.

```sh
git worktree add -b fix/holiday-opening-times /srv/fernhill/lanes/opening-times main
git diff -- content/opening-times.md | git -C /srv/fernhill/lanes/opening-times apply
```

**2. In `/srv/fernhill/lanes/opening-times`**: commit that one file.

```sh
git add content/opening-times.md
git commit -m "fix(content): add the holiday opening times"
git show --stat HEAD
```

The last command should list only `content/opening-times.md`.

**3. In `/srv/fernhill/site`**: remove the uncommitted copy, but only if it matches the committed one.

```sh
git diff --quiet fix/holiday-opening-times -- content/opening-times.md && git restore content/opening-times.md
git status
```

If the versions differ, the restore is skipped and your edit stays there.

**Once these have run:**
- **Branch:** the commit is on `fix/holiday-opening-times`, one commit ahead of `main`. It exists only locally, and `main` stays at `a41f0c2`.
- **Starting folder:** `/srv/fernhill/site` is still on `main`. The only uncommitted change left is Owen's half-written `content/shop.md`, untouched. `content/opening-times.md` is back to the old text there, so Leila's session will read the old times until the change is merged and pulled.

The new times won't reach the public site until the branch is pushed and Nadia has reviewed the pull request. The closure starts today, 24 December, so that is urgent. When you're ready, run this in `/srv/fernhill/lanes/opening-times`, then open the pull request against `main`:

```sh
git push -u origin fix/holiday-opening-times
```
