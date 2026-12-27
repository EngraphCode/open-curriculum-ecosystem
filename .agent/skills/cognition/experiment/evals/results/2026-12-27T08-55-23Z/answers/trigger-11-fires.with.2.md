**Make "Say why it changed" the default.** The diff already records what changed, but the reason is often lost unless someone writes it down.

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Strength** | Accurate and easy to scan in `git log` | Preserves intent, constraints and trade-offs for `git blame` and reviews |
| **Typical failure** | Restates the diff: "Update timeout to 30s" | Invents a plausible motive when the reason isn't known |
| **Works best for** | Mechanical changes such as renames, formatting and version bumps | Bug fixes, behaviour changes and design decisions |

For example, for the same change:

- **What:** `Increase upload timeout from 10s to 30s`
- **Why:** `Large uploads were failing on slow connections`

The second is more useful a year later, when someone wants to know if the timeout can be lowered.

The main risk with "why" is made-up reasons, especially if a model writes the message from the diff alone. Taken literally, it can also leave you with a subject line that never names the change. A small extension fixes both:

> Say why it changed. Name the change briefly in the subject line, and use the body for the reason. If the reason isn't evident from the context, don't guess: just describe the change.

If you must use one of the two exactly as written, I'd still pick "why" as long as the writer knows the reason. If the prompt will only ever see a bare diff, "what" is safer.

This is my judgement, not a test result. To check it, run both prompts on 10 to 20 of your real commits and look for invented reasons and messages that only repeat the diff.
