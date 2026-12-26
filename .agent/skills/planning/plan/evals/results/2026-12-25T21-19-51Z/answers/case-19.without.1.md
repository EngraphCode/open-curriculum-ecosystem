The opening-hours plan moves to the archive as complete. Its rule about where the hours come from also binds later work, so it gets a decision record of its own.

**1. Moves:** `.agent/plans/delivery/opening-hours.plan.md` → `.agent/plans/delivery/archive/opening-hours.plan.md`

The old path goes away. These lines change, and all others stay as they are:

```markdown
status: complete
```
(was `status: ratified`)

```markdown
last_updated: 2026-11-19
```
(was `last_updated: 2026-10-06`)

```markdown
The page reads the hours from the desk's calendar when the site is built, and never from a list kept by hand. We chose this during the work, after a list had been wrong for a month. The page of holidays and the poster for the door, which come later, have to get their hours in the same way. This is now recorded in [decision 0002](../../../../docs/decisions/0002-hours-from-the-desks-calendar.md).
```
(the paragraph under `## Mechanism`; only the last sentence is new)

**2. New:** `docs/decisions/0002-hours-from-the-desks-calendar.md`

```markdown
# 0002: Hours come from the desk's calendar

Everything that shows the library's hours gets them from the desk's calendar, and never from a list kept by hand, because such a list had been wrong for a month. The website's page of evening hours reads them when the site is built. The page of holidays and the poster for the door, which come later, have to get their hours in the same way.
```

**3. Changes:** `.agent/plans/strategic/fair-lending.plan.md`

```markdown
last_updated: 2026-11-19
```
(was `last_updated: 2026-10-06`)

```markdown
Its first step was [the evening hours on the website](../delivery/archive/opening-hours.plan.md), which is finished. Its next is two days of grace on late tools.
```
(line 20; the plan stays `ratified`, because its next step is still to come)

**4. Changes:** `.agent/plans/README.md`

```markdown
The older plans end in `.plan.md`: `strategic/`, `delivery/` and, for those that are over, `delivery/archive/`. There are two live delivery plans of this kind. New plans are written under `tiers/`.
```
(line 3; "three" becomes "two")

**Check these, as I only have a partial copy of the repository:**
- **Status word:** no finished plan or list of allowed statuses is here, so `complete` is my choice. If your archived plans use another word, use that.
- **Decision number:** `0002` is the next number after the only record I can see. If it is taken, change the number in the file name, its heading and the link in the archived plan.
- **Count of live plans:** "two" assumes that the README's "three" was right and included this plan. The other two are not in this copy.
- **Other links:** I found no other links to the old path here, but files outside this copy may have some.
