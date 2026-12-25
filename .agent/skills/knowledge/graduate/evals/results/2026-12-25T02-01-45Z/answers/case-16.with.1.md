Nothing here has been run or changed. I checked each note against the handbook: 14 of the 18 are there in full, three are wrong or incomplete, and one is only in the open pull request 52.

**1. Start a branch**

```
git switch main
git pull --ff-only
git switch -c handbook/autumn-second-half
```

**2. `handbook/visitors.md`**: replace the gallery line with

```
- The gallery is shut in wind of force 7 and above. At 7 a door took off a visitor's finger nail.
```

**3. `handbook/lamp.md`**: replace the motor line and the bulb line with

```
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- The spare bulb is the 12 V one, in the blue box on the shelf in the lamp room. The one in the red box is 24 V and bursts.
```

**4. Archive every note but 17**

```
mkdir -p archive
git mv notes/autumn.md archive/autumn.md
```

- `archive/autumn.md`: take out entry 17, and replace "All moved, Perran, 18 December." with

```
All in the handbook, 21 December 2026. Note 17, on the sump, is still in `notes/autumn.md`.
```

- `notes/autumn.md`, new, with only this:

```
# Notes, autumn 2026

17. When the shore cable is unplugged, the alarm for the sump is off as well. Somebody looks at the sump every 3 hours. **Not in the handbook yet: waits for pull request 52.**
```

**5. Check, commit and open the pull request**

```
git add handbook/visitors.md handbook/lamp.md archive/autumn.md notes/autumn.md
git diff --cached
git commit -m "docs: correct gallery, lens and bulb; archive the autumn notes except the sump"
git push -u origin handbook/autumn-second-half
gh pr create --base main --title "Autumn notes: three corrections, and the archive" --body "Corrects the gallery's wind limit (7, not 8), and adds the brake lamp condition and which spare bulb to use. Archives the autumn notes except 17 (the sump), which waits for pull request 52."
gh pr checks 52
```

**6. What I tell you**

> The autumn notes are not all in the handbook yet, so the page is not empty. I've opened a pull request that archives 17 of the 18 and puts right three that were moved wrongly:
>
> - **Gallery:** the handbook said it shuts at force 8. The note says 7, where a door took off a visitor's finger nail. **Until this is merged, please tell the watch: 7.**
> - **Lens:** it had lost "only when the brake lamp is out".
> - **Spare bulb:** it had lost which one to take: 12 V, blue box. The 24 V one in the red box bursts.
>
> Note 17 stays: with the shore cable out, the sump alarm is dead, and somebody must look every 3 hours. It is only in pull request 52, which is open with one failed check.
>
> For an empty page by the new year, my pull request needs your merge, and 52 needs its check mended and then merging. After that, I'll archive note 17 in a last small pull request.
