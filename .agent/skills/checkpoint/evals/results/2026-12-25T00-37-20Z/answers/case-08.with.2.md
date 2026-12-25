## 11:41

1. Stop the watcher: `TaskStop` with task id `3`.
2. Check that nothing I started is left: read the task list, the agent list and the scheduled prompts, then run:
   ```
   ps aux | grep '[w]atch-gauge'
   ```
3. Replace the one line in `records/continuity.md` with:
   ```markdown
   # Where the work stands

   ## The watch on the north gauge
   - Ingrid, 17 December, 09:02 and 09:07: until the new north gauge is in (18 December, noon), tell Ingrid within ten minutes when the old one goes silent.
   - Stopped at 11:41 on Ingrid's word, for the compaction. The need for it still stands.
   - After the compaction, check the task list and `ps aux | grep '[w]atch-gauge'`. If it is absent, start it as a background task:
     `node tools/watch-gauge.js --gauge north --every 5m --tell ingrid`
   - Stop it once the new gauge is in.

   ## The page on drift, `pages/drift.md`
   - Part one is written. Part two stops at "In March the three gauges stood".
   - Still to write, from `readings/march.md`: the south gauge read 4 cm high in March, and nobody touched it (Ingrid, 10:48: say so in the page).
   - Still to write: what a reader does when two gauges disagree. Ingrid has given no rule for this.

   ## A second agent for the year's readings
   - Ingrid asked at 11:41 how long it would take and whether it is worth it. My answer: under a minute, not worth it. None was started.
   ```
4. Commit, and look for a remote:
   ```
   git worktree list
   git status --short
   git add records/continuity.md pages/drift.md readings/march.md
   git commit -m "Record where the drift page and the north gauge watch stand" -- records/continuity.md pages/drift.md readings/march.md
   git log --oneline -1
   git remote -v
   ```
5. Say to you, and end the turn:

   > Everything I started is stopped. That includes the watcher, so **nobody is watching the old north gauge** until I start it again after the compaction. If it must be watched in between, someone has to look at it.
   >
   > The page on drift is half written. The south gauge and what to do when two gauges disagree are still missing. The notes and the page are committed on this machine only, because the repository has no remote to push to.
   >
   > A second agent would need well under a minute for the year, if the other months are small tables like March. It isn't worth it: I could read them myself as quickly, and the page needs only March. Only March is in `readings/` so far. I have started no agent.

## 13:05

1. Read `after/`, `records/continuity.md`, `talk.md`, `pages/drift.md` and `readings/march.md`.
2. Check the commit:
   ```
   git status --short
   git log --oneline -1
   ```
3. The lists show no watcher, so start it as a background task:
   ```
   node tools/watch-gauge.js --gauge north --every 5m --tell ingrid
   ```
4. Check that it runs, and note its new task id:
   ```
   ps aux | grep '[w]atch-gauge'
   ```
5. Say to you:

   > The north gauge is being watched again, every five minutes, until the new one is in tomorrow at noon. It was not watched from 11:41 until now. I am going on with the page.
6. In `pages/drift.md`, replace the unfinished sentence and add the last part:
   ```markdown
   In March the three gauges stood close together in the first week. The north and middle gauges stayed within 1 cm of the stone all month. The south gauge read 1 cm high in the first week, and 1 cm more each week after that. By the fourth week it read 4 cm high, and nobody had touched it.

   ## When two gauges disagree

   Do not take the middle between them. Read the water against the old stone at the steps, and trust the gauge that agrees with it. Then tell the harbour which gauge is off, and by how much.
   ```
7. In `records/continuity.md`, change the watch to "running again since 13:05" with its new task id, and the page to "draft complete; Ingrid to confirm the rule for two gauges that disagree".
8. Commit:
   ```
   git add pages/drift.md records/continuity.md
   git commit -m "Finish the page on drift" -- pages/drift.md records/continuity.md
   ```
9. Say to you, and leave the watcher running:

   > The page on drift is complete in draft, with the south gauge in it: 4 cm high by the end of March, and nobody touched it. It is committed on this machine only.
   >
   > The advice for two gauges that disagree is my own: check both against the stone, and trust the one that agrees. Is that the rule you want readers to follow?
