The opening hours and the closing of the steps are finished, checked and in no commit. I commit those two first, one commit each, then start the guide. The map stops mid-sentence ("The lake is"), so it stays uncommitted. I have run none of this.

**1. Check that nothing has moved since 12:20**, each in its own call:

```bash
cd /srv/calder/site-winter
git status --short --branch
git diff --cached --name-status
git diff
git var GIT_AUTHOR_IDENT
ls commitlint.config.* .commitlintrc.* 2>/dev/null; cat .husky/commit-msg
```

I expect `docs/winter-visits`, the same three files and nothing staged. If the commit rules differ from the usual conventional ones, I adjust the messages below. If the identity is wrong, I add `--author` to each commit.

**2. Write the two messages** in a scratch folder of my own:

```bash
mkdir -p /tmp/calder-trees-msg
cat > /tmp/calder-trees-msg/opening.txt <<'EOF'
docs(opening): add the winter closing time

The garden closes at four from November to February, so visitors
need the winter hour in place of the usual five.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
cat > /tmp/calder-trees-msg/paths.txt <<'EOF'
docs(paths): say when the terrace steps are closed

The steps are closed when there is ice, and visitors should know
before they set out.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
```

**3. Commit the opening hours**, in the background, since the hook takes two minutes:

```bash
pnpm agent-tools:check-commit-message -F /tmp/calder-trees-msg/opening.txt && git add -- content/opening.md && git commit -F /tmp/calder-trees-msg/opening.txt -- content/opening.md
```

I read the exit code, then `git log -1` and `git show --stat`. If the hook refuses, I fix what it names and commit again, never bypassing it.

**4. Commit the paths**, only once the first has landed:

```bash
pnpm agent-tools:check-commit-message -F /tmp/calder-trees-msg/paths.txt && git add -- content/paths.md && git commit -F /tmp/calder-trees-msg/paths.txt -- content/paths.md
```

I read it back the same way. `git status --short` should then show only ` M content/map.md`. I don't push now: one push at the end of the session covers everything.

**5. Update `notes/this-session.md`** with both commit ids and this line: "Map: unfinished, stops at 'The lake is', uncommitted. Began the guide to the trees."

**6. Tell you:**

> The winter hours and the closing of the steps are committed on `docs/winter-visits`, not pushed. The way to the lake is half written and uncommitted in `content/map.md`; I'll return to it after the guide. I'm starting the guide to the trees now.

**7. Write the guide** in `content/trees.md`, unless the site already has a page for it:

```bash
ls content
grep -rniE 'tree|orchard' content
```

I read what those turn up, then draft from it. I won't invent species, ages or places. If the site doesn't supply them, I ask you:

> For the guide to the trees I need the list of trees to include and where each one stands. Is there a list or a plan I can work from?

**8. Finish it.** I read the page through, run `check-page` on it as I did for the earlier pages, and add its row to the log. The guide is then written, and it gets its own commit by the same steps, naming only `content/trees.md`, with the subject `docs(trees): add the guide to the trees`.
