I haven't written this down yet. The right place is the `oak-ticket-management` skill, but its source file isn't in this checkout, which has no Markdown files at all. I only have the generated copy, where an edit would be lost at the next render, and I have no file-editing tool in this session.

I'd put it there rather than in a new rule file, because your skill-authoring guidance says to add no new rules and to use the skill that covers the moment. That skill has no general requirement to give a reason. It only says to leave a pointer when closing a ticket that has been superseded.

**Changes to `.agent/skills/<concern>/ticket-management/SKILL-CANONICAL.md`**

1. Add this section directly after "The owner's ruling on the graph", so it sits early in the file:

   ```markdown
   ## Closing a ticket

   **Before you close or cancel a ticket, write the reason in a comment on it:** what was
   delivered, with a link to the evidence, or why the work will not be done, with a link to any
   ticket that replaces it. Without a reason, nobody can tell finished work from dropped work.
   If you cannot state the reason, leave the ticket open and ask. When a merge will close the
   ticket through a closing keyword, the pull request description must state the reason.
   ```

2. In the skill's description, change "Use to create, defer, order or link tickets" to "Use to create, defer, order, link **or close** tickets". Otherwise agents may not open it when closing one.

Then run `pnpm skills:generate`, commit the generated copies with the source, and test one case where an agent is asked to close a ticket without being given a reason. An independent reader should also review it before it merges.

**This won't guarantee that every agent complies.** Agents that never open the skill won't see the line. To cover them all, also add this to the instructions every session loads:

> Never close or cancel a ticket without a comment on it giving the reason.

If unexplained closures are doing real harm, add a check that refuses them too. That is the only one of these that enforces it.

**Where is the repository that holds `.agent/skills`?** Open a session there with editing enabled and I can make both changes. The merge exception is my addition, so tell me if you want a ticket comment in that case too.
