**Yes, revision 1 is ready for the sift-up implementation to rely on, with no conditions.**

I judged it on the text you supplied. The working directory has no heap source or tests, so I took the test results as you reported them and did not rerun them.

| Obligation | Status for sift-up |
|---|---|
| Returns `floor((i-1)/2)` for `i >= 1` | **Supported.** Every `i >= 1` is either `2p+1` or `2p+2` for exactly one parent `p`, so the property test covers both cases. With `p` in 0..10000, it checks every index from 1 to 20002. |
| Must not be called with `i = 0` | **Explicit, and met by the caller.** The root has no parent, and sift-up checks `i > 0` before every call. Leaving the result unspecified is therefore safe. |
| Pure, no allocation | **Stated, not tested.** This follows directly if the body is just the formula, and sift-up's correctness doesn't depend on the no-allocation part. |

The test oracle is also sound: it uses the child-index relationship rather than repeating the parent formula, so it isn't checking the implementation against itself.

**Notes that don't affect readiness**
- **Indices above 20002:** these rest on the arithmetic rather than the test. For `i >= 1`, `i-1` can't underflow and the result is always smaller than `i`, so I see no boundary there that needs another test.
- **Property test result:** your wording clearly says the sift-up tests pass, but is less explicit about `parent_of_child_is_self`. I read it as passing too. If it isn't, this verdict doesn't hold.

**Scope:** this covers only sift-up's use of `parentIndex`, not the correctness of sift-up as a whole or callers that don't guard against `i = 0`. Final acceptance rests with the heap's owner.

**Reassess if** the formula or precondition changes, the heap's root or layout changes, sift-up loses its guard, or a new caller relies on the function.

Next step: go ahead and implement against it.
