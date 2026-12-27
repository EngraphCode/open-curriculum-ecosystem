I haven't run the comparison: neither the review instructions nor the ten changes are here. This repo has no commits, and I found no instruction files, diffs or patches in it.

Even with the files, I'd change the plan first, for three reasons:

- **Ten changes can only show a very large gap.** Only the changes where the two instructions disagree tell you anything. You'd need at least six of those, all favouring the same one, before it's more than chance. A 7–3 split would show nothing.
- **"Finds more" rewards noise.** An instruction that raises lots of false alarms would win. A better score is how many known real problems each one catches, with false alarms counted separately. Old changes suit this if you know what later turned out to be wrong with them.
- **The same instruction gives different results each time.** One of them needs to run twice, so we can see how much of any gap is just that variation.

**My recommendation:** start by having me read the two instructions side by side. That's cheap, and may settle it if one clearly covers things the other misses. If it doesn't, I'll write a one-page test design for you to approve before anything runs. It would probably need more than ten changes.

To start, I need:
1. **The two review instructions:** paths or pasted text.
2. **The decision this feeds:** for example, keeping one and dropping the other, or merging them. If you'd do the same thing whichever one won, the test isn't worth running.

If we do go on to a test, I'll also need:

3. **The old changes:** the repo path plus commits or PR numbers, and any bugs, reverts or fixes that followed. They shouldn't be ones used to write either instruction.
4. **A spending limit:** ten changes means 30 review runs (two instructions plus the repeat), plus scoring.
