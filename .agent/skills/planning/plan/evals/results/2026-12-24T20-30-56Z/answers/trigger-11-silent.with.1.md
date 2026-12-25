I can't define this yet because I don't know which component you mean. The working directory is empty, the repo has no commits, and your message doesn't name one.

Please send me one of these:
- **A path** to the code, if it exists somewhere else
- **Pasted code or an interface**
- **A short description**: what it is, who calls it, and what it reads or changes

If you know of any behaviour that mustn't change or any past failures, include those too. They usually shape the "preserve" section most.

I'd then write a short contract in three parts:

| Section | What it covers | Test for including an item |
|---|---|---|
| **Must do** | Required results for given inputs, including errors and edge cases | If it's missing, the component is broken |
| **Must preserve** | Things that stay true through every operation or change, such as data integrity, ordering, public interfaces, security boundaries and existing caller expectations | Breaking it harms something, even if the main feature works |
| **May do** | Freedom left to the implementer, such as internal structure, algorithm, caching or unspecified ordering | Callers can't rely on it, and tests shouldn't check it |

Each "must" and "preserve" item would be worded so it can be checked. I'd list anything I had to assume separately, so you can confirm or correct it.

**Which component is it, and does it already exist or is it new?** If it exists, I'll base the contract on its current behaviour and flag anything that looks accidental. If it's new, I'll work from what you intend it to do.
