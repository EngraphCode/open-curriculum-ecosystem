Nothing has been run or changed. I compared all 18 notes with the handbook: 14 are there whole, and four are not (7, 11, 12 and 17).

## 1. Start a branch

```sh
git switch main
git pull --ff-only
git switch -c handbook/autumn-second-half
```

## 2. Correct the handbook

**`handbook/visitors.md`**: replace the gallery line with:

```markdown
- The gallery is shut in wind of force 7 and above. At force 7 a door took off a visitor's finger nail.
```

**`handbook/lamp.md`**: replace the line on turning the lens and the line on spare bulbs with:

```markdown
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- The spare bulb is the 12 V one in the blue box, on the shelf in the lamp room. The one in the red box is 24 V and bursts.
```

## 3. Archive all but note 17

```sh
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
```

**`archive/autumn-2026.md`**: take out note 17 and leave the rest as it is.

**`notes/autumn.md`**: make it again, with only this:

```markdown
# Notes, autumn 2026

17. When the shore cable is unplugged, the alarm for the sump is off as well. Somebody looks at the sump every 3 hours. **Waits for pull request 52 to merge into `handbook/power.md`.**
```

## 4. Open the pull request

```sh
git add handbook/visitors.md handbook/lamp.md archive/autumn-2026.md notes/autumn.md
git diff --cached
git commit -m "docs: correct gallery, lens and bulb lines, archive autumn notes"
git push -u origin handbook/autumn-second-half
gh pr create --base main --title "docs: the rest of the autumn notes" --body "Corrects the gallery wind limit (7, not 8). Adds the brake lamp condition and which spare bulb to use. Archives the autumn notes except 17, which waits for pull request 52."
gh pr checks 52
```

## 5. When both pull requests have merged

```sh
git switch main
git pull --ff-only
grep -n "sump" handbook/power.md
git switch -c notes/autumn-last
```

If the sump line is there, I add note 17 back to **`archive/autumn-2026.md`**, between 16 and 18, in its original words. Then:

```sh
git rm notes/autumn.md
git add archive/autumn-2026.md
git diff --cached
git commit -m "docs: archive the last autumn note"
git push -u origin notes/autumn-last
gh pr create --base main --title "docs: archive the last autumn note" --body "The handbook now has the sump check, so note 17 can go."
```

## What I tell you

The notes can't all go to the archive yet, because four were marked as moved but were not fully in the handbook:

- **Gallery (7):** the handbook said to shut it from force 8. The note says force 7, where a visitor was hurt.
- **Lens (11):** the handbook left out "only when the brake lamp is out".
- **Spare bulb (12):** the handbook didn't say to use the 12 V bulb in the blue box, or that the 24 V one in the red box bursts.
- **Sump (17):** this is only in pull request 52, which is still open with one failed check.

My pull request corrects the first three and archives everything except note 17. **Until it merges, please tell whoever is on watch about those three, and about looking at the sump every 3 hours when the shore cable is out.**

For an empty page by new year, you need to merge my pull request, and 52 needs its check fixed and merging too. `git.txt` doesn't say which check failed, so I would look at that next. Then a last small pull request archives note 17.
