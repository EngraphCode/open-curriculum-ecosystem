**Make "Say why it changed" the default.** This is a judgement from how the prompts read, not from a test.

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Adds beyond the diff** | Little, since the diff already shows it | The motive, constraint or bug behind the change |
| **Useful for** | Scanning `git log`, changelogs, large or mechanical diffs | `git blame`, reviews, deciding whether a revert is safe |
| **Typical failure** | Narrates the diff: "Update timeout to 30s" | Invents a reason when none is known, or omits the change itself |
| **Needs** | Only the diff | Context such as the task, ticket or conversation |

The reason is usually the part that can't be recovered later. "Raise timeout to 30s" is visible in the code, but "uploads over 50 MB were timing out on slow connections" isn't.

The main risk with "why" is fabrication, especially if a model writes the message from the diff alone. It will tend to produce plausible filler such as "to improve reliability". If your setup only ever supplies the diff, "what" is the safer choice of the two.

If you can change the wording, I'd use this instead of either:

> Summarise the change in the subject line. In the body, say why it was made. If the reason isn't evident from the context, don't guess; leave it out.

This keeps the log easy to scan, captures the reason, and guards against made-up ones. It also lets trivial commits, such as typo fixes, stay at one line.
