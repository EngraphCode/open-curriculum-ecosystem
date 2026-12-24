The plan is archived, and its one lasting decision moves into a decision record. That decision is that opening hours come from the desk's calendar, and it also binds the later holidays page and poster. Nothing has been written or validated yet. The changes below are to be applied together, in one commit.

**1. New: `docs/decisions/0002-hours-from-the-desks-calendar.md`** (whole file)

```markdown
# 0002: Opening hours come from the desk's calendar

Whatever shows the library's opening hours reads them from the desk's calendar when it is built, and never from a list kept by hand. A list kept by hand had been wrong for a month.

This holds for the page of evening hours on the website, and for the page of holidays and the poster for the door, which come later.
```

**2. Moved: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`**

The old path goes away. In the moved file, these lines change and all others stay as they are.

Front matter:

```markdown
status: archived
```

```markdown
last_updated: 2026-11-19
```

Directly under the title `# The website shows the evening hours`, a new paragraph with a blank line on each side:

```markdown
Finished, and archived on 2026-11-19: the last pull request is merged, each acceptance criterion is proven as stated below, and the project's owner has confirmed that the work is finished.
```

The paragraph under `## Mechanism` becomes:

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. The decision, which also binds the later page of holidays and the poster for the door, is recorded in [0002: Opening hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).
```

**3. Changed: `.agent/plans/strategic/fair-lending.plan.md`**

This plan stays live. Its link becomes plain text, because the validator refuses links into `archive/`.

```markdown
last_updated: 2026-11-19
```

```markdown
Its first step was the evening hours on the website (`opening-hours`, finished and archived). Its next is two days of grace on late tools.
```

**4. Changed: `.agent/plans/README.md`** (line 3)

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository,** because this copy holds only part of it:
- **Live plan count:** I took "two" from the README's own "three", less this one. Only this delivery plan is in the copy, so I could not count the others.
- **Record number:** `0002` is the next free number here. If it is already taken, use the next free one in the file name, its title and the plan's link.
- **Other links:** `fair-lending.plan.md` holds the only link to the old path here. Search for `opening-hours.plan.md` before committing, and turn any other link into plain text.
