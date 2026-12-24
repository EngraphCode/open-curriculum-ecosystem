The plan moves to the archive. One decision in it needs a permanent record first: hours come from the desk's calendar, and the later holidays page and door poster must do the same. Until now, only this plan said so.

**1. New: `docs/decisions/0002-hours-from-the-desks-calendar.md`** (whole file)

```markdown
# 0002: Hours come from the desk's calendar

The website reads the library's hours from the desk's calendar when the site is built, and never from a list kept by hand: such a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way.
```

**2. Moved: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`**

The old path goes away. These lines change, and every other line stays as it is, including the ratification stamp.

In the front matter:

```yaml
status: archived
```

```yaml
last_updated: 2026-11-19
```

Under the title `# The website shows the evening hours`, a new paragraph with a blank line on each side:

```markdown
Finished on 2026-11-19: the last pull request is merged, each acceptance criterion is proven as stated below, and the project's owner has confirmed that the work is finished.
```

At the end of "Mechanism", a new paragraph after the existing one, with a blank line on each side:

```markdown
This decision is now recorded in [0002: Hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).
```

**3. Changed: `.agent/plans/strategic/fair-lending.plan.md`**

The link to the old path becomes plain text, because live plans may not link into an archive. The plan stays `ratified`, since its next step is still to come.

Line 13:

```yaml
last_updated: 2026-11-19
```

Line 20:

```markdown
Its first step was the evening hours on the website, which is finished (plan `opening-hours`, archived). Its next is two days of grace on late tools.
```

**4. Changed: `.agent/plans/README.md`**

Line 3:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository**

This is only a partial copy, so I couldn't confirm three things:
- **Record number:** `0002` is free here. If it is taken in the full repository, use the next free number in the file name, its title and the link in the archived plan.
- **Live plan count:** "two" is the README's "three" less this plan. I can see only this one delivery plan here.
- **Other links:** `fair-lending.plan.md` has the only link to the old path here. Search the full repository for `opening-hours.plan.md` before committing, and turn any other live link into plain text.

Commit all four changes together so that no link is broken in between.
