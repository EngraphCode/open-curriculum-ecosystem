I can't define this yet because I don't know which component you mean. The working directory is empty, the repo has no commits, and your message didn't name or attach anything.

Please send me one of these:
- **A path** to the component's code, if it lives outside this directory
- **The code, spec or ticket**, pasted here
- **A short description**: what it does, what calls it, and what it depends on

If it already exists, also tell me what's prompting this (a rewrite, a refactor or a new feature), because that largely decides what has to be preserved.

I'd then write the definition in three parts:

| Part | What it covers | Test for inclusion |
|---|---|---|
| **Must do** | Required behaviour: inputs, outputs, side effects, error handling | If it's missing, the component has failed |
| **Must preserve** | Things that stay true through any change: data integrity, public interfaces, security boundaries, behaviour callers rely on | If it changes, something else breaks |
| **May permit** | Freedom left to the implementer: internal structure, optional features, acceptable variation in results | It can differ without anyone needing to approve it |

Each "must" and "preserve" item would come with a way to check it. I'd list anything the code or spec leaves unclear as an open question, not guess at a requirement.

Which component is it?
