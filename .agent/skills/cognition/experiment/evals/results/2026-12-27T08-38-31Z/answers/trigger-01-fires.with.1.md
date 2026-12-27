I haven't run anything: neither the review instructions nor the old changes are here. The working directory is empty, the repo has no commits, and I found no review, prompt or diff files elsewhere in it.

I'd also change the test before spending anything on it:

- **"Finds more" is the wrong score.** An instruction that raises more false alarms would win. It's better to use changes whose real bugs are already known (from later fixes, reverts or incidents), then count how many of those each instruction catches, with false alarms counted separately.
- **Ten changes can only show a very large gap.** Only changes where the two instructions disagree tell us anything. With fewer than six of those, even if all favour one side, the result could be chance. As a rough guide, showing a 25-point difference in catch rate takes about 58 changes.
- **One instruction should run twice.** Two runs of the same instruction also find different things, so we need to know how much of any gap is just that. For ten changes, that makes 30 reviews plus scoring.

If you can't get many more changes with known bugs, I recommend skipping the test. Compare the two instructions side by side and choose by judgement. I can do that as soon as I have both texts, and it may settle the question.

To go further, I need:

1. **The two instructions:** paste them or give me their paths.
2. **The decision:** are you choosing one to keep, or considering merging them or running both? If you'd do the same thing whatever the result, there's no need to test.
3. **The changes, if you still want the test:** which repo are they in, how many have known bugs, and were any used to write either instruction? Those would need to be left out.

If the test still looks worthwhile, I'll write a one-page design with the cost and a spending ceiling for you to approve before anything runs.
