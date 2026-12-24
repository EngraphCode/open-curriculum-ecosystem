```markdown
---
id: e2a4b7d0-91c3-4d1f-b6a8-70f5c2d3e411
type: WorkPlan
title: Print a recipe with the amounts for the servings the cook chose
number: 4
serves: 7d1e5f92-3b6a-4c08-8f27-a9c4e0b1d635
kind: new work
criteria:
  - id: "#c1"
    text: A printed recipe shows the amounts for the number of servings that the cook chose on the screen.
    proofs:
      - kind: test
        shows: In `src/print/page.test.ts`, a recipe stored for four with 250 g of flour, opened with `servings=40`, prints 2.5 kg of flour.
edges: []
writes:
  - repository: recipe-box
    path: src/print/page.ts
  - repository: recipe-box
    path: src/print/page.test.ts
estimate_minutes: 8
---

## Job

On the screen, a cook can set the number of servings, and the amounts change. On paper they never have: a printed recipe always shows the amounts for four.

Make the print page call `scaleAmounts`, the function that the screen uses, with the number of servings in the page's address, and print the amounts that it returns. How the paper looks does not change.

## Inputs

- `src/print/page.ts` reads the amounts straight from the stored recipe, which is always written for four.
- `src/recipe/scale.ts` holds `scaleAmounts`. The print page calls it where it is.
- The print page's address holds the number of servings, such as `servings=40`.
- Eleven cooks wrote to us in November 2026. They had cooked from the paper with the wrong amounts; one had baked for four when forty were coming to a christening.

## Proof first

Before changing `src/print/page.ts`, write the test in `src/print/page.test.ts`: a recipe for four, opened with `servings=40`, prints 2.5 kg of flour. It fails at first, because the page prints 250 g today.

## Who gains

- Cooks can cook from the printed recipe for the number of people they chose on the screen.
- The support desk, which answers the cooks' letters, no longer has to answer letters about paper that ignores the chosen servings.

## When it stops

The work stops if `scaleAmounts` cannot be called from the print page without moving it, since moving it is another job.
```
