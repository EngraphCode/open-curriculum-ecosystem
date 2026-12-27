**Make "Say why it changed" the default.** The diff already records what changed, but the reason is lost if nobody writes it down.

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Strength** | Easy to scan in `git log`, and can be checked against the diff | Preserves intent, constraints and trade-offs for later `blame` or `bisect` |
| **Typical failure** | Restates the diff: "Change timeout from 5 to 30" | Vague or invented reasons: "Improve reliability" |
| **Needs** | Only the diff | The diff plus context such as the task, ticket or conversation |
| **Best for** | Mechanical changes: renames, version bumps, formatting | Fixes, behaviour changes, design decisions |

The main risk with "why" comes when a model writes the message. If it sees only the diff, it may make up a plausible reason, which is worse than a dull but accurate "what" message. Taken literally, "why" can also produce a subject line that never names the change.

If you can use a slightly longer prompt, this covers both problems:

> Say why it changed. Name the change briefly in the subject line, and use the body for the reason. If the reason isn't evident from the context you have, describe the change and don't guess.

For example:

- **What:** `Increase upload timeout from 5s to 30s`
- **Why, with the longer prompt:** `Raise upload timeout to 30s` as the subject, then `Large files on slow connections were failing at the 5s limit.` as the body

If your tool only ever passes the diff, use "Say what changed" until you can give it more context.

This is my judgement, not a test result. To check it, run both prompts on 10–20 of your real commits and look for invented reasons and messages that merely restate the diff.
