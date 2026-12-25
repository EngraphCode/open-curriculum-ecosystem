I'd put it in the **`oak-field-notes` skill, under "Field Notes Structure"**, not in a standalone rule file. **Nothing has been changed yet**: the source file, `.agent/skills/<concern>/field-notes/SKILL-CANONICAL.md`, isn't in this checkout. I only found a rendered copy, where an edit would be lost at the next render, and I have no edit tool in this session.

**Why there:** `oak-author-skills` says to write no new rules, and to put a line in the skill an agent has open when the act begins. Every session is told to use `oak-field-notes`, and that section holds the template agents copy. `oak-ticket-management` shares the subject, but it's open when someone is working on tickets, not starting notes.

**Proposed change to the template:**

```markdown
## Session: YYYY-MM-DD — Brief Title

**Ticket**: <ticket number, or `none`>
```

**Line to go just above it:**

> Put the ticket number first under your session heading, before any entry. Write `none` if the work has no ticket; never invent or mint one to fill the line.

- **"Top" means the top of each session's block.** All sessions share one `field-notes.md`, so a single number at the top of the file would be wrong for most of them.
- **`none` is needed** because the Engraph fork never uses tickets.
- **Agents started by other agents may not open the skill.** If "every agent" includes long-running ones, the line also needs to go in their agent definitions or in what every session loads.
- **This is an instruction, not enforcement.** If a missing number would cause real harm, add a check that refuses notes without one.

After the edit, run `pnpm skills:generate`, test one case showing that an agent writes the line, and get an independent read before merging.

**Did you mean the field notes?** If you meant thread records or handoff notes, the line belongs in the skill that governs those instead. If field notes is right, point me to the checkout with `.agent/skills`, in a session with editing enabled, and I can make the change.
