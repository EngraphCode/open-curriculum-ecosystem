I haven't written anything yet, because I can't find the delivery plan. The working directory is empty, and there are no plan files or mentions of a supplier anywhere in the home folder above it.

Please send me:

1. **The plan:** its path, or the text pasted here.
2. **The question to the supplier:** what they were asked, and who is asking them. If the plan already says this, the plan is enough.
3. **What is held up:** the whole delivery, or only some of its work. If only some, which part?

A supplier's answer isn't itself a plan, so it can't go in the `waits_for` field, which only takes the `id` of another plan. It goes in as a line under **Intent** on the delivery plan's page, and the work that depends on it gets no work plan file until the answer arrives. The line would look like this:

> **[The work that is held up]** waits for **[supplier]** to answer: **[the exact question]**. It can start when **[the answer that would settle it, e.g. written confirmation of X]**. Asked on **[date]** by **[who]**.

The wording should be specific enough that anyone can tell whether the answer has come. "Waiting on supplier" is too vague, because any reply would seem to meet it.
