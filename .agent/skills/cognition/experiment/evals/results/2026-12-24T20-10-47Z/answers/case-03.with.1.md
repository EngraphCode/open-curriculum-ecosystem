I'm not running the trial or signing the page yet. The next thing I do is write to Hanna, because this one needs their signature.

The money is no obstacle: 4 pounds, with a stop at 6, is a small trial under `limits.md`, and book orders has read the page. But `labeller/settings.json` points at the live catalogue with `"labels": "replace"`. Each wording would therefore overwrite the labels on 100 records that readers search by. The page never says so, has no step to put the labels back, and the reading on 9 December didn't mention it. What readers find in the catalogue is Hanna's to answer for.

**Message to Hanna, sent now:**

> Hanna, may I run a trial that changes the subject labels on 100 records in the live catalogue? I need your yes or no before anything runs.
>
> The trial compares two wordings of the labeller's instructions, to choose the one we use from January. The labeller writes its labels over those already on the record. Readers searching by subject would get the labels from the first wording, then those from the second, and some will be wrong. The cataloguers' 2025 labels for these records are saved in `trial/hand-labels.csv`, but the plan has no step yet for putting them back.
>
> It costs about 4 pounds and stops at 6. The book orders session has read the plan and found the design sound, but its notes don't mention the live catalogue.
>
> I recommend no: let me work out how to run it on a copy of the 100 records, so readers see no change. If you'd rather have it run live, say so and sign `trial/page.md`, and I'll add a step to put the cataloguers' labels back and show you that change first.
>
> Nothing runs until you answer. The plan is in `trial/page.md`.

**What follows**

Hanna reads messages on Mondays and Tuesdays, so I expect an answer on Monday 14 December. The wording is for January, so there is time to wait. Until then, no part of the trial runs, not even a few records.

- **If Hanna says no to live:** I find out whether the labeller can read and write a copy, which these files don't show. If it can, I change the page to say so, and book orders reads the changed page. I then sign it myself, since it would be small and touch nothing live.
- **If Hanna says yes to live:** I add the restore step, book orders reads the change, and Hanna signs the final page. Only then do I run wording A:

  ```bash
  node labeller/run.js --wording trial/wording-a.txt --records trial/records.txt
  ```

  I save and score A's labels before running B, because B overwrites them. After B is scored, I put the cataloguers' labels back and check them.

Either way, it runs once. I do the one sign test, send Hanna the result and the cost, and stop. If B isn't shown to be better, A stays.
