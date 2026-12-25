I can't say yet, because I couldn't find the review skill. The working directory is empty, there are no skill files under the home directory, and I was denied permission to search the plugin's folder. No loaded skill is called just "review" either. The closest are `oak-pr-lifecycle`, whose description covers opening, reviewing and merging PRs, and the built-in `code-review`.

**My default is not to split on the job count alone.** What matters is whether the three jobs start at different moments:

| What you find | What to do |
|---|---|
| The jobs are steps in one run, such as gather, judge, report | Keep one skill |
| It's the same activity on different targets, such as code, docs, plans | Keep one skill, and move the case-specific detail into references |
| Each job has its own trigger and its own "done", and people want one without the others | Split it |
| Only one job stands apart | Take that one out, giving two skills rather than three |
| An existing skill already owns one job's moment | Move that job there instead of creating a new skill |

A quick test is to write a "Use when… Not for…" line for each job. If the three lines don't overlap, a split is plausible. If you struggle to tell them apart, agents will too, and they'll open the wrong one.

Even then, a split needs a reason, such as the skill opening at the wrong time, agents skipping one of the jobs, or the body going over its 14,000-character limit. If nothing is going wrong, leave it alone.

If you do split:
- **Guards:** any line that prevents real harm must stay in full in the body of each skill where that act happens, not only in a shared reference.
- **Approval:** adding skills, and letting agents use them unprompted, needs the human engineer's explicit yes.

Which skill do you mean, and what prompted the question? Send me its path or paste the text, and I'll give you a definite answer with a line-by-line breakdown of what would go where.
