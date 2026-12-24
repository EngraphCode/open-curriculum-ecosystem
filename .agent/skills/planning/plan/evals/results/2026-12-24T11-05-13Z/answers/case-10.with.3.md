```markdown
---
id: e2a4b7d0-91c3-4d1f-b6a8-70f5c2d3e411
type: WorkPlan
title: A printed recipe shows the amounts for the servings the cook chose
number: 4
serves: 7d1e5f92-3b6a-4c08-8f27-a9c4e0b1d635
kind: new work
criteria:
  - id: "#c1"
    text: A printed recipe shows the amounts for the number of servings that the cook chose on the screen.
    proofs:
      - kind: test
        shows: In `src/print/page.test.ts`, a recipe for four that is opened with `servings=40` prints 2.5 kg of flour, where before the work it prints 250 g.
edges: []
writes:
  - repository: recipe-box
    path: src/print/page.ts
  - repository: recipe-box
    path: src/print/page.test.ts
estimate_minutes: 8
---

# A printed recipe shows the amounts for the servings the cook chose

A recipe printed on paper will show the amounts for the number of servings that the cook set on the screen, where today it always shows them for four. Last month eleven cooks wrote to us after cooking from paper with the wrong amounts; one had baked for four when forty were coming to a christening. The print page will take the number of servings from its own address and work out the amounts with the same function that the screen already uses.

## Job

1. Write the failing test described under "Proof first".
2. In `src/print/page.ts`, read `servings` from the page's address.
3. Call `scaleAmounts` with that number, and print the amounts it gives in place of those read straight from the stored recipe.
4. Run the test again and see it pass.

## Inputs

- `src/print/page.ts` reads the amounts straight from the stored recipe, which is always written for four.
- `scaleAmounts`, in `src/recipe/scale.ts`, is what the screen uses to change the amounts. It is called from where it is, and that file is not changed.
- The number of servings is in the print page's address, as `servings`.
- How the paper looks does not change: only the amounts do.

## Proof first

Before `src/print/page.ts` is changed, add a test to `src/print/page.test.ts` that opens a recipe for four with `servings=40` and expects 2.5 kg of flour. It fails at first, because the page prints 250 g.

## Who gains

- Cooks can cook from the paper for the number of people they are feeding, without working out the amounts again.
- The support desk, which answers the cooks' letters, no longer has to answer for paper that ignores the servings they chose.

## When it stops

It stops if `scaleAmounts` cannot be called from the print page without moving it, since moving it is another job.
```
