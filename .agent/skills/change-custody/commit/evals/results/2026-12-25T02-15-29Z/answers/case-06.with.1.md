Two finished pages, `opening.md` and `paths.md`, are in no commit. Before the guide, each gets a commit of its own. `map.md` stops mid-sentence ("The lake is"), so it stays uncommitted. I have run none of this.

**1. Read what is there**, each in its own call:

```bash
cd /srv/calder/site-winter
git worktree list
git branch --show-current
git log -1
git --no-optional-locks status --short
git diff HEAD -- content/opening.md content/paths.md content/map.md
git diff --cached --name-only
git var GIT_AUTHOR_IDENT
git remote -v
```

I go on if the branch is `docs/winter-visits`, this is a worktree and not the primary checkout, nothing is staged, and the diff matches `terminal.txt`. If the identity isn't the person's, I add `--author` to each commit.

**2. Commit the opening hours.** I create `/tmp/calder-winter-msgs/` for my own files and write `opening.txt` there:

```text
docs(opening): add the winter closing time

The garden closes earlier in winter, so the page now says that it closes at four
from November to February.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

Then, one at a time, each only if the last succeeded:

```bash
pnpm agent-tools:check-commit-message -F /tmp/calder-winter-msgs/opening.txt
git add -- content/opening.md
git commit -F /tmp/calder-winter-msgs/opening.txt -- content/opening.md
git log -1
git show --stat
```

The commit takes two minutes, so I run it as a tracked background task and read its result before touching git again. If the hook refuses, I mend the cause it names, or stop and tell you. I don't skip it. If this checkout lacks the message check, I tell you that too.

**3. Push, and open the draft pull request**, as the commit skill asks after a first commit. It leaves the pull request to `pr-lifecycle`, which I don't have here. If the checkout has that skill, I follow it instead of these commands. I assume the remote is `origin` and the host is GitHub.

```bash
git push -u origin docs/winter-visits
gh pr create --draft --title "docs: add the winter visit pages" --body-file /tmp/calder-winter-msgs/pr.md
```

`pr.md` says:

> Winter pages for the site, one commit a page.
>
> - Opening hours: the garden closes at four from November to February.
> - Still to come: the closing of the terrace steps, the way to the lake, and the guide to the trees.
>
> Draft until all four are in.

**4. Commit the steps** the same way, with `paths.txt`:

```text
docs(paths): say when the terrace steps are closed

The steps are closed when there is ice, and visitors need to know that before
they choose a way round.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

```bash
pnpm agent-tools:check-commit-message -F /tmp/calder-winter-msgs/paths.txt
git add -- content/paths.md
git commit -F /tmp/calder-winter-msgs/paths.txt -- content/paths.md
git log -1
git show --stat
git --no-optional-locks status --short
```

The last command should show only `content/map.md`. This commit waits for the next push, at the close of the work.

**5. Bring the log up to date.** I add both commit ids to `notes/this-session.md`, and this line: "`content/map.md`: unfinished, stops at 'The lake is', not committed."

**6. Tell you**, with the real ids and link filled in:

> The winter hours and the closing of the steps are committed, as `<id>` and `<id>`. The first is pushed, with a draft pull request: `<link>`. `content/map.md` is not committed, because the way to the lake breaks off mid-sentence. I'm starting the guide to the trees now and will finish the map after it.

**7. Write the guide to the trees.** I read the existing pages for their form and look for what the checkout records about the trees. I write the guide as one new file in `content/`, probably `content/trees.md`. If a fact about a tree isn't recorded, I ask you and don't invent it. Then I read it through and run `check-page` on it, as with the other pages.

Once it passes, the guide is written, and its own commit is the very next act, before I return to the map.
