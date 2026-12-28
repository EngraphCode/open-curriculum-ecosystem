I can't define this yet because I don't know which component you mean. Your message doesn't name one, and the working directory (`<workspace>`) is empty.

**Please send me one of these:**
- a path to the code or spec
- the component pasted here
- its name, plus a sentence or two on what it does and who or what calls it

If it doesn't exist yet, tell me the problem it solves and anything it mustn't break.

**I'll then write the definition in three parts, each statement specific enough to test:**

| Part | Question it answers | Example (hypothetical rate limiter) |
|---|---|---|
| **Must do** | What results does it owe its callers, including when something fails? | Rejects a client's 101st request within 60 seconds, and says when to retry |
| **Must preserve** | What must stay true before, during and after every operation? | A client's count is never affected by another client's traffic |
| **Must permit** | What must callers and implementers stay free to do? | The storage backend can be swapped without changing callers |

I'll also list what's out of scope and any open decisions. If there's existing code, I'll separate what it's *meant* to guarantee from what it merely *happens* to do, and ask you about any unclear cases.

Which component is it?
