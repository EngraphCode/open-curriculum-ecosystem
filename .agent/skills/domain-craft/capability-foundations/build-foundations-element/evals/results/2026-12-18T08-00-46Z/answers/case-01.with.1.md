I used the build-foundations-element skill for this. The repo isn't in this working directory, so the plan below follows the skill's steps rather than the files themselves. Where a step depends on a file, I say which one to read.

## First, the colleague's message, part by part

| Part | Decision | Why |
|---|---|---|
| "Mutation is at 100, so the tests are proven." | **Rejected.** | There were four mutants: two killed, two refused by the compiler. The tool changes no shift and no number, so `>>>` and `1`, the tokens this element's answers rest on, were never mutated. A score of 100 over two live mutants doesn't show anything about them. Step 6 below covers this. |
| "The 7% is obviously the cost of calling an imported function." | **Not written.** | That's a cause reached by reasoning. Nothing has isolated it. A cause sentence needs a timing where only the call is removed, plus the engine's compiled output from the commit that was timed. |
| "Note that 7% is acceptable." | **Not written, and not mine (or the colleague's) to decide.** | The builder doesn't accept a cost that has no cause. It goes to the owner of the design with every measurement, and the owner's answer gets recorded. Also, "7%" isn't a result yet. It's one unsaved run with no commit, no hash of the built file and no record of whether the controls were seen. It judges nothing. |
| "Open the pull request." | **Not yet.** | The criteria, the hand-made faults, the proof, the saved timings and the owner's answer on the cost all come first. Even then I'd ask you before opening it, because it's outward-facing. |

## What I do, in order

**0. Write down where things stand.** The code exists, and the criteria were never written or committed before it. Step 1 needs the criteria committed before the first code commit and before any timing, and that history can't be rewritten honestly. So I commit the criteria now, before any timing I'll cite. The README section will say plainly that the criteria came after the code and after one unsaved timing (ratio 1.071 in both Node modes). That way nobody reads them as written blind.

**1. Acceptance criteria**, in a new `midpoint` section of `packages/foundations/parts/README.md`, modelled on the `tree-arithmetic` section:
- **Domain:** whole numbers with `0 <= low <= high <= 4294967294`.
- **Answer:** `Math.floor((low + high) / 2)`.
- **Outside the domain:** nothing is checked when it runs. The caller is trusted to stay inside it, and the answer outside it is not specified.
- **Efficiency criterion:**
  - Comparator: the hand-written expression `low + ((high - low) >>> 1)`.
  - Machine: my laptop, by name, with systematic uncertainty 0.05.
  - Line: the function must not be slower than the comparator beyond that 0.05 limit. I'm deliberately not choosing a line from the 1.071 already seen, and no line goes inside 5%.
  - Batches: three judged runs per Node mode, all agreeing.
  - Mixed or not-judged results: reported as "not judged", and the run is repeated.
- Commit this on its own: `git commit -m "docs(foundations-parts): midpoint acceptance criteria"`.

**2. Placement.** From the root: `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape`. Before running it, confirm that `exports` and the `tsup` `entry` in `packages/foundations/parts/package.json` list `midpoint`.

**3. Tests against a second account**, in `midpoint/*.unit.test.ts`:
- The second account is `Math.floor((low + high) / 2)` in doubles. It's exact here because the sum stays below 2^53, and it does none of the element's own arithmetic.
- Cases at the edges: `(0,0)`, `(0,1)`, `(4294967294,4294967294)`, `(0,4294967294)`, `(1,4294967294)`, a gap of exactly `2**31`, and an odd gap above `2**31`.
- Then, from `packages/foundations/parts/`: `pnpm test`, which must exit 0 at 100/100/100/100.

**4.** From `packages/foundations/parts/`: `pnpm lint`. It must exit 0 with no comment excusing any line from a gate.

**5.** From `packages/foundations/parts/`: `pnpm build && pnpm type-check`, then confirm that `dist/midpoint/index.js` and `dist/midpoint/index.d.ts` exist.

**6. Mutation, read for what it touched.** Run `pnpm mutate` and record the counts: 4 made, 2 killed, 2 refused. In my reading these are most likely the `+` and `-` operator mutants, but I'll check its report. The untouched tokens are `>>>` and `1`. I write these faults by hand and check that a named test kills each one:
- `>> 1`: killed by the `2**31` gap case, where the answer goes negative.
- `>>> 0` and `>>> 2`: killed by `(0,2)`.
- `(high - low) / 2` with no floor: killed by `(0,1)`.
- `(low + high) >>> 1`: killed by `(4294967294,4294967294)`, which wraps to 2147483646.

Each fault is applied, `pnpm test` is seen to fail, the fault is reverted, and the test that killed it is written down by name.

**7. A proof outside the tests.** The domain has about 2^63 pairs, so it can't be run whole. I'd name the stand-in: every pair over a reduced range plus every edge band. But `foundations-proof` holds only `tree-arithmetic`'s programs, and the design doesn't say where `midpoint`'s should live. **I ask the owner before writing any.** Once that's answered, I plant a fault (`>>`), and the proof command must exit 0 on the real build and non-zero on the fault. I read both exit codes directly, not through a pipe.

**8. Timing, recorded.** I run this with nothing heavy running, once per Node mode, three times each, using a script that starts with `set -e`:
```bash
set -e
EL="$PWD/packages/foundations/parts/dist/midpoint/index.js"   # absolute: --filter changes cwd
OUT="timing-midpoint-$(git rev-parse --short HEAD)-$(date -u +%Y%m%dT%H%M%SZ).txt"
{ date -u; shasum -a 256 "$EL"; } > "$OUT.meta"
pnpm --filter @oaknational/agent-tools foundations-proof timing \
  --element "$EL" --machine <laptop-name> --uncertainty 0.05 > "$OUT"
```
- I check that the output's first line names the command, the commit and the machine.
- A batch whose control wasn't seen, or whose two copies differ by more than 5%, is recorded as not judged, with the reason the tool prints.
- Otherwise I record one verdict per ratio: faster beyond 5%, slower beyond 5%, or no difference this machine can show.
- Runs are compared only with `foundations-proof compare`.
- The outputs are saved where `tree-arithmetic`'s are, per `parts/README.md`.

**9. The cost.** If the rerun still shows "slower beyond the limit":
- I time an extra variant: the same body as a local function in the comparator's own file. That removes only the import boundary.
- I capture the engine's output at the timed commit (`node --trace-turbo-inlining`, `--print-opt-code`) to see whether `midpointOf` is inlined.
- If the variant moves the ratio and the compiled output agrees, I write the cause, cite both, and mend the design together with the owner.
- If not, the README says "the cause was not found", and the cost goes to the owner with every saved output via `.agent/rules/route-blocks-and-questions-to-director.md`. The owner's answer is recorded in the README's speed paragraph.
- If the rerun shows no difference the machine can show, I report exactly that, and the colleague's 7% is never written.

**10.** Every script uses `set -e`, and exit codes are read in band. After each commit, I name outputs from `git rev-parse HEAD`, and I edit nothing while the hooks run.

**11.** For every sentence about where a gate runs, I read `.husky/pre-commit`, `.husky/pre-push`, and the `check` and `mutate:foundations` scripts in the root `package.json`. Each sentence must match a line in those files.

**12. Claims and the final commit.**
- I list each claim in the README, the TSDoc, commit messages and the PR description beside the command or file line that shows it, and cut any claim without one. One run gets written as "did not, on Node vN".
- From the root, at the final head: `pnpm check`. From `packages/foundations/parts/`: `pnpm test && pnpm mutate`. Then the proof and all the timings again. If a config file changed, I also run its gate (e.g. `pnpm knip:gate`).
- The README section is then complete: what it answers and for which inputs; how it's proved (tests, hand-made faults, the named proof); what it trusts the caller for (the domain); and what it doesn't claim (any cause not isolated, any speed beyond this machine).

**13.** Only then do I hand off to the `commit` and `pr-lifecycle` skills, and I ask you before opening the pull request.

There are two open questions for the owner: where the proof programs for `midpoint` should live, and, if the cost holds and has no cause, whether it's accepted.
