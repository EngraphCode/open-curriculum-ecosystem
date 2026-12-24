The plan moves to the archive. One decision in it also governs later work and is recorded nowhere else, so it gets its own decision record. I have changed nothing on disk, and no validator has been run.

## 1. New: `docs/decisions/0002-hours-from-the-desks-calendar.md`

Whole file:

```markdown
# 0002: Hours come from the desk's calendar

Whatever shows the library's hours reads them from the desk's calendar when it is built, and never from a list kept by hand, because such a list had been wrong for a month. This holds for the page of evening hours on the website, and for the page of holidays and the poster for the door, which come later.
```

## 2. Moved: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`

The old path goes away. These lines change in the moved file, and all others stay as they are.

In the front matter:

```markdown
status: archived
```

```markdown
last_updated: 2026-11-19
```

Under `## Mechanism`, the paragraph becomes:

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The decision, which also binds the page of holidays and the poster for the door, is recorded in [0002: Hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).
```

## 3. Changed: `.agent/plans/strategic/fair-lending.plan.md`

This plan stays `ratified`, as its next step is still to come. The link becomes plain text, because live plans may not link into the archive.

In the front matter:

```markdown
last_updated: 2026-11-19
```

The last line of the body:

```markdown
Its first step was the evening hours on the website (`opening-hours`, finished and archived). Its next is two days of grace on late tools.
```

## 4. Changed: `.agent/plans/README.md`

Line 3 becomes:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check the count:** I took one from the README's "three". This copy of the repository holds only the `opening-hours` delivery plan, so I could not see the other two.

**Commit:** make all four changes in one commit, so that no link points to a missing file.
