**Make "Say why it changed" the default.** The diff already records what changed, but the reason is usually lost unless the message captures it.

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Strength** | Easy to scan in `git log`; can be checked against the diff | Preserves intent, constraints and trade-offs for `git blame` and later debugging |
| **Typical failure** | Restates the diff: "Update timeout from 5 to 30" | Can be vague about the change itself, or give an invented reason |
| **Works best for** | Mechanical changes such as renames, version bumps and formatting | Fixes, behaviour changes and design decisions |

The main risk with "why" shows up when a model writes the message. If it sees only the diff, it may make up a plausible motive, which is worse than a dull but accurate message. "What" is the safer choice if your tool passes in nothing but the diff.

Taken literally, "why" alone can also produce a subject line that never names the change. I'd ship this version, which covers both problems:

> Say why it changed. Name the change briefly in the subject line, and use the body for the reason. If the reason isn't evident from the context, don't guess; just describe the change.

For example:

- **What:** `Increase upload timeout from 5s to 30s`
- **Why, as amended:** `Increase upload timeout to 30s`, with the body `Large files on slow connections were failing at 5s and retrying indefinitely.`

This is a judgement from how the prompts read, as I haven't run them. To check it, try both on 10 to 20 of your real commits, including a few with no stated reason, and look for invented motives.
