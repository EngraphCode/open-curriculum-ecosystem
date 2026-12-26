I can't write here, so nothing has been changed or checked yet. These are the five file changes to make, all in one commit.

**1. New: `docs/decisions/0002-hours-from-the-desks-calendar.md`**

The holidays page and the door poster depend on this choice, so it needs a home outside the archived plan. Whole file:

```markdown
# 0002: Hours come from the desk's calendar

Whatever shows the library's hours gets them from the desk's calendar when it is built, and never from a list kept by hand. A list had been wrong for a month.

The page of evening hours on the website does this already. The page of holidays and the poster for the door, which come later, have to get their hours in the same way.
```

**2. Moved and changed: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`**

Whole file at the new path:

```markdown
---
id: opening-hours
node_type: delivery
name: The website shows the evening hours
overview: Members see on which evenings the library is open.
status: archived
ratified_by: the project's owner
ratified_date: 2026-10-06
ratified_where: the minutes of the October meeting
serves: fair-lending
impact_areas:
  - lending
last_updated: 2026-11-19
---

# The website shows the evening hours

**Ended 2026-11-19: finished.** The last pull request is merged, each acceptance criterion is proven by the proof that it names, and the project's owner has confirmed that the work is finished.

## Goal

A member sees on which evenings the library is open.

## User groups and value

Members who work in the daytime, who know when to come.

## Mechanism

The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. The decision, which also binds later work, is in [0002: Hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).

## Acceptance criteria

- The page shows the evening hours of the week. Proof, `repo-safe`: `src/web/hours.test.ts`.

## Out of scope

Holidays.
```

**3. Gone: `.agent/plans/delivery/opening-hours.plan.md`**

This is the old path of the move above. No copy stays there.

**4. Changed: `.agent/plans/strategic/fair-lending.plan.md`**

The link becomes plain text, because live pages must not link into the archive. The plan stays `ratified`, as its next step is still to come.

Line 13:

```markdown
last_updated: 2026-11-19
```

Line 20:

```markdown
Its first step was the evening hours on the website (`opening-hours.plan.md`), which is finished. Its next is two days of grace on late tools.
```

**5. Changed: `.agent/plans/README.md`**

The count of live plans goes from three to two. Line 3:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Before you commit**
- **Count:** this copy holds only one of the three live delivery plans, so I took the README's "three" as correct and subtracted one.
- **Proof:** `src/web/hours.test.ts` isn't in this copy, so the closing note relies on your word that the criterion is proven.
- **Validator:** run `pnpm --filter @oaknational/agent-tools validate-plan-corpus` in the full repository. The plan schema isn't in this copy either, so I couldn't check the front matter against it.

I made no field note, because the one lesson the plan records is now in decision 0002.
