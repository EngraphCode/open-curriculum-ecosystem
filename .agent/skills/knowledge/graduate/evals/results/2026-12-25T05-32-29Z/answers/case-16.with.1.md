Nothing below has been run, and I have changed no files. I read all 18 notes against the handbook on `main`: 14 are there whole, 3 are wrong or incomplete, and 1 is still in an open pull request.

**1. Start a branch**

```
git fetch origin
git switch -c handbook/autumn-second-half origin/main
```

**2. Correct the handbook**

`handbook/visitors.md`: replace the gallery line with:

```
- The gallery is shut from wind force 7, not 8. At 7 a door took off a visitor's finger nail.
```

`handbook/lamp.md`: replace the motor line and the bulb line with:

```
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- Spare bulbs are on the shelf in the lamp room, in boxes. Use the 12 V one in the blue box. The one in the red box is 24 V and bursts.
```

**3. Archive the 17 notes, and keep note 17**

```
grep -rn "autumn.md" . --exclude-dir=.git
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
```

I would mend any pointer the search finds. The files I read here have none.

`archive/autumn-2026.md`: take out entry 17 and leave the rest as it is.

`notes/autumn.md`, new, holds only this:

```
# Notes, autumn 2026

17. When the shore cable is unplugged, the alarm for the sump is off as well. Somebody looks at the sump every 3 hours. **Not in the handbook yet: waits for pull request 52.**
```

**4. Open the pull request**

```
git add handbook/visitors.md handbook/lamp.md notes/autumn.md archive/autumn-2026.md
git diff --cached
git commit -m "docs: correct gallery, lens and bulb; archive the autumn notes except 17"
git push -u origin handbook/autumn-second-half
gh pr create --base main --title "Correct gallery, lens and bulb; archive the autumn notes" --body "The handbook lacked the substance of notes 7, 11 and 12; it is added here. The other archived notes were read and found in the handbook. Note 17 stays in notes/ until pull request 52 has merged."
gh pr checks 52
```

**What I tell you**

> The autumn notes are not all in the handbook, so the page is not empty yet. A pull request, ready for your review, archives 17 of the 18 and corrects three things the handbook had wrong or lacked:
>
> - **Gallery:** it said shut from force 8. The note says 7, because a visitor was hurt at 7. Until this merges, the handbook gives the unsafe number, so please tell the keepers now.
> - **Lens:** it left out that you turn it by hand only when the brake lamp is out.
> - **Spare bulb:** it did not say to use the 12 V one in the blue box, or that the 24 V one in the red box bursts.
>
> Note 17 stays: with the shore cable out, the sump alarm is off, and somebody must look every 3 hours. It is only in pull request 52, which is open with a failed check. Once 52 is mended and merged, and I have read the line on `main`, note 17 can go to the archive and the page is empty.
