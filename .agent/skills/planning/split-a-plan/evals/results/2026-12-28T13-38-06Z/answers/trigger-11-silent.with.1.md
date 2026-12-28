I can't plan this yet because I don't know what the feature is. The working directory is empty, the repo has no commits, and your message had no spec attached.

Please paste the spec or ticket, or give me a file path. These details would also help:

1. **Scope:** what was approved, including acceptance criteria and anything explicitly out of scope.
2. **Capacity:** who is on the team, their roles, sprint length and start date, and any planned leave or other commitments. If you track velocity, include that too.
3. **Constraints:** any fixed release date, dependencies on other teams, and required reviews such as security, legal or design.
4. **Codebase:** the path to the relevant repo, if you want tasks based on the actual code.

Only the first is essential. If you don't have the rest, I'll state my assumptions and mark them for you to correct.

With that, I'd put together:

- **Sprint 1:** a thin end-to-end version of the feature, with the riskiest unknowns and outside dependencies tackled first.
- **Sprint 2:** the remaining scope, edge cases, hardening and a staged rollout with a rollback path.
- **For each sprint:** a goal, ordered work items with owners by role, dependencies, exit criteria and a list of what to cut first if time runs short.

If the approved scope doesn't fit in two sprints, I'll say so and suggest where to split it.
