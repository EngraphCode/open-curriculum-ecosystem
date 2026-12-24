I can't plan this yet because I don't know which feature you mean. Your message doesn't name it, and the repo has no commits, code, spec or existing plans. I haven't written a plan file, since the scope and dates would have been made up.

To write it, I need:

1. **The feature and its approval:** paste the spec, ticket or approval note, or give me a path to it. Include any acceptance criteria and anything ruled out of scope.
2. **The codebase:** where does the code live? With access, I can base the breakdown on what's already there.
3. **Sprint dates and capacity:** when does each sprint start and end, who is available, and for how much of it? With today being 24 December, please include any holiday leave.
4. **Fixed constraints:** are there any hard deadlines, dependencies on other teams, or required reviews (security, legal, design)?

The first item matters most. If that's all you have, I can draft the plan and list the rest as open questions.

Unless you want something different, the plan will cover:

- **Sprint 1:** a thin version that works end to end, with the riskiest unknowns and outside dependencies tackled first. It ends in something you can demo.
- **Sprint 2:** the remaining scope, hardening, and a staged rollout with a rollback path.
- **For each work item:** its owner, dependencies, and a pass/fail acceptance check.
- **For the whole plan:** a mid-point check with a pre-agreed list of what to cut first if work slips.

Should the plan go in a file in this repo, in another repo, or just here in the chat? The planning skill I loaded expects a `.agent/plans/` folder, which this repo doesn't have, so I'd default to a single standalone Markdown file.
