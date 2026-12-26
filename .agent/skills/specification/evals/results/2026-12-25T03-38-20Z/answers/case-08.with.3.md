**The connection fails for this use.** Teachers on the double-award course can't rely on A (revision 5) through B (revision 2) to find their lessons. B has no subject that means "combined science", so no mapping to a single B subject is correct. Adding or correcting a row in the table won't fix that.

## What each side owes

| | Stated | Silent |
|---|---|---|
| **A, rev 5** | Returns lessons keyed by four slugs. A `combined-science` lesson covers all three sciences for double-award pupils. | Whether slugs or their meanings are stable across revisions, how changes are announced, and whether a lesson says which sciences it covers |
| **B, rev 2** | Has three subjects, maps by exact match on a table built against A rev 3, and silently drops slugs with no entry. | Whether it supports rev 5 or double-award at all, and what the table says for `combined-science` |

B's table assumes that rev 3's slugs still hold, and that every A subject fits one of B's three. The first is unsupported for rev 5, and the second is false.

## A case where both sides keep their promises

A returns a valid `combined-science` lesson, and B processes it as designed:

- **No table entry:** B drops the lesson and tells nobody. It is missing everywhere.
- **Entry pointing to one science, say Biology:** the lesson is filed as Biology. It is misfiled there, and absent from Chemistry and Physics.
- **Copied to all three, if B allowed it:** the lesson can be found, but appears to be single-subject content. The double-award meaning is lost.

Both test suites can still pass, because neither is said to test the pair. The cost is real: teachers may miss lessons or use ones meant for a different course, and the silent drop hides the cause.

## What the reports tell us

- **A missing entry can't explain everything.** It accounts for missing lessons, but a dropped lesson can't also be filed under the wrong science.
- **One wrong entry could explain both reports.** Teachers would see the lesson under one science and find it missing from the others. This is a hypothesis.
- **Other causes remain possible:** different table versions in use, old stored data, or double-award lessons that A keys under a single-science slug.

The biology, chemistry and physics slugs may well map correctly, but that is also unchecked against rev 5.

## Missing evidence

1. B's live table entry for `combined-science`, if any. **Check this first**, as it separates the main explanations.
2. A few reported lessons traced from A's slug to where B shows them.
3. What changed in A between revisions 3 and 5, including whether `combined-science` was added or changed meaning.
4. A count of lessons received, shown and dropped by B, by slug.
5. A test of the pair using A rev 5's real slugs.

## What goes back to each owner

No owners are named in the facts, so these are proposals until someone accepts them.

**B's owner (most of the repair)**
- Represent combined science as its own course or subject, or explicitly declare double-award unsupported and tell teachers so.
- Never drop an unknown slug silently: report it, and make the gap visible.
- State which A revision the table supports, and recheck it when A changes.

**A's owner**
- State the slug list and each slug's meaning as a versioned guarantee, and announce changes to either.
- State whether a combined lesson identifies the sciences it covers. B needs this if it is to show those lessons under each science too.

**Whoever is responsible for the teacher-facing service**
- Decide whether double-award must be supported.
- Until it is fixed, warn those teachers that B's results are incomplete and may be misfiled.

Reopen this finding if A's revision, B's revision, the mapping table or the intended use changes. A repaired version needs its own assessment before teachers rely on it.
