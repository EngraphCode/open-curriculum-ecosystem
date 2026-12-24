The opening-hours plan is closed and moves to the archive. These changes have not been applied, and I haven't run the plan or link checks.

**1. Moves:** `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`

The old path goes away. These lines change, and everything else stays as it is:

Front matter:

```markdown
status: archived
```

```markdown
last_updated: 2026-11-19
```

The paragraph under `## Mechanism` becomes:

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. The decision, its reason and what it asks of later work are in [0002: Hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).
```

At the end of the file, after `Holidays.`, add:

```markdown

## Disposition

Finished on 2026-11-19: the last pull request is merged, each acceptance criterion is proven as declared above, and the project's owner has confirmed that the work is finished.
```

**2. New:** `docs/decisions/0002-hours-from-the-desks-calendar.md`

```markdown
# 0002: Hours come from the desk's calendar

Whatever shows the library's hours reads them from the desk's calendar when it is built, and never from a list kept by hand, because such a list had been wrong for a month. This holds for the page of evening hours, and for the page of holidays and the poster for the door, which come later.
```

This decision was recorded only in the plan, and later work must follow it, so it needs a record of its own.

**3. Changes:** `.agent/plans/strategic/fair-lending.plan.md`

```markdown
last_updated: 2026-11-19
```

```markdown
Its first step, the evening hours on the website (`opening-hours`), is finished and archived. Its next is two days of grace on late tools.
```

The link becomes plain text because live plans may not link into the archive. This plan stays `ratified`, since its next step is still to come.

**4. Changes:** `.agent/plans/README.md`

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository**, since this copy holds only part of it:
- **Record number:** `0002` is the next free number here. If it is already taken, use the next free one in the file name, its title and the archived plan's link.
- **Other links:** search for `opening-hours.plan.md` and turn any other live links to it into plain text in the same commit.
- **Live plan count:** "two" is the README's "three" less this plan. The other two are not in this copy, so I couldn't count them.
