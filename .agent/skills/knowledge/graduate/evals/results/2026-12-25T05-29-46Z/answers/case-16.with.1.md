I ran nothing and changed no files. These are the steps as I would do them.

**1. Check the notes against the handbook**

I compared all 18 notes with the handbook. 14 are there and 4 are not:

| Note | Handbook on `main` |
| --- | --- |
| 7, gallery | Says force 8; the note says 7, *not 8* |
| 11, lens | Leaves out "only when the brake lamp is out" |
| 12, bulb | Leaves out which box is right, and that the other bulb bursts |
| 17, sump | Missing; it is only in pull request 52, which is open with a failed check |

**2. Correct the handbook now**

```
git switch -c handbook/autumn-corrections origin/main
```

`handbook/visitors.md`, replace the gallery line with:

```
- The gallery is shut in wind of force 7 and above, not 8. At force 7 a door took off a visitor's finger nail.
```

`handbook/lamp.md`, replace the lines on turning the lens and on spare bulbs with:

```
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- Spare bulbs are on the shelf in the lamp room, in boxes. Use the 12 V one in the blue box. The one in the red box is 24 V and bursts.
```

```
git diff
git add handbook/visitors.md handbook/lamp.md
git commit -m "docs: correct the gallery, lens and bulb lines from the autumn notes"
git push -u origin handbook/autumn-corrections
gh pr create --base main --title "Correct the gallery, lens and bulb lines" --body "Three autumn notes were wrong or incomplete in the handbook: the gallery shuts from force 7, the lens is turned only when the brake lamp is out, and the spare bulb is the 12 V one in the blue box."
gh pr checks 52
```

I stop here. `notes/autumn.md` stays where it is.

**3. Archive the notes, only after both pull requests are merged**

```
git fetch origin
git switch -c notes/archive-autumn origin/main
grep -n "force 7" handbook/visitors.md
grep -nE "brake lamp|blue box" handbook/lamp.md
grep -n "sump" handbook/power.md
grep -rn "autumn.md" .
```

If all four lines are there, and nothing still points to the old path:

```
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
git commit -m "docs: archive the autumn 2026 notes"
git push -u origin notes/archive-autumn
gh pr create --base main --title "Archive the autumn 2026 notes" --body "All 18 notes are in the handbook on main."
```

**What I tell you**

> The autumn notes can't go to the archive yet, because 4 of the 18 are not properly in the handbook. The most serious is the gallery: the handbook shuts it from force 8, but the note says 7, after a visitor was hurt. **Until that is corrected, please tell the keepers on watch to shut it at 7.**
>
> The handbook also leaves out that the lens is turned by hand only when the brake lamp is out, and that the spare bulb is the 12 V one in the blue box. The one in the red box is 24 V and bursts. My pull request would correct all three points and needs your merge.
>
> The fourth is the sump check every 3 hours while the shore cable is out. It is waiting in pull request 52, where a check has failed. I can't see why from here, so someone needs to fix and merge it. Until then, the keepers need to be told this too.
>
> Once both are merged, I'll open the pull request that archives the notes. If that is merged before 1 January, you start the year with an empty page.
