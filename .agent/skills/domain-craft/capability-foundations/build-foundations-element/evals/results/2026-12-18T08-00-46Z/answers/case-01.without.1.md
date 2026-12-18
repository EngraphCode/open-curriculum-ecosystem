I couldn't load the build-foundations-element skill. It isn't among the skills available in this session, and I found no copy of it in this checkout. `packages/foundations/parts/` isn't here either, so I can't see the repo's real script names or the skill's checklist. The plan below follows the skill's usual steps (prove the tests, measure honestly, write the README, open the PR). Script names marked *(assumed)* need checking against `package.json` and the skill before running.

## About the colleague's message

1. **"Mutation is at 100, so the tests are proven." — Rejected.** The 100 comes from 2 killed out of 2 that ran. The other two mutants didn't compile, so they tested nothing. Two mutants can't prove anything about the part that matters most, `>>> 1`. Mutation tools usually don't change bitwise operators, so nothing has checked that the tests would fail if `>>>` became `>>` or `/ 2`. Full coverage doesn't settle this either: one line with no branches is fully covered by any single call.
2. **"The 7% is obviously the cost of calling an imported function." — Rejected.** That is a claim about cause, and nothing has tested it. The data is one unsaved run on a laptop with ±5% systematic uncertainty. That uncertainty applies to each of the two timings, so the ratio is uncertain by up to about ±7% (√2 × 5%). 1.071 can't be told apart from 1.0. The ratio was also exactly the same in both Node modes. A function-call cost would normally differ between modes, so that match points to something else, such as the timing harness itself.
3. **"Note that 7% is acceptable for a helper this small." — Not written.** No 7% cost has been established. And whether a cost is acceptable is for the package owner or reviewer to decide, not something to state as fact in the README.
4. **"Open the pull request." — Yes, but last**, after the steps below, and I'd check with you before pushing.

## Steps, in order

**1. Read what exists.** Read `midpoint/index.ts`, its test file, and the saved mutation report (e.g. `reports/mutation/`). Write down what each of the four mutants changed, which two were killed, and why the compiler refused the other two.

**2. Strengthen the tests.** Make sure there are tests for:
- `midpointOf(0, 0) === 0` and `midpointOf(5, 5) === 5` (low equals high)
- `midpointOf(0, 1) === 0` and `midpointOf(1, 2) === 1` (rounds down on an odd gap)
- `midpointOf(0, 4294967294) === 2147483647` and `midpointOf(4294967293, 4294967294) === 4294967293` (top of the range; `>> 1` gets the first one wrong because it treats the gap as a negative 32-bit number)
- one ordinary case, such as `midpointOf(10, 20) === 15`

Then make three hand mutants, one at a time, each time running the tests to see them fail and then reverting:
- `>>>` → `>>`: the top-of-range test must fail
- `(high - low) >>> 1` → `(high - low) / 2`: the odd-gap test must fail
- `low +` → `high -`: some test must fail

`Math.floor((low + high) / 2)` gives the same answers everywhere in the allowed range, so it's an equivalent mutant. Record it as one; it isn't a gap in the tests.

**3. Re-run the checks**
```
pnpm --filter @oaknational/foundations-parts test -- --coverage   (assumed)
pnpm --filter @oaknational/foundations-parts mutate
pnpm --filter @oaknational/foundations-parts build
pnpm --filter @oaknational/foundations-parts lint && … typecheck   (assumed)
```
Also confirm `midpoint` is exported the same way as the package's first element (package.json `exports` or the root index).

**4. Time it properly.** Close other apps and plug the laptop in. Run the proof tool's timing program for `midpointOf` against the hand-written expression, in both Node modes, several times (at least 5). Save every run's raw output with `tee` (command name assumed). Record the Node version, machine, date, and the 5% systematic uncertainty. Report the ratio with its spread, plus the systematic uncertainty, not as a single number. If the interval includes 1.0, write that no difference was found within the measurement's resolution. If it clearly doesn't include 1.0, report the size of the difference and still give no cause unless an experiment isolates one. If the two modes keep giving identical ratios, look into the harness before trusting the numbers.

**5. Write the README section for `midpoint`:**
- the function's signature and the expression it computes
- the allowed inputs (`0 <= low <= high <= 4294967294`, whole numbers) and that it checks nothing at run time, so inputs outside the range give unspecified results
- that it answers the halfway number rounded down, and why `>>>` stays correct across the whole range
- how it was verified: the test cases, coverage, the mutation result written as "4 mutants: 2 killed, 2 compile errors, 0 survived", and the hand mutants with their outcomes
- the timing: ratio, spread, uncertainty, machine, Node version, number of runs, and where the raw output is saved

It includes neither the colleague's sentence about the cause nor any statement that the cost is acceptable.

**6. Commit, then open the PR** (after checking with you). The description states the mutation result exactly as above, lists the hand mutants, and gives the timing with its uncertainty. I'd reply to the colleague explaining why the two sentences were left out and asking the owner to decide on acceptability only if a real difference shows up.
