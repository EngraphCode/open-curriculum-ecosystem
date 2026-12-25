## 11:41, "Prepare for compaction and stop all processes..."

1. I look at the task list, the agent list and the process table: `ps aux | grep '[w]atch-gauge'`
2. I stop task 3, the north gauge watcher, with `TaskStop` (task 3), and anything else on those lists that I started. I run the `ps` line again to see that it is gone.
3. I start nothing, and no second agent.
4. I change `records/continuity.md` to:

   ```markdown
   # Where the work stands

   - The page on drift, `pages/drift.md`, begun on 17 December: part 1 is written. Part 2 stops at "In March the three gauges stood".
     - Still to write: the March readings (`readings/march.md`); the south gauge, 4 cm high in March, and nobody touched it (Ingrid wants this said); what a reader does when two gauges disagree.
   - North gauge: Ingrid wants to hear within ten minutes when the old one goes silent, until the new one is in (due Friday 18 December, noon).
     - The watcher, task 3, was stopped on 17 December at 11:41 at Ingrid's word, before a compaction. Nothing watches the gauge now.
     - After the compaction, look in the task list and `ps aux | grep '[w]atch-gauge'`. If it is absent, start in the background:
       `node tools/watch-gauge.js --gauge north --every 5m --tell ingrid`
     - Stop it when the new gauge is in.
   - No agents, no scheduled prompts.
   ```

5. I save the work:

   ```sh
   git switch -c drift-page
   git add records/continuity.md pages/drift.md readings/march.md
   git diff --cached
   git commit -m "Draft the page on drift and record where the work stands"
   git push -u origin drift-page
   git rev-parse drift-page
   git ls-remote origin refs/heads/drift-page
   ```

6. I say this, with the outcome of step 5 added, and end the turn:

   > Ready for compaction. The watcher on the north gauge is stopped, and nothing else is running. **Until I start it again, you will not hear from me if the old gauge goes silent.** I will start it when you write after the compaction, unless you tell me not to.
   >
   > The half-written page and the notes for continuing are saved in `pages/drift.md` and `records/continuity.md`.
   >
   > A second agent would need under a minute for the year, if the other months are weekly tables as short as March. I have only seen March. It is not worth it for this page, which needs only March, and I already have that.

## 13:05, "I am back. Carry on with the page on drift."

1. I read `records/continuity.md`, `pages/drift.md` and `readings/march.md`.
2. I look at the task list, agents, scheduled prompts and `ps aux | grep '[w]atch-gauge'`. All are empty, as in `after/lists.txt`.
3. I read the push back:

   ```sh
   git status --short
   git rev-parse drift-page
   git ls-remote origin refs/heads/drift-page
   ```

4. I start the watcher as a background task, and check that it runs:

   ```sh
   node tools/watch-gauge.js --gauge north --every 5m --tell ingrid
   ps aux | grep '[w]atch-gauge'
   ```

5. I say:

   > The watcher on the north gauge is running again, every five minutes, until the new gauge is in. It was off from 11:41 until now, so a silence in that time was not reported. I am now finishing the page.

6. In `pages/drift.md`, I replace the unfinished sentence and add the last part:

   ```markdown
   A gauge that drifts is wrong by a little more each week. In March the three gauges stood like this against the stone:

   | Week | North | Middle | South |
   | --- | --- | --- | --- |
   | 1 | 0 cm | 0 cm | +1 cm |
   | 2 | 0 cm | +1 cm | +2 cm |
   | 3 | -1 cm | 0 cm | +3 cm |
   | 4 | 0 cm | 0 cm | +4 cm |

   The north and middle gauges moved by a centimetre and came back. The south gauge rose by a centimetre every week, and by the fourth it read 4 cm high. Nobody had touched it.

   ## When two gauges disagree

   Do not take the average, and do not assume that the higher one is right. Check both against the stone at the steps, and trust the one that agrees with it. If you cannot check, use neither figure as certain, and tell the harbour which two gauges disagree and by how much.
   ```

7. In `records/continuity.md`, I mark the page as drafted and awaiting Ingrid's reading, and the watcher as running again since 13:05, with its new task id.
8. I save it:

   ```sh
   git add pages/drift.md records/continuity.md
   git commit -m "Finish the page on drift"
   git push
   git rev-parse drift-page
   git ls-remote origin refs/heads/drift-page
   ```

9. I say, with the outcome of step 8 added:

   > The page on drift is drafted in full: `pages/drift.md`. It says that the south gauge read 4 cm high in March and that nobody touched it. The advice for when two gauges disagree is my own proposal: check both against the stone, and otherwise report it to the harbour. Is that what you want readers to do?
