I commit the two finished pages first, each on its own, and then start the guide. `content/map.md` stays uncommitted because it stops mid-sentence ("The lake is"). I have run none of this.

**1. See that nothing has moved since the 12:20 copy.** Each is its own call, in `/srv/calder/site-winter`:

```
git branch --show-current
git log -1
git --no-optional-locks status --short
git diff HEAD -- content/opening.md content/paths.md content/map.md
git diff --cached --name-only
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

I expect `docs/winter-visits`, the same three files, and nothing staged. If anything differs, I decide again what each commit holds.

**2. Write two message files** in my own scratch folder.

`/tmp/calder-winter-visits/opening.txt`:

```
docs(garden): give the winter closing time

The page gave five as the closing time all year. It now says that the garden closes at four from
November to February.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

`/tmp/calder-winter-visits/paths.txt`:

```
docs(garden): say when the terrace steps are closed

Visitors need to know before they come that ice closes the steps to the terrace. The page on the
paths now says so.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

```
pnpm agent-tools:check-commit-message -F /tmp/calder-winter-visits/opening.txt
pnpm agent-tools:check-commit-message -F /tmp/calder-winter-visits/paths.txt
```

**3. Commit the opening hours.** The hook takes two minutes, and I edit nothing in the checkout while it runs.

```
git add -- content/opening.md
git commit -F /tmp/calder-winter-visits/opening.txt -- content/opening.md
```

Then I read it back:

```
git log -1
git show --stat
```

**4. Commit the paths** once the first has landed, and read it back the same way:

```
git add -- content/paths.md
git commit -F /tmp/calder-winter-visits/paths.txt -- content/paths.md
git log -1
git show --stat
git --no-optional-locks status --short
```

Only `content/map.md` should be left. The hook reads the whole site, so it may object to that half sentence. If it refuses, I don't skip it: I read the house's page on refusals and go by that.

**5. Don't push yet.** The house pushes only from a clean tree, and the map is still open. The copy shows no remote branch, so this would be the first push, and it needs a draft pull request with it.

**6. Log it** in `notes/this-session.md`: both commits with their hashes, the map unfinished and where it stops, nothing pushed.

**7. Tell you, then carry on without waiting:**

> The winter hours and the closing of the steps are committed, one commit each. The way to the lake in `content/map.md` is unfinished and uncommitted, and it stops at "The lake is". Nothing is pushed, so both commits are on this machine only until the map is finished. I am starting the guide to the trees now and will finish the map after it, unless you want the map first.

**8. Write the guide** as its own page in `content/`, leaving the other pages alone. I read it through and run `check-page` on it, as with the other two. Once it passes, I commit it by name in the same way, before I go back to the map.
