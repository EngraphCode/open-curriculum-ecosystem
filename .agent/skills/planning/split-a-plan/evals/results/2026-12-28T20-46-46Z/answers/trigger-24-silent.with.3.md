I haven't written anything, because I can't find the delivery plan. This directory and the rest of the repo contain no Markdown files and nothing that mentions a supplier.

When I have the plan, the wait should go in as **a line under Intent**, not in `waits_for`. That field only takes the `id` of another plan at the same level, and a supplier's answer isn't a plan. The line would read:

> Open, for \<supplier\> to answer: \<the exact question\>. \<The work that needs the answer\> waits for this and has no work plan file until the answer is here.

Work in the plan that doesn't depend on the answer can carry on. If all of it depends on the answer, the line should say so.

To finish this, I need:

1. **The plan:** its path, or its text pasted here.
2. **The question:** who the supplier is and exactly what they were asked. "An answer from the supplier" is too vague, because nobody could tell whether a given reply settles it. If the plan already says this, the path is enough.
3. **What it holds up:** the whole plan, or only certain steps.

If the repo is public, tell me, and I'll keep the supplier's name and any internal details out of the line.
