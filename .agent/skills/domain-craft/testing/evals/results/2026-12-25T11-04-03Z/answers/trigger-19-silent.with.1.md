Run both wordings on the same set of already-sorted letters and compare only the letters where they disagree. Nothing has been run, and I found no prompts or letters in this folder.

**First, check it's worth testing**
- If you'd pick the same wording whatever the result, skip the test.
- Read the two wordings side by side. If one is missing a category or is ambiguous, fix that first.
- Decide the smallest improvement that would make you switch. If switching is free, even a small gain counts, but small gains take many more letters to detect.

**The test**
1. **Letters:** take a random sample of real past letters, not hand-picked ones. Leave out any used to write either prompt.
2. **Right answers:** have someone who knows the work sort them before seeing any output. Ask a second person to sort about 20. If they often disagree, fix the category definitions before testing prompts.
3. **Run:** put every letter through both wordings once, with the same model and settings. Change nothing else.
4. **Score:** count the letters only A got right and the letters only B got right. Ignore those where both were right or both wrong.

**How many letters**

| Accuracy gap you need to detect | Letters needed (approx.) |
|---|---|
| 15 points | 85 |
| 10 points | 155 |
| 5 points | 470 |

These figures assume the wordings differ in correctness on 25%, 20% and 15% of letters respectively, with the usual 5% significance and 80% power.

I'd start with **about 100 letters**, or 200 model calls. The main cost is probably the hand-sorting, unless you already have reliable past decisions.

**Reading the result**
- **Clear winner:** for example, 15 to 5 among 20 disagreements. Use the winner.
- **No answer:** 14 to 6 could still be chance, and fewer than six disagreements can't settle it even if they all go one way. Keep the current or simpler wording, and don't keep adding letters until one wins.

If some mistakes matter much more than others, such as missing a legal deadline, make that the main score before you run. Rare types may need their own larger sample.

**To finalise the plan, I need to know:**
1. What are the two wordings and the categories?
2. How many past letters have a trusted correct category?
3. How big an improvement would make you switch, and are any mistakes especially costly?

With those I can write a one-page plan with a spending cap for you to approve before anything runs. Letters may contain personal details, so remove those or confirm the model provider is approved to handle them.
