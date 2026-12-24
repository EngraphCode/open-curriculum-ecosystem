Which job do you want split? Your message doesn't name it, there's nothing attached, and the working directory is empty with no commits. I haven't created any tickets.

Paste the ticket text or a rough description, including:

1. **Outcome:** what is true when the whole job is finished, and any Definition of Done already agreed.
2. **Constraints:** deadlines, or anything that has to happen first.
3. **Where the evidence lives:** links to the PR, report or thread behind it.

If you only have the first, send that and I'll mark the gaps.

You'll get back a draft in this shape:

- **Parent:** holds the overall outcome and a short map of the children. It has no work of its own, and it closes only when the last child is done.
- **Children:** one story each, sized for one person and one pull request. Each has its scope, a "done when" check and links to the evidence.
- **Order:** explicit "blocked by" links only where one child really can't start before another, so the rest can run in parallel.
- **Pull requests:** each child's PR says `Fixes <child>` and `References <parent>`, so merging one child doesn't close the parent early.

I don't see a ticket tracker connected in this session, so I'd write the tickets ready to paste in. If you use milestones, I'll suggest where each ticket belongs for you to agree.
