**Yes, revision 1 of `parentIndex(i)` is ready for the heap's sift-up implementation to rely on.** There are no conditions. Whoever owns the heap still has to accept it, and the spec doesn't name that person.

I judged this from the text you gave me. A search of the workspace found neither the function nor the test, so I haven't seen the code or run anything. The passing result for the sift-up tests is as you reported it. I had no part in writing the spec that I know of.

| What sift-up needs | What the spec and evidence give | Finding |
| --- | --- | --- |
| The correct parent for every non-root index | `floor((i-1)/2)` for `i >= 1`. This is the exact inverse of children at `2p+1` and `2p+2`. | Met |
| Evidence for that result | The property test covers every index from 1 to 20002, both left and right children. Its expected value is `p`, which comes from the heap layout and not from the function's own formula. | Sound |
| Clear behaviour at the root | `i = 0` is explicitly excluded, and the caller must avoid it. Sift-up checks `i > 0` before every call, so it meets that duty. | Met |
| Termination | For `i >= 1`, the result is always at least 0 and less than `i`, so repeated calls reach the root. | Follows from the formula |
| No side effects during the loop | The spec promises that the function is pure and doesn't allocate. | Stated, but not shown by the cited tests |

**Notes, none of which block this use:**
- **Larger indices:** above 20002, correctness rests on the simple formula, not on the test. For `i >= 1`, `i-1` can't underflow, and the calculation has no step that could overflow.
- **Purity and allocation:** a quick look at the function body would confirm both.
- **Property test result:** you say the sift-up tests pass, but only say what the property test checks. Confirm that it passes on the version you're accepting.

**Reassess if** the spec is revised, the heap layout changes (such as a root at 1 or more than two children per node), or a caller stops guarding against `i = 0`. A new caller needs its own check that it meets the `i >= 1` requirement.
