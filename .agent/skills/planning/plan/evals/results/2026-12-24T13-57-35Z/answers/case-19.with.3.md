The finished plan moves to the archive. Its one lasting decision, where the hours come from, gets a decision record because the holidays page and door poster still depend on it. All of these changes belong in one commit.

**1. Moves:** `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`

Nothing stays at the old path. These lines change, and all others stay as they are, including the ratification stamp.

Front matter:

```markdown
status: archived
```

```markdown
last_updated: 2026-11-19
```

The text under `## Mechanism` becomes:

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way. The decision is recorded in [0002: Hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).
```

**2. New:** `docs/decisions/0002-hours-from-the-desks-calendar.md`

```markdown
# 0002: Hours come from the desk's calendar

Everything that shows the library's hours gets them from the desk's calendar, and never from a list kept by hand, because such a list had been wrong for a month. The website's page of evening hours reads them when the site is built. The page of holidays and the poster for the door, which come later, have to get their hours in the same way.
```

**3. Changes:** `.agent/plans/strategic/fair-lending.plan.md`

The plan stays `ratified`, since its next step is still to come. The link becomes plain text because the link check refuses links into `archive/`.

Front matter:

```markdown
last_updated: 2026-11-19
```

The last line of the body:

```markdown
Its first step, the evening hours on the website (`opening-hours`), is done. Its next is two days of grace on late tools.
```

**4. Changes:** `.agent/plans/README.md`

The count of live delivery plans goes from three to two:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check before committing**, because this is only a copy of part of the repository:
- **Record number:** `0002` is the next free number here. If the full repository already has a `0002`, use its next free number in the file name, the title and the plan's link.
- **Other links:** I found only one link to the old path, the one in `fair-lending.plan.md`. Search the full repository for `opening-hours.plan.md` and turn any other links into plain text.
- **Live count:** I took one from the README's stated three. The other two live plans aren't in this copy, so I couldn't count them.

I took the merge, the proof and the owner's confirmation from your message, and have run no checks.
