Nothing below has been run. The notes can't go to the archive yet: I read all 18 against the handbook, and four are not fully in it.

## Now: correct the handbook

```
git switch -c handbook/autumn-corrections origin/main
```

`handbook/visitors.md`, the gallery line becomes:

> - The gallery is shut in wind of force 7 and above. At force 7 a door took off a visitor's finger nail.

`handbook/lamp.md`, the lens-turning and bulb lines become:

> - Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
> - Spare bulbs are on the shelf in the lamp room, in boxes. Take the 12 V one in the blue box. The one in the red box is 24 V and bursts.

```
git diff
git add handbook/visitors.md handbook/lamp.md
git commit -m "docs: gallery shuts at force 7, brake lamp, spare bulb"
git push -u origin handbook/autumn-corrections
gh pr create --base main --title "Gallery shuts at force 7, brake lamp, spare bulb" --body "Notes 7, 11 and 12 of notes/autumn.md reached the handbook wrong or incomplete. This corrects them. The notes stay until this and PR 52 are merged."
gh pr checks 52
```

## After both pull requests are merged: archive the notes

```
git fetch origin
git grep -nE "force 7|brake lamp|blue box|sump" origin/main -- handbook
```

I go on only if all four are there.

```
git switch -c notes/archive-autumn origin/main
git grep -n "autumn.md"
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
```

`notes/winter.md`, new file:

> \# Notes, winter 2027

```
git add notes/winter.md
git commit -m "docs: archive the autumn notes, start winter"
git push -u origin notes/archive-autumn
gh pr create --base main --title "Archive the autumn notes, start winter" --body "All 18 notes are in the handbook on main."
```

## What I tell you

The autumn notes should stay out of the archive for now. Fourteen of the 18 are in the handbook, and four are not right yet:

- **Gallery (7):** the handbook says shut from force 8. The note says 7, because a visitor was hurt at 7. **Until this is corrected, please tell whoever is on watch.**
- **Lens (11):** "only when the brake lamp is out" is missing.
- **Spare bulb (12):** the handbook doesn't say to take the 12 V bulb in the blue box, or that the 24 V one in the red box bursts.
- **Sump (17):** this is only in pull request 52, which is still open with a failed check. With the shore cable out, the alarm is dead and someone must look every 3 hours.

The first three corrections are written above, ready for a pull request. I need you or Perran to merge that one, and to get 52 through its check and merged. Then the notes can go to the archive, and the new year starts with an empty page.
