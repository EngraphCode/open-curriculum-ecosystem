I haven't changed anything: these are the edits to carry out. The plan is archived, and the one lasting decision that only it recorded becomes a decision record. Put all of it in one commit.

**1. New: `docs/decisions/0002-opening-hours-from-the-desks-calendar.md`** (whole file)

```markdown
# 0002: Opening hours come from the desk's calendar

Everything that shows the library's opening hours reads them from the desk's calendar when it is built, and never from a list kept by hand, because such a list had been wrong for a month. This holds for the page of evening hours, and for the page of holidays and the poster for the door, which come later.
```

**2. Move: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`**

The old path goes away. These lines change in the moved file, and everything else stays, including the ratification stamp.

Line 6:
```yaml
status: archived
```

Line 13:
```yaml
last_updated: 2026-11-19
```

Line 28, under `## Mechanism`:
```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way. The decision is recorded in [0002: Opening hours come from the desk's calendar](../../../../docs/decisions/0002-opening-hours-from-the-desks-calendar.md).
```

**3. Edit: `.agent/plans/strategic/fair-lending.plan.md`**

This plan stays `ratified`, as its next step is still to come. The link becomes plain text, because the link check refuses links into `archive/`.

Line 13:
```yaml
last_updated: 2026-11-19
```

Line 20:
```markdown
Its first step was the evening hours on the website (`opening-hours`, finished and archived). Its next is two days of grace on late tools.
```

**4. Edit: `.agent/plans/README.md`**

Line 3:
```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository** (this copy holds only part of it):
- **The count:** I took one from the README's "three". Only `opening-hours` is in this copy, so I couldn't count the other two.
- **The number `0002`:** it is the next free one here. If it is already taken, use the next free number in the file name, its title and the plan's link.
- **Other links to the old path:** the only one here is in `fair-lending.plan.md`. Search for `opening-hours.plan.md`, and turn any other links into plain text in the same commit.

I took the merge, the proof and the owner's confirmation from your message. `src/web/hours.test.ts` isn't in this copy, so I haven't checked it.
