---
name: Raise Compiler Strictness by Measured Slices
polarity: pattern
use_this_when: A monorepo is to adopt stricter TypeScript compiler flags and the flags differ in what they cost — measure each flag against every type-check target before choosing how it lands
category: code
layer: family
proven_in: "The estate's strictness raise of September 2026: the shared strict base and the zero-cost flags landed in one pull request, and each costly flag in directory-sized slices followed by one small pull request that flips the flag in the base (n = 1: one raise, in one estate)"
proven_date: 2026-09-16
barrier:
  broadly_applicable: true
  proven_by_implementation: true
  prevents_recurring_mistake: "A blanket strictness switch lands hundreds of errors in one unreviewable pull request, or is cured with a blanket `?? ''` that hides the cases the flag exists to find"
  stable: true
---

> **POLARITY: PATTERN.** This entry names a *shape to repeat*, not a failure mode to avoid.
>
> See [`patterns/README.md` § Polarity](README.md#polarity-required-every-pattern) for the polarity discipline.

# Raise Compiler Strictness by Measured Slices

## Pattern

Strictness is raised by measurement, never by a blanket switch.

1. **Measure each candidate flag against every type-check target**, counting errors:
   `tsc --noEmit --incremental false <flag>` per target. The count sorts the flags into those
   that cost nothing and those that cost work.
2. **Land the shared strict base and every zero-cost flag in one pull request.** Prove it with
   `tsc --showConfig` on every config, and check that no framework build rewrites its
   `tsconfig`.
3. **Land each costly flag in directory-sized slices of about ten files**, then flip the flag
   in the base in one small pull request.
4. **Fix each error by its meaning**: `.at(i)` inside an existing guard, `entries()` for an
   index loop, a destructuring default for a first segment. Never a blanket `?? ''`.

## Precondition

The slicing works only while `@typescript-eslint/no-unnecessary-condition` is off. Check that
rule's state before planning the slices. The record gives the precondition and not its reason;
the likely reason is an inference: with the rule on, a guard added in a slice ahead of the flag
is reported as unnecessary until the flag flips.

## Relationship

- [`plan`, small by design](../../../skills/planning/plan/references/special-cases.md): the slices are
  its sizes applied to a compiler flag.
- [ADR-168](../../../../docs/architecture/architectural-decisions/168-typescript-6-baseline-and-workspace-script-architectural-rules.md):
  the baseline the flags are raised from.

## Prediction

The shape rests on one raise (`n = 1`) and claims nothing about how often it holds. A
strictness raise planned this way lands with no pull request outside the sizing bands;
falsifier: one flag whose slices had to be re-cut after its errors were first counted.
