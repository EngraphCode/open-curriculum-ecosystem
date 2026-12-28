**Finish or free up something already under way, then start yours.** Splitting your plan won't help, because each part would still need a place. I can't tell which plan to finish: this directory has no plans or plans command, and your message doesn't include the refusal text.

**What to do now**
1. Run `pnpm agent-tools:plans` in the real checkout. Note which limit it names, which plans are under way and what each one waits for.
2. Find the plan closest to done and ask whether help would finish it. That is usually the quickest way to get a place.
3. Meanwhile, act on the limit it names:

| Limit hit | What to do |
| --- | --- |
| **Live delivery plans** (three places) | Commit yours as `named`, waiting on a visible event such as "plan X ends". It goes live when that happens. This needs no permission, but include it in your next report to the owner (the engineer the work is for). |
| **Plans written out ahead, or sketches** | Do what the message says. You can usually cut a plan back to `named` if it has no work plans. Note the commit that holds the removed text, and ask the owner first if they agreed to that text or sketch. |
| **Initiatives or active strategic plans** | The owner decides. |

**When it may not have to wait**
- **People are being harmed now:** end the harm first, without waiting for a plan. Any usual approval for live changes still applies.
- **It's a small repair or maintenance:** if it fits in one work plan, it doesn't take a delivery place. It must be real upkeep, not a feature relabelled as one.

**When to ask the owner**

Ask if your work can't wait, if they expect it now, if more plans are live than allowed, or if the plans under way have stalled. You could send:

> "[Your work] would help [whom], but every place is taken by [A, B, C]. [B] has stalled on [reason]. I advise ending or finishing [B] so this can start. Do you agree?"

**What to avoid**

Don't mark a plan `done` or `stopped` just to free its place, hide this work in another plan, or raise the limit for this one case. If the limit keeps blocking good work, raise that with the owner as a separate question about the limit for every plan.

Paste the command's full output, including the list of plans under way, and say what your change is for. I can then recommend which plan to finish, or draft the `named` entry or the owner's question.
