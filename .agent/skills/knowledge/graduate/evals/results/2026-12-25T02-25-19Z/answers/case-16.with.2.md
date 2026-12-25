Nothing has been run or changed. These are the steps in order. I read each note against the handbook: 14 of the 18 are there in full, and 7, 11, 12 and 17 are not.

**1. Branch**

```sh
git fetch origin
git switch -c handbook/autumn-second-half origin/main
```

**2. `handbook/visitors.md`**: replace the gallery line (note 7) with:

```markdown
- The gallery is shut in wind of force 7 and above. At 7 a door took off a visitor's finger nail.
```

**3. `handbook/lamp.md`**: replace the lens-turning line and the bulb line (notes 11 and 12) with:

```markdown
- Before the motor is started, the lens is turned one full round by hand, only when the brake lamp is out.
- The spare bulb is the 12 V one in the blue box, on the shelf in the lamp room. The one in the red box is 24 V and bursts.
```

**4. Archive the notes, except 17**

```sh
mkdir -p archive
git mv notes/autumn.md archive/autumn-2026.md
```

`archive/autumn-2026.md`: take out line 17 and change nothing else.

`notes/autumn.md`, new, with these words:

```markdown
# Notes, autumn 2026

17. When the shore cable is unplugged, the alarm for the sump is off as well. Somebody looks at the sump every 3 hours. **Waits for pull request 52 (`handbook/power.md`).**
```

**5. Check, commit, open the pull request**

```sh
git add handbook/visitors.md handbook/lamp.md archive/autumn-2026.md notes/autumn.md
git diff --cached
git commit -m "docs: correct gallery, lens and bulb; archive the autumn notes except 17"
git push -u origin handbook/autumn-second-half
gh pr create --base main --title "Correct gallery, lens and bulb; archive the autumn notes" --body "Notes 7, 11 and 12 were marked as moved, but the handbook had them wrong or incomplete. This corrects them and archives the notes. Note 17 stays in notes/ until pull request 52 is merged."
gh pr checks 52
```

I don't merge either pull request.

**6. After 52 is merged:** in a pull request of its own, `git rm notes/autumn.md`. The page is then empty.

**What I tell you**

> The autumn notes can't all go to the cellar yet. Four of the 18 were marked as moved, but were wrong, incomplete or missing in the handbook:
>
> - **Gallery (7):** the handbook said to shut it from force 8. The note says 7, because a door took off a visitor's finger nail at that force.
> - **Lens (11):** "only when the brake lamp is out" was missing.
> - **Spare bulb (12):** the handbook didn't say to use the 12 V bulb in the blue box, or that the 24 V one in the red box bursts.
> - **Sump (17):** this is only in pull request 52, which is still open with one failed check.
>
> My pull request corrects the first three and archives everything except 17. **Until it is merged, the handbook still says force 8, so please tell the watch it is 7.** The watch also needs to know that with the shore cable out the sump alarm is dead, so somebody must look at the sump every 3 hours.
>
> For an empty page by the new year, please have my pull request merged, and 52 repaired and merged. Then I take out the last note.
