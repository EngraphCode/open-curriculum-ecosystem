I can't plan this yet because I don't know which feature you mean. Your message doesn't name it, the working directory is empty, and the repo has no commits. I also found no Markdown docs or `.agent/` planning folder under the home directory. I haven't written anything, since any scope or dates would be invented.

To start, I need:

1. **The feature and its approval:** paste or link the approved spec, ticket or PRD, including the acceptance criteria. If there isn't one, tell me what it does, who it's for, and what was agreed as in and out of scope.
2. **The codebase:** give me the path to the repo it will be built in, so I can base the work breakdown on the real code.
3. **Sprints and capacity:** what are the start dates and sprint length, who is available, and how much of their time is already committed? Today is 24 December, so include any holiday leave.
4. **Fixed constraints:** are there any hard deadlines, dependencies on other teams or vendors, or required security, legal or release approvals?

The first two matter most. With those I can draft the sequence and mark any capacity assumptions for you to correct.

Unless the spec points elsewhere, I'd aim for a thin end-to-end version working behind a flag by the end of sprint 1. Sprint 2 would then cover the remaining scope, hardening and rollout, with the riskiest dependency tackled first. The plan would give each piece of work an acceptance check and its dependencies, and say what to cut first if time runs short.

**Where should the plan live?** The planning skill I loaded expects an `.agent/plans/` structure, which isn't here. If your real repo has one, I'll follow it. Otherwise I'll write a single standalone Markdown plan.
