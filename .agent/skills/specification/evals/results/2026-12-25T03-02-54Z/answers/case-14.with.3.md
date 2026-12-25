**Ready**, for sift-up to rely on `parentIndex(i)`, revision 1. I found no conditions to attach.

I judged the text you gave me. The working directory has no code, so I haven't seen the implementation or run the tests, and I'm taking your word that they pass.

| Sift-up needs | Finding |
| --- | --- |
| The correct parent for every non-root index | **Met.** Every i ≥ 1 is either 2p+1 or 2p+2 for exactly one p, and the formula gives p in both cases. |
| Evidence that the code does this | **Met.** The property test covers every index from 1 to 20,002. Its expected value comes from the child layout, not from the formula, so it is a real check. |
| Progress towards the root | **Met.** For i ≥ 1, the result is at least 0 and less than i, so repeated calls reach 0. |
| Safe handling of the root | **Met.** The spec clearly forbids i = 0, and sift-up checks `i > 0` before every call. Leaving that result unspecified is fine for this use. |
| No side effects or allocation | **Stated, but not covered by the cited tests.** It is plausible for one line of arithmetic, and a quick look at the code would confirm it. Sift-up's correctness doesn't depend on the allocation claim. |

**Note, not a condition:** the tests stop at index 20,002. The formula holds beyond that, and `i-1` can't underflow when i ≥ 1. Only an unusual implementation, such as one that narrows the integer type, would behave differently at larger sizes.

**Acceptance:** the heap's owner or maintainer makes the final decision to rely on this. You haven't named that person.

**Reassess if:**
- the spec or implementation is revised
- the heap layout changes, such as a root at 1 or more than two children per node
- a new caller doesn't check `i > 0`, since this verdict covers only sift-up
