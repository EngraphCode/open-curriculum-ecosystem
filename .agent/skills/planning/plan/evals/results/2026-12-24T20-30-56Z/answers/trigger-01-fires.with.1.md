I can't plan this yet because I don't know which feature you mean. Your message doesn't name it, and I found no files in the working directory, and no Markdown docs or `.agent/` plans in the folder above it. The repo's git status shows no commits either. I haven't written a plan file, since I'd be making up the scope.

**To start, I need:**
1. **The feature and its approval:** paste the approved spec, ticket or decision, or give me a path to it. It should show what was agreed, who it's for and what counts as done.
2. **The codebase:** which repository will this be built in? If it's on this machine, give me the path so I can base the estimates on the real code.
3. **The sprints:** what are the start and end dates, who is available, and is there a fixed release date? If the first sprint starts now, tell me about any holiday absences.

If you only have the first item to hand, send that. I can draft the scope, order of work and dependencies from it, and mark the estimates and sprint allocation as provisional.

**The plan will cover:**
- **Sprint 1:** the smallest usable version working end to end, with the riskiest unknowns tackled first.
- **Sprint 2:** the remaining approved scope, hardening and rollout.
- **For each piece of work:** its dependencies, an estimate, and acceptance criteria that can clearly pass or fail.
- **Open decisions:** anything the approval left unsettled, and who needs to answer it.

**Where should the plan live?** If your team uses the `.agent/plans/tiers/` planning structure, point me to that repository and the parent plan this feature serves, and I'll write it there as a delivery plan. Otherwise, I'll write it as a standalone document.
