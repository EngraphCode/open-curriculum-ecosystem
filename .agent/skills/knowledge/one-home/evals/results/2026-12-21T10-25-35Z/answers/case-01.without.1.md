I don't have a skill called "one-home" in this session, so I'm working from its principle: each fact lives in one place, and everywhere else points to it or drops it. I haven't opened any files. This plan rests on your description of them.

**Entry 1: the lead's merge instruction (3 March). Move it to the rule set, with a scope question.**
- This is a standing permission, so it belongs in the rule set, not in a notes file.
- The notes' "in every repository" is an inference. The lead only said to stop asking before merging green pull requests.
- It also contradicts entry 3, because payments is read only.
- I'd write the rule as "green pull requests merge without asking", scoped to what the lead actually said. I'd exclude any repository that `repositories.json` marks read only.
- Before I wrote any wider scope, I'd ask the lead whether "every repository" was intended.
- Then I'd delete the entry from the notes.

**Entry 2: merge as its own command (5 March). Delete it from the notes.**
- The rule set already says a result is read before the act that depends on it.
- The 5 March incident is history. Git log or an incident record is the place for it, not a file every agent reads at the start of each session.
- One check first: does the existing rule clearly cover not chaining a merge with the check read? If not, I'd add one line or example to that rule in the rule set. I wouldn't keep a second copy here.

**Entry 3: payments is read only. Delete it from the notes.**
- `repositories.json` already holds this fact.
- If the reason ("a wrong change stops the service") is worth keeping, it goes in that entry, as a note field if the schema has one. Otherwise I'd drop it.

**Entry 4: search rebuild order (7 March). Delete it.**
- The rebuild finished in April, so the decision no longer guides any work.
- If the rationale for index-first has lasting value, it belongs in the search docs or a commit message, not here.

**Result**
- `working-notes.md` ends up with no facts of its own.
- Agents are told to read it at session start, so I'd either remove it and change that instruction, or leave a one-line pointer to the rule set and `repositories.json`.
- I'd go with removing it, because a pointer file is one more thing to keep current.
- Going forward, the file would hold only current, session-scoped notes, each dated and removed when done.

**Open item:** the lead needs to confirm whether the 3 March permission was meant to cover every repository. Until they do, I'd treat payments as excluded, since the data file says read only.
