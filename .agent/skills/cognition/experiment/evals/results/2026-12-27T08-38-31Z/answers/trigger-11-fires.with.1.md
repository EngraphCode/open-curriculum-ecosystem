**Make "Say why it changed" the default.**

| | "Say what changed" | "Say why it changed" |
|---|---|---|
| **Adds to the diff** | Little, since the diff already shows what changed | The reason, constraint or bug behind the change, which the diff often can't show |
| **Helps most with** | Scanning `git log`, large or mechanical diffs | `git blame`, reviews, deciding whether a change is safe to revert |
| **Typical failure** | Restates the diff: "Change timeout from 5 to 30" | Gives a vague or invented reason: "Improve reliability" |

The failure modes matter most if a model is writing the messages. "What" can be read from the diff, so it is safe but often redundant. "Why" may not be in the diff at all, so a bare "say why" invites the model to make up a reason.

"Why" also shouldn't crowd out "what" entirely, because a log of reasons with no summary is hard to scan. If you can change the wording, I'd use this:

> Summarize the change in the subject line. In the body, say why it was made. If the reason isn't evident from the diff or context, don't guess: ask, or leave it out.

For example:

> Raise upload timeout to 30s
>
> Large files on slow connections were hitting the 5s limit and failing partway through.

For trivial changes such as typos, formatting or version bumps, the subject line alone is enough.

This is a judgement from how the prompts work; I didn't test them. I don't think a trial is worth running here: the choice is cheap to reverse, and the combined prompt covers the main weakness of each.
