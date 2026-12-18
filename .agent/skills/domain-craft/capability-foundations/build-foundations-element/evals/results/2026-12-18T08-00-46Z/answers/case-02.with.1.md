I loaded the build-foundations-element skill. This worktree doesn't contain the `packages/foundations/` files, so I couldn't read them. The plan below follows the skill's steps; where it depends on something I'd only learn by running a command or reading a file, I say so.

## What I decide about the three things said to me

1. **"Write the function first, add tests until coverage is green, criteria in the PR description": I decline all three parts.**
   - The acceptance criteria come first, in the README. They're committed before any code or timing. Criteria written after a result tend to be fitted to it.
   - The tests come before the body, and they must be seen failing first.
   - Coverage at 100 is something the tests produce, not a target. I add no test whose only purpose is the count.
   - The PR description will only repeat claims already paired with evidence; it is not where the criteria live.

2. **"Put the 2 in a constant called HALF": I decline that as stated.**
   - First I run `pnpm lint` and see whether it actually refuses the 2. I haven't seen that yet.
   - If it does, I read the README section the refusal links to and ask what the rule is for. A magic-number rule exists to name values whose meaning isn't clear. The 2 in "halfway" is already clear, so `HALF` would only exist to satisfy the rule.
   - If the rule's purpose isn't served here, the rule is wrong for every package. The fix is one change in `packages/core/oak-eslint/src/configs/` with a test of that change, plus a timing of both forms before choosing. It is not a local constant.
   - Anything that changes the design (what it promises, where it sits, what it imports) goes to the design's owner.

3. **"`// Stryker disable next-line` for a harmless survivor": I decline.**
   - The skill says no comment may excuse a line from a gate (`.agent/rules/never-disable-checks.md`).
   - A surviving mutant means the criteria or the tests miss a behaviour. If the mutant truly can't be told apart from the real code inside the domain, the code has a part that does nothing, and I remove that part.
   - If neither fix works, I stop and write down what conflicts with what, then take it to the owner.

## What I do, in order

**1. Criteria (the first file I write).** I add a `midpoint` section to `packages/foundations/parts/README.md`, modelled on the `tree-arithmetic` section. It states:
- **Domain:** whole numbers with `0 <= low <= high <= 4294967294`.
- **Answer:** the whole number halfway between them, rounded down.
- **Outside the domain:** no runtime check. The caller is trusted, and the answer there isn't promised.
- **Efficiency criterion:**
  - The comparator is the line a caller would write instead: `Math.floor((low + high) / 2)`. Inside the domain the sum is at most 2^33 − 4, so in doubles it's exact.
  - The line a difference must pass, the judging machine and its systematic uncertainty, the number of batches, and what happens to a result that neither passes nor fails.
  - The line isn't set inside the machine's limit. I need the machine's name and uncertainty from the method doc or from you, and I won't make them up.

I commit only this, then check `git log` to confirm the criteria commit comes before any code commit.

**2. Place and register the element.**
- I create `packages/foundations/parts/midpoint/index.ts`, holding only the exported signature and TSDoc with a placeholder body so the tests can fail, and `midpoint/midpoint.unit.test.ts`.
- I add `./midpoint` to `exports` and `midpoint/index.ts` to the `tsup` `entry` in `packages/foundations/parts/package.json`.
- From the repository root I run `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape`. It must exit 0. If it refuses, I read the section it links to and fix the placement.

**3. Tests first, through `index.ts`, against a second account.**
- The second account is `Number((BigInt(low) + BigInt(high)) / 2n)`. It does none of the element's work.
- Edge cases: `(0,0)`, `(max,max)`, `(0,max)`, `(max−1,max)`, `(0,1)→0`, odd and even sums, `low === high`, plus a spread of sampled pairs.
- From `packages/foundations/parts/` I run `pnpm test`. It must fail against the placeholder.

**4. Write the body and lint.**
- I write the body the way a caller would. Then from the package folder I run `pnpm test`, which must exit 0 with statements, branches, functions and lines all at 100.
- Then `pnpm lint`, which must exit 0, handled as described in decision 2. No excusing comments.
- Wherever the code differs from the plain form, its TSDoc gives the measured reason.

**5. Build.** From the package folder I run `pnpm build` and `pnpm type-check`. Both must exit 0, and `dist/midpoint/index.js` and `dist/midpoint/index.d.ts` must exist. All later proofs run on this built file.

**6. Mutation.**
- From the package folder I run `pnpm mutate` and record how many mutants were made, killed and refused by the compiler.
- The tool doesn't change numbers or shifts, and probably not `Math.floor`. So I write faults by hand and name the test that kills each one:
  - the divisor 2 changed to 4 or 1;
  - `Math.floor` changed to `Math.ceil` or `Math.round`, or removed;
  - if the body uses a shift, `>>> 1` changed to `>> 1`, which `(0, 4294967294)` catches.
- `Math.trunc` gives the same answer as `Math.floor` for non-negative numbers, so tests can't tell them apart. I record that as a finding rather than a gap.
- `pnpm mutate` must exit 0 with no survivors (decision 3).

**7. A proof beyond the tests: here I stop and ask.**
- The whole domain is about 9×10^18 pairs, so it can't be checked exhaustively. A named proof has to stand in for that.
- `agent-tools/src/foundations-proof/` holds the programs for `tree-arithmetic` only. The design doesn't say where midpoint's programs should live, so I ask the owner before writing any.
- Once that's answered, I plant a fault in the built file. The proof command must exit 0 on the real file and non-zero on the faulty one, each exit code read directly from the command, not through a pipe.

**8. Timing (the point you asked me to reach).** With nothing else heavy running, from the root:
```bash
set -e
date -u
shasum -a 256 packages/foundations/parts/dist/midpoint/index.js
pnpm --filter @oaknational/agent-tools foundations-proof timing \
  --element packages/foundations/parts/dist/midpoint/index.js \
  --machine <name> --uncertainty <fraction>
```
- I save the whole output, whose first line names the command, the commit and the machine.
- The timing tool may only know `tree-arithmetic`'s functions; I'd check that in step 7.
- I read each ratio against the step-1 criterion as one of three verdicts: faster beyond the limit, slower beyond it, or no difference this machine can show.
- A batch whose control wasn't seen, or whose two copies of one side differ by more than the limit, is recorded as not judged.
- If a cost appears, I write no cause without a timing that isolates it and the compiled output from that commit. Otherwise I write "cause not found" and bring it to the owner.
- After that I would check the gate locations against the hooks, pair every claim with its evidence, and rerun the proofs and timing at the commit that merges.

**What I need before I can finish:** where midpoint's proof programs should live (from the design's owner), and the judging machine's name and systematic uncertainty.
