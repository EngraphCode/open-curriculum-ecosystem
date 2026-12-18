---
name: oak-build-foundations-element
description: "Build one element of the Capability Foundations in packages/foundations and prove it whole: criteria, tests, every gate, a named proof, a timing. Use when adding or changing an element there. Not for deciding what it promises (specification)."
---

<!-- Generated from `.agent/skills/domain-craft/capability-foundations/build-foundations-element/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Build Foundations Element

## Applicability

- **Use when**: adding an element (a folder with one `index.ts`) to a package under `packages/foundations/`, or changing one. `tree-arithmetic`, in `packages/foundations/parts/`, is the worked instance.
- **Not for**: deciding what an element promises (`specification`); code in any other tier, where a mutation score is evidence and no gate; the commit and the pull request (`commit`, `pr-lifecycle`); a gate's refusal read on its own (`gates`).
- **Right looks like**: criteria committed before the code; every gate passed by mending the element; every proof and timing tied to a commit and a built file; a cost reported as measured, its cause shown or called unknown; each sentence the element says of itself paired with what shows it.
- **Wrong looks like**: code bent to pass a rule nobody questioned; a mutation score read without knowing what was mutated; a cause written from reasoning; a proof run once, before the code changed; an unexplained cost accepted by the builder; "cannot" written where "did not, once" was seen.

## Goal

One element, merged, that the next element can rest on without proving it again: its stated domain and answers tested through its interface, every gate green, what mutation misses held by a named proof, its speed measured and reported by the machine's own limit, and every claim about it true at the commit that merges.

## Before You Start

- `docs/architecture/foundations/building-an-element.md`: the method these steps apply. It says what is proved of every element and by what, how criteria are written, the method for a cost, what each refusal means, and what finished means. Open the section a step sends you to; the steps below stand without it.
- `packages/foundations/README.md`: every rule of the tier and how each refusal is mended. A gate's message links to its section. Read the section when a gate refuses; do not learn the rules from this skill.
- `packages/foundations/parts/README.md` and the `tree-arithmetic/` folder beside it: what a finished element and its README section look like.
- The element's design: its layer, its stated domain, what it answers. Where there is none, or it leaves a question open, stop: that work is not this skill's.

## Workflow

1. **Write the element's acceptance criteria before any code.**
   - Do: in the element's section of its package's README, state for each name it offers the domain, the answer, and what happens outside the domain. State the efficiency criterion: the comparator (for a one-line part, the expression a caller would write in its place), the line a difference must pass, the machine that judges it with that machine's systematic uncertainty, how many batches decide it, and what is done with a result that neither passes nor fails. Set no line inside the limit of the machine that judges it.
   - Done: `git log` shows the criteria committed before the first commit of the element's code and before the commit any timing names.
   - Why: a criterion written after a result is fitted to it.
2. **Place the element and register it.**
   - Do: put it in the layer its contract gives ("The layers and their packages" in the foundations' README). Make its folder with `index.ts` and one test file. Add its entry to `exports` and to the `tsup` block's `entry` in the package's `package.json`.
   - Done: from the repository's root, `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape` exits 0. A refusal names its rule and links to the section that mends it.
   - Why: the validator holds the layers, the folder limits and the ways into a package; an element in the wrong place is refused here, before it is built on.
3. **Write the tests first, through `index.ts`, against a second account.**
   - Do: test each promise of the criteria at the edges of its domain. Compare the element with an account of the same thing that does none of the element's own work, as `tree-walk.unit.test.ts` names each place by its turns from the root.
   - Done: from the package's folder, `pnpm test` fails before the element exists and exits 0 after, with statements, branches, functions and lines at 100.
   - Why: a test that restates the implementation proves only that the code equals itself.
4. **Write the element as a caller would; when a rule refuses that form, question the rule before the code.**
   - Do: run `pnpm lint` from the package's folder and read the section the refusal names. Ask what the rule is for here. Where its purpose is served, mend the code. Where it is not, the rule is wrong for every package: change it once, in the shared configuration under `packages/core/oak-eslint/src/configs/`, with a test of the change, and time both forms of the code before choosing between them. A mend that changes what the element promises, where it sits or what it imports is a change of design: bring it to the owner of the design, and do not decide it alone.
   - Done: `pnpm lint` exits 0; no comment excuses a line from a gate; each place where the code differs from the plain form has its measured reason in its TSDoc.
   - Why: a rule obeyed without its purpose shapes the code for the rule.
5. **Build it.**
   - Do: run `pnpm build` and `pnpm type-check` from the package's folder.
   - Done: both exit 0, and `dist/<element>/index.js` and `index.d.ts` exist. The proofs below run on the built file, since that is what a caller gets.
6. **List what the mutation tool changes before reading its score.**
   - Do: run `pnpm mutate`. Count the mutants made, killed and refused by the compiler. Name each kind of token the element's answers rest on that the tool does not change; it changes no shift and no number. For each, write a faulty version by hand and a test that tells it from the real one.
   - Done: `pnpm mutate` exits 0 with no survivor, and each hand-made fault is seen killed by a named test.
   - Why: a score of 100 over a few mutants says nothing of the tokens no mutant touched.
7. **Give the element a proof no test task can hold, and prove the proof.**
   - Do: where the domain can be run whole, check every input against a right answer reached by another route; otherwise name the proof that stands in its place. `agent-tools/src/foundations-proof/` holds the programs of `tree-arithmetic` alone and runs them whatever built file it is given, so take from the element's design where the new programs live, or ask its owner before writing any. Plant a fault and see the proof fail. An entry point is proved by running it: it exits non-zero on a planted fault.
   - Done: the proof's command exits 0 on the built element and non-zero on the planted fault, each exit code read from the command itself.
   - Why: an instrument that has never been seen to catch a fault has shown nothing.
8. **Time it by the machine's own limit, and record every run.**
   - Do: with nothing else heavy on the machine, and no other timing running, run

     ```bash
     pnpm --filter @oaknational/agent-tools foundations-proof timing \
       --element <built file> --machine <name> --uncertainty <fraction>
     ```

     Give the machine's name and its systematic uncertainty each time; the tool defaults neither. Save the output whole, with `date -u` and `shasum -a 256` of the built file beside it. Read each ratio as one of three verdicts: faster beyond the limit, slower beyond it, or no difference this machine can show. A batch whose control was not seen, or whose two copies of one side differ by more than the limit, judges nothing: record it as not judged, with the reason the tool prints, and read no verdict from its ratio. Set two runs side by side with `foundations-proof compare` only; it refuses runs of two machines.
   - Done: a saved output for each run whose first line names the command, the commit and the machine, and a table of ratio and verdict for each function, read by the criterion of step 1. A criterion whose line lies inside the machine's limit is reported as not judged on this machine.
   - Why: a timing is a report and no gate runs it ("How speed is judged" in the foundations' README); it is worth what its machine can tell apart, and no more.
9. **Write no cause that a timing has not isolated, and accept no cost without one.**
   - Do: for a measured cost, make a timing in which the suspected cause alone is removed or added, and take the engine's compiled output at the commit that is timed. With both, write the cause and mend the design. Without them, write "the cause was not found" and bring the cost to the owner with every measurement: the builder does not accept it.
   - Done: each sentence of cause cites a timing that moved and compiled output from the timed commit; every other cost has gone to the owner, with the owner's answer recorded where the element's README states its speed.
   - Why: a figure with no cause decides nothing, and a cause from reasoning is a guess.
10. **Run nothing whose failure can pass unseen.**
    - Do: start a run script with `set -e`. Read every exit code in band, never through a pipe (`.agent/rules/exit-codes-in-band-never-piped.md`). Where a script commits, read the hash back with `git rev-parse HEAD` after the commit succeeds, and only then name an output by it. Edit nothing while a commit's hook runs: the hook lints what is on disk.
    - Done: a failed step leaves no new output file and changes no earlier one.
11. **Check every sentence about where a gate runs against the hooks.**
    - Do: for each such sentence written or left standing, read `.husky/pre-commit`, `.husky/pre-push` and the `check` and `mutate:foundations` scripts of the root `package.json`.
    - Done: each sentence matches a line of those files.
12. **Pair each claim with what shows it, then prove again at the commit that merges.**
    - Do: list every claim in the README, the TSDoc, a decision record, a commit message and the pull request's description beside the command or source line that shows it, and cut a claim with no pair. Check a count against its record before it is written. Write "did not, on Node vN" where one run was seen. After a mend to a configuration file, run the one gate that reads it (for `knip.config.ts`, `pnpm knip:gate`). Run the element's proofs and its timing again at the final commit.
    - Done: no claim stands without its pair, and each saved output names the merging commit.
    - Why: a proof of code that has since changed proves the earlier code.

## Done When

An element is finished when its acceptance criteria are proven by gates that run, it is documented, and it is merged. So:

- From the package's folder, `pnpm test` and `pnpm mutate` exit 0; from the root, `pnpm check` exits 0 at the head that merges.
- Proof and timing outputs exist for that head.
- The element's README section says what it answers and for which inputs, how it is proved, what it trusts its caller for, and what it does not claim.
- No cost stands unexplained that the owner has not answered.

Stop there. A need the element does not meet is a new element or a different capability, never a reason to open this one again.

## Failure Handling

A gate's refusal is a finding about the element, never a number to reach. A surviving mutant means the criteria or the tests miss a behaviour. An uncovered line is untested or should not exist. A size limit exceeded, or an interface with many names, asks whether this is one idea. A refused import asks where the element sits. Step back and mend that; `docs/architecture/foundations/building-an-element.md` says what each refusal means and which answers are closed. Never exclude a file, narrow a glob, lower a threshold, or add a test whose only purpose is the count (`.agent/rules/never-disable-checks.md`).

When no mend works, or a rule and the design cannot both hold, stop and write down what will not hold with what. A change to a rule goes to every package alike, in the shared configuration. A change to the design goes to its owner, by the route of `.agent/rules/route-blocks-and-questions-to-director.md`. Whether an element proceeds with a criterion unmet is the owner's decision.

## Related

- `docs/architecture/foundations/building-an-element.md`: the method, and the depth these steps leave out.
- `packages/foundations/README.md`: the rules of the tier, each with its mend; "How speed is judged".
- `packages/foundations/parts/README.md`: the worked instance, and "Changing an element".
- `docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md`: the decision to build the foundations, and the workspace class.
- `.agent/directives/validation-strategy.md`: the paragraph on `packages/foundations`, where the mutation run and coverage at 100 are gates.
- `.agent/rules/compute-dont-hope.md` and `.agent/rules/verify-dont-trust.md`: figures by program, claims by evidence.
- `.agent/rules/one-instance-is-an-observation.md`: these steps rest on one element; change them when a second shows otherwise.
