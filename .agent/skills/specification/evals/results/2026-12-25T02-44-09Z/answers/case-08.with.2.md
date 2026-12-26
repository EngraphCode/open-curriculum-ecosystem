**Verdict: the connection fails for "teachers find the right lessons" where the lessons are double-award.** For biology, chemistry and physics it can't be confirmed, because the mapping has never been checked against the version of A now in use. The main fault is that B has nowhere to put a combined-science lesson, so updating the mapping table alone won't fix it.

This covers A at revision 5 and B at revision 2, with the table built against A's revision 3.

## What each side guarantees and assumes

| Point | A provides | B assumes or does | Result |
|---|---|---|---|
| Subjects | Four slugs, including combined-science | Three subjects | **Fails:** four into three doesn't fit |
| Meaning | A combined-science lesson covers all three sciences for one course | Every lesson belongs to Biology, Chemistry or Physics | **Fails:** B can't express "all three" or "double award" |
| Version | Revision 5 | Table built against revision 3 | **Unchecked:** changes between revisions 3 and 5 are unknown |
| Unknown slugs | No stated promise about slug changes or notice | Drops them silently | **Fails:** lessons disappear and nobody is told |

## How both sides can pass and teachers still lose lessons

1. A returns a valid combined-science lesson, as its schema promises.
2. B looks up the slug and handles it exactly as designed:
   - **No entry:** the lesson is dropped, so it is **missing**.
   - **Entry pointing to one science:** the lesson is filed there, so it is **under the wrong science**.
3. B's output is still valid, because it contains only permitted subjects.

Each side's tests check only its own schema and behaviour. Neither tests whether a lesson keeps its meaning, or arrives at all, after crossing from A to B.

## What the reports do and don't show

- **Missing lessons** fit the silent drop, if combined-science has no entry.
- **Misfiled lessons** can't come from that drop, because a dropped lesson isn't filed anywhere.
- **One fixed table entry wouldn't normally cause both symptoms.** Possible explanations are different table versions in use, older records left in B, some double-award lessons carrying a single-science slug in A, or teachers describing the same gap differently.

The structural failure is established by the facts given, but the exact cause of each report is not.

## Would changing the table fix it?

- **Map to one science:** no. Lessons reappear but are misfiled.
- **Copy into all three:** only partly. Lessons can be found, but the double-award identity is lost and they may appear as duplicates or as single-science lessons.
- **Give B a way to represent combined science:** this can work, either as a fourth subject or as a separate course label alongside multiple sciences. **I'd recommend this route**, with the choice left to B's owner.

## What goes back to each owner

No owners are named, so these are proposed duties that nobody has yet accepted.

**B's owner (main responsibility):**
- Represent double-award lessons without losing their course or their three-science coverage.
- Rebuild and check the mapping against A's revision 5.
- Make unmapped slugs visible: report them and count them, never drop them silently.
- State which A revisions B supports.

**A's owner:**
- State the meaning of combined-science as part of the contract, if it isn't already.
- Say how slug additions or changes are versioned and announced.

A doesn't need to remove or split combined-science to suit B.

## Evidence still needed

1. The table's actual entry for combined-science, if any, and the version deployed.
2. The slug changes between A's revisions 3 and 5.
3. A few reported lessons traced from A's slug to where they appear in B, including at least one missing and one misfiled.
4. After a fix, a joint test that every lesson from A is either correctly findable in B or visibly reported as unmapped.
5. A check that double-award teachers can actually find their lessons.

**Until this is fixed,** B shouldn't be relied on for double-award lessons, and those teachers should be told that its results may be incomplete or misfiled. Revisit this verdict if A, B or the mapping table changes. A repaired version needs its own assessment.
