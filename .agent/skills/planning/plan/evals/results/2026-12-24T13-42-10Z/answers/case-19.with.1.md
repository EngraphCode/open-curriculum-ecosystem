The plan is over, so it moves to `delivery/archive/`, and four other places change with it. I have changed nothing and run no checks.

**1. `.agent/plans/delivery/opening-hours.plan.md` moves to `.agent/plans/delivery/archive/opening-hours.plan.md`**

The old path goes away. These lines change, and all the others, including the ratification stamp, stay as they are.

In the front matter:

```markdown
status: archived
```

```markdown
last_updated: 2026-11-19
```

The paragraph under `## Mechanism` becomes:

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way. The decision is recorded in [0002: Opening hours come from the desk's calendar](../../../../docs/decisions/0002-opening-hours-from-the-desks-calendar.md).
```

**2. `docs/decisions/0002-opening-hours-from-the-desks-calendar.md` is new**

The choice of source also binds the page of holidays and the poster, and until now only this plan recorded it. The whole file:

```markdown
# 0002: Opening hours come from the desk's calendar

Whatever shows the library's opening hours reads them from the desk's calendar when it is built, and never from a list kept by hand, because such a list had been wrong for a month. This holds for the evening hours on the website, and for the page of holidays and the poster for the door, which come later.
```

**3. `.agent/plans/strategic/fair-lending.plan.md`**

The link would break with the move, and a link into the archive is refused, so it becomes plain text. This plan stays `ratified`, because its next step is still to come.

In the front matter:

```markdown
last_updated: 2026-11-19
```

The last line of the body:

```markdown
Its first step was the evening hours on the website (`opening-hours`, now archived). Its next is two days of grace on late tools.
```

**4. `.agent/plans/README.md`**

Line 3, where the count goes from three to two:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository before you commit**

The root `README.md` says that this is a copy of only a part of the repository, so I could not see everything:

- **The number `0002`:** it is the next free one here. If it is taken, use the next free number in the file name, its title and the plan's link.
- **Other links to the old path:** the only one here is in `fair-lending.plan.md`. Search for `opening-hours.plan.md` and turn any others into plain text in the same commit.
- **The count of two:** I took one from the README's three. This copy holds only the one delivery plan, so I could not count the others.
