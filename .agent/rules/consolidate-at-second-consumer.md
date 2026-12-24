---
classification: core
description: Consolidate duplicated shapes when the second consumer appears.
---

# Consolidate at the Second Consumer

Operationalises the no-duplication principle in
[`principles.md`](../directives/principles.md),
[PDR-014 (Consolidation and Knowledge-Loop Discipline)](../practice-core/decision-records/PDR-014-consolidation-and-knowledge-flow-discipline.md),
and [PDR-045 (Workspace-First Investigation Discipline)](../practice-core/decision-records/PDR-045-workspace-first-investigation-discipline.md)
§Move 2.

Code may be factored out at any time, on its design merits. An extraction that
only passes calls through is inlined
([`principles.md` §Refactoring](../directives/principles.md#refactoring)). The
**second** consumer makes a refactor to one canonical owner due: two copies of a
shape that must evolve together is one too many.
For security-critical shapes (validators, auth, path/IO guards) the refactor
lands with the second consumer, never after it — divergence between copies is a
defect waiting to happen, and a required quality gate (e.g. duplication density)
will refuse it.

When adding a second consumer of a type, contract, parser, policy, rule,
or workflow shape:

1. Stop and identify the canonical owner.
2. Move the shared shape to that owner — extract a shared package or module — or
   route the work to a named consolidation lane before landing.
3. Do not add a second copy with a note to reconcile later.

The refactor is due when the next caller would make two places that must evolve
together.

**Test a one-consumer premise by search.** Before building a local shape on the
claim that nothing else needs it, search the estate for the shape. A bounded
check found an existing shell segmenter two directories away with four
consumers, so a lane's one-consumer premise was unsupported; moving the
segmenter to a shared home let one cure close a guard bypass (September 2026).
The search comes first for a mechanism the estate has had to get exactly right
before: a parser, a matcher, a validator, a process kill or sweep, a retry, a
lock. A five-line helper that killed a process group arrived faster than the
search did, in an estate whose own module already recorded the platform
behaviour the helper got wrong (2026-09-29).

**Reclassification is the event.** When the extraction moves code into a
library, the move itself changes the code's obligations independent of any
code change: byte-identical code acquires a library threat model (exported
params become untrusted input to CodeQL's library rules), a stricter lint
tier (e.g. no-ambient-process), and contract obligations to every caller
shape. Plan the cures for the reclassification when consolidating, not
just the move (worked instance 2026-08-09: the fidelity-review extraction
fired both classes on unchanged code).

The rule applies inside one diff. A change that cures the same thing in two
places writes the shared function once, not two copies.

## See Also

[PDR-058 §Surface 2 (design optionality)](../practice-core/decision-records/PDR-058-three-tier-optionality-decomposition.md)
governs *how open a shape is* (closed, to the known instances); this rule governs
*when a refactor is due* (at the second consumer). A shape is not carried as two
copies past its second consumer.
