The plan is over, so it moves to the archive. One decision existed only in that plan and binds later work (the holidays page and the door poster), so it first gets its own decision record. Five paths change, and nothing has been written yet.

**1. New: `docs/decisions/0002-hours-from-the-desks-calendar.md`** (whole file)

```markdown
# 0002: Opening hours come from the desk's calendar

Everything that shows the library's opening hours reads them from the desk's calendar when it is built, and never from a list kept by hand. A list kept by hand had been wrong for a month. This holds for the website's page of evening hours, and for the page of holidays and the poster for the door, which come later.
```

**2. New, moved from the path in item 3: `.agent/plans/delivery/archive/opening-hours.plan.md`** (whole file; `status`, `last_updated` and the Mechanism section change)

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

The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way. The decision is recorded in [0002: Opening hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).

## Acceptance criteria

- The page shows the evening hours of the week. Proof, `repo-safe`: `src/web/hours.test.ts`.

## Out of scope

Holidays.
```

**3. Goes away: `.agent/plans/delivery/opening-hours.plan.md`**

Delete it; item 2 replaces it.

**4. Changed: `.agent/plans/strategic/fair-lending.plan.md`**

Line 13 becomes:

```markdown
last_updated: 2026-11-19
```

Line 20 becomes the following. The link turns into plain text, because live pages may not link into the archive:

```markdown
Its first step, the evening hours on the website (`opening-hours`), is done. Its next is two days of grace on late tools.
```

The strategic plan stays `ratified` and where it is, because its next step is still to come.

**5. Changed: `.agent/plans/README.md`**

Line 3 becomes:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository**

This copy holds only part of the repository, so I couldn't confirm three things:
- **Record number:** `0002` is the next number I can see. If it is taken, use the next free one in the file name, the record's title and the link in item 2.
- **Live plan count:** "two" is the README's "three" less this plan. Only this one delivery plan is in the copy, so I couldn't count the others.
- **Other links:** the only link to the old path here is the one in `fair-lending`. Search the full repository for `opening-hours.plan.md`, and turn any other live link into plain text in the same commit.

I took the merge, the proof and the owner's confirmation from your message; `src/` isn't in this copy, and I ran no tests or validator.
