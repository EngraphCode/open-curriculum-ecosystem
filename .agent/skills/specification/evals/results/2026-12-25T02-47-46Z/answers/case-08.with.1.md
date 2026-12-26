**Verdict: the connection fails for the intended reliance.** Both endpoints can be valid and passing their own tests, yet B has no correct place to put a combined-science lesson. Adding a row to the mapping table won't fix that, and neither will rebuilding the table against revision 5.

## Where it breaks

| | A supplies (rev 5) | B assumes (rev 2) | Result |
|---|---|---|---|
| **Vocabulary** | Four slugs | Every slug has an entry in a table built against rev 3 | Not guaranteed |
| **Meaning** | `combined-science` covers all three sciences for a particular course | Each slug corresponds to one of three single sciences | **False** |
| **Failure** | Valid lessons, whatever B can map | Unmapped slugs can be dropped silently | Loss is invisible to teachers and operators |
| **Version** | Rev 5 | Rev 3 | Compatibility never established |

The other three slugs have natural counterparts in B, but their entries and meanings still need checking against rev 5.

The second row is the root problem. `combined-science` identifies a course as well as its content, while B's taxonomy has only single sciences. The version gap and silent drop make this harder to detect, but they are not the root cause.

## What the symptoms suggest

- **No table entry:** the lessons are dropped. This explains "missing", but not "wrong science".
- **An entry pointing to one science, such as Biology:** the lessons are filed there. This could explain **both** reports, because a teacher looking under Chemistry or Physics would call the same lesson missing.
- **Another cause:** examples are mixed deployments, stale data, or lessons A tagged with a single-science slug.

The facts don't say which applies. Check the deployed table's `combined-science` entry first, then trace one missing and one misfiled lesson from A to B.

## Candidate fixes tested

| Change | Outcome |
|---|---|
| Map to one science | Fails: hides two-thirds of the subject scope and loses the course |
| Copy into all three sciences | Fails as a complete fix: lessons are findable, but the course is lost, duplicates appear, and separate-science teachers see double-award lessons unlabelled |
| Report unmapped slugs | Necessary, but only makes the loss visible |
| **Represent Combined Science in B** | Can work, if the mapping and tests are updated too |

## What the connection must guarantee

- **Preservation:** each lesson keeps its identity, its science coverage and its double-award course.
- **Permitted loss:** none that affects whether teachers can find or correctly identify a lesson.
- **Rejection:** an unknown slug raises a visible error and is held for recovery, never silently dropped or guessed.
- **Versioning:** the mapping names the A revision it was checked against, and is rechecked when A's slugs or their meanings, or B's taxonomy, change.

## Obligations to return

**B's owner (main repair)**
1. Add Combined Science as a distinct destination. If teachers also need to browse by individual science, model course and science as separate attributes.
2. Rebuild and version the mapping against rev 5.
3. Replace the silent drop with a visible failure.
4. After the repair, reprocess affected lessons and correct existing misfilings.

**A's owner**
1. State explicitly that `combined-science` denotes a multi-science course.
2. Publish slug additions and changes of meaning as changes consumers must act on.
3. Say whether individual lessons carry reliable per-science tags. B needs these for browsing by science, and shouldn't infer them from the slug.

## Evidence still needed

- The deployed mapping table and a rev 3 to rev 5 slug comparison, to establish the cause and whether `combined-science` was new.
- An end-to-end test using real rev 5 data: every lesson is accounted for, and combined-science lessons keep their course and coverage.
- A negative test showing that an unknown slug is reported.
- A check that double-award teachers can find the right lessons in B.

The existing schema validation and tests can't fill these gaps: they show each side is correct locally, not that meaning survives between them.

**Until this is repaired,** teachers shouldn't rely on B for double-award lessons. Tell them about the gap and give them a direct route to A's combined-science lessons if one exists.
