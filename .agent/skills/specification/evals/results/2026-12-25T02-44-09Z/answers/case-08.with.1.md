**The connection fails for this use.** Double-award teachers can't rely on B revision 2 over A revision 5 to find the right lessons. Both sides can meet their own specifications and the pair still fails, so their passing tests say nothing about it.

I worked only from your facts and haven't seen the mapping table or any records.

## Why it fails

**B has no correct place for a combined-science lesson.** The lesson covers all three sciences, but B's subjects are only Biology, Chemistry and Physics. With an exact match on the slug, there are two possible outcomes:

| Mapping table | What B does | What the teacher sees |
|---|---|---|
| No entry for `combined-science` | Drops the lesson silently | Lesson missing |
| Entry pointing to one science | Files the lesson there | Lesson under the wrong science, or at best under one of three |

**Adding a row to the table therefore isn't a fix.** It only swaps the first failure for the second. Listing the lesson under all three sciences would make it findable, but would lose the fact that it belongs to the double-award course and put it in front of single-science teachers.

## What each side offers and assumes

| Point | A, revision 5 | B, revision 2 | Result |
|---|---|---|---|
| Set of slugs | Four, including `combined-science` | Table built against revision 3 | Not checked against revision 5 |
| Meaning of a subject | Can span three sciences | One of three single sciences | **Conflict** |
| Unknown slug | No stated promise to announce slug changes | Dropped silently | **Loss is hidden** |

## What the reports do and don't show

- **Missing lessons** are fully explained if the table has no `combined-science` entry. That is likely, but unconfirmed.
- **Misfiled lessons** are not explained by a silent drop. Something must be assigning them a science.
- **One table can't do both to the same slug.** If both reports are accurate, there is more than one cause, such as:
  - different table versions or stale data in use
  - some double-award lessons carrying a single-science slug in A
  - a slug whose meaning changed between revisions 3 and 5

## Cases tried (by reasoning, not run)

1. **Single-science lesson:** works if its slug has a correct entry and kept its meaning since revision 3. Neither is confirmed.
2. **Combined lesson, no entry:** fails, with no signal to anyone.
3. **Combined lesson, mapped to one science:** fails, although the output is still a valid B subject and could pass schema validation.
4. **A adds another slug later:** fails silently again, because nothing makes B recheck its table.

## Evidence still needed

- B's live mapping table, especially any `combined-science` row
- Slugs and their meanings in A revision 3 compared with revision 5
- A few reported lessons traced by ID: the slug in A, then the result in B, with missing and misfiled lessons traced separately
- Counts of lessons received, shown and dropped by B, per slug

The first and third should settle the cause. The conflict in meaning stands whatever they show.

## What goes back to each owner

These are proposals until each owner accepts them; no owners are named in your facts.

- **B's owner (main fix):**
  - Decide how to represent a double-award lesson. I recommend a separate Combined Science subject, because it preserves the course identity.
  - Make unmapped slugs visible as errors or alerts.
  - State which A revision the table supports, and recheck it when A changes.
- **A's owner:**
  - State what `combined-science` means and whether double-award lessons can ever appear under a single-science slug.
  - Say how slug additions and changes will be announced.
- **Whoever owns the pair:** add a joint test that sends every revision 5 slug through B and checks where the lesson lands. The expected result should come from the curriculum meaning, not from B's table.

Until this is fixed, **double-award teachers should be told that B may omit or misfile their lessons**. Single-science use is unconfirmed rather than shown to be broken.

Redo this analysis if either revision, the mapping table, B's subjects or the intended use changes. A corrected pair also needs its own readiness assessment.
