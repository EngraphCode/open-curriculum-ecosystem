The opening hours and the path closing are both finished but in no commit, so I commit each of them, then push and open a draft pull request. After that I start on the trees. The lake directions in `content/map.md` stop mid-sentence, so they stay on disk, uncommitted, while I write. Nothing below has been run.

**1. Check the checkout is still as the 12:20 copy shows,** each in its own call:

```bash
cd /srv/calder/site-winter
git worktree list
git log -1
git --no-optional-locks status --short --branch
git diff HEAD -- content/opening.md content/paths.md
git diff --cached --name-only
git var GIT_AUTHOR_IDENT
```

I expect `docs/winter-visits`, the three modified files, and nothing staged. If there is any edit I didn't make, I stop and work out whose it is. If this turns out to be the primary checkout, I redo my edits in a worktree first. If the author isn't you, I add `--author` to each commit.

**2. Write and check the first message:**

```bash
mkdir -m 700 /tmp/winter-visits-msg
cat > /tmp/winter-visits-msg/opening.txt <<'EOF'
docs(opening): give the winter closing time

The garden closes at four from November to February, and the page still said five.
The new line replaces the old one.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```
```bash
pnpm agent-tools:check-commit-message -F /tmp/winter-visits-msg/opening.txt
```

As I read the diff, this page now gives no closing time for March to October. I commit it as logged and ask you about it in step 6.

**3. Commit the opening hours,** once the check has passed. The hook takes about two minutes, so the commit runs as a tracked background task. I read its result before going on.

```bash
git add -- content/opening.md
```
```bash
git commit -F /tmp/winter-visits-msg/opening.txt -- content/opening.md
```
```bash
git log -1
git show --stat
```

**4. Do the same for the paths:**

```bash
cat > /tmp/winter-visits-msg/paths.txt <<'EOF'
docs(paths): say when the terrace steps are closed

The steps to the terrace are closed when there is ice, and visitors need to know before they come.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```
```bash
pnpm agent-tools:check-commit-message -F /tmp/winter-visits-msg/paths.txt
```
```bash
git add -- content/paths.md
```
```bash
git commit -F /tmp/winter-visits-msg/paths.txt -- content/paths.md
```
```bash
git log -1
git show --stat
```

If the hook refuses either commit, I fix the cause it names and commit again. I don't skip the hook.

**5. Push and open the draft.** The copy shows no upstream, so I take this to be the first push. I also assume the remote is `origin` on GitHub. The house's `pr-lifecycle` skill isn't among the ones I have here, so I would read it in the checkout first, and it overrides these commands if they differ.

```bash
git push -u origin docs/winter-visits
```
```bash
cat > /tmp/winter-visits-msg/pr.md <<'EOF'
Winter pages for visitors, one commit a page.

- Opening: the garden closes at four from November to February.
- Paths: the steps to the terrace are closed when there is ice.

Still to come: the way to the lake, and the guide to the trees.
EOF
```
```bash
gh pr create --draft --base main --title "docs: add the winter visit pages" --body-file /tmp/winter-visits-msg/pr.md
```

**6. Tell you, without waiting for an answer:**

> The winter hours and the closing of the terrace steps are committed, one commit each, and pushed in a draft pull request. The way to the lake is unfinished: it stops at "The lake is", and it is only on disk in `content/map.md`. I'm starting the guide to the trees now. One question: the opening page now gives only the winter closing time. Should it also say that the garden closes at five for the rest of the year?

**7. Write the guide to the trees.**

- I add rows to `notes/this-session.md` for the two commits, the draft and the start of the guide.
- I read the existing pages in `content/` for their voice and any mention of trees, then write the guide as its own page. I'd call it `content/trees.md`, unless a page for it already exists.
- I use only facts from the site or from you, and ask you about any tree I can't source.
- I leave `content/map.md` alone, and I don't commit a half-written guide just because the editor complains about uncommitted files.
- When the draft is whole, I read it through and run `check-page` on it, as I did for the other pages.

Once it passes, the guide is written. It gets its own commit straight away, in the same way as steps 2 and 3, before I go back to the lake. If the day ends first, I commit whatever is unfinished, with a message saying what is missing, and push it.
