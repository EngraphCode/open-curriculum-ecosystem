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
        shows: In `src/print/page.test.ts`, a recipe for four that has 250 g of flour, opened with `servings=40`, prints 2.5 kg of flour.
edges: []
writes:
  - repository: recipe-box
    path: src/print/page.ts
  - repository: recipe-box
    path: src/print/page.test.ts
estimate_minutes: 8
---

## Job

On the screen a cook can set the number of servings, and the amounts change. On paper they never have: the print page always gives the amounts for four.

Make the print page, `src/print/page.ts`, take the number of servings from its own address and call `scaleAmounts` with it, so that the paper shows the same amounts as the screen. Do not change how the paper looks.

## Inputs

All paths are in the repository recipe-box.

- `src/print/page.ts` reads the amounts straight from the stored recipe, which is always written for four.
- `src/recipe/scale.ts` holds `scaleAmounts`, which the screen uses to work out the amounts. Call it from where it is.
- The page's address holds the number of servings, such as `servings=40`.
- Last month eleven cooks wrote to us after cooking from the paper with the wrong amounts. One had baked for four when forty were coming to a christening.

## Proof first

Before changing the page, write a test in `src/print/page.test.ts` that opens a recipe for four with `servings=40` and expects 2.5 kg of flour in print. It fails today, because the page prints 250 g.

## Who gains

- Cooks can print a recipe for the number of people they are feeding, and cook from the paper with the right amounts.
- The support desk, which answers the cooks' letters, no longer has to answer letters about this fault.

## When it stops

The work stops if `scaleAmounts` cannot be called from the print page without moving it, since moving it is another job.
```
