**The connection fails for this use.** Teachers of the double-award course can't rely on A rev 5 → B rev 2 to find the right lessons. Both endpoints can meet their own specs and still produce this failure, so their passing tests say nothing about the pair.

## Where it breaks

| B needs | A rev 5 provides | Result |
|---|---|---|
| Every slug has an entry in the mapping table | Four slugs, but the table was built against rev 3 | Not guaranteed. Nothing stated says rev 5 was ever checked against the table |
| Every slug has an equivalent B subject | `combined-science` covers all three sciences | **Fails.** B has no equivalent subject |
| Slugs mean the same as when the table was built | Not stated | Unknown |

The main fault is one of meaning, not just an outdated table. **No table entry can fix it while B has only three subjects:**

- **No entry:** the lesson is dropped silently.
- **Mapped to one science:** it is misfiled, and missing from the other two.
- **Copied to all three:** it can be found, but its double-award identity is lost. Separate-science teachers would also see it unlabelled.

## What the reports tell us

The silent drop explains *missing* lessons, but not *misfiled* ones, because a dropped lesson isn't filed anywhere. There are two candidate explanations:

1. **`combined-science` is mapped to one science.** This could explain both symptoms, as teachers looking under the other two would call the lesson missing.
2. **It has no entry, and the misfiling has another cause.** For example, a slug's meaning may have changed between revisions 3 and 5, or lessons may be wrongly tagged in A.

**Check first:** look up `combined-science` in B's deployed table. Then trace one missing and one misfiled lesson from A's response to B's display.

## Cases traced from the facts (not run)

| Case | Outcome |
|---|---|
| `biology`, `chemistry` or `physics` lesson | Works if its entry is correct and its meaning hasn't changed |
| `combined-science` lesson | Fails with or without an entry |
| A adds or renames a slug later | Lost silently; both test suites can still pass |

## What goes back to each owner

These are proposals until the owners accept them; no owners are named in the facts.

**B's owner (most of the work)**
- Represent the double-award course as its own subject, or as a course attribute alongside the sciences covered. **I recommend its own subject** as the simplest option that preserves A's meaning.
- Make unmapped slugs visible: raise an alert and show or quarantine the lesson.
- State which A revision B supports, and detect a mismatch.

**A's owner**
- Publish what each slug means, especially `combined-science`, and whether its lessons also appear under the single sciences.
- State how slug additions and changes of meaning are versioned and announced.

A shouldn't drop or split `combined-science` to suit B, because the slug describes a real course.

**Both owners:** agree on a joint test that every slug in A's current revision reaches a B subject with the same meaning, and that no lesson disappears unreported.

## Still unknown

- What the table contains, and whether rev 3 already had `combined-science`.
- What changed between revisions 3 and 5.
- How many lessons and teachers are affected, and for how long.
- Whether single-science lessons are also affected. No reports of that were mentioned, but this doesn't show they are safe.

**Until this is fixed,** tell double-award teachers that B's list is incomplete and give them another route to the lessons.

Revisit this analysis if either revision, the mapping table or B's taxonomy changes. A repaired version needs its own assessment before anyone relies on it.
