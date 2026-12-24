I haven't run this, and I don't recommend running it as described. Nothing has been sent to either reviewer.

**What's missing:** this directory is empty and the repo has no commits, so I have neither the review instructions nor the old changes.

**Why the design wouldn't settle it, even with the files:**
- **"Finds more" is the wrong measure.** Instructions that produce more nitpicks or false alarms would win. A better score is whether each review catches a problem you already know was in that change, with false alarms counted separately.
- **Ten changes is too few.** Only the changes where the two disagree tell you anything. If each review is scored caught or missed, you'd need at least six disagreements, all pointing the same way, to show a difference. With ten changes, only a very lopsided result would do that. Rerunning the same ten mostly measures the model's randomness.
- **The decision isn't stated.** If you'd keep both, or already prefer one, the result changes nothing.

**What I'd do instead:** compare the two sets of instructions directly. I'd look for what each asks for that the other doesn't, where they conflict, and which parts invite noise. That may be enough to choose one or merge them, with no trial needed.

To do that, I need the paths to both sets of instructions, or their text pasted here. I also need to know what you're deciding: keep one, merge them, or something else.

If reading them leaves a real question, I'll draft a one-page test design for your sign-off before anything runs. For that, I'd need to know roughly how many old changes you have with a known, confirmed bug that weren't used to write either set of instructions.
