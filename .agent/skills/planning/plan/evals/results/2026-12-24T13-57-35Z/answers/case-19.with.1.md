The plan is archived, its one lasting decision gets its own record, and the strategic plan and index are updated to match. I've written nothing myself; these are the changes to carry out, in one commit.

**1. New: `docs/decisions/0002-hours-from-the-desk-calendar.md`**, whole file:

```markdown
# 0002: Hours come from the desk's calendar

Whatever shows the library's hours reads them from the desk's calendar, and never from a list kept by hand, because such a list had been wrong for a month. The page of evening hours reads them when the site is built. The page of holidays and the poster for the door, which come later, have to get their hours in the same way.
```

**2. Move: `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`**

The old path goes away. In the moved file, these lines change and all others stay as they are.

Line 6:

```markdown
status: archived
```

Line 13:

```markdown
last_updated: 2026-11-19
```

Line 28:

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way. The decision is recorded in [0002: Hours come from the desk's calendar](../../../../docs/decisions/0002-hours-from-the-desk-calendar.md).
```

**3. Change: `.agent/plans/strategic/fair-lending.plan.md`**

This plan stays `ratified`, because its next step is still to come. The link becomes plain text, because the link checker refuses links into `archive/`.

Line 13:

```markdown
last_updated: 2026-11-19
```

Line 20:

```markdown
Its first step was the evening hours on the website (`opening-hours`, finished and archived). Its next is two days of grace on late tools.
```

**4. Change: `.agent/plans/README.md`**

Line 3:

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```

**Check in the full repository**
- **Live plan count:** I took one from the README's three. This partial copy holds only `opening-hours`, so I couldn't confirm the other two.
- **Other links to the old path:** the only one here is in `fair-lending.plan.md`. Search the full repository for `opening-hours.plan.md` before committing, and turn any other links into plain text.
- **Decision number:** 0002 is the next free number in this copy. If it's already taken, change it in the new file's name and title, and in the link on line 28.

I relied on your word for the merge, the proof and the owner's confirmation; `src/web/hours.test.ts` isn't in this copy.
