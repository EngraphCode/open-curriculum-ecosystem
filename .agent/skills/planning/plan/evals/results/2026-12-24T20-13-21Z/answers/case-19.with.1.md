The plan is closed below as four file changes, to be made in one commit. This checkout is only part of the repository, so I couldn't run the test or the estate validator. The ending rests on your statement that the criterion is proven.

**1. New file: `docs/decisions/0002-hours-from-the-desks-calendar.md`**

The plan's mechanism also binds later work, so it needs a home outside the archive. The whole file:

```markdown
# 0002: Opening hours come from the desk's calendar

Whatever shows the library's opening hours reads them from the desk's calendar when it is built, and never from a list kept by hand. A list kept by hand had been wrong for a month.

The website's page of evening hours works this way. The page of holidays and the poster for the door, which come later, have to get their hours in the same way.
```

**2. Move: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`**

The old path goes away. The whole file at the new path:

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

## Goal

A member sees on which evenings the library is open.

## User groups and value

Members who work in the daytime, who know when to come.

## Mechanism

The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The decision, which also binds the page of holidays and the poster for the door, is [0002: Opening hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).

## Acceptance criteria

- The page shows the evening hours of the week. Proof, `repo-safe`: `src/web/hours.test.ts`.

Ended 2026-11-19: finished. The last pull request is merged, the criterion above is proven by the proof it names, and the project's owner has confirmed that the work is finished.

## Out of scope

Holidays.
```

**3. Change: `.agent/plans/strategic/fair-lending.plan.md`**

The link becomes plain text, because live pages may not link into the archive. The plan stays live and `ratified`.

Line 13:

```markdown
last_updated: 2026-11-19
```

Line 20:

```markdown
Its first step was the evening hours on the website (`opening-hours.plan.md`, finished and archived). Its next is two days of grace on late tools.
```

**4. Change: `.agent/plans/README.md`**

Line 3:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check these against the full repository before committing:**

- **Decision number:** `0002` is the next free number in this copy. If it is taken, use the next free one in the file name, its heading and the archived plan's link.
- **Live plan count:** "two" is the README's "three" less this one. This copy holds only this delivery plan, so I couldn't count the others.
- **Other links:** I found only the one link to the old path here. Search the full repository for `opening-hours.plan.md` and turn any other links into plain text.
- **Validator:** run `pnpm --filter @oaknational/agent-tools validate-plan-corpus`, if this repository has it.
