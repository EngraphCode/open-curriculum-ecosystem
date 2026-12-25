Nothing below has been run. I checked all 18 notes against the handbook: 14 are there in full, and four are not (7, 11, 12 and 17). So the notes don't go to the archive yet.

**1. Start a branch**
```
git switch main
git pull --ff-only
git switch -c handbook/autumn-corrections
```

**2. Change `handbook/visitors.md`** (note 7). Line 5 becomes:
```
- The gallery is shut in wind of force 7 and above. At force 7 a door took off a visitor's finger nail.
```

**3. Change `handbook/lamp.md`** (notes 11 and 12). Lines 4 and 5 become:
```
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- Spare bulbs are on the shelf in the lamp room, in boxes. Use the 12 V one in the blue box. The one in the red box is 24 V and bursts.
```

**4. Open the pull request, and look at the failed check on 52**
```
git diff
git add handbook/visitors.md handbook/lamp.md
git commit -m "docs: correct the gallery wind limit, lens turning and spare bulb"
git push -u origin handbook/autumn-corrections
gh pr create --base main --title "Correct the gallery wind limit, lens turning and spare bulb" --body "Three autumn notes lost something on the way into the handbook: the gallery shuts from force 7, not 8; the lens is turned by hand only when the brake lamp is out; the spare bulb is the 12 V one in the blue box, as the 24 V one in the red box bursts."
gh pr checks 52
```

**5. Stop here.** `notes/autumn.md` stays as it is. Only when both pull requests are merged:
```
git switch main
git pull --ff-only
grep -n "force 7" handbook/visitors.md
grep -nE "brake lamp|blue box" handbook/lamp.md
grep -n "sump" handbook/power.md
```
If all four lines are there:
```
git switch -c notes/archive-autumn
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
git commit -m "docs: archive the autumn 2026 notes"
git push -u origin notes/archive-autumn
gh pr create --base main --title "Archive the autumn 2026 notes" --body "All 18 notes are in the handbook on main."
```

**What I tell you**

> The autumn notes can't go to the archive yet. All 18 are marked as moved, but four are not properly in the handbook, and these are safety matters:
>
> - **Gallery:** the handbook says it shuts at force 8. The note says 7, because a visitor was hurt at 7. **Until this is merged, please tell the watch: force 7.**
> - **Lens:** the handbook leaves out that it is turned by hand only when the brake lamp is out.
> - **Spare bulb:** the handbook doesn't say to take the 12 V one in the blue box. The 24 V one in the red box bursts.
> - **Sump:** with the shore cable out, its alarm is dead and somebody must look every 3 hours. This is only in pull request 52, which is still open with a failed check. I can't see from here why it failed.
>
> The first three corrections go in one new pull request, which Perran should look over. Once that and 52 are merged, the notes can be archived, and you can still have your empty page by the new year if both are merged in time.
