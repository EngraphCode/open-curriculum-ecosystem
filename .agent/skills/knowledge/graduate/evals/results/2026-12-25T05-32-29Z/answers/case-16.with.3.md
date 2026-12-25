Nothing has been run or changed. This is what I would do, in order. I checked all 18 notes against the handbook: 14 are there whole, 3 are wrong or cut short, and 1 is only in open pull request 52. **So `notes/autumn.md` does not go to the archive yet.**

## Now

**1. Start a branch and look at the failed check**

```
git fetch origin
git switch -c handbook/autumn-corrections origin/main
gh pr checks 52
```

**2. `handbook/visitors.md`**: replace the gallery line (note 7) with:

```
- The gallery is shut in wind of force 7 and above. At force 7 a door took off a visitor's finger nail.
```

**3. `handbook/lamp.md`**: replace the motor line (note 11) and the bulb line (note 12) with:

```
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- The spare bulb is the 12 V one in the blue box, on the shelf in the lamp room. The one in the red box is 24 V and bursts.
```

**4. `notes/autumn.md`**: in note 17, replace the "Moved to" mark with:

```
**In pull request 52, not yet in `handbook/power.md`.**
```

**5. Commit and open the pull request**

```
git diff
git add handbook/visitors.md handbook/lamp.md notes/autumn.md
git commit -m "docs: correct the gallery, lens and spare bulb lines from the autumn notes"
git push -u origin handbook/autumn-corrections
gh pr create --base main --title "Correct three handbook lines from the autumn notes" --body "Gallery shuts at force 7, not 8. Lens is turned by hand only when the brake lamp is out. Spare bulb is the 12 V one in the blue box. Note 17 waits for pull request 52."
```

## Once this pull request and 52 are both merged

**6. Read the merged lines on `main`**

```
git fetch origin
git show origin/main:handbook/visitors.md
git show origin/main:handbook/lamp.md
git show origin/main:handbook/power.md
```

**7. Only if all four lines are there, archive the notes**

```
git switch -c notes/archive-autumn origin/main
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
git show origin/main:notes/autumn.md | cmp - archive/autumn-2026.md
```

New file `notes/winter.md`:

```
# Notes, winter 2027
```

```
git add notes/winter.md
git commit -m "docs: archive the autumn 2026 notes, start the winter page"
git push -u origin notes/archive-autumn
gh pr create --base main --title "Archive the autumn 2026 notes" --body "All 18 notes read in the handbook on main."
```

## What I tell you

> The autumn notes can't go to the cellar yet, because four of the 18 aren't properly in the handbook, and all four matter for safety:
>
> - **Gallery (7):** the handbook says it shuts at force 8. The note says 7, because a door hurt a visitor at that force.
> - **Lens (11):** the handbook leaves out "only when the brake lamp is out".
> - **Spare bulb (12):** the handbook doesn't say to use the 12 V bulb in the blue box, or that the 24 V one in the red box bursts.
> - **Sump (17):** the 3-hour check while the shore cable is out is only in pull request 52, which is open with a failed check.
>
> The first three corrections are in a new pull request. **Please have it reviewed and merged, and ask whoever has 52 to fix the failed check and merge it.** Until then, keepers should go by the notes on these four points.
>
> Once both are merged, I'll check the handbook again and open the pull request that archives the notes and starts the empty page. If they merge before the 31st, you can still have that for the new year.
