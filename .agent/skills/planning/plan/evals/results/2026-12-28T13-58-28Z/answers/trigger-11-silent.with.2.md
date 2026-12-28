I can't define this yet because I don't know which component you mean. Your message doesn't name one, and the working directory is empty.

**Please send me either:**
- the path to the component, or its code pasted here, or
- if it isn't built yet, its name, what it's for, and who or what calls it.

If something already depends on it, include that too. Callers and tests are usually the best evidence of what has to be preserved.

**I'll then write a short contract in three parts:**

| Part | Question it answers | Form |
|---|---|---|
| **Must do** | What results does it owe its callers, including on bad input and failure? | Testable statements: "given X, it returns or causes Y" |
| **Must preserve** | What must stay true before, during and after every operation? | Invariants, such as data integrity, ordering, compatibility and security boundaries |
| **Must permit** | What must callers and future maintainers stay free to do? | Allowed variation, such as optional inputs, extension points, concurrent use and replaceable internals |

I'll also list what is out of scope, and mark each statement as either confirmed by the code or you, or assumed by me. If the current behaviour looks accidental, I'll ask you about it before making it a requirement.

Which component is it?
