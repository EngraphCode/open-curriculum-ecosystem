# An existing test

## Does it describe, or only repeat?

| It describes                                                                        | It repeats                                               |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| It could have been written before the code                                          | It follows the code's own steps                          |
| It names a behaviour in the words of a user or a caller: "returns the active users" | It names methods, fields or branches: "calls fetchUsers" |
| It holds for any good way of writing the code                                       | It breaks under a refactor that keeps the behaviour      |
| It says what                                                                        | It says how                                              |

That a test still passes when a variable is renamed is a good sign, and no fault.

**Rewrite one that repeats.** Before you delete any test, name the test that still proves each behaviour which it covered, at the same level or a lower one. If there is none, rewrite it. Deleting is right where the behaviour itself is gone, where the test proved nothing, or where that other test exists. A deleted test can leave an export that nothing uses: take that out in the same change.

## It is flaky

Flaky means that the same code passes and fails. Never retry, skip or widen a limit.

1. **Measure first.** Read the machine's load and run what the test measures. A limit widened to quiet one failure hides the next.
2. **Can the product itself give both results,** as in a race? Then the test did its work. Mend the product, and keep the test.
3. **Is its intent good?** Then its assertion or its set-up depends on something around it: the clock, the order, the machine, colour support, shared state, or a wait that ends before its event. Pass that thing in, and assert the behaviour that can be seen.
4. **Does it prove nothing?** Then it goes, by the test above.
5. **Does it assert elapsed time?** Remove that assertion. Cost is measured by a script that runs on demand and blocks nothing: run the operation at two sizes and compare the ratio, about two for a doubling when it is linear. A fast machine hides growth in a single time.

## It fails after your change

Ask first whether the behaviour was meant to change. If so, the test should have changed first. If not, your code is wrong, and the test did its work.

## It breaks an invariant

- **The code can be reached only by a mocked module or a global.** Start a new cycle against a seam that does not exist yet, as the page `test-driven-development` says.
- **It uses IO.** Pass the outside in, or move the proof to a check against a running instance. Do not add a second violation beside the first: put the new logic into a pure function of its own.
- **It is conditional.** Look for the cause in the product code: several modes in one function, a setting found out at run time, a missing key, an unsteady upstream. Split it or pass it in, then write one plain test for each case.
- **It was copied from elsewhere.** It is reviewed like a new one.
