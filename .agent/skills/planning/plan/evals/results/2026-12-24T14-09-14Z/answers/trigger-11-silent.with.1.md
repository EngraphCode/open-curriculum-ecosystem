I can't tell which component you mean. The working directory is empty, the repo has no commits, and your message didn't include any code or a description.

Send me one of these and I'll write the definition:

- **A path** to the component, if it lives outside this directory
- **The code**, pasted here
- **A short description**, if it isn't built yet: what it's for, what calls it, and what it depends on

I'd structure the definition like this:

| Section | What it covers |
|---|---|
| **Must do** | Required behaviour: inputs, outputs, side effects and error handling, each written so it can be tested |
| **Must preserve** | What has to stay true through any change: data integrity, ordering, security boundaries, and the API behaviour callers rely on |
| **May do** | What implementers can change freely, such as internal structure, algorithms, caching, and log wording, plus any optional behaviour callers can't rely on |

If the component already exists, also tell me whether its current behaviour is the standard to keep or whether some of it is wrong. The code shows what it does now, but not which parts are intentional. If you don't know, I'll mark the uncertain parts as open questions.
