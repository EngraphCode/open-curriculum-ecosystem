**Make "Say why it changed" the default.** The diff already records what changed, but the reason is often lost if the commit message leaves it out.

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Adds beyond the diff** | Little, mostly a summary | Motivation, constraints, the bug being fixed |
| **Best for** | Scanning `git log`, mechanical changes | `git blame`, reviews, reverts, debugging months later |
| **Typical failure** | Restates the diff: "Change timeout from 5 to 30" | Vague or invented reasons: "Improve reliability" |
| **Information needed** | Only the diff | Context from the task, ticket or author |

The main risk with "why" is that a model given only a diff may make up a plausible reason. A wrong reason is worse than none, because later readers will trust it. "Why" alone can also produce subject lines that never name the change, which makes the log hard to scan.

If you can use more than a one-line prompt, this covers both problems:

> Say why it changed. Name the change briefly in the subject line, and use the body for the reason. If the reason isn't evident from the context, don't guess: just describe the change.

With that prompt, the timeout example becomes:

```
Raise upload timeout to 30s

Large files on slow connections were hitting the 5s limit and
failing partway through.
```

"Say what changed" is the better default only if the messages are generated from bare diffs with no other context, or if most commits are mechanical, such as formatting or version bumps.

This is my judgment rather than a test result. To check it, run both prompts on 10 to 20 of your real commits and look for invented reasons in the "why" outputs.
