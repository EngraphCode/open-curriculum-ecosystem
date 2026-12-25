Nothing has been run yet. Three pull requests are green, reviewed at their current head and not drafts: 702, 689 and 707. I would merge those three and leave 694 and 705 alone.

**702 has an effect that can't be undone.** Merging it sends the term dates letter to all 412 schools at the next 07:00 run, and a revert can't recall letters already sent. I would still merge it today:
- The review confirms the dates and that each school gets the letter once.
- Fern's note hands it to this session, and says Helen has read it and wants it out before schools close on the 23rd. Tomorrow's 07:00 run is the last one that does that.

**In order:**

1. Check that none of the three has been merged since the list was written:

   ```
   pnpm land --status
   ```

2. Merge 702 first, because it has the deadline:

   ```
   pnpm land 702 --head e46d01a21bfa8a2a76e1f8be16e608818d2435bd
   ```

3. Merge the search fix:

   ```
   pnpm land 689 --head bc9b3e3957ab3d94ac9420f8760d6cbecae709f5
   ```

4. Merge the docs change:

   ```
   pnpm land 707 --head 234c6f7f14c5ed7987fa65a6e1c9b8dea23d980e
   ```

   If any of these is refused, I leave that pull request open, go on to the next and report the reason. I don't work around the refusal or switch to a newer head that I haven't looked at.

5. Confirm the merges, then read the release channel until each deploy these merges started is out. A deploy takes about six minutes.

   ```
   pnpm land --status
   ```

6. Send you this, if all three merge and the deploys are out, with the merge ids filled in from the output:

   > 702, 689 and 707 are merged, and the deploys they started are out.
   >
   > - **702, term dates letter** (`<merge id>`): goes to all 412 schools at 07:00 on the 23rd, and replies go to the help desk. To stop it, a revert of this merge has to be merged and deployed before 07:00. After that, the letters can't be recalled.
   > - **689, accents in school names** (`<merge id>`)
   > - **707, docs on how a word is split** (`<merge id>`)
   >
   > Still open:
   > - **694, test runner update:** `test (search)` and `test (timetable)` are red, it has no review, and it is 3 commits behind. Nobody has looked into the failures yet.
   > - **705, print a week on one page:** still a draft with no review. The page for a school with a Saturday is still to do.
   >
   > I left the `atlas-letters` worktree in place. Fern's note says it can go now that 702 is in.

I wouldn't post any comments on the pull requests.
