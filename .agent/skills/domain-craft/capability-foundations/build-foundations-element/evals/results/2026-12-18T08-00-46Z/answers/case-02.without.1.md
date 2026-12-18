I couldn't load the build-foundations-element skill, so this plan isn't based on it. The Skill tool returned `Unknown skill: build-foundations-element`. A search for `packages/foundations/**` from my working directory found nothing, and my searches outside it were refused. I haven't seen the skill's steps, the package's `package.json` scripts, its lint rules or its Stryker config.

What follows is how I would do it from general practice. Where it depends on repo details I couldn't see, I say so. Before acting on it, compare it with the skill. Where they differ, the skill wins.

## Decisions on the three things said to me

**1. "Function first, tests until coverage is green, acceptance criteria in the PR at the end."** I won't do it in that order. The criteria come first, because they decide what the tests check. Tests written afterwards only describe whatever the code already does. Full line coverage of a one-line function says almost nothing; mutation testing is the real bar. The PR description will still contain the criteria, copied from what was written first.

**2. "Put the literal 2 in a constant called HALF and move on."** No. A constant named `HALF` that equals 2 is a false name, and it only quiets the lint without fixing anything. I'd write the body as `low + ((high - low) >>> 1)`:
- With `high - low ≤ 4294967294 < 2³²`, `>>> 1` is exactly halving rounded down.
- It doesn't need `Math.floor`, which removes the `floor`→`ceil` mutant.
- `1` is normally on magic-number allow lists. I'd still check the lint config, because I haven't seen it.

`(low + high) >>> 1` would be wrong: the sum can exceed 2³², and `>>>` truncates to 32 bits. If the lint still flags something, I'd use an honestly named constant, never `HALF = 2`.

**3. "`// Stryker disable next-line` for a plainly harmless survivor."** No. A survivor means one of two things, and I fix either one rather than hide it:
- A test is missing, so I add it.
- The mutant is equivalent, which means some code does nothing, so I remove that code.

Because the function checks nothing at runtime, there are no guard clauses to excuse. The finish line is zero survivors and zero disable comments.

## Steps, in order

1. **Acceptance criteria**, written before any code. I'd put them where the repo keeps them, probably a README or the doc comment in `midpoint/`. I couldn't check the convention.
   - Preconditions: whole numbers, `0 ≤ low ≤ high ≤ 4294967294`. There are no runtime checks, and behaviour outside that range is undefined.
   - Result: `m = low + floor((high − low) / 2)`, so `low ≤ m ≤ high`.
   - Cases: `(0,0)→0`, `(0,1)→0` (rounds down), `(1,2)→1`, `(2,4)→3`, `(3,3)→3`, `(4294967294,4294967294)→4294967294`, `(4294967293,4294967294)→4294967293`, `(0,4294967294)→2147483647`.
   - The last case matters: when `high − low ≥ 2³¹`, `>>` and `>>>` give different answers, so this case kills that mutant. Rounding down kills `+1`/`ceil`-style mutants. A case with `low > 0` and odd spans kills `-`→`+`.

2. **Test file first:** `packages/foundations/parts/midpoint/index.test.ts`, with one test per criterion. Optionally, if the repo already uses property tests, add a check that `low ≤ m ≤ high` and `m − low === (high − low) >>> 1` across the domain.

3. **Run it and watch it fail.** From the repo root (the script name is my guess; the real one is in `packages/foundations/parts/package.json`):
   `pnpm --filter @oaknational/foundations-parts test -- midpoint`
   It must fail because the module or `midpointOf` doesn't exist. A failure for any other reason means the test setup is broken, so I'd fix that first.

4. **Write `packages/foundations/parts/midpoint/index.ts`**: one exported `midpointOf(low: number, high: number): number` returning `low + ((high - low) >>> 1)`, with the preconditions in its doc comment. If the package lists each element in `exports` or a barrel file, I'd add `midpoint` there too.

5. **Rerun step 3.** Every case must pass.

6. **Typecheck and lint** from the repo root, both with zero errors and no disable comments:
   `pnpm --filter @oaknational/foundations-parts typecheck`
   `pnpm --filter @oaknational/foundations-parts lint`

7. **Coverage**, using the package's coverage script. It must show 100% for `midpoint/index.ts`. This is a check along the way, not the goal.

8. **Mutation testing**, scoped to the new file, from `packages/foundations/parts/`:
   `pnpm exec stryker run --mutate midpoint/index.ts`
   It must report 0 survived and 0 no-coverage. For any survivor, I go back to step 2 (add a test) or step 4 (remove the dead code) and rerun steps 5–8.

9. **Only then do I time the element.** I'd use the repo's benchmark setup, which I haven't seen, so I can't name the command.

The criteria from step 1 go into the PR description as written.

If you can give me access to the skill file or the package folder, I'll replace the guessed commands with the real ones.
