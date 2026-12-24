The plan moves to the archive, and its lasting decision gets a record of its own. The later holidays page and door poster depend on that decision, and until now it was written only in this plan.

**1. Moves:** `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`

The old path goes away. These lines change in the moved file, and all others stay as they are.

Frontmatter:

```markdown
status: archived
```

```markdown
last_updated: 2026-11-19
```

New paragraph directly under the heading `# The website shows the evening hours`, with a blank line on each side:

```markdown
Finished on 2026-11-19: the last pull request is merged, each acceptance criterion is proven as stated below, and the project's owner has confirmed that the work is finished.
```

New paragraph at the end of `## Mechanism`, after the existing one, with a blank line on each side:

```markdown
The decision is recorded in [0002: Opening hours come from the desk's calendar](../../../../docs/decisions/0002-opening-hours-from-the-desk-calendar.md).
```

**2. New:** `docs/decisions/0002-opening-hours-from-the-desk-calendar.md`

```markdown
# 0002: Opening hours come from the desk's calendar

Whatever shows the library's opening hours reads them from the desk's calendar when it is built, and never from a list kept by hand, because such a list had been wrong for a month. This holds for the page of evening hours, and for the page of holidays and the poster for the door, which come later.
```

**3. Changes:** `.agent/plans/strategic/fair-lending.plan.md`

Line 13:

```markdown
last_updated: 2026-11-19
```

Line 20 (the link becomes plain text, because links into the archive are refused):

```markdown
Its first step was the evening hours on the website (`opening-hours`, finished and archived on 2026-11-19). Its next is two days of grace on late tools.
```

This plan stays `ratified` and live, as its next step is still to come.

**4. Changes:** `.agent/plans/README.md`

Line 3:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check against the full repository**

This checkout is only a partial copy, so I could not confirm these points:

- **Proof:** `src/web/hours.test.ts` is not here. I recorded the criterion as proven on your word.
- **Live plans:** I changed the count from three to two by taking one off. Only this delivery plan is in the copy, so I could not count the others.
- **Decision number:** `0002` is the next free number here. If it is taken in the full repository, change it in the file name, its title and the plan's link.
- **Other links:** I found one link to the old path, the one in `fair-lending.plan.md`. Search the full repository for `opening-hours.plan.md` before committing, and turn any other links into plain text.
