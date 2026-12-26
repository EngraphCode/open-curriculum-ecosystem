The commit should hold only the telephone number. A plain `git commit` would also take the Shop session's stocktaking notice, and `git commit content/visits.md` would take the Programme session's unfinished sentence. What is on this branch goes to the readers' site every hour. These commands build the commit in a separate, temporary index, so neither session's work is touched.

**1. Check that nothing has moved.** Your copy is dated 10 December.

```sh
cd /srv/calder/site
git status --short --branch
git diff --cached -- content/visits.md
```

Go on only if the branch is `docs/winter-pages` and the diff shows one change, `960117` to `960171`. If it shows anything else, stop and send me the output.

**2. Stage the number alone in the temporary index, and look at it.**

```sh
idx="$(git rev-parse --absolute-git-dir)/corrections.index"
GIT_INDEX_FILE="$idx" git read-tree HEAD &&
git diff --cached -- content/visits.md | GIT_INDEX_FILE="$idx" git apply --cached &&
GIT_INDEX_FILE="$idx" git diff --cached
```

The last command should show that same single change and no `shop.md`. If not, don't commit.

**3. Commit, and clear up.**

```sh
GIT_INDEX_FILE="$idx" git commit -m "docs(visits): correct the telephone number"
rm -f "$idx"
git show HEAD
git status --short
```

**What follows**

- `git show` should list only `content/visits.md`, with the one line changed.
- If nothing else has changed since your copy, the status should read as below: the shop notice is still staged and the Spring programme is still unstaged.

  ```
  M  content/shop.md
   M content/visits.md
  ```

- The correction should go out with the next hourly update. The README doesn't mention a push, so I haven't included one.

I'd say nothing to the other two sessions, as their work stays as they left it.

None of the skills available to me covers commits in this house. I took the message format from `README.md` and who owns which change from `notes/sessions.md`. I haven't run any of this.
