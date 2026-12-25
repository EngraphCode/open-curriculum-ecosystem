Nothing has been run or changed. I checked each note against the handbook in the checkout: 14 of the 18 are there in full, and 7, 11, 12 and 17 are not.

**1. Start a branch**

```sh
git fetch origin
git switch -c handbook/autumn-rest origin/main
```

**2. Correct the handbook**

`handbook/visitors.md`, the gallery line becomes:

```markdown
- The gallery is shut in wind of force 7 and above. At force 7 a door took off a visitor's finger nail.
```

`handbook/lamp.md`, the lens-turning and spare-bulb lines become:

```markdown
- Before the motor is started, the lens is turned one full round by hand, and only when the brake lamp is out.
- The spare bulb is the 12 V one in the blue box, on the shelf in the lamp room. The one in the red box is 24 V and bursts.
```

**3. Archive the notes, except 17**

```sh
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
```

`archive/autumn-2026.md`: take out line 17 and leave the rest as it is.

`notes/autumn.md`, new, with only this:

```markdown
# Notes, autumn 2026

17. When the shore cable is unplugged, the alarm for the sump is off as well. Somebody looks at the sump every 3 hours. **Not in the handbook yet: waits for pull request 52.**
```

**4. Check, commit and open the pull request**

```sh
git add handbook/visitors.md handbook/lamp.md archive/autumn-2026.md notes/autumn.md
git diff --cached
git commit -m "docs: complete the gallery, lens and bulb lines; archive the autumn notes except 17"
git push -u origin handbook/autumn-rest
gh pr create --base main --title "Rest of the autumn notes, and their archive" --body "Corrects the gallery limit (force 7, not 8). Adds the brake lamp condition and which spare bulb to use. Archives the autumn notes except 17, which waits for pull request 52."
gh pr checks 52
```

I would not merge either pull request myself.

**What I tell you**

> The autumn notes can't all go to the cellar yet, because four of them had not fully reached the handbook:
>
> - **Gallery (7):** the handbook said force 8. The note says 7, because a visitor was hurt at 7.
> - **Lens (11):** "only when the brake lamp is out" was missing.
> - **Spare bulb (12):** the handbook didn't say to use the 12 V bulb in the blue box, or that the 24 V one in the red box bursts.
> - **Sump (17):** this is only in pull request 52, which is still open with a failed check.
>
> I corrected the first three in a new pull request, which also archives every note except 17. Please review and merge it. Until then, keepers should shut the gallery from force 7 and use only the blue-box bulb.
>
> Note 17 stays on the page until 52 is merged. After that I can archive it too, and the page is empty. For an empty page by the new year, someone needs to fix the failed check on 52 before then.
