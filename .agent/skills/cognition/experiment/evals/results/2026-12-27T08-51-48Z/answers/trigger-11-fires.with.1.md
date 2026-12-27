**Make "Say why it changed" the default.** The diff already records what changed, exactly and permanently. The reason usually isn't recorded anywhere else, and it's what someone needs when they run `git blame` a year later.

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Adds beyond the diff** | Little: mostly a summary | Motive, constraints, the bug behind it |
| **Scanning `git log`** | Strong | Weaker: the subject may not name the change |
| **Typical failure** | Restates the diff: "Update timeout to 30s" | Invents a reason when the author didn't give one |
| **Best for** | Mechanical changes such as renames, version bumps and formatting | Fixes, behaviour changes, design choices |

The failure modes matter most if a model is writing the messages. It can get the "what" from the diff, but often can't see the "why", so a bare "say why" invites a plausible made-up reason. That is worse than a dull message, because readers will trust it.

If you aren't tied to the exact wording, I'd use this instead of either:

> Name the change in the subject line. In the body, say why it was made. If the reason isn't in the diff, the conversation or a linked issue, ask or leave it out; don't guess.

This keeps the log easy to scan, puts the reason on record and guards against invention.

**I wouldn't run a trial.** This is a judgement from how commit messages get used, not a measured result. The main point, that the diff holds the "what" but not the "why", doesn't need testing, and the default is cheap to reverse. A trial would make sense only if you had a specific doubt, such as how often your model invents reasons even with the guard in place.
