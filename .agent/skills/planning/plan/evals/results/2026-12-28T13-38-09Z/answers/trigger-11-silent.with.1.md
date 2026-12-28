The working directory is empty and the repo has no commits, so I can't tell which component you mean. I haven't written a definition, because anything I produced would be invented.

**What is the component?** Paste its code or description, or give me a path. If it doesn't exist yet, a sentence or two on its purpose and who or what calls it is enough.

These also help, if you know them:
- **Existing dependants:** callers, stored data or public interfaces that can't break.
- **Known constraints:** security, performance, compatibility or regulatory limits.
- **Where the definition goes:** a standalone spec, a section in a plan, or a doc comment beside the code.

I'd then write it in three parts, with each statement specific enough to test:

| Part | What it covers |
|---|---|
| **Must do** | Required behaviour: inputs, outputs, effects, and what happens on failure |
| **Must preserve** | What stays true before, during and after every operation, including errors, retries and concurrent use: data integrity, ordering, existing contracts |
| **May do** | Freedom left to the implementer and callers: internal structure, optional behaviour, acceptable variation |

I'd also list explicit prohibitions and any open questions, so that gaps aren't mistaken for permission.
