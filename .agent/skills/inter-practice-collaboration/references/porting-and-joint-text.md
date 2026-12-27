# Inter Practice Collaboration: porting and joint text, six lessons

Part of [the `inter-practice-collaboration` skill](../SKILL-CANONICAL.md). Read this before cutting a port from a donor estate, before amending a peer's joint text, before opening or merging a pull request for text that more than one estate carries, and when a Core record needs a cure in every estate that carries it.

**Porting**

- **Cut a port from a diff of normalised files** (the package scope renamed, host anchors set
  aside), never from the donor estate's raw patch: a lenient `patch` run can reverse a hunk that
  the target already holds.
- **Rewrite estate-local self-references,** with the source attributed so it stays checkable.

**Joint text**

- **Before amending a peer's joint text, open your own estate's home for the same concept.** From
  memory you can tighten a sentence until it says the opposite of what your own page says (seen
  once).
- **Where both copies are open at once, hold each door until both copies' review legs have
  settled.** A review of either copy is a review of the shared bytes, so a copy merged early may
  have to be re-taken when the other one's findings arrive (seen once).
- **Where one seat's single slot makes the copies sequential, plan the first copy's follow-up
  before the twin opens.** The review of the second copy is a second reading of the first copy's
  bytes.
- **A Core record cured in every estate that carries it stays one blob.** One estate drafts the
  cure on a draft pull request and offers named blob hashes, each other one lands those bytes or
  refuses a named sentence, and the drafting estate merges after those receipts. This rests on
  three cures; a Core record found as two blobs after a cure conveyed this way would show the
  convention failing.
