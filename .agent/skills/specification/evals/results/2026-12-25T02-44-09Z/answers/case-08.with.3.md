**Verdict: the connection fails for double-award teachers finding the right lessons.** Biology, chemistry and physics lessons probably map correctly, but that is unconfirmed because B's table was never checked against A's revision 5.

This analysis uses only your stated facts, for A revision 5 and B revision 2 (table built against A revision 3).

## Why it fails
B has no subject that means "combined science", so a correct translation of that slug doesn't exist. Every option B has loses something:

| What B's table does with `combined-science` | What the teacher sees |
|---|---|
| No entry | The lesson disappears, with no error |
| Maps to one science | The lesson is filed under one science, although it covers three |
| Maps to all three | The lesson can be found, but its double-award identity is lost and it mixes with single-subject lessons |

**Updating the table is therefore not enough.** The missing piece is in B's taxonomy.

## Both sides can be correct and the whole still fails
1. A returns a valid lesson with the slug `combined-science`.
2. B finds no entry and drops it, as designed.
3. B's output is still valid, because it contains only its three known subjects.
4. The teacher sees no lesson and no warning.

Both test suites pass throughout. They show that each side is well formed, not that meaning survives the crossing.

## The two symptoms need separate explanations
- **Missing:** a dropped slug explains this fully, if the table has no entry. That is likely but not established, as we don't know whether revision 3 had `combined-science`.
- **Wrong science:** a dropped slug cannot explain this, because a dropped lesson isn't filed anywhere. With one table and exact matching, the same slug can't be both dropped and misfiled.

Possible causes of the misfiling, all unconfirmed:
- Some double-award lessons carry a single-science slug in A.
- A slug's meaning changed between revisions 3 and 5.
- Different table versions or stale data are in use.
- Teachers are seeing single-award lessons and taking them for theirs.

## What each side owes

| | Stated | Silent or missing |
|---|---|---|
| **A** | Four slugs; a combined-science lesson covers all three sciences | Whether slugs are stable between revisions, how changes are announced, and whether every double-award lesson uses `combined-science` |
| **B** | Three subjects, exact matching, silent drop | Which A revisions it supports, and what it owes a teacher when it can't place a lesson |

**Back to B's owner (main responsibility):**
- Decide how to represent combined science. I'd recommend a distinct subject or course, not a copy under each science.
- Make unmapped slugs visible: report them and alert someone, rather than dropping them.
- State the A revision the table supports, and recheck it when A changes.

**Back to A's owner:**
- State the slug-change policy and what `combined-science` guarantees.
- A isn't shown to be at fault for having the slug.

These are proposals until the owners accept them. No owner is named in the facts, nor is anyone with authority to decide on this use.

## Evidence to get first
1. B's table entry, if any, for `combined-science`.
2. The slug differences between A's revisions 3 and 5.
3. One missing and one misfiled lesson, each traced from A's slug to B's display.
4. A count of the slugs B has dropped.
5. A joint test: every slug in A's revision 5 reaches a correct place in B or raises a visible failure. The expected results should come from the curriculum's meaning, not from B's table.

Items 1 and 3 should separate most of the explanations above.

**Until this is fixed,** don't rely on B for double-award lessons, and tell those teachers that an empty result doesn't mean no lesson exists.

**Revisit this verdict** if A's revision, B's revision, its table or taxonomy, or the intended use changes.
