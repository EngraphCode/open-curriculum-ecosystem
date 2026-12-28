I haven't written anything yet, because I can't find the delivery plan. There are no Markdown files in this workspace, and nothing in the working directory mentions a supplier.

When I have the plan, the wait goes in as **a line under Intent**, not in `waits_for`. That field only takes the `id` of another plan, and a supplier's answer isn't a plan.

The line would read:

> Open, for [supplier] to answer: [the exact question]. [The work that needs the answer] waits for this and has no work plan until the answer arrives.

- **What waits:** only work that depends on the answer is held up. It gets no work plan file yet, because the plans command could then list it as ready to start. Anything else in the delivery plan can go ahead once the plan is agreed.
- **If the plan is already agreed:** adding this line changes its text, so the owner needs to agree it again.

To write it in, I need:
1. The path to the delivery plan, or its text pasted here.
2. The supplier's name and the exact question they've been asked.
3. Which work depends on the answer, if the plan doesn't make that clear.
