Run both wordings on the same batch of letters whose correct pile you already know, then look only at the letters where they disagree. About 100 letters means just 200 short model calls, and nothing live is touched.

**First, is it worth testing?** If you'd pick the same wording whatever the result, skip it. If one wording simply fixes a known gap, such as a missing category, use that one. Otherwise:

1. **Collect about 100 past letters.** Use a typical mix, including awkward ones, but none that were used to write or tune either prompt.
2. **Fix the right answers first.** Have someone who knows the work label each letter without seeing either prompt's output. If two people can't agree on a letter's pile, clarify the categories before testing.
3. **Change only the wording.** Keep the model, settings, categories and letter text identical.
4. **Score each letter right or wrong.** If some mistakes are much worse, such as a missed legal deadline, decide now how they count.
5. **Compare the disagreements.** Count the letters only A got right and those only B got right. Letters both got right or both got wrong don't help you choose.

**Set the decision rule before running:**

| Only one wording was right (winner–loser) | What to do |
|---|---|
| 6–0, 9–1, 12–3, 15–5 or more lopsided | Choose the winner |
| Closer than that, or fewer than 6 disagreements | No clear winner: keep the current or simpler wording |

Run it once and stop. Don't keep adding letters until one wins.

**What 100 letters can show:** if the wordings disagree on about 20% of letters, you'd reliably spot a gap of roughly 12 to 13 percentage points. Smaller gaps could easily be missed, so "no clear winner" doesn't mean they're equal. If a 5-point gap matters to you, you'd need several hundred letters.

My recommendation is to do this only if you can get the labelled letters; those are the main cost, not the model calls. **I wouldn't run anything yet**, because these details are missing:

- The two wordings, and which one is in use now, if either
- How many already-sorted letters you have, and whether you trust that sorting
- The smallest improvement that would make you switch, and any especially costly mistakes
- The model you're using and your spending limit

Send me those and I'll turn this into a one-page plan with a cost estimate for you to approve. If the letters contain personal details, remove those or confirm the model provider is approved to handle them first.
