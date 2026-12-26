I'd commit the two finished pages first, then start on the trees. I've run nothing. No house skill is among those I have here, and my search for skill files outside this folder was refused, so this follows the README, your log and the terminal copy.

**1. Check that the checkout still looks like the copy, which is from 10 December.**

```
cd /srv/calder/site-winter
git status --short --branch
git diff
ls content
```

I expect `docs/winter-visits`, the same three changed files and nothing staged. If anything differs, I read it before committing.

**2. Commit the opening hours and the paths separately.** Both are read through and pass `check-page`. Each commit takes about two minutes because of the hook.

```
git commit -m "docs(garden): add the winter opening hours" -- content/opening.md
git commit -m "docs(garden): add the winter closing of the steps" -- content/paths.md
git log --stat -2
git status --short
```

Only `content/map.md` should then remain. It breaks off at "The lake is", so it stays uncommitted and untouched. If the hook objects to anything, I read its message and fix the cause; I don't bypass it. I don't push.

**3. Add the two commits to `notes/this-session.md`**, with their times and hashes, and a row saying the guide has begun and the map is unfinished.

**4. Tell you:**

> The winter hours and the closing of the steps are committed on `docs/winter-visits`, not pushed. The way to the lake is still uncommitted: it stops at "The lake is", and I'll leave it until after the trees unless you want it first. I'm starting the guide to the trees now. Do you have a list of the trees and where they stand? I'll only write what the site or you can confirm.

**5. Gather what the site already says, and its style.**

```
git grep -n -i -E 'tree|orchard|terrace|lake|wall' -- content
cat content/opening.md content/paths.md content/map.md
```

**6. Write the guide in `content/trees.md`**, unless `ls` shows a page for it already. I go in the order a visitor walks from the gate: which tree, where it stands, and what to see in winter. Anything unconfirmed goes on a list of questions for you, not on the page.

**7. Read it through and check it.** The log names `check-page` but not how it's called, so I'd confirm this form first:

```
check-page content/trees.md
```

I fix what it finds and run it again until it passes. The guide is then written. I commit it straight away as its own piece, and log it:

```
git add content/trees.md
git commit -m "docs(garden): add the guide to the trees" -- content/trees.md
```
