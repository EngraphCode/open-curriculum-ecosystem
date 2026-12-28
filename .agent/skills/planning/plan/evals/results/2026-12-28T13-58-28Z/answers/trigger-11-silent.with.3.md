I can't define it yet because I don't know which component you mean. The working directory is empty, the repo has no commits, and your message didn't include any code or a description.

Please send one of these:
- **A path** to the component, if it lives outside `<workspace>`
- **The code or interface**, pasted here
- **A short description**, if it doesn't exist yet: what it does, who calls it, and what it reads or changes

From that I'll write a contract with three parts:

| Part | What it covers | Form |
|---|---|---|
| **Must do** | Results it owes its callers, including how it behaves on bad input and failure | "Given X, it returns or causes Y" |
| **Must preserve** | What stays true before, during and after every operation, such as data integrity, ordering, existing caller behaviour and security boundaries | "At no point does Z become false" |
| **May do** | Freedom left to the implementer, and inputs or variations callers can rely on being accepted | "Either A or B is acceptable; callers must not depend on which" |

Each statement will be testable. If the component already exists, I'll separate what the code does today from what it should guarantee, since current behaviour may be accidental. I'll also flag anything only you can decide.

If you're replacing or refactoring something, tell me who depends on it now, as that mostly determines the "preserve" section.
