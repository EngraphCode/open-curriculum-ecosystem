**Yes, revision 1 is ready for the heap's sift-up to rely on.** I have no conditions. I judged it from the text you gave me and haven't seen the code or run the tests.

**What sift-up needs, and whether it is met**

| Need | Finding |
| --- | --- |
| The correct parent for every non-root index | Met. `floor((i-1)/2)` is the inverse of the child formulas `2p+1` and `2p+2` with the root at 0. |
| Evidence that the implementation does this | Met. For p in 0..10000, the two child formulas hit every i from 1 to 20002 exactly once, with no gaps. The expected value is `p` itself, not something copied from the code. |
| Safe behaviour at the root | Met. The spec makes i = 0 the caller's responsibility, and sift-up is reported to check `i > 0` before every call. |
| Progress and termination | Met. For i >= 1 the result is always at least 0 and less than i, so sift-up moves towards the root and stops there. |
| No side effects | Stated in the spec, but neither cited test is said to check it directly. A quick look at the function body would settle it. |

**Notes (none block this use)**
- Indices above 20002 rest on the formula, not on a test. That's reasonable here, because `i-1` can't underflow for i >= 1 and the result only gets smaller.
- Leaving i = 0 unspecified is a sound choice, but the result there can vary by language: `(0-1)/2` gives 0 with truncating division, -1 with floor division, and a huge number with unsigned integers. Any new caller needs its own `i > 0` check.

**Acceptance:** you haven't named who owns the heap. That person, or whoever approves changes to it, makes the final decision to rely on this.

**What would reopen this:** a new revision of the spec or implementation, a different root index or heap arity, sift-up losing its `i > 0` check, or a new caller.
